import * as T from 'three';
import {pilotRoadside} from './poste-pilot.js';

export const EMERGENCE=Object.freeze({
 tower:'198990014',
 wing:'192839551',
 towerHeight:62.4,
 wingHeights:Object.freeze([15.8,20.5,24.8]),
});

// Divide the existing stepped wing, without replacing the OSM polygon or its collider.
// The projection axis points from the prominent lower street block toward the rear.
export function emergenceVolumes(b){
 if(!b)return null;
 const id=String(b.id),raw=b.points;
 if(id!==EMERGENCE.tower&&id!==EMERGENCE.wing)return null;
 if(raw?.length!==(id===EMERGENCE.tower?5:13))return null;
 const p=raw.slice(0,-1);
 const close=q=>[...q,q[0]];
 if(id===EMERGENCE.tower)return [{points:close(p),height:EMERGENCE.towerHeight,tower:true}];
 const a=p[5],d=p[6],dx=d[0]-a[0],dz=d[1]-a[1],l=Math.hypot(dx,dz);
 if(l<1)return null;
 const project=([x,z])=>((x-a[0])*dx+(z-a[1])*dz)/l;
 function clip(q,cut,side){
  const out=[];
  for(let i=0;i<q.length;i++){
   const u=q[i],v=q[(i+1)%q.length],x=project(u)-cut,y=project(v)-cut;
   if(x*side>=0)out.push(u);
   if(x*y<0){const t=x/(x-y);out.push([u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t]);}
  }
  return out;
 }
 const cuts=[19.35,37.65];
 const shapes=[clip(p,cuts[0],-1),clip(clip(p,cuts[0],1),cuts[1],-1),clip(p,cuts[1],1)];
 return shapes.every(q=>q.length>=3)?shapes.map((q,i)=>({points:close(q),height:EMERGENCE.wingHeights[i],tower:false})):null;
}

export function bronzeBands(len,h,tower=false){
 if(len<2.1)return [];
 const bands=[], margin=Math.min(tower?1.52:1.04,len*.16),span=len-margin*2;
 const add=(y0,y1,rows,cols,tier=0)=>{
  const d=y1-y0;
  if(d<.3||span<.8)return;
  bands.push({x:len/2,y:(y0+y1)/2,w:span,h:d,rows,cols,tier});
 };
 if(tower){
  const end=h-3.54,start=3.88,gap=2.18,bay=(end-start-gap*2)/3;
  for(let i=0;i<3;i++){const low=start+i*(bay+gap);add(low,low+bay,12,Math.max(4,Math.round(span/1.82)),i);}
 }else{
  add(.76,3.8,2,Math.max(2,Math.round(span/3)));
  if(h>19){
   add(5.15,h-5.0,7,Math.max(3,Math.round(span/1.55)));
   add(h-3.9,h-1.6,2,Math.max(3,Math.round(span/1.55)));
  }else add(4.85,h-1.55,7,Math.max(3,Math.round(span/1.55)));
 }
 return bands;
}

// Observed under the bronze windows of the lowest block, from the Poste side.
// On short stepped returns and on unphotographed faces, keep the old treatment.
export function emergencePodiumPlan(id,height,[ax,az],[bx,bz]){
 if(String(id)!==EMERGENCE.wing||height!==EMERGENCE.wingHeights[0])return null;
 const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);
 const side=az>-38&&bz>-38&&len>17?'place':ax<=91.14&&bx<=91.14&&len>17?'ouest':null;
 if(!side)return null;
 const start=side==='place'?1.0:.88,end=len-1.0,count=side==='place'?4:3;
 const step=(end-start)/count;
 return {side,len,bottom:.6,top:4.16,bays:Array.from({length:count},(_,j)=>({
  u:start+step*(j+.5),width:step-(j===0?.73:.51),
 }))};
}

