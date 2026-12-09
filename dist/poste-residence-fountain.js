import * as T from 'three';
import {RESIDENCE_IDS} from './poste-residences.js';

const X=285.2,Z=67.1, angle=-.329, c=Math.cos(angle), s=Math.sin(angle);
const basin=3.45, hedge=4.36, apron=6.05, limit=7.65;
const phase=Math.PI/8, sector=Math.PI/4;
const contains=world=>RESIDENCE_IDS.every(id=>world.buildings.some(b=>String(b.id)===id));
export const fountainXZ=(u,v)=>[X+u*c-v*s,Z+u*s+v*c];
const local=(x,z)=>[(x-X)*c+(z-Z)*s,-(x-X)*s+(z-Z)*c];
function octDistance(u,v){
 return Math.max(...Array.from({length:8},(_,i)=>u*Math.cos(i*sector)+v*Math.sin(i*sector)))/Math.cos(phase);
}
const oct=(r,i)=>[r*Math.cos(phase+i*sector),r*Math.sin(phase+i*sector)];
const lerp=(a,b,t)=>a+(b-a)*t;
const walkWidth=1.94;

export function planResidenceFountain(world){
 if(!contains(world))return null;
 const safe=(u,v)=>{
  const [x,z]=fountainXZ(u,v);
  return !world.roadSurfaceAt(x,z)&&!world.surfaceAt(x,z)&&!world.blocked(x,z,.22)
   &&world.surfaceY(x,z)-world.groundY(x,z)<.02;
 };
 for(let i=0;i<8;i++){
  const a=oct(limit,i),b=oct(limit,i+1);
  for(let j=0;j<=4;j++)for(let k=0;k<=4;k++)
   if(!safe(lerp(a[0],b[0],j/4)*k/4,lerp(a[1],b[1],j/4)*k/4))return null;
 }
 const ground=(u,v)=>world.groundY(...fountainXZ(u,v));
 const level=Math.max(ground(0,0),...Array.from({length:8},(_,i)=>ground(...oct(apron,i))))+.10;
 const profile=(u,v)=>{
  const d=octDistance(u,v), g=ground(u,v);
  return lerp(level,g,Math.min(1,Math.max(0,(d-apron)/(limit-apron))));
 };
 // Only lay the west walk where it clears existing movement surfaces.
 const slabs=[];
 for(let u=-5.25;u>=-23;u-=.5){
  const u1=u-.5;
  if(![u,u-.25,u1].every(a=>[-walkWidth,-walkWidth/2,0,walkWidth/2,walkWidth].every(v=>safe(a,v))))break;
  slabs.push([u1,u]);
 }
 const support=(x,z)=>{
  const [u,v]=local(x,z);
  return octDistance(u,v)<=limit?profile(u,v):-Infinity;
 };
 const blocked=(x,z,r=.35)=>octDistance(...local(x,z))<hedge+.25+r/Math.cos(phase);
 return {level,slabs,support,profile,blocked};
}

function band(inner,outer,y){
 const pos=[];
 const add=([u,v])=>{const [x,z]=fountainXZ(u,v);pos.push(x,y(u,v),z);};
 for(let i=0;i<8;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++){
  const at=(a,b)=>{
   const r=lerp(inner,outer,a/4),l=oct(r,i),m=oct(r,i+1);
   return [lerp(l[0],m[0],b/4),lerp(l[1],m[1],b/4)];
  };
  const a=at(j,k),b=at(j+1,k),c=at(j,k+1),d=at(j+1,k+1);
  [a,c,b,b,c,d].forEach(add);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g;
}

export function addResidenceFountain(scene,world,enabled=true){
 const p=planResidenceFountain(world);
 if(!p||!enabled)return p;
 const root=new T.Group();root.name='Résidences – fontaine octogonale et allée';
 const mat=(color,roughness=.91)=>new T.MeshStandardMaterial({color,roughness,side:T.DoubleSide});
 const pale=mat('#d4cbb6'),stone=mat('#bcb49f'),water=mat('#747e68',.29),lawn=mat('#656c3d');
 const leaves=['#48582e','#526139','#626f3f'].map(color=>mat(color));
 function add(g,m){const mesh=new T.Mesh(g,m);mesh.receiveShadow=true;root.add(mesh);return mesh;}
 add(band(apron,limit,(u,v)=>p.profile(u,v)+.059),lawn);
 add(band(hedge+.15,apron,(u,v)=>p.profile(u,v)+.062),pale);
 add(band(basin,hedge+.15,()=>p.level+.06),lawn);
 add(band(0,basin-.15,()=>p.level+.22),water);
 const walkVertices=[];
 for(const [a,b] of p.slabs){
  for(let i=0;i<4;i++){
   const l=lerp(-walkWidth,walkWidth,i/4),r=lerp(-walkWidth,walkWidth,(i+1)/4);
   for(const [u,v] of [[a,l],[a,r],[b,l],[b,l],[a,r],[b,r]]){
    const [x,z]=fountainXZ(u,v);
    walkVertices.push(x,p.profile(u,v)+.073,z);
   }
  }
 }
 if(walkVertices.length){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(walkVertices,3));g.computeVertexNormals();
  add(g,pale);
 }
 for(let i=0;i<8;i++){
  const l=oct(basin,i),m=oct(basin,i+1);
  const [x,z]=fountainXZ((l[0]+m[0])/2,(l[1]+m[1])/2);
  const dx=m[0]-l[0],dz=m[1]-l[1], len=Math.hypot(dx,dz), yaw=-(Math.atan2(dz,dx)+angle);
  const wall=add(new T.BoxGeometry(len+.11,.39,.255),stone);
  wall.rotation.y=yaw;wall.position.set(x,p.level+.224,z);
  const coping=add(new T.BoxGeometry(len+.15,.085,.365),pale);
  coping.rotation.y=yaw;coping.position.set(x,p.level+.445,z);
 }
 function tier(rt,rb,h,y,m){
  const mesh=add(new T.CylinderGeometry(rt,rb,h,16),m);
  mesh.position.set(X,p.level+y,Z);mesh.castShadow=true;
 }
 tier(1.48,1.56,.18,.255,stone);
 tier(1.41,1.43,.038,.36,water);
 tier(.23,.36,.46,.575,stone);
 tier(.68,.30,.15,.86,pale);
 tier(.50,.50,.032,.945,water);
 tier(.10,.18,.16,1.024,pale);
 // Uneven low hedge follows the octagon instead of decorating it with spheres.
 const shape=new T.IcosahedronGeometry(1,1);
 for(let i=0;i<8;i++){
  const a=oct(hedge-.18,i),b=oct(hedge-.18,i+1);
  for(let j=0;j<7;j++){
   const t=(j+.45)/7, u=lerp(a[0],b[0],t),v=lerp(a[1],b[1],t);
   const [x,z]=fountainXZ(u,v);
   const leaf=add(shape,leaves[(i+i+j)%3]);
   leaf.scale.set(.32+.045*(j%3),.25+.031*((i+j)%3),.30+.055*(i%3));
   leaf.rotation.y=.53*(i+j);leaf.position.set(x,p.level+.31,z);
  }
 }
 scene.add(root);return p;
}

export function residenceFountainCamera(world,wide){
 if(!contains(world))return null;
 if(wide)return {x:265,z:127,eye:30,targetX:251,targetZ:64,rise:3,fov:66,minAspect:4/3};
 for(const [x,z] of [[266,81],[270,81],[273,86]]){
  if(!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.45))return {x,z,eye:1.75,targetX:X,targetZ:Z,rise:1.4,fov:61,minAspect:4/3};
 }
 return null;
}
