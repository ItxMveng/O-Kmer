import {BLUE_BILLBOARD} from './poste-context.js';
import * as T from 'three';
import {pilotRoadside,POSTE_PILOT} from './poste-pilot.js';

const copy=[
 {x:-72,z:-105,w:27,h:6,y:6.1,name:'YAOUNDÉ',line:'LA VILLE À VIVRE',color:'#28485e',ink:'#eee1ad',angle:1.75},
 {x:-69,z:-126,w:9,h:4.7,y:5.2,name:'MOBILITÉ',line:'TOUS EN ROUTE',color:'#42613b',ink:'#e9d454',angle:1.74},
 {x:23,z:-149,w:5.8,h:3.1,y:4.8,name:'À TABLE',line:'SAVEURS DU QUARTIER',color:'#974f30',ink:'#f7e6be',angle:1.94}
];
const signals=[[-53,-66],[45,-74],[48,-126],[-5,-140]];
export function detailSignalPhase(t,opposed=false){
 const step=((t%27)+27+(opposed?13:0))%27;
 return step<10?2:step<12?1:0;
}
export function posteHorizonHeight(b,x,z){
 if(!b||b.tags?.name||b.tags?.height||b.tags?.['building:levels']||
    ['roof','hut','shed','garage','garages','kiosk'].includes(b.tags?.building)||
    x< -570||x> -208||z< -300||z>155)return null;
 const n=Number(b.id);
 if(!Number.isFinite(n))return null;
 const rangeX=Math.max(...b.points.map(p=>p[0]))-Math.min(...b.points.map(p=>p[0]));
 const rangeZ=Math.max(...b.points.map(p=>p[1]))-Math.min(...b.points.map(p=>p[1]));
 if(rangeX*rangeZ<74)return null;
 const floors=2+Math.abs(n)%3+(rangeX*rangeZ>480&&n%4===0?1:0);
 return 2.92*floors+.52;
}
const MEDIA_ROAD='1240405040';
const MEDIA_ANCHOR=Object.freeze([-72,-124]);
export function planCamtelMedia(world,occupied=[]) {
 // Photo from the place: the pylon is in front of the Camtel/CAA gap.
 // The camera is not surveyed: keep the estimate on the building-side verge.
 const p=pilotRoadside(world,MEDIA_ANCHOR,{roadId:MEDIA_ROAD,maxDistance:10,blocked:(x,z)=>{
  if(z<.88*x-71)return true;
  return [-.8,0,.8].some(dx=>[-.65,0,.65].some(dz=>
   world.roadSurfaceAt(x+dx,z+dz)||world.blocked(x+dx,z+dz,.26)||
   world.surfaceAt?.(x+dx,z+dz)?.sidewalk||
   occupied.some(q=>Math.hypot(x+dx-q.x,z+dz-q.z)<2.7)));
 }});
 return p?{...p,angle:1.55,width:7.25,height:4.72,screenY:7.01}:null;
}

