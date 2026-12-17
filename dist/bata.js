import * as T from 'three';
import {insidePolygon,segmentDistance} from './world-math.js';

// OSM carriageways are digitised in opposite directions, each outer kerb is on the right.
export const bataWays=new Set(['678590687','35897066','1339509592','35897068']);
const origin4=[11.521732,3.887163];
export const bataZ=(z,origin)=>z+(origin4[1]-origin[1])*111320;
export const jamotZ=(z,origin)=>z+(3.894565-origin[1])*111320;
const shops=new Map([
 ['218797809',['Pharmacie La Concorde','#147255']],
 ['762838750',['Quincaillerie Générale de la Paix','#8e3523']],
 ['762834735',['Les Fleurettes','#385e91']],
 ['762834608',['Oscar Matelas','#1c5386']],
 ['762193079',['Bill Beauty','#843853']],
 ['192688672',['Oumbe','#bf5d23']],
 ['192694969',['Centre de santé Tehak Helen','#2a755e']],
 ['192696124',['Masque Hôtel','#874932']],
 ['219466493',['Salle du Royaume','#76674e']],
 ['192695673',['Printemps','#934224']],
 ['192694066',['CAMTEL Jamot','#14629b']],
 ['410521891',['NIKI Nlongkak','#b63223']],
 ['583726272',['Kia Motors','#343739']],
 ['410521890',['1st Trust','#244973']],
 ['193961644',['CPAC / CEMAC','#245857']],
 ['193961319',['Parapharmacie des Nations','#28704e']],
 ['410523813',['MRS','#1c5791']],
 ['193961654',['Poste de police','#36577e']],
 ['410525323',['Le BEST','#824234']]
]);
// Baked sky, opposite roof line and interior blinds. No extra render pass on mobile.
function glazing(variant){
 if(typeof document==='undefined')return new T.MeshStandardMaterial({color:'#536975'});
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;
 const c=canvas.getContext('2d'),sky=c.createLinearGradient(0,0,0,256);
 sky.addColorStop(0,'#506976');sky.addColorStop(.4,'#9bafb4');
 sky.addColorStop(.68,'#526169');sky.addColorStop(1,'#243339');
 c.fillStyle=sky;c.fillRect(0,0,256,256);
 for(let i=0;i<6;i++){
  const y=95+Math.sin(variant*5+i*7)*23;
  c.fillStyle='rgba(25,36,39,.33)';c.fillRect(44*i,y,44,210-y);
  c.fillStyle='rgba(228,211,175,.22)';
  for(let j=0;j<2;j++)c.fillRect(44*i+5+j*18,y+9,11,17);
 }
 c.fillStyle='rgba(11,21,24,.34)';c.fillRect(0,184,256,72);
 if(variant===1){
  for(let i=0;i<16;i++){
   c.fillStyle='rgba(231,212,177,.29)';c.fillRect(0,i*6,256,4);
  }
 }else{
  c.fillStyle='rgba(230,225,199,.25)';c.fillRect(28,27,64,3);c.fillRect(157,27,64,3);
 }
 const sheen=c.createLinearGradient(0,0,256,52);
 sheen.addColorStop(0,'rgba(215,239,250,0)');sheen.addColorStop(.46,'rgba(215,239,250,.13)');
 sheen.addColorStop(.47,'rgba(215,239,250,0)');sheen.addColorStop(1,'rgba(4,17,25,.22)');
 c.fillStyle=sheen;c.fillRect(0,0,256,256);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 return new T.MeshBasicMaterial({map,side:T.DoubleSide});
}
export function bataFronts(roads,origin){
 const legs=roads.filter(r=>bataWays.has(r.id));
 if(!legs.length)return ()=>null;
 // Spatial bins avoid testing every wall in the tile against the whole avenue.
 const grid=new Map();
 for(const r of legs){
  const [x,z]=r.a,[u,v]=r.b;
  for(let i=Math.floor((Math.min(x,u)-65)/64);i<=Math.floor((Math.max(x,u)+65)/64);i++)
   for(let j=Math.floor((Math.min(z,v)-65)/64);j<=Math.floor((Math.max(z,v)+65)/64);j++){
    const key=i+','+j;if(!grid.has(key))grid.set(key,[]);grid.get(key).push(r);
   }
 }
 const paints=new Map(),glass=[glazing(0),glazing(1)];
 function paint(color,title){
  const key=title||color;
  if(paints.has(key))return paints.get(key);
  let map=null;
  if(title&&typeof document!=='undefined'){
   const c=document.createElement('canvas');c.width=1024;c.height=124;
   const ctx=c.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,1024,124);
   ctx.font='bold 88px Arial';ctx.textAlign='center';ctx.fillStyle='#fffae9';
   ctx.fillText(title,512,94,964);
   map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  }
  const m=new T.MeshStandardMaterial({color:map?'white':color,map,roughness:.79});
  paints.set(key,m);return m;
 }
 return b=>{
  const id=String(b.id),shop=shops.get(id),p=b.points;
  if(b.tags.building==='roof'||b.tags.building==='hangar')return null;
  let best=Infinity,face=-1;
  for(let i=0;i<p.length-1;i++){
   const [ax,az]=p[i],[bx,bz]=p[i+1],x=(ax+bx)/2,z=(az+bz)/2;
   const nearby=grid.get(Math.floor(x/64)+','+Math.floor(z/64));
   if(!nearby||bataZ(z,origin)>332||jamotZ(z,origin)< -517)continue;
   const len=Math.hypot(ax-bx,az-bz);if(len<3.6||len>65)continue;
   let nx=(az-bz)/len,nz=(bx-ax)/len;
   if(insidePolygon(x+nx*.12,z+nz*.12,p)){nx=-nx;nz=-nz;}
   for(const r of nearby){
    const d=segmentDistance(x,z,r.a,r.b)-r.width/2;
    if(d<1.6||d>(shop?54:24))continue;
    const gain=d+r.width/2-segmentDistance(x+nx,z+nz,r.a,r.b);
    if(gain<.56)continue;
    const score=d-7*gain-.28*len;
    if(score<best){best=score;face=i;}
   }
  }
  if(face<0)return null;
  const seed=Number(id)||0;
  const color=shop?.[1]||['#806244','#8b4937','#437060','#3f6074','#aa7133'][seed%5];
  const jamot=jamotZ(p[face][1],origin)<320;
  return {face,seed,glass,jamot,hotel:id==='192696124',plaster:paint('#dec6a3'),accent:paint(color),sign:shop&&paint(color,shop[0]),title:shop?.[0]};
 };
}

