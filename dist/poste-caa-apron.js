import * as T from 'three';
import {insidePolygon,segmentDistance} from './world-math.js';

export const CAA_BOULEVARD='1240405040';
const CAA_CANOPY='886697878';
// Exterior edge of the mapped canopy and the paved strip visible in Bile rene's
// November 2026 photograph. Do not extend this patch into the service access.
const ends=[[-181.8,-206.74],[-134.5,-165.14]];
const toward=[.66,-.751];
const at=(u,d)=>ends[0].map((n,i)=>n+(ends[1][i]-n)*u+toward[i]*d);
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

export function planCaaApron(world,{covered=false}={}){
 if(!world.buildings.some(b=>String(b.id)===CAA_CANOPY)&&
    !world.buildings.some(b=>String(b.id)==='756539874'))return null;
 const n=104;
 const canopy=covered?world.buildings.find(b=>String(b.id)===CAA_CANOPY):null;
 function curb(u){
  for(let d=.4;d<=23;d+=.12){
   const [x,z]=at(u,d),road=world.roadSurfaceAt(x,z),surface=world.surfaceAt(x,z);
   if(road)return String(road.id)===CAA_BOULEVARD?d-.14:null;
   if(surface?.sidewalk&&String(surface.id)===CAA_BOULEVARD)return d+.07;
  }
  return null;
 }
 function safe([x,z]){
  const surface=world.surfaceAt(x,z);
  return !world.roadSurfaceAt(x,z)&&!surface?.sidewalk&&!world.blocked(x,z,.045)
   &&world.surfaceY(x,z)-world.groundY(x,z)<.14;
 }
 const samples=t=>[...t,mix(t[0],t[1],.5),mix(t[1],t[2],.5),mix(t[2],t[0],.5),mix(mix(t[0],t[1],.5),t[2],1/3)];
 const canCover=([x,z])=>{
  const d=(x-ends[0][0])*toward[0]+(z-ends[0][1])*toward[1];
  // Include only the documented canopy footprint plus the narrow joint to the forecourt.
  return safe([x,z])&&(insidePolygon(x,z,canopy.points)||d>=-.18);
 };
 const gallery=[],court=[],seam=[],depths=[],curbs=Array.from({length:n+1},(_,i)=>curb(i/n));
 for(let i=0;i<n;i++){
  const a=curbs[i],b=curbs[i+1];
  if(a<1.6||b<1.6)continue;
  const u=i/n,v=(i+1)/n;
  depths.push(a,b);
  if(canopy){
   const rows=19;
   const p=(u,j)=>at(u,.21-4.1*j/rows);
   for(let j=0;j<rows;j++){
    const A=p(u,j),B=p(v,j),C=p(v,j+1),D=p(u,j+1);
    for(const t of [[A,B,C],[A,C,D]])if(samples(t).every(canCover))gallery.push(t);
   }
  }
  for(const [out,lo,hi] of [[court,d=>.21,d=>d-.78],[seam,d=>d-.78,d=>d]]){
   const rows=Math.ceil(Math.max(hi(a)-lo(a),hi(b)-lo(b))/.52);
   const p=(u,d,j)=>at(u,lo(d)+(hi(d)-lo(d))*j/rows);
   for(let j=0;j<rows;j++){
    const A=p(u,a,j),B=p(v,b,j),C=p(v,b,j+1),D=p(u,a,j+1);
    for(const t of [[A,B,C],[A,C,D]]){
     if(samples(t).every(safe))out.push(t);
    }
   }
  }
 }
 return {court,seam,gallery,depths};
}

export function caaApronCamera(world,near=false){
 const target=near?at(.52,-1):at(.49,3);
 for(const d of (near?[11,10,9,8]:[38,42,46,50,54]))for(const u of [.8,.71,.62,1]){
  const [x,z]=at(u,d);
  if(!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.5)&&
     world.roadSegments.some(r=>String(r.id)===CAA_BOULEVARD&&segmentDistance(x,z,r.a,r.b)<52))
   return {x,z,eye:1.75,targetX:target[0],targetZ:target[1],rise:near?1.28:3.55,fov:near?61:57,minAspect:4/3};
 }
 return null;
}

export function addCaaApron(scene,world,texture,options){
 const plan=planCaaApron(world,options);
 if(!plan)return null;
 for(const [triangles,color,scale] of [[plan.court,'#b3a58f',2.45],[plan.seam,'#c1b29d',1.8],[plan.gallery,'#b3a58f',2.45]]){
  if(!triangles.length)continue;
  const g=world.drapedGeometry(triangles,.054,scale);
  if(!g)continue;
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({map:texture,color,side:T.DoubleSide,roughness:.98}));
  mesh.name='CAA – parvis minéral du boulevard';mesh.receiveShadow=true;scene.add(mesh);
 }
 return plan;
}
