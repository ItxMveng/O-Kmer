import * as T from 'three';
import {RESIDENCE_IDS} from './poste-residences.js';

const X=298.9,Z=31.3,angle=.319,A=5.1,B=10.6,H=7.65,c=Math.cos(angle),s=Math.sin(angle);
const contains=w=>RESIDENCE_IDS.every(id=>w.buildings.some(b=>String(b.id)===id));
export const annexXZ=(u,v)=>[X+u*c+v*s,Z-u*s+v*c];
export function residenceAnnexPlan(world){
 if(!contains(world)||!world.roadSegments.some(r=>String(r.id)==='613790631'))return null;
 const heights=[];
 for(let i=0;i<=12;i++)for(let j=0;j<=16;j++){
  const [x,z]=annexXZ((2*i/12-1)*(A+.22),(2*j/16-1)*(B+.22));
  if(world.roadSurfaceAt(x,z)||world.surfaceAt(x,z)||world.blocked(x,z,.35))return null;
  heights.push(world.surfaceY(x,z));
 }
 const entranceY=world.surfaceY(...annexXZ(0,B));
 return {baseY:Math.min(...heights)-.25,entranceY,roofY:Math.max(...heights)+H,
  blocked:(x,z,r=.35)=>Math.abs((x-X)*c-(z-Z)*s)<A+r&&Math.abs((x-X)*s+(z-Z)*c)<B+r};
}
function ashlar(){
 const cv=document.createElement('canvas');cv.width=256;cv.height=128;
 const g=cv.getContext('2d');g.fillStyle='#a8947e';g.fillRect(0,0,256,128);
 const stone=['#c9b297','#cbb69d','#c3ad92','#c5af97','#cdb9a2'];
 for(let j=0;j<4;j++)for(let i=-1;i<4;i++){
  const x=i*64+(j%2)*32;
  g.fillStyle=stone[((i+1)*7+j*3)%stone.length];g.fillRect(x+.6,j*32+.6,62.8,30.8);
  g.fillStyle='#d1bea6';g.fillRect(x+.8,j*32+1,62,.8);
 }
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;return map;
}
export function addResidenceAnnex(scene,world,enabled=true){
 const p=residenceAnnexPlan(world);
 if(!p||!enabled)return p;
 const root=new T.Group();root.name='Résidences – annexe est de 2022';root.position.set(X,p.baseY,Z);root.rotation.y=angle;
 const tex=ashlar(), stone=new T.MeshStandardMaterial({map:tex,roughness:.91});
 const mat=(color,roughness=.88)=>new T.MeshStandardMaterial({color,roughness});
 const roof=mat('#d1c6ae'),cap=mat('#b9a183'),red=mat('#643229'),glass=mat('#282d2c',.48),frame=mat('#796c5c'),steel=mat('#4b4640');
 const shellH=p.roofY-p.baseY;
 function box(mat,x,y,z,w,h,d){
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);
  m.position.set(x,y,z);m.receiveShadow=true;root.add(m);return m;
 }
 const body=box([stone,stone,roof,roof,stone,stone],0,shellH/2,0,A*2,shellH,B*2);
 const uv=body.geometry.getAttribute('uv');
 for(const [side,width] of [[0,2*B],[1,2*B],[4,2*A],[5,2*A]])
  for(let i=side*4;i<side*4+4;i++)uv.setXY(i,uv.getX(i)*width/3.2,uv.getY(i)*shellH/1.82);
 body.castShadow=true;
 for(const z of [-B+.105,B-.105])box(cap,0,shellH+.16,z,A*2,.32,.21);
 for(const x of [-A+.105,A-.105])box(cap,x,shellH+.16,0,.21,.32,B*2-.42);
 const doorBase=p.entranceY-p.baseY;
 for(const x of [-1.6,-.14]){
  box(frame,x,doorBase+1.12,B+.024,1.05,2.24,.058);
  box(red,x,doorBase+1.086,B+.054,.88,2.16,.045);
  box(steel,x+.24,doorBase+1.08,B+.081,.048,.29,.03);
 }
 box(steel,-.88,doorBase+2.84,B+.36,3.8,.12,.76);
 const sideFacingCourt=-A-.027;
 for(const [v,h] of [[-5.8,4.35],[-.65,4.45],[3.1,2],[6.58,2.18]]){
  box(frame,sideFacingCourt,doorBase+h,v,.065,1.13,.97);
  box(glass,sideFacingCourt-.045,doorBase+h,v,.031,.96,.80);
  box(steel,sideFacingCourt-.063,doorBase+h,v,.020,.96,.036);
 }
 scene.add(root);return p;
}

export function residenceAnnexCamera(world,wide){
 if(!contains(world))return null;
 if(wide)return {x:301,z:103,eye:24,targetX:284,targetZ:47,rise:3,fov:57,minAspect:4/3};
 for(const [x,z] of [[303,67],[301,65],[300,68]]){
  if(!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.45))
   return {x,z,eye:1.75,targetX:X,targetZ:38,rise:4.7,fov:59,minAspect:4/3};
 }
 return null;
}