export function bataFacade(b,front,{rect,panel,materials:m,angle,out,len}){
 const {face,seed,accent,sign}=front,[x,z]=b.points[face],nx=Math.sin(angle),nz=Math.cos(angle);
 const at=(u,d)=>[x+nz*u+nx*out*d,z-nx*u+nz*out*d];
 const box=(u,y,w,h,d,depth,mat)=>{
  const [a,c]=at(u,d);rect(w,h,depth,a,b.baseY+y,c,mat,angle);
 };
 const pane=(u,y,w,h,d,mat)=>{
  const [a,c]=at(u,0);panel(w,h,a,b.baseY+y,c,mat,angle,nx,nz,out,d);
 };
 const n=Math.max(1,Math.round(len/3.65)),w=len/n,door=Math.floor(n/2);
 const [ex,ez]=at(w*(door+.5),0);
 b.entry={x:ex,z:ez,nx:nx*out,nz:nz*out};
 const top=Math.min(2.62,b.h-.47);
 if(front.jamot){
  // Rainwater downpipe and collars on the sheltered end of the shop.
  const u=seed%2?.13:len-.13;
  box(u,b.h/2,.085,b.h,.23,.095,m.concrete);
  for(let y=.4;y<b.h;y+=2.6)box(u,y,.122,.075,.23,.135,m.window);
  if(!sign&&seed%3===0)for(let k=0;k<Math.floor(len/.42);k++){
   const t=(k+.5)*.42;
   box(t,top+.15,.42,.29,1.35,.055,k%2?front.plaster:accent);
  }
 }
 box(len/2,.095,len,.19,.2,.53,m.concrete);
 for(let i=0;i<n;i++){
  const u=w*(i+.5),closed=!sign&&i!==door&&(seed+i)%3===0;
  box(i*w+.09,top/2,.18,top,.11,.26,m.frame);
  pane(u,top*.49,w-.28,top-.12,.04,m.frame);
  pane(u,top*.49,w-.42,top-.26,.066,closed?m.shutter:front.glass[0]);
  if(closed){
   for(let j=1;j<12;j++)pane(u,top*j/12,w-.46,.024,.085,m.concrete);
  }else{
   for(const k of [-1,1])box(u+k*w*.17,top*.49,.052,top-.2,.096,.075,m.frame);
   pane(u,top*.81,w-.36,.07,.131,m.frame);
   if(i===door)box(u+.12,1.08,.04,.48,.16,.07,m.concrete);
   else box(u,.29,w-.25,.43,.09,.22,accent);
  }
  for(let level=1;level*3+2.55<b.h;level++){
   const y=level*3+1.66;
   if(front.hotel||front.jamot&&seed%5===1){
    const cladding=i%2?front.plaster:accent;
    pane(u,y-.13,w-.025,3,.026,cladding);
    box(i*w+.05,y-.12,.1,3,.085,.14,cladding);
   }
   pane(u,y,w*.72,1.65,.045,m.frame);
   pane(u,y,w*.68,1.48,.065,front.glass[(i+seed+level)%2]);
   for(const s of [-1,1])pane(u+s*w*.117,y,.061,1.5,.09,m.frame);
   box(u,y+.91,w*.81,.095,.34,.77,m.concrete);
   if(front.jamot&&(front.hotel||(i+seed)%3===1)){
    // Wall mounted condenser below the sill.
    const v=y-1.10;
    box(u,v,.85,.51,.245,.44,front.plaster);
    pane(u-.09,v,.47,.397,.47,m.window);
    for(let k=-2;k<=2;k++)pane(u-.09,v+k*.069,.47,.019,.485,m.concrete);
    pane(u+.255,v+.08,.13,.06,.47,accent);
   }
   if(seed%2===0&&!front.hotel){
    box(u,y-1.22,w,.15,.46,1,m.concrete);
    box(u,y-.29,w,.06,.93,.06,accent);
    for(let k=0;k<9;k++)box(u+w*(k/9-.5),y-.74,.033,.91,.93,.038,m.window);
   }else box(u,y-.84,w*.78,.125,.18,.41,m.frame);
  }
 }
 const height=Math.min(.91,b.h-top+.13);
 box(len/2,top+.035,len+.18,.155,.64,1.35,m.concrete);
 box(len/2,top+.16,len+.18,.27,1.27,.12,accent);
 if(sign){
  const sw=Math.min(len-.18,Math.max(4,front.title.length*.46));
  const sy=front.hotel?b.h-.39:top+.32;
  const depth=front.hotel?.21:1.29;
  box(len/2,sy,sw+.1,height+.06,depth,.17,accent);
  pane(len/2,sy,sw,height,depth+.1,sign);
 }
 box(len/2,b.h+.12,len+.12,.26,.08,.28,m.concrete);
}
