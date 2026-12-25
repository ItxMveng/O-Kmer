import {localStreets} from './okolo.js';
import {southwestSigns} from './southwest.js';
import {southeastSigns} from './southeast.js';
import {northwestSigns} from './northwest.js';
import {northeastSigns} from './northeast.js';
import {westSign} from './west-verges.js';
import {eastSigns} from './east.js';
import {southSigns} from './south.js';
import * as T from 'three';
import {etoudiZ,fontaineZ,emanaZ,onNorthRoute,tongoloWays,tongoloZ} from './tongolo.js';
import {insidePolygon,segmentDistance} from './world-math.js';

// OSM carriageways are digitised in opposite directions, each outer kerb is on the right.
export const bataWays=new Set([...tongoloWays,'678590687','35897066','1339509592','35897068']);
const origin4=[11.521732,3.887163];
export const bataZ=(z,origin)=>z+(origin4[1]-origin[1])*111320;
export const jamotZ=(z,origin)=>z+(3.894565-origin[1])*111320;
const shops=new Map([
 ['219557202',['EPC · Chapelle d’Okolo','#564a39']],
 ['217203741',['Nezafi Émana','#274562']],
 ['762841101',['Quifeutou','#bb4826']],
 ['191994184',['CCA-Bank','#9b2833']],
 ['218797796',['Pharmacie d’Étoudi','#127148']],
 ['410579800',['Boulangerie du Palais','#8c3925']],
 ['192007568',['Amour Mezam Express','#135599']],
 ['192008055',['Camerounaise des eaux','#14699e']],
 ['192007408',['Delta Petroleum','#af3829']],
 ['192007759',['Cercle Mbansoa','#79563b']],
 ['763110106',['Express Union','#ca6b20']],
 ['763110116',['Boulangerie Sodepal','#904f2c']],
 ['218797804',['Pharmacie du Palais','#18714d']],
 ['410545288',['Total Étoudi','#d64b20']],
 ['192697038',['Groupe scolaire bilingue Les Martinets','#345077']],
 ['763084837',['Le Rolis','#84473a']],
 ['762197832',['General Express','#124185']],
 ['762197855',['Les Merveilles de Fololo','#a04e2a']],
 ['218797797',['Pharmacie de Tongolo','#137148']],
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
// Shared, shadowed shelves for open-front shops. Stock varies between
// bays without introducing a texture or a draw call for every packet.
export function displayKind(tenant){
 if(!tenant)return 'general';
 const {trade,name}=tenant;
 if(['computer','electronics','mobile_phone'].includes(trade)||/informatique|cyber/i.test(name))return 'tech';
 if(['car_parts','car_repair','tyres'].includes(trade)||/auto(mobile)?\b/i.test(name))return 'motor';
 if(['stationery','books'].includes(trade)||/bookshop|librairie/i.test(name))return 'books';
 if(['clothes','fashion','boutique','tailor'].includes(trade)||/fashion/i.test(name))return 'clothes';
 return 'general';
}
function shelves(seed,kind){
 if(typeof document==='undefined')return new T.MeshStandardMaterial({color:'#4c352a'});
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=384;
 const ctx=canvas.getContext('2d');
 let state=seed+41;
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
 const palette=['#975337','#d69424','#9c3025','#336a51','#c2ad79','#476f87','#b25a2e'];
 rect(0,0,512,384,'#271e19');
 if(kind!=='general'){
  const disc=(x,y,r,color)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();};
  rect(0,0,512,384,'#20272b');
  for(let row=0;row<3;row++){
   const y=128+row*98;
   rect(8,y,496,6,'#adaca1');rect(8,y+6,496,6,'#080d10');
   if(kind==='tech'){
    for(let i=0;i<4;i++){
     const x=18+120*i;
     if((row+i+seed)%3===0){
      for(let j=0;j<3;j++){
       const u=x+j*36;
       rect(u,y-54,31,54,'#dedace');rect(u+4,y-51,23,45,'#0c1012');
       rect(u+6,y-49,19,39,palette[(seed+j+i)%7]);disc(u+15,y-43,3,'#212122');
      }
     }else{
      rect(x+10,y-73,92,59,'#11161b');
      const screen=ctx.createLinearGradient(x,y-70,x+85,y-15);
      screen.addColorStop(0,'#2eaac6');screen.addColorStop(.54,'#4e60a9');screen.addColorStop(1,'#da7882');
      rect(x+14,y-69,84,51,screen);rect(x+13,y-22,86,4,'#e1e9ed88');
      rect(x+49,y-14,12,10,'#b1b8bb');rect(x+27,y-5,58,5,'#c7cacf');
     }
    }
   }else if(kind==='motor'){
    for(let j=0;j<5;j++){
     const x=57+j*98;
     if((j+seed+row)%3===1){
      rect(x-36,y-52,72,52,'#46525c');rect(x-38,y-57,76,10,'#181b20');
      rect(x-30,y-61,10,5,'#b9412c');rect(x+20,y-61,10,5,'#9b9891');
      rect(x-30,y-39,60,24,'#dfba52');rect(x-22,y-33,44,5,'#33242a');
     }else{
      disc(x,y-39,39,'#0b0d0e');disc(x,y-39,29,'#474949');
      disc(x,y-39,26,'#c2c6c3');disc(x,y-39,21,'#30363a');
      ctx.save();ctx.translate(x,y-39);
      for(let k=0;k<6;k++){ctx.rotate(Math.PI/3);rect(-3,-22,6,22,'#acb8bb');}
      ctx.restore();disc(x,y-39,7,'#e4e6df');disc(x,y-39,4,'#202328');
     }
    }
   }else if(kind==='books'){
    for(let x=14;x<480;){
     const w=9+rand()*12,h=48+rand()*31;
     rect(x,y-h,w,h,palette[Math.floor(rand()*7)]);
     rect(x+1,y-h+5,w-2,3,'#f3e5b7');rect(x+2,y-13,w-4,9,'#ebdbb3');x+=w+2;
    }
   }else{
    for(let i=0;i<6;i++)for(let j=0;j<3+i%3;j++){
     const x=20+i*80+rand()*4;
     rect(x,y-14*(j+1),69,13,palette[(seed+i+j)%7]);rect(x,y-14*(j+1),69,2,'#d7cdb5');
    }
   }
  }
  rect(18,45,476,4,'#fff3d4');
 }else for(let rack=0;rack<3;rack++){
  const left=12+rack*166;
  rect(left,18,5,346,'#795338');
  for(let row=0;row<5;row++){
   const y=76+row*58;
   for(let x=left+8;x<left+145;){
    const w=10+rand()*12,h=19+rand()*23;
    const color=palette[Math.floor(rand()*palette.length)];
    const group=1+Math.floor(rand()*4);
    for(let i=0;i<group&&x<left+145;i++,x+=w+2){
     const bottle=(row+seed)%3===0;
     if(bottle){
      rect(x+w*.33,y-h-8,w*.33,10,color);
      rect(x+w*.3,y-h-10,w*.4,4,'#c7a972');
     }
     rect(x,y-h,w,h,color);
     rect(x+1,y-h,w*.13,h,'#ffffff38');
     rect(x,y-h*.71,w,h*.36,'#dac796');
     rect(x+2,y-h*.62,w-4,2,color);
     rect(x+w*.8,y-h,w*.2,h,'#00000042');
    }
    x+=rand()*9;
   }
   rect(left,y,166,6,'#915f3e');rect(left,y+6,166,5,'#130d0a');
  }
 }
 const shade=ctx.createRadialGradient(253,190,20,256,186,310);
 shade.addColorStop(0,'#1c130e35');shade.addColorStop(1,'#0e0805da');
 rect(0,0,512,384,shade);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 return new T.MeshStandardMaterial({map,roughness:.98});
}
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
const seedForHome=id=>Number(id)%3!==0;
// Keep shop names tied to surveyed footprints. A road across the street
// can be closer than the building that actually contains the shop.
const tradeSpelling=new Map([
 ['Bio Propre Pressingpressing','Bio Propre Pressing'],['Auto-ecole La Gloire','Auto-école La Gloire'],
 ['J.p Auto Plaza','J.P. Auto Plaza'],['Jp Japan Auto Plaza','JP Japan Auto Plaza'],
 ['nfc banque','NFC Banque'],['Bgfi (montée anne rouge)','BGFI'],
 ['L’île De La Beauté','L’île de la beauté'],["L'île De La Beauté",'L’île de la beauté'],
 ['Ste Naap Cam Sarl','Sté Naap Cam SARL'],['Groupe Waco Sarl','Groupe Waco SARL'],
 ['librairie bilingue pister book','Librairie bilingue Pister Book'],
 ['St Eloi','St Éloi'],['Dynamique computer service','Dynamique Computer Service']
]);
export function frontageShops(places){
 const grid=new Map(),cell=x=>Math.floor(x/32);
 for(const {point,tags,id} of places){
  if(!id?.startsWith('node-')||!point||!tags?.name)continue;
  const trade=tags.shop||tags.craft||tags.amenity;
  if(!tags.shop&&!tags.craft&&!['restaurant','fast_food','pharmacy','bank','bar','cafe','internet_cafe','bakery','driving_school','clinic','fuel'].includes(trade))continue;
  const raw=tags.name.trim().replace(/\s+/g,' ');
  if(raw==='Chuis.o.automobil')continue;
  const name=tradeSpelling.get(raw)||raw.charAt(0).toUpperCase()+raw.slice(1);
  if(name.length<3||name.length>38||/^(shop|garage|bar|restaurant|store|boutique|inspection|pharmacie)$/i.test(name))continue;
  const key=point.map(cell).join(',');
  if(!grid.has(key))grid.set(key,[]);
  grid.get(key).push({point,name,trade});
 }
 return (building,face)=>{
  if(building.reconstructed||!grid.size)return [];
  const p=building.points,[x,z]=p[face],[u,v]=p[face+1],len=Math.hypot(u-x,v-z);
  const hits=[],xs=p.map(q=>q[0]),zs=p.map(q=>q[1]);
  for(let i=cell(Math.min(...xs));i<=cell(Math.max(...xs));i++)
   for(let j=cell(Math.min(...zs));j<=cell(Math.max(...zs));j++)
    for(const {point:[a,b],name,trade} of grid.get(i+','+j)||[]){
     const d=segmentDistance(a,b,p[face],p[face+1]);
     if(d>14||!insidePolygon(a,b,p))continue;
     const along=((a-x)*(u-x)+(b-z)*(v-z))/len;
     const color=trade==='pharmacy'||trade==='clinic'?'#08734a':
      ['computer','mobile_phone','electronics','internet_cafe'].includes(trade)?'#0d5095':
      ['books','stationery'].includes(trade)?'#165d61':
      ['car_parts','car_repair'].includes(trade)?'#9e3026':'#653a55';
     hits.push({along,d,name,trade,color});
    }
  const signs=[];
  for(const item of hits.sort((a,b)=>a.d-b.d||a.name.localeCompare(b.name))){
   if(signs.some(s=>Math.abs(s.along-item.along)<3.6||s.name.toLowerCase()===item.name.toLowerCase()||s.trade==='pharmacy'&&item.trade==='pharmacy'))continue;
   signs.push(item);
   if(signs.length>=Math.min(3,Math.max(1,Math.floor(len/5))))break;
  }
  return signs.sort((a,b)=>a.along-b.along);
 };
}
export function bataFronts(roads,origin,places=[]){
 const legs=roads.filter(r=>r.frontage||bataWays.has(r.id)&&onNorthRoute(r,origin)&&
  (r.id!=='35897068'||tongoloZ((r.a[1]+r.b[1])/2,origin)>15));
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
 const shopsAt=frontageShops(legs.some(r=>r.frontage?.cross)?places:[]);
 const stock={},paints=new Map(),glass=[glazing(0),glazing(1)];
 function paint(color,title,small=false){
  const key=title||color;
  if(paints.has(key))return paints.get(key);
  let map=null;
  if(title&&typeof document!=='undefined'){
   const c=document.createElement('canvas');c.width=1024;c.height=124;
   if(small){c.width=512;c.height=72;}
   const ctx=c.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,1024,124);
   ctx.font='bold 88px Arial';ctx.textAlign='center';ctx.fillStyle='#fffae9';
   if(title==='Amour Mezam Express'){
    ctx.fillStyle='#b72f28';ctx.fillRect(0,0,1024,124);
    ctx.fillStyle='#fffcf3';ctx.fillRect(6,7,1012,110);ctx.fillStyle=color;
   }
   if(small){
    ctx.fillRect(0,65,512,3);
    ctx.font='bold 46px Arial';
    ctx.fillText(title,256,50,482);
   }else ctx.fillText(title,512,94,964);
   map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  }
  const m=new T.MeshStandardMaterial({color:map?'white':color,map,roughness:.79});
  paints.set(key,m);return m;
 }
 return b=>{
  const id=String(b.id),p=b.points;
  let shop=shops.get(id)||southSigns.get(id)||eastSigns.get(id)||westSign(id)||northeastSigns.get(id)||northwestSigns.get(id)||southeastSigns.get(id)||southwestSigns.get(id);
  if(b.tags.building==='roof'||b.tags.building==='hangar')return null;
  let best=Infinity,face=-1,setback=0,residential=false,frontage=null;
  for(let i=0;i<p.length-1;i++){
   const [ax,az]=p[i],[bx,bz]=p[i+1],x=(ax+bx)/2,z=(az+bz)/2;
   const nearby=grid.get(Math.floor(x/64)+','+Math.floor(z/64));
   if(!nearby)continue;
   const len=Math.hypot(ax-bx,az-bz);if(len<3.6||len>65)continue;
   let nx=(az-bz)/len,nz=(bx-ax)/len;
   if(insidePolygon(x+nx*.12,z+nz*.12,p)){nx=-nx;nz=-nz;}
   for(const r of nearby){
    if(!r.frontage&&bataZ(z,origin)>332)continue;
    const d=segmentDistance(x,z,r.a,r.b)-r.width/2;
    if(d<1.6||d>(shop?54:24))continue;
    const gain=d+r.width/2-segmentDistance(x+nx,z+nz,r.a,r.b);
    if(gain<.56)continue;
    const score=d-7*gain-.28*len;
    if(score<best){best=score;face=i;setback=d;frontage=r.frontage;residential=localStreets.has(r.id)||!!frontage&&frontage.green&&!frontage.market&&seedForHome(id);}
   }
  }
  if(face<0)return null;
  const tenants=!shop&&frontage?.cross?shopsAt(b,face):[];
  if(tenants.length)shop=[tenants[0].name,tenants[0].color];
  const panels=tenants.map(t=>({...t,sign:paint(t.color,t.name,true),back:paint(t.color)}));
  const seed=Number(id)||0;
  const color=shop?.[1]||['#806244','#8b4937','#437060','#3f6074','#aa7133'][seed%5];
  const jamot=!!frontage||jamotZ(p[face][1],origin)<320;
  const z8=emanaZ(p[face][1],origin),emana=!!frontage||etoudiZ(p[face][1],origin)< -645;
  const blue=id==='527204580'?paint('#265586'):null;
  return {face,panels,seed,glass,stock,blue,jamot,setback,emana,residential,frontage,fontaine:!!frontage||z8< -600&&fontaineZ(p[face][1],origin)> -1090,okolo:fontaineZ(p[face][1],origin)<= -1090,iron:paint('#285474'),rust:paint(seed%2?'#965e42':'#735443'),peach:paint('#e69a72'),jade:paint('#386b61'),rose:paint('#d7a396'),tongolo:!!frontage||tongoloZ(p[face][1],origin)<288,etoudi:etoudiZ(p[face][1],origin)<218,market:!!frontage?.market||etoudiZ(p[face][1],origin)< -508&&z8> -85,timber:paint('#704629'),pharmacy:shop?.[0].startsWith('Pharmacie')||id==='218797796'||id==='218797797'||id==='218797804',hotel:id==='192696124',plaster:paint('#dec6a3'),accent:paint(color),sign:shop&&paint(color,shop[0]),title:shop?.[0]};
 };
}

