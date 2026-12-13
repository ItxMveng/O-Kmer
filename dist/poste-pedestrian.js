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
// Only the exposed island arc in the November 2026 photos. Keep other
// banks unchanged until we can see the same layered curb there.
const exposedIslandArc=([x,z])=>x>=34&&z>=-113&&z<=-82;
// Only the visible continuation between the outer curve and the south tip.
// Do not dress the long bank facing the central through lanes.
const outerTip=(p,q,[x,z])=>p[0]>=31&&q[0]>=31&&x>=31&&z> -82&&z< -72
 &&Math.abs(p[0]-q[0])<8;
export const POSTE_OTHER_BANK='583753616';
// Only the straight part toward the central lanes, between both ends where
// the curb disappears behind landscaping and passing traffic.
const oppositeBank=(p,q,[x,z])=>gap(p,q)>30&&x>=-27&&x<=.5&&z>=-80&&z<=-54;


export function planPostePedestrian(world,areas,protectedSites=[],{tip=false}={}){
 const curbs=[],rail=[],zebra=[],islandRim=[];
 const roadside=([x,z])=>!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.11);
 const safe=([x,z])=>!protectedSites.some(p=>Math.hypot(p.x-x,p.z-z)<2.9);
 for(const a of areas){
  const poly=closed(a.points);
  if(poly.length<4)continue;
  const primary=String(a.id)==='221836650',opposite=String(a.id)===POSTE_OTHER_BANK;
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
    const second=opposite&&oppositeBank(p,q,m);
    if(opposite&&!second)continue;
    const shift=(k,d)=>[k[0]+nx*d,k[1]+nz*d];
    const off=[.12,.33,.57,.83].find(d=>
     [u,m,v].flatMap(k=>[shift(k,d),shift(k,d+.22)]).every(roadside));
    if(off===undefined)continue;
    const curb={a:shift(u,off),b:shift(v,off),c:shift(v,off+.22),d:shift(u,off+.22),red:(primary||second)&&index%6>=3,opposite:second};
    curbs.push(curb);
    if(second){
     // The angle verifies the pale inner curb and mineral strip, not the
     // exact width of the verge or the edge of the traffic lane.
     const band=[curb.a,curb.b,shift(v,off-1.42),shift(u,off-1.42)];
     const samples=[...band,...[u,m,v].flatMap(k=>[.33,.67,1].map(t=>shift(k,off-1.42*t)))];
     if(samples.every(p=>roadside(p)&&safe(p)&&
      (!world.surfaceY||world.surfaceY(...p)-world.groundY(...p)<.17)))
      islandRim.push({band,lip:null,curb,u,v});
    }
    const onTip=primary&&tip&&outerTip(p,q,m);
    if(primary&&(exposedIslandArc(m)||onTip)){
     // Find the actual painted asphalt boundary on each outward ray. The
     // existing curb remains the white lawn-side lip, not the roadside curb.
     function toRoad(k){
      let last=off;
      for(let d=off-.19;d>=-7;d-=.19){
       const hit=world.roadSurfaceAt(...shift(k,d));
       if(!hit){last=d;continue;}
       if(String(hit.id)!==POSTE_PILOT.roundabout||hit.paved===false)return null;
       let lo=d,hi=last;
       for(let n=0;n<6;n++){
        const mid=(lo+hi)/2;
        if(world.roadSurfaceAt(...shift(k,mid)))lo=mid;else hi=mid;
       }
       return hi;
      }
      return null;
     }
     const dis=[u,m,v].map(toRoad);
     if(dis.every(d=>d!==null&&d<off-.55)&&Math.max(...dis)-Math.min(...dis)<.95){
      const [x,y,z]=dis;
      const band=[curb.a,curb.b,shift(v,z+.12),shift(u,x+.12)];
      const lip=[band[3],band[2],shift(v,z+.32),shift(u,x+.32)];
      const samples=[...band,...lip,shift(m,y+.12),shift(m,(y+off)/2),shift(m,off)];
      if(samples.every(p=>roadside(p)&&safe(p)&&
       (!world.surfaceY||world.surfaceY(...p)-world.groundY(...p)<.17)))
       islandRim.push({band,lip,curb,u,v,tip:onTip});
     }
    }
   }
  }
 }

 // Join only contiguous accepted spans. Different normals at an OSM vertex
 // otherwise leave a triangular gap between the paving pieces.
 const rimJoins=[];
 for(let i=1;i<islandRim.length;i++){
  const a=islandRim[i-1],b=islandRim[i];
  if(!a.lip||!b.lip||gap(a.v,b.u)>.001||gap(a.band[2],b.band[3])<.025)continue;
  const band=[a.band[1],b.band[0],b.band[3],a.band[2]],lip=[band[3],band[2],b.lip[3],a.lip[2]];
  const sample=q=>[0,.25,.5,.75,1].flatMap(t=>[0,.25,.5,.75,1].map(u=>lerp(lerp(q[0],q[1],t),lerp(q[3],q[2],t),u)));
  if([...sample(band),...sample(lip)].every(p=>roadside(p)&&safe(p)&&
   (!world.surfaceY||world.surfaceY(...p)-world.groundY(...p)<.17)))
   rimJoins.push({band,lip,curb:a.curb,tip:a.tip||b.tip});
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
 return {curbs,rail,zebra,islandRim,rimJoins};
}