// Framing and concrete-panel seams of the lowest copper box only. Both
// faces are visible from the place; the upper steps and rear are not covered.
export function emergenceWingFramePlan(id,height,a,b){
 const facade=emergencePodiumPlan(id,height,a,b);
 if(!facade)return null;
 const {len,side}=facade,glass=bronzeBands(len,height).at(-1);
 const inner=[glass.x-glass.w/2-.05,glass.x+glass.w/2+.05];
 const low=glass.y-glass.h/2-.03,high=glass.y+glass.h/2+.03;
 const top=Math.min(height-.30,high+.87),bottom=low-.50;
 const width=inner[1]-inner[0],x=(inner[0]+inner[1])/2;
 const frame=[
  {u:x,y:(high+top)/2,w:width+.54,h:top-high,offset:.29,depth:.46},
  {u:x,y:(low+bottom)/2,w:width+.54,h:low-bottom,offset:.27,depth:.44},
  ...inner.map((u,i)=>({u:u+(i?1:-1)*.142,y:(high+low)/2,w:.284,h:high-low,offset:.25,depth:.40})),
 ];
 const joints=[],h=height-top-.15,span=len-.34,rows=3,columns=Math.max(9,Math.round(len/1.26));
 for(let j=1;j<rows;j++)joints.push({u:len/2,y:top+.10+h*j/rows,w:span,h:.031});
 for(let j=1;j<columns;j++)joints.push({u:.17+span*j/columns,y:top+.10+h/2,w:.028,h});
 for(const x of [.32,len-.32])for(let y=5.1;y<height-.4;y+=.93)
  joints.push({u:x,y,w:.50,h:.024});
 return {side,frame,joints,hood:{u:x,y:high-.045,w:width-.04,h:.095}};
}

export function emergenceWingCamera(world){
 if(!world.buildings.some(o=>String(o.id)===EMERGENCE.wing))return null;
 const p=pilotRoadside(world,[46,-14],{maxDistance:23})??pilotRoadside(world,[39,-18],{maxDistance:26});
 return p?{x:p.x,z:p.z,eye:1.75,targetX:101,targetZ:-43,rise:9.1,fov:36}:null;
}

// The common high datum used for the entire stepped wing makes the front
// appear suspended. Re-seat only the photographed lowest block on its slope.
// This capped adjustment uses the in-game terrain, not a surveyed floor level.
export function emergenceLowVolumeDatum(id,height,sharedBase,localMax){
 if(String(id)!==EMERGENCE.wing||height!==EMERGENCE.wingHeights[0]||
    !Number.isFinite(sharedBase)||!Number.isFinite(localMax))return sharedBase;
 return Math.min(sharedBase,Math.max(localMax+.08,sharedBase-2.8));
}

export function emergencePodiumCamera(world){
 if(!world.buildings.some(o=>String(o.id)===EMERGENCE.wing))return null;
 const p=pilotRoadside(world,[46,-14],{maxDistance:23});
 return p?{x:p.x,z:p.z,eye:1.75,targetX:108,targetZ:-36,rise:7.6,fov:43}:null;
}

export function emergencePhotoCamera(world){
 const b=world.buildings.find(o=>String(o.id)===EMERGENCE.tower);
 if(!b)return null;
 for(const target of [[-94,-35],[-99,-42],[-92,-47],[-105,-54]]){
  const p=pilotRoadside(world,target,{maxDistance:23});
  if(p)return {x:p.x,z:p.z,eye:1.72,targetX:75,targetZ:-1,rise:17,fov:42};
 }
 return null;
}

// The November 2020 photo separates the amber face from the rust-grey
// return. Tiers have distinct lightness; the tint is not an environment claim.
export function bronzeGlazingProfile(tier,warm,plinth=false){
 if(plinth)return {base:[48,44,41],roughness:.53,metalness:.08};
 const values=warm?[[158,88,54],[192,113,63],[218,143,77]]:[[116,72,61],[130,80,68],[145,95,84]];
 return {base:values[Math.max(0,Math.min(2,tier))],roughness:.27,metalness:.15};
}

