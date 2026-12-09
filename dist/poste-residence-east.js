import * as T from 'three';
import {RESIDENCE_IDS} from './poste-residences.js';
import {fountainXZ} from './poste-residence-fountain.js';

const plots={
 lane:[[292,47],[299.8,43.8],[302.4,49],[305.8,59],[310.2,75.2],[300.2,78.5],[297.0,66.1],[294.3,56.2]],
 paving:[fountainXZ(5.15,-1.30),[296.4,60.5],[298.0,64.9],fountainXZ(5.15,1.30)],
};
const contains=w=>RESIDENCE_IDS.every(id=>w.buildings.some(b=>String(b.id)===id));
const mid=(a,b)=>a.map((d,i)=>(d+b[i])/2);
function cut(triangle,safe,out){
 const [a,b,c]=triangle, ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);
 const size=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
 if(Math.max(size(a,b),size(b,c),size(c,a))>1.3){
  for(const t of [[a,ab,ca],[ab,b,bc],[ca,bc,c],[ab,bc,ca]])cut(t,safe,out);
 }else if([a,b,c,ab,bc,ca,[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3]].every(safe))out.push(triangle);
}
export function residenceEastPlan(world){
 const result={lane:[],paving:[]};
 if(!contains(world)||!world.roadSegments.some(r=>String(r.id)==='613790631'))return result;
 // Leave the photographed courtyard independent of the public street and preserve the fountain edge.
 const safe=([x,z])=>!world.roadSurfaceAt(x,z)&&!world.surfaceAt(x,z)&&!world.blocked(x,z,.35);
 for(const [key,plot] of Object.entries(plots))
  for(const indices of T.ShapeUtils.triangulateShape(plot.map(([x,z])=>new T.Vector2(x,z)),[]))
   cut(indices.map(i=>plot[i]),safe,result[key]);
 return result;
}

export function residenceEastFinish(type){
 const size=128,canvas=document.createElement('canvas');canvas.width=canvas.height=size;
 const ctx=canvas.getContext('2d');
 if(type==='lane'){
  ctx.fillStyle='#777978';ctx.fillRect(0,0,size,size);
  for(let i=0;i<1500;i++){
   ctx.fillStyle=['#7b7d7a','#747675','#797a77','#6e716e'][Math.floor(i/11)%4];
   ctx.fillRect((i*i*31+17*i)%size,(i*i*13+151*i)%size,1+i%3,1+i%2);
  }
 }else{
  ctx.fillStyle='#b9b29f';ctx.fillRect(0,0,size,size);
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   ctx.fillStyle=['#d0c8b7','#c9c1ad','#d5cdbb'][(i*i+2*j)%3];
   ctx.fillRect(i*16+.4,j*16+.4,15.2,15.2);
  }
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
 return new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.96});
}

export function addResidenceEast(scene,world,enabled=true){
 const plan=residenceEastPlan(world);
 if(!enabled)return plan;
 const root=new T.Group();root.name='Résidences – allée latérale est';
 for(const [key,tris] of Object.entries(plan)){
  if(!tris.length)continue;
  const pos=[],uv=[],c=Math.cos(-.329),s=Math.sin(-.329);
  for(const tri of tris)for(const [x,z] of tri){
   pos.push(x,world.surfaceY(x,z)+(key==='lane'?.095:.105),z);
   uv.push((x*c+z*s)/4.3,(z*c-x*s)/4.3);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,residenceEastFinish(key));mesh.receiveShadow=true;root.add(mesh);
 }
 if(root.children.length)scene.add(root);
 return plan;
}

export function residenceEastCamera(world,wide){
 if(!contains(world))return null;
 if(wide)return {x:306,z:116,eye:25,targetX:288,targetZ:48,rise:3,fov:57,minAspect:4/3};
 for(const [x,z] of [[304,74],[303,71],[301,69]]){
  if(!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.45))
   return {x,z,eye:1.75,targetX:294,targetZ:47,rise:2.1,fov:65,minAspect:4/3};
 }
 return null;
}