export function addPosteDetails(scene,world,protectedSites=[],blue=false,wallBlue=false,mediaEnabled=true){
 const group=new T.Group();scene.add(group);
 const body=new T.MeshStandardMaterial({color:'#3b403d',roughness:.88});
 const edge=new T.MeshStandardMaterial({color:'#222b28',roughness:.69});
 const metal=new T.MeshStandardMaterial({color:'#696d62',roughness:.8});
 const cube=new T.BoxGeometry(1,1,1);
 function box(root,x,y,z,w,h,d,m=body){const q=new T.Mesh(cube,m);q.position.set(x,y,z);q.scale.set(w,h,d);root.add(q);return q;}
 const placements=[],lights=[];let blueVisible=wallBlue,media=false;
 const away=(x,z,r=1.8)=>!protectedSites.some(p=>Math.hypot(p.x-x,p.z-z)<r);
 for(const [i,previous] of copy.entries()){
  if(i===0&&wallBlue)continue;
  if(i===1&&wallBlue&&mediaEnabled){
   const b=planCamtelMedia(world,[...protectedSites,...placements]);
   if(b){
    const g=new T.Group();g.name='Poste Centrale – écran sur colonne et affiche verticale';g.position.set(b.x,world.surfaceY(b.x,b.z),b.z);g.rotation.y=b.angle;
    group.add(g);
    const steel=new T.MeshStandardMaterial({color:'#899196',roughness:.72});
    const joint=new T.MeshStandardMaterial({color:'#44525b',roughness:.91});
    const dark=new T.MeshStandardMaterial({color:'#333739',roughness:.82});
    box(g,.18,.39,-.07,1.58,.78,1.13,joint);
    const stem=b.screenY-b.height*.5+.15;
    box(g,.18,stem/2,-.07,1.35,stem,.99,steel);
    for(let j=1;j<=8;j++)box(g,.18,.50+.49*j,-.07,1.369,.025,1.01,joint);
    box(g,.18,b.screenY,-.12,b.width,b.height,.41,steel);
    box(g,.18,b.screenY,.113,b.width-.17,b.height-.18,.06,dark);
    box(g,.18,b.screenY,-.333,b.width-.13,b.height-.15,.035,dark);
    // Angled companion face, with an original graphic rather than a copied ad.
    const wing=new T.Group();wing.position.set(-b.width*.40,b.screenY,.37);wing.rotation.y=-.23;g.add(wing);
    box(wing,0,0,0,1.72,b.height-.10,.14,steel);
    const c=document.createElement('canvas');c.width=128;c.height=384;
    const ctx=c.getContext('2d');ctx.fillStyle='#496346';ctx.fillRect(0,0,128,384);
    ctx.strokeStyle='#e3d873';ctx.lineWidth=4;ctx.strokeRect(7,7,114,370);
    ctx.fillStyle='#e4cf58';ctx.fillRect(16,54,93,15);ctx.fillRect(25,77,77,9);
    ctx.fillStyle='#d2d7a3';ctx.fillRect(28,114,71,7);ctx.fillRect(19,128,91,7);ctx.fillRect(28,142,71,7);
    ctx.fillStyle='#8da868';ctx.beginPath();ctx.arc(64,239,37,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#d4ce86';ctx.fillRect(53,216,22,44);ctx.fillRect(42,227,44,22);
    ctx.fillStyle='#e1d37d';ctx.fillRect(29,313,72,8);ctx.fillRect(19,329,90,8);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
    const face=new T.Mesh(new T.PlaneGeometry(1.57,b.height-.22),new T.MeshStandardMaterial({map,roughness:.94}));face.position.z=.078;wing.add(face);
    placements.push(b);media=b;continue;
   }
  }
  const s=i===0&&blue?BLUE_BILLBOARD:previous;
  // The posts must stand on a clear verge; elevated sign faces may overhang.
  const p=pilotRoadside(world,[s.x,s.z],{blocked:(x,z)=>!away(x,z,3)||placements.some(q=>Math.hypot(q.x-x,q.z-z)<8),maxDistance:23});
  if(!p)continue;
  const root=new T.Group();root.position.set(p.x,world.surfaceY(p.x,p.z),p.z);root.rotation.y=s.angle;group.add(root);
  for(const a of [-.3,.3]){
   const localX=s.w*a, px=p.x+localX*Math.cos(s.angle),pz=p.z-localX*Math.sin(s.angle);
   // Do not install a second support in a lane or building.
   if(!world.roadSurfaceAt(px,pz)&&!world.blocked(px,pz,.2)&&away(px,pz,2))box(root,localX,s.y*.36,-.22,.21,s.y*.72,.20,metal);
  }
  box(root,0,s.y*.40,-.28,.22,s.y*.8,.26);
  box(root,0,s.y,-.086,s.w+.3,s.h+.3,.23,edge);
  const c=document.createElement('canvas');c.width=768;c.height=256;
  const ctx=c.getContext('2d');ctx.fillStyle=s.color;ctx.fillRect(0,0,768,256);
  if(i===0){
   ctx.fillStyle='#566c75';ctx.beginPath();ctx.moveTo(0,256);ctx.lineTo(0,0);ctx.lineTo(416,0);ctx.lineTo(259,256);ctx.fill();
   for(let j=0;j<6;j++){
    ctx.fillStyle=['#7b8b8b','#677876','#88918a'][j%3];
    ctx.beginPath();ctx.moveTo(10+j*47,256);ctx.lineTo(49+j*54,163-j*9);ctx.lineTo(132+j*41,256);ctx.fill();
   }
  }
  ctx.strokeStyle=s.ink;ctx.lineWidth=3;ctx.strokeRect(17,17,734,222);
  ctx.fillStyle=s.ink;ctx.textAlign='center';ctx.textBaseline='middle';
  if(i===0&&blue){
   ctx.font='italic bold 75px sans-serif';ctx.fillText(s.name,500,91,460);
   ctx.font='italic bold 93px sans-serif';ctx.fillText(s.line,500,177,485);
   ctx.fillStyle='#ffcb51';ctx.beginPath();ctx.arc(181,113,36,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#172c52';ctx.beginPath();ctx.arc(193,103,34,0,Math.PI*2);ctx.fill();
  }else{
   ctx.font='bold 86px sans-serif';ctx.fillText(s.name,i===0?498:384,103,i===0?494:685);
   ctx.font='bold 28px sans-serif';ctx.fillText(s.line,i===0?498:384,177,i===0?494:685);
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  const face=new T.Mesh(new T.PlaneGeometry(s.w,s.h),new T.MeshStandardMaterial({map:tex,roughness:.92}));
  face.position.y=s.y;face.position.z=.044;root.add(face);placements.push(p);if(i===0&&blue)blueVisible=true;
 }
 const lensGeo=new T.CircleGeometry(.17,16);
 for(const [i,target] of signals.entries()){
  const p=pilotRoadside(world,target,{roadId:POSTE_PILOT.roundabout,blocked:(x,z)=>!away(x,z,2.4)||
    placements.some(q=>Math.hypot(x-q.x,z-q.z)<3),maxDistance:18});
  if(!p)continue;
  const root=new T.Group();root.position.set(p.x,world.surfaceY(p.x,p.z),p.z);
  root.rotation.y=Math.atan2(65-p.x,-102-p.z);
  group.add(root);
  box(root,0,1.77,0,.14,3.54,.15,metal);
  box(root,.20,3.52,0,.60,.10,.10,body);
  box(root,.43,3.54,0,.52,1.36,.42,edge);
  const lenses=[];
  for(const [j,color] of ['#fb3f28','#ffaa2b','#48e989'].entries()){
   const m=new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:0,roughness:.58});
   const q=new T.Mesh(lensGeo,m);q.position.set(.43,3.97-j*.42,.219);root.add(q);lenses.push(m);
   box(root,.43,4.14-j*.42,.25,.36,.065,.30,edge);
  }
  lights.push({i,lenses});placements.push(p);
 }
 return {billboards:placements.length-lights.length,blue:blueVisible,lights:lights.length,media,update(t){
  for(const {i,lenses} of lights){
   const active=detailSignalPhase(t,i%2===1);
   lenses.forEach((m,k)=>{m.emissiveIntensity=k===active?1.72:0;m.color.set(k===active?['#fc452e','#fcb72c','#49dc76'][k]:['#411b17','#453217','#173b2b'][k]);});
  }
 }};
}