export function emergenceMaterials(refined=true){
 const cache=new Map();
 function emergenceWindow({rows,cols,tier},warm,plinth,tower=false){
  const profile=bronzeGlazingProfile(tower?tier:1,warm,plinth);
  const key=[rows,cols,+warm,+plinth,refined&&tower?tier:0,+tower].join(':');
  if(cache.has(key))return cache.get(key);
  // One mipmapped surface per glazed bay keeps the mullions legible from far away.
  const c=document.createElement('canvas');c.width=512;c.height=512;
  const ctx=c.getContext('2d'),cw=512/cols,ch=512/rows;
  ctx.fillStyle=plinth?'#554740':'#574037';ctx.fillRect(0,0,512,512);
  for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
   const k=((col*37+row*13)%21-10)*.80, x=col*cw,y=row*ch;
   const shade=refined?profile.base:plinth?[48,44,41]:warm?[169,104,63]:[146,91,67];
   // Broad streaks, not pane-by-pane random colours, read as weak reflection.
   const streak=refined&&!plinth?11*Math.sin(col/cols*4.2+row/rows*1.1)-13*Math.max(0,row/rows-.51):0;
   const rgb=delta=>'rgb('+shade.map(v=>Math.min(255,Math.max(0,Math.round(v+k+delta+streak)))).join(',')+')';
   const grad=ctx.createLinearGradient(x,y,x+cw,y+ch);
   grad.addColorStop(0,rgb(plinth?3:12));grad.addColorStop(1,rgb(plinth?-6:-7));
   ctx.fillStyle=grad;
   const gap=plinth?3:1.55;
   ctx.fillRect(x+gap/2,y+gap/2,cw-gap,ch-gap);
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=6;
  const m=new T.MeshStandardMaterial({map,roughness:refined?profile.roughness:plinth ? .53 : .35,metalness:refined?profile.metalness:.08,emissive:'#874d32',emissiveIntensity:plinth?0:.09});
  m.userData.noFacadeShadow=true;cache.set(key,m);return m;
 }
 return {
  emergenceConcrete:new T.MeshStandardMaterial({color:'#66584f',roughness:.83,side:T.DoubleSide}),
  emergencePodiumBeam:new T.MeshStandardMaterial({color:'#70645a',roughness:.93}),
  emergencePodiumPier:new T.MeshStandardMaterial({color:'#897c70',roughness:.89}),
  emergencePodiumShadow:new T.MeshStandardMaterial({color:'#262621',roughness:1}),
  emergenceFrame:new T.MeshStandardMaterial({color:'#443631',roughness:.88,side:T.DoubleSide}),
  emergenceWingSurround:new T.MeshStandardMaterial({color:'#66564b',roughness:.89}),
  emergenceWingJoint:new T.MeshStandardMaterial({color:'#43382f',roughness:.96}),
  emergenceCrown:new T.MeshStandardMaterial({color:'#443d38',roughness:.84}),
  emergenceWindow,
 };
}

// Street and west faces of the lowest wing: deep shade and solid, spaced
// columns. Only the visible outer bay is modeled; no interior route.
export function emergenceColonnadePlan(id,height,a,b,base,groundY){
 const ref=emergencePodiumPlan(id,height,a,b);
 if(!ref||!Number.isFinite(base))return null;
 const xz=u=>[a[0]+(b[0]-a[0])*u/ref.len,a[1]+(b[1]-a[1])*u/ref.len];
 const grounds=Array.from({length:9},(_,i)=>groundY(...xz(ref.len*i/8)));
 if(grounds.some(y=>!Number.isFinite(y)))return null;
 const ceiling=Math.min(base+3.84,Math.max(...grounds)+4.45);
 if(ceiling-Math.max(...grounds)<2.7)return null;
 const ends=[.34,...ref.bays.slice(1).map((right,i)=>(ref.bays[i].u+right.u)/2),ref.len-.34];
 return {side:ref.side,len:ref.len,ceiling,depth:2.55,posts:ends.map(u=>({u,bottom:groundY(...xz(u))-.06,width:.44}))};
}
