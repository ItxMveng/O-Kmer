import * as T from 'three';
import {pilotRoadside} from './poste-pilot.js';

export const MERINA_ID='192838868';
export const MERINA_HEIGHT=16.95;
export const MERINA_EDGE=8;

export function merinaPlan(b){
 if(!b||String(b.id)!==MERINA_ID||b.points?.length!==17)return null;
 const a=b.points[MERINA_EDGE],end=b.points[MERINA_EDGE+1];
 const length=Math.hypot(end[0]-a[0],end[1]-a[1]);
 if(length<19||length>22)return null;
 return {points:b.points,height:MERINA_HEIGHT,front:MERINA_EDGE,length};
}

export function merinaFront(length,h=MERINA_HEIGHT){
 const face=[];
 const add=(mat,x,y,w,height,depth=.03)=>face.push({mat,x,y,w,h:height,depth});
 add('seams',length*.50,h*.50,length-.06,h-.06,.04);
 add('cap',length*.50,h-.79,length-.02,1.58,.22);
 // Five grouped stacks on the photographed wing, with five visible rows.
 for(const [i,t] of [.105,.307,.50,.686,.886].entries()){
  const x=length*t,w=i===2?2.16:2.33;
  add('trim',x,9.43,w,11.50,.09);
  add('trim',x,h-.79,w+.04,1.58,.27);
  for(let row=0;row<5;row++){
   const y=4.75+2.14*row;
   const cols=i===2?[-.71,.71]:[-.47,.47];
   for(const dx of cols){
    add('glass',x+dx,y,i===2?.37:.79,1.09,.12);
    add('vents',x+dx,y+.60,i===2?.37:.79,.39,.13);
   }
  }
 }
 add('portal',length*.69,1.94,2.77,3.88,.18);
 add('warmGlass',length*.69,1.45,1.97,2.53,.21);
 add('lobby',length*.26,1.37,length*.49,2.74,.17);
 add('awning',length*.26,3.08,length*.49,.36,.25);
 add('sign',length*.50,h+1.02,9.4,1.77,.16);
 return face;
}

export function merinaCamera(world){
 if(!world.buildings.some(b=>String(b.id)===MERINA_ID))return null;
 const targets=[[221,-48.9],[223,-53.25],[226,-51.8],[218,-49.0]];
 for(const [x,z] of targets)if(!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.60))
  return {x,z,eye:1.75,targetX:223.1,targetZ:-28.5,rise:7.8,fov:54,minAspect:4/3};
 const p=pilotRoadside(world,targets[0],{maxDistance:10});
 return p?{x:p.x,z:p.z,eye:1.75,targetX:223.1,targetZ:-28.5,rise:7.8,fov:54,minAspect:4/3}:null;
}

export function merinaMaterials(){
 const tex=(w,h,draw)=>{
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
 };
 const mat=(color,map=null,opts={})=>new T.MeshStandardMaterial({color,map,roughness:.79,...opts});
 const seams=tex(512,512,(g,w,h)=>{
  const colors=['#c5c6c2','#c9cbc9','#d6d5cf','#c0c2c2','#cbcbc6'];
  for(let j=0;j<12;j++)for(let i=0;i<16;i++){
   const x=i*w/16,y=j*h/12;g.fillStyle=colors[(i*13+j*23)%colors.length];
   g.fillRect(x+.60,y+.55,w/16-1.2,h/12-1.1);
  }
  g.globalCompositeOperation='destination-over';g.fillStyle='#777b7e';g.fillRect(0,0,w,h);
 });
 const curtains=tex(128,128,(g,w,h)=>{
  g.fillStyle='#52626b';g.fillRect(0,0,w,h);g.fillStyle='#a1aaa5';g.fillRect(4,4,w-8,h-8);
  for(let i=0;i<19;i++){g.fillStyle=i%2?'#bbc2bc':'#87959a';g.fillRect(7+i*6,7,3,111);}
  g.fillStyle='#6b7475';g.fillRect(0,9,w,3);g.fillRect(0,33,w,3);g.fillRect(0,113,w,4);
 });
 const vents=tex(64,64,(g,w,h)=>{
  g.fillStyle='#908a7d';g.fillRect(0,0,w,h);
  for(let i=5;i<h;i+=9){g.fillStyle='#555650';g.fillRect(4,i,w-8,3);}
 });
 const lobby=tex(512,128,(g,w,h)=>{
  g.fillStyle='#403832';g.fillRect(0,0,w,h);
  for(let i=0;i<7;i++){
   const x=4+i*73;g.fillStyle=i%2?'#6c4a31':'#8b6240';g.fillRect(x,5,69,106);
   g.fillStyle='#c39762';g.fillRect(x+5,9,59,18);g.fillStyle='#413e39';g.fillRect(x+5,35,59,41);
   g.fillStyle='#937557';g.fillRect(x+5,80,59,28);
  }
 });
 const sign=tex(1024,215,(g,w,h)=>{
  g.fillStyle='#efc852';g.strokeStyle='#6a4e21';g.lineWidth=7;g.textBaseline='middle';
  g.font='italic bold 150px Georgia, serif';g.strokeText('Mérina',36,109,640);g.fillText('Mérina',36,109,640);
  g.font='bold 79px Arial, sans-serif';g.strokeText('HOTEL',647,128,338);g.fillText('HOTEL',647,128,338);
 });
 return {shell:mat('#c5c3ba',null,{side:T.DoubleSide}),roof:mat('#717473'),
  seams:mat('#fff',seams),cap:mat('#cbc9bd'),trim:mat('#e2d3b9'),glass:mat('#cdd3d0',curtains),
  vents:mat('#ddd6c9',vents),portal:mat('#2a2b28'),warmGlass:mat('#8c684b',lobby),
  lobby:mat('#e7c8a9',lobby),awning:mat('#8c6b4d'),
  sign:new T.MeshStandardMaterial({map:sign,transparent:true,alphaTest:.5,roughness:.85,emissive:'#5c4514',emissiveIntensity:.3})};
}
