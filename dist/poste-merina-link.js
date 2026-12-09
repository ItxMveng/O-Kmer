import * as T from 'three';
import {MERINA_ID,merinaCamera} from './poste-merina.js';
import {insidePolygon,segmentDistance} from './world-math.js';

const OLD_ROAD='204406544';
const LOCAL_ROAD='816266272';
export const MERINA_LINK_HEIGHT=.112;
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];

// The photo confirms a warm pavement/curb on the hotel side, not its exact
// dimensions. Use the mapped carriageway edge but do not add a crossing.
export function planMerinaLink(world,gate,clear=()=>true,{street=true}={}){
 if(!gate)return null;
 if(street){
  const known=world.roadSegments.filter(r=>String(r.id)===LOCAL_ROAD);
  // Connect directly to the existing raised sidewalk once the entrance faces
  // its local road. The rest of the block retains the mapped road surfaces.
  const targets=[];
  for(let i=0;i<32;i++)for(let d=.4;d<=4.2;d+=.22){
   const a=i*Math.PI/16,p=[gate[0]+Math.cos(a)*d,gate[1]+Math.sin(a)*d];
   const surf=world.surfaceAt?.(...p);
   if(surf?.sidewalk&&String(surf.id)===LOCAL_ROAD)targets.push({p,d});
  }
  targets.sort((a,b)=>a.d-b.d);
  for(const {p,d} of targets){
   if(!known.some(r=>segmentDistance(...p,r.a,r.b)<r.width/2+1.5))continue;
   const nx=(p[1]-gate[1])/d,nz=-(p[0]-gate[0])/d,n=Math.ceil(d/.22);
   const centers=Array.from({length:n+1},(_,i)=>mix(gate,p,i/n));
   const edges=a=>[[a[0]+nx*.48,a[1]+nz*.48],[a[0]-nx*.48,a[1]-nz*.48]];
   if(!centers.every(a=>[a,...edges(a)].every(q=>!world.roadSurfaceAt(...q)&&!world.blocked(...q,.1)&&clear(...q))))continue;
   const walk=[]; for(let i=1;i<centers.length;i++){const [a,b]=edges(centers[i-1]),[c,d]=edges(centers[i]);walk.push([a,c,d,b]);}
   return {slabs:[],walk,curb:[],endpoint:p,centers};
  }
  return null;
 }
 const ok=([x,z])=>!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.15)&&clear(x,z);
 const [gx,gz]=gate;
 const segments=world.roadSegments.filter(r=>String(r.id)===OLD_ROAD)
  .sort((a,b)=>segmentDistance(gx,gz,a.a,a.b)-segmentDistance(gx,gz,b.a,b.b));
 for(const r of segments){
  const [ax,az]=r.a,dx=r.b[0]-ax,dz=r.b[1]-az,len=Math.hypot(dx,dz);
  if(len<18||segmentDistance(gx,gz,r.a,r.b)>32)continue;
  const ux=dx/len,uz=dz/len,flip=(gx-ax)*(-uz)+(gz-az)*ux>=0?1:-1,nx=-uz*flip,nz=ux*flip;
  const at=(u,d)=>[ax+ux*u+nx*d,az+uz*u+nz*d];
  const projected=(gx-ax)*ux+(gz-az)*uz,near=r.width/2+.24,far=near+1.53;
  const mid=Math.max(2.6,Math.min(len-2.6,projected)),u0=Math.max(.85,mid-7.5),u1=Math.min(len-.85,mid+7.5);
  const slabs=[],curb=[];
  for(let u=u0;u<u1-.15;u+=.8){
   const b=Math.min(u1,u+.8),m=(u+b)/2;
   const q=[at(u,near),at(b,near),at(b,far),at(u,far)];
   if(![...q,at(m,near),at(m,(near+far)/2),at(m,far)].every(ok))continue;
   slabs.push(q);curb.push([at(u,near),at(b,near)]);
  }
  if(slabs.length<6)continue;
  const endpoint=at(mid,far-.40),d=Math.hypot(endpoint[0]-gx,endpoint[1]-gz);
  if(d<1)continue;
  const n=Math.ceil(d/.42),centers=Array.from({length:n+1},(_,i)=>mix(gate,endpoint,i/n));
  const vx=(endpoint[0]-gx)/d,vz=(endpoint[1]-gz)/d;
  const edges=p=>[[p[0]-vz*.58,p[1]+vx*.58],[p[0]+vz*.58,p[1]-vx*.58]];
  if(!centers.every(p=>[p,...edges(p)].every(ok))||!slabs.some(q=>insidePolygon(...endpoint,q)))continue;
  const walk=[];
  for(let i=1;i<centers.length;i++){
   const [a,b]=edges(centers[i-1]),[c,d]=edges(centers[i]);
   walk.push([a,c,d,b]);
  }
  return {slabs,walk,curb,endpoint,centers};
 }
 return null;
}

export function merinaStreetCamera(world){
 if(!world.buildings.some(b=>String(b.id)===MERINA_ID))return null;
 for(const [x,z] of [[181.6,-10.0],[180.1,-10.9],[183.2,-11.4],[180.7,-13.6]]){
  if(!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.55))
   return {x,z,eye:1.75,targetX:199.2,targetZ:-21.9,rise:7.1,fov:67,minAspect:4/3};
 }
 return merinaCamera(world);
}

export function addMerinaLink(scene,world,gate,clear,options){
 const p=planMerinaLink(world,gate,clear,options);
 if(!p)return null;
 const root=new T.Group();root.name='Hôtel Mérina – liaison piétonne';scene.add(root);
 const make=(offset,color,quads)=>{
  if(!quads.length)return;
  const g=world.drapedGeometry(quads.flatMap(([a,b,c,d])=>[[a,b,c],[a,c,d]]),offset,2.4);
  if(!g)return;
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.92,side:T.DoubleSide}));
  mesh.receiveShadow=true;root.add(mesh);
 };
 // Keep a single ground-following surface for each finish. Use the shade
 // difference and the raised pale strip to distinguish the curb.
 make(MERINA_LINK_HEIGHT,'#bd956c',p.slabs);
 make(MERINA_LINK_HEIGHT-.002,'#b59270',p.walk);
 const lips=p.curb.map(([a,b])=>{
  const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),nx=-dz/l,nz=dx/l;
  const mid=mix(a,b,.5),side=p.slabs.some(q=>insidePolygon(mid[0]+nx*.05,mid[1]+nz*.05,q))?1:-1;
  return [a,b,[b[0]+nx*side*.17,b[1]+nz*side*.17],[a[0]+nx*side*.17,a[1]+nz*side*.17]];
 });
 make(MERINA_LINK_HEIGHT+.028,'#dfc3a0',lips);
 const surfaces=[...p.slabs,...p.walk];
 const xs=surfaces.flat().map(p=>p[0]),zs=surfaces.flat().map(p=>p[1]);
 const bounds=[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)];
 return {...p,support(x,z){
  if(x<bounds[0]||x>bounds[1]||z<bounds[2]||z>bounds[3])return -Infinity;
  return surfaces.some(q=>insidePolygon(x,z,q))?world.groundY(x,z)+MERINA_LINK_HEIGHT:-Infinity;
 }};
}
