import * as T from 'three';
import {camtelFrontPlan} from './poste-camtel-front.js';
export const CAMTEL_APPROACH_WAY='1240405040';
const within=.55,tile=.56;
const mean=(a,b)=>a.map((v,i)=>(v+b[i])/2);

export function planCamtelApron(world){
 const face=camtelFrontPlan(world.buildings)?.face;
 if(!face)return null;
 const at=(u,d)=>[face.x+face.nz*u+face.nx*d,face.z-face.nx*u+face.nz*d];
 function edge(u){
  for(let d=.8;d<23;d+=.22){
   const [x,z]=at(u,d),road=world.roadSurfaceAt(x,z),surface=world.surfaceAt(x,z);
   if(road)return String(road.id)===CAMTEL_APPROACH_WAY?d-.25:null;
   if(surface?.sidewalk&&String(surface.id)===CAMTEL_APPROACH_WAY)return d+.10;
  }
  return null;
 }
 const safe=([x,z])=>!world.roadSurfaceAt(x,z)&&!world.surfaceAt(x,z)?.sidewalk&&
  !world.blocked(x,z,.035)&&world.surfaceY(x,z)-world.groundY(x,z)<.14;
 const foot=[],court=[],depths=[];
 const width=face.width-2.2,cols=Math.ceil(width/tile);
 const rays=Array.from({length:cols+1},(_,i)=>{const u=(i/cols-.5)*width;return [u,edge(u)];});
 for(let i=1;i<rays.length;i++){
  const [[u,a],[v,b]]=rays.slice(i-1,i+1);
  if(!a||!b)continue;depths.push(a,b);
  for(const [output,start,end] of [[foot,within,Math.min(3.2,a,b)],[court,3.2,null]]){
   const da=end??a,db=end??b;if(Math.min(da,db)<=start+tile/2)continue;
   const rows=Math.ceil((Math.max(da,db)-start)/tile);
   for(let j=0;j<rows;j++){
    const q=(w,d,t)=>at(w,start+(d-start)*t);
    const A=q(u,da,j/rows),B=q(v,db,j/rows),C=q(v,db,(j+1)/rows),D=q(u,da,(j+1)/rows);
    for(const t of [[A,B,C],[A,C,D]]){
     if([...t,mean(t[0],t[1]),mean(t[1],t[2]),mean(t[2],t[0]),mean(mean(t[0],t[1]),t[2])].every(safe))output.push(t);
    }
   }
  }
 }
 return {face,at,foot,court,depths};
}

export function camtelApronCamera(world,near=false){
 const f=camtelFrontPlan(world.buildings)?.face;
 if(!f)return null;
 for(const d of (near?[14,12,16,10]:[40,44,48,53,37]))for(const u of (near?[-17,-10,-20,-6,0]:[-15,-9,0,9,-21])){
  const x=f.x+f.nx*d+f.nz*u,z=f.z+f.nz*d-f.nx*u;
  if(!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.48))
   return {x,z,eye:1.75,targetX:f.x+f.nx*4,targetZ:f.z+f.nz*4,rise:near?2.16:3.85,fov:near?61:57,minAspect:4/3};
 }
 return null;
}

export function addCamtelApron(scene,world,texture){
 const p=planCamtelApron(world);
 if(!p)return null;
 for(const [tris,tone,scale] of [[p.court,'#a49d90',4],[p.foot,'#c2baa7',2.2]]){
  if(!tris.length)continue;
  const g=world.drapedGeometry(tris,.053,scale);
  if(!g)continue;
  const m=new T.Mesh(g,new T.MeshStandardMaterial({map:texture,color:tone,side:T.DoubleSide,roughness:.98}));
  m.receiveShadow=true;m.name='Camtel – revêtement de la façade du boulevard';scene.add(m);
 }
 return p;
}
