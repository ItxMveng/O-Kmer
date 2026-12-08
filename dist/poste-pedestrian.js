import * as T from 'three';
import {insidePolygon,segmentDistance} from './world-math.js';
import {POSTE_PILOT} from './poste-pilot.js';

// OSM node 11761383759: crossing:markings=zebra, way 1061295729.
// Projection matches tools/city-import.mjs and the node in the saved street geometry.
export const POSTE_ZEBRA=Object.freeze({x:-101.03,z:-61.29,road:'1061295729',node:'11761383759'});
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const gap=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
const closed=p=>p[0]&&gap(p[0],p.at(-1))<.001?p:[...p,p[0]];
const savedCenter=[26,-107];

export function planPostePedestrian(world,areas,protectedSites=[]){
 const curbs=[],rail=[],zebra=[];
 const roadside=([x,z])=>!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.11);
 const safe=([x,z])=>!protectedSites.some(p=>Math.hypot(p.x-x,p.z-z)<2.9);
 for(const a of areas){
  const poly=closed(a.points);
  if(poly.length<4)continue;
  const primary=String(a.id)==='221836650';
  let index=0;
  for(let i=1;i<poly.length;i++){
   const p=poly[i-1],q=poly[i],length=gap(p,q);
   if(length<.1)continue;
   let nx=(p[1]-q[1])/length,nz=(q[0]-p[0])/length;
   const mid=lerp(p,q,.5);
   if(!insidePolygon(mid[0]+nx*.21,mid[1]+nz*.21,poly)){nx=-nx;nz=-nz;}
   const n=Math.max(1,Math.ceil(length/1.82));
   for(let j=0;j<n;j++,index++){
    const u=lerp(p,q,j/n),v=lerp(p,q,(j+1)/n),m=lerp(u,v,.5);
    const shift=(k,d)=>[k[0]+nx*d,k[1]+nz*d];
    const off=[.12,.33,.57,.83].find(d=>
     [u,m,v].flatMap(k=>[shift(k,d),shift(k,d+.22)]).every(roadside));
    if(off===undefined)continue;
    curbs.push({a:shift(u,off),b:shift(v,off),c:shift(v,off+.22),d:shift(u,off+.22),red:primary&&index%6>=3});
   }
  }
 }

 // The January view shows low crossed railing behind the island, not around
 // the turf. Restrict it to the outer north arc and leave the mouths open.
 for(const r of world.roadSegments){
  if(String(r.id)!==POSTE_PILOT.roundabout)continue;
  const m=lerp(r.a,r.b,.5),length=gap(r.a,r.b);
  if(m[1]>-136||m[0]<-24||m[0]>35||length<4)continue;
  let nx=(r.a[1]-r.b[1])/length,nz=(r.b[0]-r.a[0])/length;
  if((m[0]-savedCenter[0])*nx+(m[1]-savedCenter[1])*nz<0){nx=-nx;nz=-nz;}
  const at=t=>{const [x,z]=lerp(r.a,r.b,t),d=r.width/2+.92;return [x+nx*d,z+nz*d];};
  const n=Math.max(1,Math.floor((length-2.2)/2.05));
  for(let j=0;j<n;j++){
   const a=at((1.10+j*2.05)/length),b=at((1.10+(j+1)*2.05)/length),m=lerp(a,b,.5);
   if([a,m,b].every(p=>roadside(p)&&safe(p)))rail.push({a,b});
  }
 }

 const {x,z,road}=POSTE_ZEBRA;
 const r=world.roadSegments.filter(r=>String(r.id)===road&&gap(r.a,r.b)>1).sort((a,b)=>
  segmentDistance(x,z,a.a,a.b)-segmentDistance(x,z,b.a,b.b))[0];
 if(r&&segmentDistance(x,z,r.a,r.b)<1.6){
  const length=gap(r.a,r.b),tx=(r.b[0]-r.a[0])/length,tz=(r.b[1]-r.a[1])/length;
  const at=(u,d)=>[x+tx*u-tz*d,z+tz*u+tx*d];
  const check=([x,z])=>{const s=world.roadSurfaceAt(x,z);return s&&String(s.id)===road&&s.paved!==false&&!world.blocked(x,z,.08);};
  for(let d=-r.width/2+.58;d<=r.width/2-.58;d+=.83){
   const q=[at(-1.25,d-.235),at(1.25,d-.235),at(1.25,d+.235),at(-1.25,d+.235)];
   if([...q,at(0,d),at(-1.25,d),at(1.25,d)].every(check))zebra.push(q);
  }
 }
 return {curbs,rail,zebra};
}