// A deep plot can rise several metres behind the shop. Only lower the
// street-facing fit-out, keeping the surveyed foundation and roof intact.
export function storefrontLevel(b,front,groundY){
 if(!front.frontage?.cross||!groundY)return b.baseY;
 const [x,z]=b.points[front.face],[u,v]=b.points[front.face+1];
 const count=Math.ceil(Math.hypot(u-x,v-z)/2)||1;
 let level=-Infinity;
 for(let i=0;i<=count;i++)
  level=Math.max(level,groundY(x+(u-x)*i/count,z+(v-z)*i/count));
 return Math.min(b.baseY,level+.12);
}
export function bataFacade(building,front,{rect,panel,materials:m,angle,out,len,add,groundY}){
 const baseY=storefrontLevel(building,front,groundY);
 const b={...building,baseY,h:building.h+(building.baseY-baseY)};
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
 building.entry={x:ex,z:ez,nx:nx*out,nz:nz*out,threshold:baseY};
 const top=Math.min(2.62,b.h-.47);
 if(front.blue&&sign){
  const [x,z]=at(len/2,0);
  building.entry={x,z,nx:nx*out,nz:nz*out,threshold:baseY};
  // Blue curtain wall, inset entry, projecting sunshade and cream piers.
  const cream=front.plaster,h=b.h,cols=Math.ceil(len/1.82),step=len/cols;
  pane(len/2,h/2,len,h,.052,front.blue);
  for(let i=0;i<cols;i++){
   const u=step*(i+.5);
   box(step*i+.04,h/2,.07,h,.12,.08,m.window);
   if(i%4===0)box(u,h/2,.38,h,.26,.44,cream);
   if(i%3===0)pane(u,h*.6,step-.12,1.35,.083,front.iron);
  }
  for(let y=.4;y<h;y+=1.46)box(len/2,y,len,.06,.115,.07,m.window);
  const entry=Math.min(len-.5,8.2);
  box(len/2,3.33,entry,.48,1.38,2.8,cream);
  for(const s of [-1,1]){
   box(len/2+s*(entry/2-.24),1.58,.36,3.16,2.48,.36,cream);
   pane(len/2+s*.92,1.45,1.82,2.9,.45,front.glass[1]);
   box(len/2+s*.13,1.19,.07,.63,.54,.07,m.frame);
  }
  box(len/2,h-.31,len+.24,.78,.28,.69,cream);
  pane(len/2,h-.16,Math.min(len-.4,10),1.12,.68,sign);
  return;
 }
 if(front.jamot){
  // Rainwater downpipe and collars on the sheltered end of the shop.
  const u=seed%2?.13:len-.13;
  box(u,b.h/2,.085,b.h,.23,.095,m.concrete);
  for(let y=.4;y<b.h;y+=2.6)box(u,y,.122,.075,.23,.135,m.window);
  if(!sign&&seed%3===0&&(!front.tongolo||seed%5>=2))for(let k=0;k<Math.floor(len/.42);k++){
   const t=(k+.5)*.42;
   box(t,top+.15,.42,.29,1.35,.055,k%2?front.plaster:accent);
  }
 }
 box(len/2,.095,len,.19,.2,.53,m.concrete);
 for(let i=0;i<n;i++){
  const u=w*(i+.5);
  const tenant=front.panels?.[Math.floor(u*front.panels.length/len)];
  const office=tenant&&(/bank|banque|credit union|finance|assurance/i.test(tenant.name)||tenant.trade==='bank');
  const home=!sign&&(front.residential||!front.market&&front.tongolo&&seed%5<2);
  if(front.frontage?.south&&front.frontage.m>1800&&front.frontage.m<4000&&!sign&&len>11&&i!==door){
   // Industrial frontage: steel loading shutters, vents and a painted kick plate.
   box(u,1.22,w-.16,2.4,.07,.105,seed%2?front.iron:m.shutter);
   for(let j=1;j<12;j++)box(u,j*.19,w-.2,.026,.13,.04,m.frame);
   for(let j=0;j<4;j++)pane(u,2.22+j*.07,w*.6,.034,.15,m.window);
   box(u,.15,w,.3,.16,.09,front.rust);
  }else if((front.frontage?.west&&front.frontage.m>2140||front.frontage?.ne||(front.frontage?.nw||front.frontage?.se||front.frontage?.so||front.frontage?.cross)&&front.frontage.market)&&!home&&!front.pharmacy&&
           (seed+i)%4!==0&&(front.market||seed%3===0)&&!office){
   const variant=(seed+i)%4;
   const kind=displayKind(tenant);
   const key=kind+':'+(kind==='general'?variant:variant%2);
   const stock=front.stock[key]??=shelves(variant,kind);
   const tone=[front.iron,front.rust,front.jade,accent][variant];
   if(front.frontage?.cross&&front.setback>3.2&&top>2.32&&i!==door&&variant!==2){
    const cloth=variant===1?front.jade:front.rust;
    for(let k=0;k<7;k++){
     const mid=u+((k+.5)/7-.5)*(w-.16);
     const mat=k%2?front.plaster:cloth;
     box(mid,top-.12,(w-.16)/7,.045,.58,.94,mat);
     box(mid,top-.20,(w-.16)/7,.14+(k%2)*.025,1.04,.032,mat);
    }
    for(const s of [-1,1])box(u+s*(w/2-.16),top-.16,.045,.052,.56,.94,m.frame);
   }
   pane(u,top*.49,w-.08,top-.05,.045,m.window);
   pane(u,top*.5,w-.32,top-.25,.07,stock);
   for(const k of [-1,1]){
    box(u+k*(w/2-.08),top/2,.15,top,.14,.24,tone);
    box(u+k*(w/2-.19),top/2,.045,top,.125,.095,m.frame);
   }
   for(let j=0;j<4+variant;j++)box(u,top-.048-j*.072,w-.25,.066,.148,.085,tone);
   const width=i===door?Math.max(.7,w-1.42):w-.27;
   const centre=u+(i===door?(w-.27-width)/2:0);
   box(centre,.46,width,.92,.28,.42,tone);
   box(centre,.96,width+.12,.09,.34,.72,front.timber);
   box(centre,.17,width,.14,.502,.04,m.concrete);
   for(let j=0;j<3;j++)box(centre,.39+.16*j,width-.14,.035,.51,.025,front.plaster);
   if(i===door)pane(u-w/2+.73,1.04,1.05,2.06,.105,m.window);
  }else if(front.fontaine&&!sign&&i!==door&&(seed+i)%3===0){
   // Fluted steel shutters under rusty projecting lintels.
   const span=w-.34;
   box(u,1.18,span,2.32,.08,.096,front.iron);
   for(let j=1;j<16;j++)box(u+span*(j/16-.5),1.18,.029,2.31,.15,.046,m.frame);
   box(u,2.43,w,.13,.43,.92,front.rust);
   box(u,1.07,.23,.09,.19,.075,m.concrete);
  }else if(home){
   if(i===door){
    box(u,1.14,1.42,2.28,.062,.1,m.frame);
    pane(u,1.12,1.24,2.2,.122,accent);
    for(const s of [-1,1])for(const y of [.57,1.57]){
     pane(u+s*.28,y,.49,.79,.134,m.shutter);
    }
    box(u+.45,1.08,.06,.25,.165,.075,m.concrete);
   }else{
    const width=Math.min(1.95,w*.72);
    pane(u,1.59,width+.22,1.5,.04,front.plaster);
    pane(u,1.59,width,1.31,.064,front.glass[1]);
    for(let k=-3;k<=3;k++)box(u+k*width/7,1.59,.034,1.4,.15,.035,m.window);
    for(const y of [1.01,1.57,2.17])box(u,y,width+.07,.04,.16,.048,m.window);
    box(u,.86,width+.26,.12,.17,.41,m.concrete);
    for(const s of [-1,1])box(u+s*(width*.5+.2),1.6,.24,1.43,.092,.13,accent);
   }
  }else{
   const closed=!sign&&i!==door&&(seed+i)%3===0;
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
  }
  for(let level=1;level*3+2.55<b.h;level++){
   const y=level*3+1.66;
   if(front.emana&&len>6&&front.setback>3.5&&(seed%3===0||sign)){
    // Alternating recessed bays, tinted French doors and projecting balconies.
    const trim=(i+seed)%3===1?front.plaster:front.peach;
    pane(u,y-.16,w-.01,3,.035,trim);
    box(i*w+.065,y-.16,.13,3,.18,.28,front.plaster);
    const span=w*.58;
    pane(u,y-.19,span+.16,2.38,.074,m.frame);
    pane(u,y-.19,span,2.24,.09,front.jade);
    box(u,y-.19,.05,2.26,.126,.056,m.frame);
    const reach=(i+seed)%3===1?.44:1.04;
    box(u,y-1.42,w,.18,reach/2,reach,front.plaster);
    box(u,y-.42,w,.05,reach,.055,m.window);
    for(let k=0;k<12;k++)box(u+w*(k/12-.5),y-.88,.026,.92,reach,.027,m.window);
    for(const s of [-1,1])box(u+s*(w/2-.025),y-.42,.045,.045,reach/2,reach,m.window);
    continue;
   }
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
 if(front.title==='EPC · Chapelle d’Okolo'){
  for(const [w,h] of [[.17,2.65],[1.45,.17]])box(len/2,b.h+.98,w,h,.32,.19,accent);
 }
 if(front.pharmacy){
  const u=len-.57;
  box(u,3.54,.085,1.73,.78,1.54,m.concrete);
  for(const [w,h] of [[.36,1.24],[1.24,.36]])box(u,4.14,w,h,1.47,.16,accent);
 }
 if(!sign&&(front.residential||!front.market&&front.tongolo&&seed%5<2)){
  // Recessed residential porch. Leave the door and the pavement clear.
  if(seed%2===0&&front.setback>5.5&&len>5&&len<18){
   const paint=seed%4===0?front.rose:front.plaster;
   box(len/2,.095,len,.19,.77,1.56,m.concrete);
   box(len/2,2.77,len+.16,.17,.81,1.78,paint);
   box(len/2,2.66,len+.16,.16,1.64,.1,m.frame);
   for(let j=0;j<=n;j++){
    const u=.13+(len-.26)*j/n;
    box(u,1.42,.19,2.62,1.43,.2,paint);
    box(u,.27,.25,.24,1.43,.26,m.frame);
    if(front.residential&&add){
     box(u,2.13,.29,.12,1.43,.29,front.jade);
     if(j===n)continue;
     const span=(len-.26)/n,arch=new T.Shape();
     arch.moveTo(0,0);arch.quadraticCurveTo(span/2,1.04,span,0);
     arch.lineTo(span,.58);arch.lineTo(0,.58);arch.closePath();
     const g=new T.ExtrudeGeometry(arch,{depth:.17,bevelEnabled:false,curveSegments:12});
     const [ax,az]=at(u,1.43);
     add(g.translate(0,0,-.085).rotateY(angle).translate(ax,b.baseY+2.15,az),paint,ax,az);
    }
   }
  }
  if(front.fontaine||front.okolo){
   box(len/2,b.h+.12,len+.4,.12,.58,1.48,front.rust);
   for(let u=.08;u<len;u+=.34)box(u,b.h+.2,.042,.058,.58,1.48,front.rust);
   for(let u=.22;u<len;u+=1.3)box(u,b.h-.02,.11,.18,.6,1.32,front.timber);
   return;
  }
  // Projecting eaves, exposed rafters and a contrasting plinth.
  box(len/2,.32,len,.32,.064,.14,accent);
  box(len/2,b.h+.16,len+.36,.18,.36,1.17,m.shutter);
  for(let u=.28;u<len;u+=1.36)box(u,b.h-.015,.108,.16,.42,.89,accent);
  return;
 }
 if((front.frontage&&!front.frontage.south)&&front.market&&front.setback>3.6&&!sign&&seed%3===1){
  // Crates and hanging fabric in the shade of the awning. Leave the door clear.
  for(let i=0;i<n;i++){
   if(i===door||(seed+i)%3===0)continue;
   const u=w*(i+.5),shades=[front.jade,front.rust,front.iron,front.rose,front.plaster];
   if((seed+i)%2){
    box(u,2.14,w-.53,.055,.56,.05,front.timber);
    for(let k=0;k<5;k++){
     const x=u+(k-2)*(w-.78)/5,h=.82+.17*Math.cos(seed+k);
     box(x,2.14-h/2,(w-.82)/5,h,.56,.04,shades[(k+i)%5]);
     box(x,2.22-h,(w-.82)/5,.048,.59,.025,front.plaster);
    }
   }else{
    for(let k=0;k<3;k++){
     const x=u+(k-1)*.66,h=.39+.17*((seed+k)%3);
     box(x,h/2,.61,h,.52,.52,shades[(seed+k)%4]);
     for(let j=0;j<3;j++)box(x,h-.1-j*.11,.52,.043,.79,.02,m.window);
     box(x,h+.033,.64,.065,.52,.56,front.timber);
    }
   }
  }
 }
 if(front.title==='Boulangerie du Palais'||front.title?.startsWith('Boulangerie ')){
  // Projecting striped valance and a shaded display shelf on each side of the door.
  const bands=Math.ceil(len/.34);
  for(let j=0;j<bands;j++){
   const tone=j%2?front.plaster:accent,u=(j+.5)*len/bands;
   box(u,top-.12,len/bands,.06,.85,1.66,tone);
   box(u,top-.25,len/bands,.23,1.65,.065,tone);
  }
  for(let i=0;i<n;i++)if(i!==door){
   const u=w*(i+.5);
   for(const y of [.68,1.14]){
    box(u,y,w-.42,.06,.29,.4,front.timber);
    for(let k=-2;k<=2;k++)box(u+k*w*.15,y+.11,w*.115,.14,.29,.25,front.plaster);
   }
  }
 }
 const height=Math.min(.91,b.h-top+.13);
 // Ribbed metal canopies, fascia, timber joists and exposed gutter.
 if((front.market||front.title==='Amour Mezam Express')&&front.setback>3){
  const reach=1.55+(seed%4)*.16;
  const metal=seed%3?m.shutter:accent;
  box(len/2,top+.12,len+.16,.065,reach/2,reach,metal);
  for(let u=.1;u<len;u+=.32)box(u,top+.165,.042,.044,reach/2,reach,metal);
  for(let j=0;j<=n*2;j++)box(.1+(len-.2)*j/(2*n),top,.096,.18,reach/2,reach,front.timber);
  box(len/2,top-.12,len,.15,reach-.22,.13,front.timber);
  box(len/2,top+.06,len+.22,.15,reach,.093,m.frame);
 }else{
 box(len/2,top+.035,len+.18,.155,.64,1.35,m.concrete);
 box(len/2,top+.16,len+.18,.27,1.27,.12,accent);
 }
 if(front.panels?.length){
  const pitch=len/front.panels.length,sy=top+.53;
  const depth=front.market&&front.setback>3?1.64+(seed%4)*.16:1.29;
  front.panels.forEach(({name,sign,back},j)=>{
   const u=pitch*(j+.5),sw=Math.min(pitch-.14,Math.max(4.4,name.length*.47));
   box(u,sy,sw+.08,.88,depth,.16,back);
   pane(u,sy,sw,.84,depth+.092,sign);
   box(u,sy+.47,sw+.15,.085,depth,.35,m.frame);
  });
 }else if(sign){
  const sw=Math.min(len-.18,Math.max(4,front.title.length*.46));
  const sy=front.hotel?b.h-.39:top+.32;
  const depth=front.hotel?.21:((front.market||front.title==='Amour Mezam Express')&&front.setback>3?1.64+(seed%4)*.16:1.29);
  box(len/2,sy,sw+.1,height+.06,depth,.17,accent);
  pane(len/2,sy,sw,height,depth+.1,sign);
 }
 box(len/2,b.h+.12,len+.12,.26,.08,.28,m.concrete);
}
