import * as T from 'three';
import {MERINA_ID} from './poste-merina.js';

const LOCAL='816266272';
const MERINA_CORNER=[179.31,-44.02];
const HOTEL_GATE=[194.84,-26.24];

// The route follows the actual pavement surfaces, not a second road outline.
// Drop small slices at junctions, ramps and places without a mapped sidewalk.
export function planMerinaCorner(world){
 const strips=[],curbs=[];
 for(const r of world.roadSegments){
  if(String(r.id)!==LOCAL||r.tags?.sidewalk!=='left')continue;
  const dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],l=Math.hypot(dx,dz);
  if(l<1)continue;
  const at=(u,d)=>[r.a[0]+(dx*u-dz*d)/l,r.a[1]+(dz*u+dx*d)/l];
  const edge=r.width/2;
  const safe=p=>{
   const s=world.surfaceAt(...p);
   return s?.sidewalk&&String(s.id)===LOCAL&&!world.roadSurfaceAt(...p);
  };
  for(let u=.34;u<l-.48;u+=.62){
   const b=Math.min(l-.35,u+.62),m=(u+b)/2,c=at(m,edge+.63);
   if(c[1]<-52||c[1]>-7||c[0]<170||c[0]>209)continue;
   const band=(d0,d1)=>[at(u,d0),at(b,d0),at(b,d1),at(u,d1)];
   const q=band(edge+.15,edge+1.18),k=band(edge+.15,edge+.31);
   if([...q,c,at(m,edge+.17),at(m,edge+1.17)].every(safe)){
    strips.push({poly:q,center:c});curbs.push(k);
   }
  }
 }
 return {strips,curbs};
}

export function merinaCornerCamera(world,reverse=false){
 if(!world.buildings.some(b=>String(b.id)===MERINA_ID))return null;
 const choices=reverse?[[187,-8.7],[189.3,-4.4],[193.8,-1.2],[189,-12.1]]:[[174,-47.7],[171.8,-45],[168.6,-47.0],[174.1,-54.4],[174.2,-50.1]];
 for(const [x,z] of choices){
  if(world.roadSurfaceAt(x,z)||world.blocked(x,z,.48))continue;
  const [targetX,targetZ]=reverse?MERINA_CORNER:HOTEL_GATE;
  return {x,z,eye:1.75,targetX,targetZ,rise:reverse?5.15:6.25,fov:66,minAspect:4/3};
 }
 return null;
}

export function addMerinaCorner(scene,world,enabled=true){
 const plan=planMerinaCorner(world);
 if(!enabled)return plan;
 const {strips,curbs}=plan;
 if(!strips.length)return plan;
 const root=new T.Group();root.name='Rue 1.031 – trottoir du Mérina vers Many Ewondo';scene.add(root);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
 const g=canvas.getContext('2d');g.fillStyle='#95826f';g.fillRect(0,0,256,256);
 const shades=['#c0a184','#bd9d81','#b6967b','#c4a688','#b8997f'];
 for(let j=0;j<12;j++)for(let i=-1;i<12;i++){
  const w=256/12,x=(i+.5*(j%2))*w,y=j*w;
  g.fillStyle=shades[(i+1+j*13)%shades.length];g.fillRect(x+.55,y+.55,w-1.10,w-1.10);
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;
 const make=(q,h,color,map=null)=>{
  if(!q.length)return;
  const geo=world.drapedGeometry(q.flatMap(([a,b,c,d])=>[[a,b,c],[a,c,d]]),h,2.4);
  if(!geo)return;
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color,map,side:T.DoubleSide,roughness:.92}));
  mesh.receiveShadow=true;root.add(mesh);
 };
 // Thin recoloring at the real support height; no change to walking/physics.
 make(strips.map(s=>s.poly),.135,'#fff',tex);
 make(curbs,.148,'#ddc9ad');
 return plan;
}
