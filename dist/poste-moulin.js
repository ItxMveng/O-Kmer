import * as T from 'three';
import {addMoulinPlant} from './poste-moulin-planting.js';

export const MOULIN_GREEN='#91ac3d';
export function moulinFacadePlan(width=17.4){
 const scale=width/17.4;
 const fit=(x,w)=>({x:x*scale,w:w*scale});
 return {
  width,
  signs:[{...fit(-5.3,6.45),role:'bread'},{...fit(.56,5.08),role:'name'},{...fit(6.08,5.02),role:'tea'}],
  glass:[fit(-6.43,3.8),fit(-2.51,3.8),fit(1.38,3.12),fit(4.29,2.52),fit(7.08,2.43)],
  door:fit(1.38,1.92),
  planters:[-6.9,-4.75,-1.7,3.1,5.45,7.3].map(x=>x*scale)
 };
}
function card(width,height,draw){
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=256;
 const c=canvas.getContext('2d');draw(c);
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 return new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshStandardMaterial({map:tex,transparent:true,alphaTest:.02,roughness:.7,depthWrite:true}));
}
function pastry(c,x,y,scale){
 c.save();c.translate(x,y);c.scale(scale,scale);
 for(let i=0;i<7;i++){
  const t=(i-3)/3;c.fillStyle=['#a45f35','#c98949','#d7a262'][i%3];
  c.beginPath();c.ellipse(t*24,Math.abs(t)*11,13-Math.abs(t)*4,19-Math.abs(t)*4,t*.65,0,Math.PI*2);c.fill();
 }
 c.restore();
}
const WINDOW_MENU=['SANDWICHS','PÂTISSERIES','PAINS','QUICHES','SORBETS','VIENNOISERIES','GÂTEAUX','PIZZAS','JUS DE FRUITS FRAIS','SALON DE RESTAURATION'];
function windowLettering(c,bay){
 c.fillStyle='#deded2';c.textBaseline='middle';
 for(let row=0;row<8;row++){
  for(let col=0;col<2;col++){
   const index=row*2+col, size=[37,23,46,26,30][(index+bay)%5];
   c.font='bold '+size+'px sans-serif';c.textAlign=col?'left':'right';
   c.globalAlpha=[.53,.39,.61][(index+bay)%3];
   c.fillText(WINDOW_MENU[(index*3+bay*2)%WINDOW_MENU.length],col?399:369,26+row*30,344);
  }
 }
}
function doorDecal(c){
 c.fillStyle='#eee8db';c.beginPath();c.arc(218,128,100,0,Math.PI*2);c.fill();
 c.strokeStyle='#b13a32';c.lineWidth=19;c.beginPath();c.arc(218,128,86,0,Math.PI*2);c.stroke();
 c.fillStyle='#3d3b36';c.fillRect(158,116,104,15);c.fillStyle='#c39762';c.fillRect(250,116,16,15);
 c.beginPath();c.moveTo(167,67);c.lineTo(269,187);c.stroke();
 c.fillStyle='#c8a47a';c.fillRect(373,42,303,172);c.fillStyle='#513e31';c.textAlign='center';
 c.font='bold 62px sans-serif';c.fillText('BIENVENUE',524,142,252);
}
export function addMoulinFront(g,box,mat,world,entry,apron,plan=moulinFacadePlan(),detail=true,plantDetail=true,edge=false){
 const black=mat('#383332'),frames=mat('#c5c6b8'),green=mat(MOULIN_GREEN);
 const glass=new T.MeshStandardMaterial({color:'#394a47',roughness:.25,metalness:.34});
 const lower=mat('#292b28');
 box(g,0,2.10,.13,plan.width+.15,4.20,.14,green);
 box(g,0,4.38,.22,plan.width+.23,.30,.39,black);
 box(g,0,.16,.29,plan.width+.13,.25,.23,lower);
 if(detail){
  // The fascia projects from the wall; its green lintels bracket the dark central portal.
  box(g,0,4.27,.44,plan.width+.23,.285,.62,black);
  const [bread,name,tea]=plan.signs;
  for(const p of [bread,tea])box(g,p.x,2.95,.36,p.w+.04,.41,.42,green);
  const dark=mat('#3b2e2a');
  box(g,name.x,2.93,.40,name.w+.12,.43,.48,dark);
  for(const u of [-1,1])box(g,name.x+u*(name.w/2+.065),1.57,.45,.18,2.91,.37,dark);
 }
 for(const [bay,p] of plan.glass.entries()){
  const end=edge&&bay===plan.glass.length-1;
  const q=end?{x:p.x-.56,w:p.w-1.10}:p;
  box(g,q.x,1.57,.235,q.w,2.63,.105,frames);
  box(g,q.x,1.57,.295,q.w-.15,2.48,.055,glass);
  box(g,q.x,1.52,.329,.046,2.54,.02,frames);
  box(g,q.x,.92,.335,q.w-.13,.046,.026,black);
  const words=card(q.w-.26,1.63,c=>{
   if(detail){windowLettering(c,bay);return;}
   c.fillStyle='#deded2';c.globalAlpha=.72;c.textAlign='center';c.textBaseline='middle';
   for(const [i,t] of ['VIENNOISERIES  •  PAINS','QUICHES  ·  SANDWICHS','GÂTEAUX  •  PIZZAS','SORBETS  ·  JUS FRAIS'].entries()){
    c.font='bold '+(i===1?52:39)+'px sans-serif';c.fillText(t,384,52+i*53,700);
   }
  });
  words.position.set(q.x,detail?1.05:1.22,.353);g.add(words);
 }
 const doorway=plan.door;
 box(g,doorway.x,1.63,.372,doorway.w,2.64,.075,frames);
 box(g,doorway.x,1.65,.419,doorway.w-.14,2.49,.045,glass);
 box(g,doorway.x,1.64,.456,.06,2.50,.033,frames);
 for(const u of [-.16,.16])box(g,doorway.x+u,1.26,.49,.038,.30,.035,frames);
 if(detail){
  for(const leaf of [-1,1]){
   const ox=doorway.x+leaf*doorway.w/4;
   const print=card(doorway.w*.42,1.45,c=>windowLettering(c,3+leaf));
   print.position.set(ox,1.05,.447);g.add(print);
  }
  const decal=card(.61,.20,doorDecal);
  decal.position.set(doorway.x-doorway.w*.24,1.93,.451);g.add(decal);
 }
 for(const p of plan.signs){
  box(g,p.x,3.63,.257,p.w+.04,1.21,.17,black);
  const sign=card(p.w-.10,1.10,c=>{
   c.fillStyle=p.role==='name'?'#ad593d':'#292926';c.fillRect(0,0,768,256);
   c.strokeStyle=p.role==='name'?'#d29673':'#777164';c.lineWidth=5;c.strokeRect(11,11,746,234);
   c.textAlign='center';c.textBaseline='middle';
   if(p.role==='name'){
    c.fillStyle='#282725';c.font='bold 104px sans-serif';c.fillText('LE MOULIN',388,104,704);
    c.fillStyle='#e7e4da';c.fillText('LE MOULIN',382,97,704);
    if(detail){
     c.fillStyle='#302723';c.fillRect(350,167,385,57);
     c.fillStyle='#f0dfc8';c.font='bold 25px sans-serif';c.fillText('boulangerie · pâtisserie · salon de thé',542,196,370);
    }
    c.fillStyle='#e7e4da';c.font='bold 62px sans-serif';c.fillText('de FRANCE',detail?178:382,191,detail?300:700);
   }else if(edge&&p.role==='tea'){
    c.fillStyle='#986141';c.fillRect(22,25,120,204);
    for(let i=0;i<5;i++){c.fillStyle=['#a36b2b','#cf9f43','#6b7b3f'][i%3];c.beginPath();c.ellipse(70+(i%2)*26,60+i*26,36,23,-.3,0,Math.PI*2);c.fill();}
    c.fillStyle='#e6a14c';c.font='italic bold 75px Georgia';c.fillText('Jus naturels',345,90,390);
    c.font='italic 73px Georgia';c.fillText('Glaces',345,171,384);
    c.fillStyle='#e8ca55';c.fillRect(571,24,164,203);
    c.fillStyle='#39362a';c.font='bold 34px sans-serif';c.fillText('LIVRAISON',653,78,151);c.fillText('À DOMICILE',653,117,151);
    c.fillRect(583,138,140,38);c.fillStyle='#f6d85b';c.fillText('7 J / 7',653,159,122);
   }else{
    pastry(c,108,116,2.2);pastry(c,681,136,1.7);
    c.fillStyle='#e8a750';c.font='italic bold 77px Georgia';
    c.fillText(p.role==='bread'?'Boulangerie':'Pâtisserie',385,103,461);
    c.font='italic 49px Georgia';c.fillText(p.role==='bread'?'Pâtisserie':'Salon de thé',384,178,470);
   }
  });
  sign.position.set(p.x,3.63,.351);g.add(sign);
 }
 // Pots sit outside the window bays. Do not scatter them across the entrance.
 const planting=[],forms=[];
 const leafColors=['#647727','#86953e','#405c2e'];
 for(const [i,x] of plan.planters.entries()){
  const d=1.48+(i%2)*.24;
  const px=entry.x+entry.nz*x+entry.nx*d,pz=entry.z-entry.nx*x+entry.nz*d;
  if(world.roadSurfaceAt(px,pz)||world.blocked(px,pz,.47)||apron.site&&Math.hypot(px-apron.site.x,pz-apron.site.z)<1.07)continue;
  const y=world.surfaceY(px,pz)-g.position.y;
  if(plantDetail){
   forms.push(addMoulinPlant(g,mat,x,y,d,i));planting.push({x:px,z:pz});
   continue;
  }
  box(g,x,y+.235,d,.81,.45,.62,mat(i%2?'#55554c':'#5a493d'));
  box(g,x,y+.478,d,.76,.045,.58,mat('#513e30'));
  const verts=[[],[],[]];
  for(let f=0;f<10;f++){
   const yaw=f*2.400+i,dx=Math.cos(yaw),dz=Math.sin(yaw),reach=.36+(f%4)*.078,L=.58+(f%3)*.10;
   const a=[x,y+.47,d],m=[x+dx*reach*.52,y+.47+L,d+dz*reach*.52],
    end=[x+dx*reach,y+.56+L*.48,d+dz*reach],s=.055+(f%3)*.024;
   verts[f%3].push(...a,m[0]-dz*s,m[1],m[2]+dx*s,...end,...a,...end,m[0]+dz*s,m[1],m[2]-dx*s);
  }
  for(const [j,v] of verts.entries()){
   const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(v,3));geometry.computeVertexNormals();
   const mesh=new T.Mesh(geometry,mat(leafColors[j]));mesh.castShadow=true;g.add(mesh);
  }
  planting.push({x:px,z:pz});
 }
 return {signs:plan.signs.length,glass:plan.glass.length,planting,detail,forms,edge};
}
