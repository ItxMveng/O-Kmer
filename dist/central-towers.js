import * as T from 'three';
import {insidePolygon} from './world-math.js';

// Surveyed OSM shells, with estimated facade depths from the photos in AXES-DEPUIS-LA-POSTE.
export function centralTower(b){
 if(b.id==='192820827'&&b.points.length===18)return {name:'minesup',height:18*3.25};
 if(b.id==='199063167'&&b.points.length===6)return {name:'scb',height:9*3.5};
 return null;
}
export function towerFinish(plan){
 const bank=plan.name==='scb';
 const mat=(color,roughness=.88)=>new T.MeshStandardMaterial({color,roughness,side:T.DoubleSide});
 const stone=mat(bank?'#e1ccac':'#cdc0b1'),joint=mat(bank?'#ac9377':'#9e897c');
 const fins=mat(bank?'#303b42':'#51282c'),shade=mat(bank?'#202629':'#301e24');
 const glass=(bank?['#263841','#384e57','#48616a','#213038']:['#83929b','#62727f','#b4b8b4','#46545d']).map(c=>mat(c,.31));
 return {bank,stone,joint,fins,shade,glass};
}
export function towerFace(b,i,m,{wall,panel,rect,add}){
 const {points:p,baseY:y,h}=b,{bank,stone,joint,fins,shade,glass}=m;
 const a=p[i],end=p[i+1],dx=end[0]-a[0],dz=end[1]-a[1],l=Math.hypot(dx,dz);
 const angle=-Math.atan2(dz,dx),nx=Math.sin(angle),nz=Math.cos(angle);
 const out=insidePolygon(a[0]+dx/2+nx*.2,a[1]+dz/2+nz*.2,p)?-1:1;
 const at=(u,d)=>[a[0]+dx*u/l+nx*out*d,a[1]+dz*u/l+nz*out*d];
 function box(u,v,w,height,d,depth,material){
  const [x,z]=at(u,d);rect(w,height,depth,x,y+v,z,material,angle);
 }
 function pane(u,v,w,height,d,material){
  const [x,z]=at(u,0);panel(w,height,x,y+v,z,material,angle,nx,nz,out,d);
 }
 const front=bank?i<=2:i===6||i===7;
 const recess=!bank&&front?4.6:0;
 if(recess){
  wall(a,end,y,4.52,shade);
  wall(at(-.6,-recess),at(l+.6,-recess),y+4.5,h-4.5,shade);
  // Return walls and ceiling reveal the depth of the opening at street level.
  box(l/2,4.49,l,.13,-recess/2,recess,stone);
 }else wall(a,end,y,h,front?shade:stone);
 if(!bank){
  if(l<6)return;
  // Paired pale piers, dark vertical ribs and alternating panes under a deep lintel.
  const margin=front?l*.32:1.15;
  const start=front&&i===7?0:margin,stop=front&&i===6?l:l-margin;
  const cols=Math.max(2,Math.round((stop-start)/2.05)),bay=(stop-start)/cols;
  if(front){
   const u=i===6?margin/2:l-margin/2;
   box(u,h/2,margin,h,.42,.86,stone);
   box(u,(h+4.5)/2,margin,h-4.5,-recess/2,recess,stone);
   box(l/2,h-2.05,l,4.2,.46,1.04,stone);
   box(l/2,h-2.05,l,4.2,-recess/2,recess,stone);
   box(i===6?.94:l-.94,h/2,.27,h,.88,.12,joint);
   for(let j=1;j<17;j++)pane(u,j*3.25,margin,.055,.87,joint);
  }
  for(let j=0;j<cols;j++){
   const u=start+(j+.5)*bay;
   box(u-bay/2+.11,h/2,.27,h-8,.18-recess,.42,fins);
   if(front)box(u-bay/2+.11,2.2,.24,4.4,.15,.33,fins);
   if(!front)pane(u,h/2,bay-.15,h-1,.035,shade);
   for(let k=0;k<16;k++){
    const v=3.1+k*3.2,depth=k===0?0:-recess;
    pane(u,v,bay-.34,1.36,.087+depth,glass[(j*19+k*7+i)%4]);
    pane(u,v-.57,bay-.34,.09,.11+depth,fins);
    if((j+7*k+i)%13===0)box(u,v-1.08,.82,.48,.22+depth,.38,joint);
   }
  }
  if(front)box(l/2,4.55,l,.42,.68,1.45,stone);
  return;
 }
 // SCB: stepped glass screen turns across the short diagonal face.
 const base=5.4,top=h-3.1,bays=Math.max(5,Math.round(l/2.1)),bay=l/bays;
 box(l/2,h-1.49,l,3.2,.14,.36,stone);
 for(let j=0;j<bays;j++){
  const u=(j+.5)*bay;
  const rows=i===2?Math.max(1,12-Math.floor(j*15/bays)):front?12:10;
  const pitch=(top-base)/12;
  if(i===2&&rows<12){
   const gap=(12-rows)*pitch;
   box(u,top-gap/2,bay,gap,.08,.23,stone);
   if(j%2)pane(u,top-gap/2,.79,gap-.2,.22,glass[0]);
  }
  for(let k=0;k<rows;k++){
   pane(u,base+(k+.5)*pitch,bay-.064,pitch-.069,.235,glass[k>8?((j*7+k)%6===1?1:2):k<3?((j+k)%5===0?0:3):(j%7<2?0:1)]);
  }
  box(u,h-1.45,.038,3,.328,.04,joint);
 }
 if(!front)return;
 if(i===1&&typeof document!=='undefined'){
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=128;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#ded1bb';ctx.fillRect(0,0,1024,128);
  ctx.fillStyle='#302c2c';ctx.font='bold 86px Arial';ctx.textAlign='center';
  ctx.fillText('SCB Cameroun',512,95);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  pane(l/2,5.25,10,1.25,.65,new T.MeshStandardMaterial({map,roughness:.8,side:T.DoubleSide}));
 }
 const count=Math.round(l/5.3),span=l/count;
 for(let j=0;j<count;j++){
  const u=(j+.5)*span;
  pane(u,1.55,span-.37,3,.11,glass[j%2]);
  box(u,1.53,.1,3,.19,.11,fins);
  box(u,3.02,span-.32,.11,.13,.11,fins);
  box(u-span/2+.16,2.1,.36,4.2,.28,.59,stone);
  const w=span/2;
  const shape=new T.Shape();
  shape.moveTo(-w,3.12);shape.lineTo(-w,5.48);shape.lineTo(w,5.48);shape.lineTo(w,3.12);
  shape.lineTo(w*.44,4.11);shape.lineTo(0,4.57);shape.lineTo(-w*.44,4.11);shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth:.53,bevelEnabled:false});
  const [x,z]=at(u,.018);g.rotateY(angle+(out<0?Math.PI:0));g.translate(x,y,z);add(g,stone,x,z);
 }
}