export function posteZebraCamera(world){
 const {x,z}=POSTE_ZEBRA;
 for(const [a,b] of [[-13,1],[-13,-11],[13,1],[9,-13]]){
  if(!world.roadSurfaceAt(x+a,z+b)&&!world.blocked(x+a,z+b,.4))
   return {x:x+a,z:z+b,eye:3.05,targetX:x,targetZ:z,rise:.2,fov:55};
 }
 return null;
}

export function posteOtherBankCamera(world){
 for(const [x,z] of [[-5,-94],[1,-94],[5,-96],[12,-99],[6,-106],[16,-99]]){
  if(!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.4))
   return {x,z,eye:2.75,targetX:-16,targetZ:-71,rise:.1,fov:45};
 }
 return null;
}

export function addPostePedestrian(scene,world,areas,protectedSites,{layeredRim=true,otherBank=true,tip=true}={}){
 const plan=planPostePedestrian(world,areas,protectedSites,{tip});
 const curbTop=[],curbWhite=[],curbRed=[],bars=[],rimTop=[],rimWhite=[],rimRed=[];
 const v=([x,z],h)=>[x,world.surfaceY(x,z)+h,z];
 const at=([x,z],h)=>[x,world.groundY(x,z)+h,z];
 const quad=(out,a,b,c,d)=>out.push(...a,...b,...c,...a,...c,...d);
 const visible=r=>r.curb.opposite?otherBank:layeredRim;
 const treated=new Set(plan.islandRim.filter(visible).map(r=>r.curb));
 for(const curb of plan.curbs){
  const {a,b,c,d,red}=curb,white=treated.has(curb);
  if(curb.opposite&&!white)continue;
  quad(white?rimWhite:curbTop,v(a,.235),v(b,.235),v(c,.224),v(d,.224));
  quad(white?rimWhite:red?curbRed:curbWhite,v(a,.06),v(b,.06),v(b,.235),v(a,.235));
  quad(white?rimWhite:curbWhite,v(d,.106),v(c,.106),v(c,.224),v(d,.224));
 }
 const root=new T.Group();scene.add(root);
 function mesh(array,color){
  if(!array.length)return;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(array,3));g.computeVertexNormals();
  const o=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.96,side:T.DoubleSide}));
  o.receiveShadow=true;root.add(o);
 }
 mesh(curbTop,'#b8b2a1');mesh(curbWhite,'#bbb2a1');mesh(curbRed,'#8e4a3e');
 if(treated.size){
  const pieces=[...plan.islandRim,...plan.rimJoins].filter(visible);
  const slabs=pieces.flatMap(({band:[a,b,c,d]})=>[[a,b,c],[a,c,d]]);
  const g=world.drapedGeometry(slabs,.157,.70);
  if(g){
   const strip=new T.Mesh(g,new T.MeshStandardMaterial({color:'#b8a895',roughness:.96,side:T.DoubleSide}));
   strip.receiveShadow=true;strip.name='Poste Centrale : bande minérale du terre-plein';root.add(strip);
  }
  for(const {lip:[a,b,c,d],curb} of pieces.filter(r=>r.lip)){
   const painted=curb.red?rimRed:rimWhite;
   quad(painted,at(a,.075),at(b,.075),at(b,.218),at(a,.218));
   quad(rimTop,at(a,.218),at(b,.218),at(c,.212),at(d,.212));
  }
  mesh(rimTop,'#c7beb0');mesh(rimWhite,'#e1dfd2');mesh(rimRed,'#8e4a3e');
 }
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
 const rim=plan.islandRim.filter(r=>!r.curb.opposite).length;
 return {curbs:plan.curbs.filter(r=>!r.opposite||treated.has(r)).length,rails:plan.rail.length,stripes:plan.zebra.length,
  rim:layeredRim?rim:0,tip:layeredRim?plan.islandRim.filter(r=>r.tip).length:0,otherBank:otherBank?plan.islandRim.length-rim:0,
  blocked:(x,z,r=.35)=>plan.rail.some(q=>segmentDistance(x,z,q.a,q.b)<r+.06)};
}

export function posteIslandTipCamera(world){
 for(const [x,z] of [[49,-53],[45,-53],[57,-56],[52,-57]]){
  if(!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.4))
   return {x,z,eye:5.8,targetX:35,targetZ:-82,rise:.2,fov:36};
 }
 return null;
}