export function posteZebraCamera(world){
 const {x,z}=POSTE_ZEBRA;
 for(const [a,b] of [[-13,1],[-13,-11],[13,1],[9,-13]]){
  if(!world.roadSurfaceAt(x+a,z+b)&&!world.blocked(x+a,z+b,.4))
   return {x:x+a,z:z+b,eye:3.05,targetX:x,targetZ:z,rise:.2,fov:55};
 }
 return null;
}

export function addPostePedestrian(scene,world,areas,protectedSites){
 const plan=planPostePedestrian(world,areas,protectedSites);
 const curbTop=[],curbWhite=[],curbRed=[],bars=[];
 const v=([x,z],h)=>[x,world.surfaceY(x,z)+h,z];
 const quad=(out,a,b,c,d)=>out.push(...a,...b,...c,...a,...c,...d);
 for(const {a,b,c,d,red} of plan.curbs){
  quad(curbTop,v(a,.235),v(b,.235),v(c,.224),v(d,.224));
  quad(red?curbRed:curbWhite,v(a,.06),v(b,.06),v(b,.235),v(a,.235));
  quad(curbWhite,v(d,.106),v(c,.106),v(c,.224),v(d,.224));
 }
 const root=new T.Group();scene.add(root);
 function mesh(array,color){
  if(!array.length)return;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(array,3));g.computeVertexNormals();
  const o=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.96,side:T.DoubleSide}));
  o.receiveShadow=true;root.add(o);
 }
 mesh(curbTop,'#b8b2a1');mesh(curbWhite,'#bbb2a1');mesh(curbRed,'#8e4a3e');
 if(plan.zebra.length){
  const triangles=plan.zebra.flatMap(q=>[[q[0],q[1],q[2]],[q[0],q[2],q[3]]]);
  // Use the terrain's triangle seams, just like the road mesh. Four corners
  // alone cut through the road on the graded side of the roundabout.
  const [x,z]=triangles[0][0],offset=world.roadSurfaceAt(x,z)?.offset??.075;
  const g=world.drapedGeometry(triangles,offset+.034,1.3);
  if(g){
   const o=new T.Mesh(g,new T.MeshStandardMaterial({color:'#d7cdb5',roughness:.96,side:T.DoubleSide}));
   o.receiveShadow=true;root.add(o);
  }
 }
 for(const {a,b} of plan.rail){
  for(const [h,k] of [[.78,.78],[.22,.22],[.26,.73],[.73,.26]])bars.push([v(a,h),v(b,k),.039]);
  for(const p of [a,b])bars.push([v(p,0),v(p,.86),.061]);
 }
 if(bars.length){
  const batch=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,6),new T.MeshStandardMaterial({color:'#3d3830',roughness:.86}),bars.length);
  const axis=new T.Vector3(0,1,0),obj=new T.Object3D();
  bars.forEach(([a,b,r],i)=>{
   const A=new T.Vector3(...a),B=new T.Vector3(...b),D=B.clone().sub(A);
   obj.position.copy(A).lerp(B,.5);obj.scale.set(r,D.length(),r);obj.quaternion.setFromUnitVectors(axis,D.normalize());
   obj.updateMatrix();batch.setMatrixAt(i,obj.matrix);
  });
  batch.instanceMatrix.needsUpdate=true;root.add(batch);
 }
 return {curbs:plan.curbs.length,rails:plan.rail.length,stripes:plan.zebra.length,
  blocked:(x,z,r=.35)=>plan.rail.some(q=>segmentDistance(x,z,q.a,q.b)<r+.06)};
}
