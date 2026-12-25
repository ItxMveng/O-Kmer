import {localStreets,okoloMid,courtyard,grassPatch,addGroundcover,addCourtyards} from './okolo.js';
import {stadiumGrounds,shopApron} from './northeast.js';
import {addEastEdges} from './east.js';
import {linkSigns} from './crossroads.js';
import {corridorLayout,addKiosks} from './south.js';
import * as T from 'three';
import {bananaStand} from './bonne-fontaine.js';
import {etoudiZ,fontaineZ,emanaZ,onNorthRoute,tongoloZ,twoWay,coachBay,addCoach} from './tongolo.js';
import {addStalls} from './jamot.js';
import {bataWays,bataZ,jamotZ} from './bata.js';
import {reproject} from './sector-stream.js';
import {insidePolygon,segmentDistance} from './world-math.js';
import {addPalms} from './poste-residence-court.js';
import {leafSpray,woodland} from './warda.js';

// OSM geometry fixes the location. Heights and bay counts are visual estimates.
const specs=new Map([
 ['192810133',['college',15,11.8,'COLLÈGE DE LA RETRAITE',8]],
 ['192811411',['classes',5,11.8,'',2]],
 ['219166224',['afriland',9,21,'Afriland First Bank',7]],
 ['192810883',['csph',36,24,'CSPH',8]],
 ['192810684',['radio',13,22,'MAISON DE LA RADIO',11]]
]);
export function avenuePlan(b){
 const s=specs.get(String(b.id));
 return s&&s[1]===b.points.length?{name:s[0],height:s[2],title:s[3],face:s[4]}:null;
}
function lettering(title,ink,paper,compact=false){
 if(!title||typeof document==='undefined')return null;
 const canvas=document.createElement('canvas');canvas.width=compact?412:1024;canvas.height=112;
 const ctx=canvas.getContext('2d');ctx.fillStyle=paper;ctx.fillRect(0,0,canvas.width,112);
 ctx.fillStyle=ink;ctx.font=compact?'bold 50px Arial':'bold 84px Arial';ctx.textAlign='center';ctx.fillText(title,canvas.width/2,compact?74:86,compact?388:970);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 return new T.MeshStandardMaterial({map,side:T.DoubleSide});
}
export function avenueFinish(plan){
 const school=['college','classes'].includes(plan.name),bank=plan.name==='afriland',radio=plan.name==='radio';
 const paint=(color,roughness=.86)=>new T.MeshStandardMaterial({color,roughness,side:T.DoubleSide});
 const ink=school?'#194982':bank?'#13395d':'#165349';
 return {...plan,school,bank,radio,
  wall:paint(school?'#ebdfc9':radio?'#bd9581':bank?'#d59462':'#cebda5'),
  band:paint(school?'#3176a1':radio?'#87584a':bank?'#923430':'#dad1bc'),
  lip:paint('#e9dac4'),dark:paint('#303b40'),roof:paint(school?'#906d5d':'#81776f'),
  glass:['#374956','#607c8b','#455e66','#8aa0a4'].map(c=>paint(c,.28)),
  sign:lettering(plan.title,ink,school?'#fff5d9':radio?'#d9b6a4':'#e9dcc6')};
}
export function avenueFace(b,i,m,{wall,rect,panel,groundY}){
 const {points:p,baseY:y,h}=b,a=p[i],e=p[i+1],dx=e[0]-a[0],dz=e[1]-a[1],l=Math.hypot(dx,dz);
 if(l<.05)return;
 const angle=-Math.atan2(dz,dx),nx=Math.sin(angle),nz=Math.cos(angle);
 const out=insidePolygon(a[0]+dx/2+nx*.12,a[1]+dz/2+nz*.12,p)?-1:1;
 const at=(u,d)=>[a[0]+dx*u/l+nx*out*d,a[1]+dz*u/l+nz*out*d];
 const box=(u,v,w,height,d,depth,mat)=>{
  const [x,z]=at(u,d);rect(w,height,depth,x,y+v,z,mat,angle);
 };
 const pane=(u,v,w,height,d,mat)=>{
  const [x,z]=at(u,0);panel(w,height,x,y+v,z,mat,angle,nx,nz,out,d);
 };
 wall(a,e,y,h,m.wall);
 box(l/2,h-.3,l+.16,.65,.14,.53,m.band);
 if(l<1)return;
 const front=m.face===i;
 const n=Math.max(1,Math.round(l/(m.radio?1.18:m.school?3.5:m.bank?3.1:1.75)));
 const w=l/n;
 if(m.school){
  for(let k=0;k<3;k++){
   const v=k*3.65;
   box(l/2,v+.22,l,.22,.35,.92,m.lip);
   if(l>8)box(l/2,v+.74,l,.82,.71,.12,m.band);
   for(let j=0;j<n;j++){
    const u=w*(j+.5);
    pane(u,v+1.94,w*.79,1.93,.038,m.dark);
    for(const s of [-1,1])pane(u+s*w*.184,v+1.96,w*.34,1.78,.073,m.glass[(j+k)%3]);
    box(w*j+.1,v+1.83,.19,3.65,.43,.65,m.lip);
    for(let t=0;t<3;t++)pane(u,v+1.33+t*.46,w*.78,.056,.097,m.band);
   }
  }
  box(l/2,h-.01,l+.46,.17,.46,1.28,m.lip);
 }else if(m.radio){
  const pitch=3.45;
  for(let k=0;k<6;k++){
   const v=k*pitch;
   pane(l/2,v+2.01,l,1.44,.05,m.dark);
   for(let j=0;j<n;j++){
    const u=(j+.5)*w;
    pane(u,v+2.02,w-.14,1.32,.08,m.glass[(i+j+k)%3]);
    pane(j*w+.06,v+2.01,.102,1.44,.13,m.lip);
   }
   box(l/2,v+2.85,l,.14,.23,.49,m.lip);
   pane(l/2,v+.74,l,.038,.045,m.band);
  }
  const spans=Math.max(1,Math.round(l/10));
  for(let j=0;j<=spans;j++)box(.22+(l-.44)*j/spans,h*.5,.48,h,.32,.74,m.band);
  box(l/2,h-.69,l+.4,.88,.36,1.02,m.band);
 }else if(m.bank){
  for(let k=0;k<5;k++){
   const v=4+k*3.18;
   for(let j=0;j<n;j++){
    const u=w*(j+.5);
    pane(u,v+1.48,w*.85,1.94,.07,m.glass[(j+k)%4]);
    pane(u,v+1.49,.084,1.96,.11,m.lip);
    if(k>0)box(u,v+.32,w,.24,.14,.34,m.wall);
   }
  }
  for(let j=0;j<n;j++){
   const u=w*(j+.5);
   box(j*w+.13,2,.26,4,.28,.66,m.band);
   pane(u,1.94,w-.27,3.78,.075,m.glass[0]);
   if(j%2===0&&l>6){
    box(u,11.6,w*.34,14.9,.18,.31,m.band);
    for(let k=0;k<4;k++){
     const v=6.1+3.53*k;
     pane(u,v,w*.28,2.52,.35,m.dark);
     pane(u,v,w*.15,1.58,.365,k%2?m.lip:m.glass[3]);
     box(u,v+.92,w*.36,.16,.41,.26,m.lip);
    }
   }
  }
  box(l/2,4.1,l+.1,.44,.47,1.14,m.band);
  box(l/2,h-1,l,.62,.22,.46,m.glass[2]);
 }else{
  const glazed=i>=5&&i<=12||l>10;
  for(let k=0;k<6;k++){
   const v=k*3.58+1.45;
   for(let j=0;j<n;j++){
    const u=w*(j+.5);
    pane(u,v+1.03,w*(glazed?.966:.73),glazed?3.47:1.7,.1,m.glass[(j+Math.floor(k/2))%4]);
    if(glazed)pane(u,v+1.06,w,.057,.136,m.lip);
   }
   if(glazed)box(l/2,v-.7,l,.12,.19,.39,m.band);
  }
  if(glazed)box(.055,11.48,.105,21.6,.15,.25,m.lip);
 }
 if(front&&m.sign){
  const w=Math.min(l*.94,m.name==='csph'?4:12);
  const v=m.radio?12.4:m.school?4.5:5.09,hSign=Math.min(1.38,w*.16);
  box(l/2,v,w+.15,hSign+.14,.51,1.08,m.band);
  pane(l/2,v,w,hSign,1.065,m.sign);
 }
 if(l>7){
  const bottom=Math.min(0,groundY(...at(l/2,0))-y);
  if(bottom<-.4)box(l/2,bottom/2,l,-bottom,.038,.12,m.band);
 }
}

const avenue=new Set(['205632262','1061207468','615554150','682805762']);
const tennis=new Set(['188699708','188699709','188699710','188699711']);
export function courtsFor(areas){
 return areas.filter(a=>tennis.has(a.id)&&a.tags.sport==='tennis'&&a.points.length===5).map(a=>{
  const [p,q,r,s]=a.points;
  const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const [b,d]=length(p,q)<length(p,s)?[q,s]:[s,q];
  const at=(u,v)=>[0,1].map(i=>(1-v)*((1-u)*p[i]+u*b[i])+v*((1-u)*d[i]+u*r[i]));
  return {at,points:a.points};
 });
}
// Both carriageways are mapped separately. Follow their outer edges only.
const streets=new Map([
 ...Array.from(bataWays,id=>[id,twoWay.has(id)?[-1,1]:[1]]),
 ['1061207467',[-1,1]],['35811016',[1]],['715619294',[1]],['205632259',[1]],['713190325',[1]],
 ['191151536',[1]],['35985701',[1]],['205630917',[1]],['1334307330',[1]],['35897075',[1]]
]);
const reference=[11.5167579,3.8817076];
const gardens=new Set(['222211617','222211618','222211619','222211620']);
function extendAvenue(plan,world,areas,origin,safe,free,occupied){
 const project=(x,z)=>{
  const p=reproject({x,z},reference,origin);
  return [p.x,p.z];
 };
 const [cx,cz]=project(266,-274),[tx,tz]=project(-29,56);
 const square=areas.filter(a=>gardens.has(a.id));
 const portals=[project(-44,105),project(-8,6)];
 const open=(p,d)=>safe(p,d)&&free(p,d+2.6)&&portals.every(([x,z])=>Math.hypot(x-p[0],z-p[1])>15);
 const inside=p=>Math.max(...p.map(Math.abs))<638;
 plan.coach=coachBay(world,origin);
 plan.mezam=coachBay(world,origin,true);
 for(const bay of [plan.coach,plan.mezam])if(bay)for(let k=-6;k<=6;k+=2)occupied.push(bay.at(0,k));
 plan.grassClumps=[];plan.courtside=[];plan.bananas=[];plan.stalls=[];plan.curbs=[];plan.islands=[];plan.beds=[];plan.signs=[];
 for(const r of world.roadSegments){
  // The slip road takes over the west pavement where the tunnel lanes split.
  if(r.id==='35811016'&&r.a[1]<tz+212)continue;
  const sides=streets.get(r.id);
  if(!sides)continue;
  const dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],len=Math.hypot(dx,dz);
  if(len<.1)continue;
  const circle=r.id==='35897075'||r.id==='191151536';
  for(const side of sides){
   const at=(s,d)=>[r.a[0]+(dx*s-side*dz*(r.width/2+d))/len,r.a[1]+(dz*s+side*dx*(r.width/2+d))/len];
   if(!inside(at(len/2,1)))continue;
   const bata=bataWays.has(r.id),localZ=bataZ(at(len/2,0)[1],origin);
   const north=jamotZ(at(len/2,0)[1],origin);
   const z6=tongoloZ(at(len/2,0)[1],origin);
   const midZ=at(len/2,0)[1],z7=etoudiZ(midZ,origin),z8=emanaZ(midZ,origin);
   const etoudi=bata&&z7<218,emana=etoudi&&z7< -645,market=etoudi&&z7< -510&&z8> -85;
   if(bata&&(!onNorthRoute(r,origin)||r.id==='35897068'&&z6<15))continue;
   if(localStreets.has(r.id)){
    courtyard(plan,{at,len,side,mid:okoloMid(r,origin),open,safe,occupied});
    continue;
   }
   const tongolo=bata&&z6<287;
   const z9=fontaineZ(midZ,origin),fontaine=emana&&z8< -600,east=r.id==='1004936972';
   const rank=fontaine&&(z9< -1210||Math.abs(z9+263)<66||Math.abs(z9+435)<45);
   const forecourt=fontaine&&east&&Math.abs(z9+662)<35;
   const wooded=fontaine?(!rank&&(east?z9> -210||z9< -487&&z9> -585:z9< -830||z9< -580&&z9> -704)):emana?(r.id==='224301299'&&side===-1&&z8> -147||
    r.id==='224301304'&&z8> -330||r.id==='1004936972'&&z8< -420):etoudi?(r.id==='678668647'&&side===1&&z7< -196&&z7> -380):tongolo&&(z6> -190&&z6< -65||z6< -352&&z6> -520&&side===1);
   const jamot=bata&&north<301;
   const junction=fontaine?(!forecourt&&(!wooded||rank)):emana?(market||z8> -410):etoudi?(market||Math.abs(z7+30)<60||Math.abs(z7-150)<35):tongolo?[180,25,-264,-560].some(z=>Math.abs(z6-z)<46):
    jamot&&[185,-106,-462].some(z=>Math.abs(north-z)<58);
   const leafy=tongolo?wooded:jamot&&!junction&&(r.id==='35897068'||north>0&&north<124||north< -335);
   const grove=bata&&r.id==='1339509592'&&(localZ> -65&&localZ<135||localZ< -305&&localZ> -457);
   const trade=!grove&&at(len/2,0)[1]<tz-110;
   for(let s=0;s<len;s+=3){
    const t=Math.min(len,s+3);
    const strip=(a,b,faces)=>{
     const p=at((s+t)/2,(a+b)/2);
     if(world.roadSurfaceAt(...p)||world.blocked(...p,.12))return;
     faces.push([at(s,a),at(t,a),at(t,b)],[at(s,a),at(t,b),at(s,b)]);
    };
    if(junction||bata&&(localZ>245||Math.abs(localZ+210)<68)){
     for(let k=s;k<t-.1;k+=1){
      const end=Math.min(t,k+1);
      const a=at(k,.18),b=at(end,.18);
      if([a,b].every(p=>!world.roadSurfaceAt(...p)&&!world.blocked(...p,.1)))
       plan.curbs.push({a,b,red:Math.round(k)%2===0});
     }
    }
    strip(0,emana?1.95:3,plan.paved);
    if(tongolo){
     if(!market&&!emana)strip(3,6.6,wooded?plan.lawn:plan.paved);
     if(!market&&!emana)strip(6.6,10,leafy?plan.lawn:plan.paved);
    }else strip(3,trade?10:8,trade?plan.paved:plan.lawn);
    if(jamot){
     if(!market&&!emana)strip(10,15,leafy?plan.lawn:plan.paved);
     if(leafy&&t-s>2&&open(at((s+t)/2,11),.8)){
      plan.beds.push({p:at((s+t)/2,11),a:Math.atan2(-dx,dz),i:plan.beds.length});
     }
    }
    if((!trade&&!circle||wooded&&Math.floor(s/12)%3!==1)&&t-s>1.8&&[s,(s+t)/2,t].every(k=>open(at(k,7.9),.48))){
     plan.fences.push({a:at(s,7.9),b:at(t,7.9),style:'school'});
    }
   }
   if(forecourt)continue;
   if(fontaine&&!rank)for(let s=3;s<len;s+=wooded?8.7:23){
    for(const d of [11.5+2*Math.sin(s+z9),17,6.8]){
     const p=at(s,d);
     if(!open(p,1.25)||!free(p,4.6))continue;
     plan.bananas.push([...p,Math.round(fontaineZ(p[1],origin)*10)+(east?1:0)]);
     occupied.push(p);break;
    }
   }
   for(let s=1;s<len-6;s+=26){
    const end=Math.min(len-1,s+23);
    if([s,(s+end)/2,end].every(k=>safe(at(k,1.8),.42)))plan.walks.push([at(s,1.8),at(end,1.8)]);
   }
   if(jamot){
    // Keep an unobstructed strip along the kerb, check corners of each stall.
    for(let s=market||rank?3:emana?4:6;s<len-3;s+=rank?9:market?6.7:emana?(wooded?26:14):junction?22:38){
     const d=rank?8.4:emana?5.3+1.2*Math.sin(s+z8):junction?5.4:7.1,p=at(s,d);
     if(!junction&&Math.abs(north)>92)continue;
     if(r.id==='189923352'&&z7> -575)continue;
     if(emana&&!market&&!rank&&(Math.round(z8+s)%4===0||Math.abs(emanaZ(p[1],origin)+365)<9))continue;
     if(!open(p,1.9)||!free(p,market?4.7:emana?6:9))continue;
     if(plan.stalls.some(({p:q})=>Math.hypot(p[0]-q[0],p[1]-q[1])<(market?5:rank?7:emana?9:18)))continue;
     if(![-1.6,0,1.6].every(u=>[-1.5,1.5].every(v=>safe(at(s+u,d+v),.42))))continue;
     const seed=Math.abs(Math.round(jamotZ(p[1],origin)));
     plan.stalls.push({p,market:market||emana,angle:-Math.atan2(dz,dx),seed:market?(seed*7919)%1009:seed});
     occupied.push(p);
    }
    if(emana&&wooded)for(let s=2;s<len;s+=8.3){
     const p=at(s,9+1.8*Math.sin(s+z8));
     if(open(p,1.6)&&free(p,5)){plan.trees.push(p);occupied.push(p);}
    }
    if(wooded)for(let s=1;s<len;s+=6.7){
     const p=at(s,20+3*Math.sin(z6+s));
     if(open(p,2.1)&&free(p,5.7)){plan.trees.push(p);occupied.push(p);}
    }
    for(let s=4;s<len-2;s+=leafy?9.3:19.5){
     const p=at(s,13+2*Math.cos(north+s));
     if(open(p,2)&&free(p,6)){plan.trees.push(p);occupied.push(p);}
    }
   }
   for(let s=3;s<len;s+=24){
    const p=at(s,3.25);
    if(open(p,.5)&&free(p,16)){
     plan.lamps.push({p,angle:-Math.atan2(dz,dx),side,twin:true});occupied.push(p);
    }
   }
   if(grove)for(let s=3;s<len;s+=8.7){
    const p=at(s,12+2.8*Math.sin(s));
    if(open(p,2.4)){plan.trees.push(p);occupied.push(p);}
   }
   for(let s=5;s<len;s+=9){
    const offset=rank?2.45:5.8,p=at(s,offset);
    const bay=emana&&!market&&(rank||Math.round(z8+s)%3!==0)&&
     [-2.5,0,2.5].every(u=>[-1.2,1.2].every(v=>safe(at(s+u,offset+v),.25)));
    if((!emana&&trade&&!wooded&&!circle||bay)&&open(p,2.5)&&(emana|| (bata?Math.floor(s/9)%2===1:Math.floor(s/9)%3!==1))){
     plan.parking.push({x:p[0],z:p[1],dx,dz,taxi:rank||plan.parking.length%3===0});occupied.push(p);
    }else if(open(p,.85)&&free(p,6)){
     if(circle||trade&&(!bata||Math.floor(s/9)%3===1||tongolo&&!wooded&&Math.floor(z6)%3===0))plan.palms.push({x:p[0],z:p[1],seed:plan.palms.length,h:4.7+Math.sin(p[0]),crown:2,full:true});
     else plan.trees.push(p);
     occupied.push(p);
    }
   }
  }
 }
 for(const [x,z,radius,ring] of [[cx,cz,38,square.length===4],[tx,tz,34,false]]){
  if(!inside([x,z])||!world.roadSegments.some(r=>r.id===(x===cx?'35897075':'191151536')))continue;
  plan.islands.push({x,z,ring});
  for(let i=0;i<96;i++){
   const a=i*Math.PI/48;
   const point=d=>[x+Math.cos(a)*d,z+Math.sin(a)*d];
   const p=point(radius-1.6);
   const clear=q=>!ring||square.some(g=>insidePolygon(...q,g.points));
   if(clear(p)&&safe(p,.65))plan.beds.push({p,a,i});
   if(i%4)continue;
   const q=point(i%8===0?radius-9:radius-15);
   if(!clear(q)||!open(q,1.3))continue;
   if(i%12===0)plan.trees.push(q);
   else plan.palms.push({x:q[0],z:q[1],seed:i,h:4.8+.95*Math.cos(i),crown:2.1,full:true});
   occupied.push(q);
  }
 }
 if(portals.every(inside)&&world.roadSegments.some(r=>r.id==='191151536')){
  for(const [x,z,angle,label] of [[-44,105,-.18,'Nlongkak'],[-8,6,Math.PI-.56,'Centre-ville']]){
   const [u,v]=project(x,z);
   for(const side of [1,-1,1.4,-1.4,1.8,-1.8]){
    const p=[u+side*9*Math.cos(angle),v-side*9*Math.sin(angle)];
    if(!safe(p,.36))continue;
    plan.signs.push({p,angle,label});break;
   }
  }
 }
}

// A single irregular crown shared by all hedge plants. Keep shared edge
// positions coherent and shade the lower leaves darker than the new growth.
function hedgeCrown(){
 const geo=new T.IcosahedronGeometry(1,2),p=geo.attributes.position,colors=[];
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const noise=Math.sin(23*x+37*y-19*z)*Math.cos(11*x-16*y+28*z);
  const r=.97+.18*noise;
  p.setXYZ(i,x*r,y*r,z*r);
  const value=.55+.27*y+.21*noise;
  colors.push(.83*value,value,.72*value);
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geo.computeVertexNormals();
 return geo;
}
function addSquares(scene,world,plan,solids,box){
 const shrubs=[],pots=[];
 const green=['#59692c','#849039','#657e36','#9ca441'];
 const pointSolid=(x,z,r)=>solids.push({a:[x,z],b:[x,z],r});
 if(world.expressIsland){
  const [x,z]=world.expressIsland,y=world.groundY(x,z);
  const steel='#636d66';
  // Keep the crossing footpaths open between the narrow planted beds.
  for(let i=0;i<8;i++){
   const a=(i+.5)*Math.PI/4,u=x+6.6*Math.cos(a),v=z+6.6*Math.sin(a),base=world.groundY(u,v);
   if(world.roadSurfaceAt(u,v))continue;
   pots.push([u,base+.5,v,.14,1.3,.14,'#745340']);
   for(let j=0;j<5;j++){
    const radius=1.04-j*.146;
    shrubs.push([u,base+1.6+j*1.1,v,radius,1.55,radius,green[(i+j)%3]]);
   }
   pointSolid(u,v,.25);
  }
  for(const a of [-1,1])for(const b of [-1,1]){
   const u=x+a*2.7,v=z+b*2.7;
   pots.push([u,world.groundY(u,v)+3.86,v,.095,8.05,.095,steel]);
   pointSolid(u,v,.12);
   for(const h of [7.6,8.85]){
    box(x,y+h,v,5.65,.105,.1,0,steel);
    box(u,y+h,z,.1,.105,5.65,0,steel);
   }
   for(let j=0;j<5;j++){
    box(x+a*j*.6,y+8.23,v,.067,1.27,.065,0,steel);
    box(u,y+8.23,z+b*j*.6,.065,1.27,.067,0,steel);
   }
  }
 }
 for(const {p:[x,z],a,i} of plan.beds){
  for(let j=-2;j<=2;j++){
   const u=x-.47*j*Math.sin(a),v=z+.47*j*Math.cos(a);
   const size=.47+.08*Math.sin(17*i+5*j);
   shrubs.push([u,world.groundY(u,v)+.22,v,size,.39+.1*Math.sin(i+j),size,green[(i+j+4)%4]]);
   if(i%3===0)for(let k=0;k<4;k++){
    const t=j*6.7+k*1.65;
    shrubs.push([u+.23*Math.cos(t),world.groundY(u,v)+.51+.08*Math.sin(t),v+.23*Math.sin(t),.075,.066,.08,j%2?'#ff8b67':'#e34751']);
   }
  }
 }
 for(const {x,z,ring} of plan.islands){
  if(!ring)continue;
  const y=world.groundY(x,z);
  // A low stylised basin inside the four radial walks.
  const disc=(r,h,dy,color)=>pots.push([x,y+dy,z,r,h,r,color]);
  disc(2.28,.58,.06,'#99846c');disc(2.2,.26,.45,'#e1dabd');disc(2.01,.04,.59,'#5e969c');
  for(let i=0;i<4;i++){
   const a=i*Math.PI/2+.6;
   const u=x+1.05*Math.cos(a),v=z+1.05*Math.sin(a);
   pots.push([u,y+2.35,v,.17,3.55,.17,'#544635']);
   for(let j=0;j<5;j++)pots.push([u,y+1+j*.6,v,.183,.076,.183,'#c79856']);
  }
  for(let i=0;i<3;i++){
   const g=new T.TorusGeometry(1.63-i*.25,.145,8,48);
   g.rotateX(Math.PI/2);
   const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color:'#b88d53',metalness:.4,roughness:.48}));
   mesh.position.set(x,y+3.45+i*.58,z);scene.add(mesh);
  }
  pointSolid(x,z,2.28);
 }
 for(const {p:[x,z],angle,label,link} of plan.signs){
  const y=world.groundY(x,z);
  pots.push([x,y+1.45,z,.069,2.9,.069,'#666e70']);
  box(x,y+3.39,z,3.48,1.02,.105,angle,'#e1dfce');
  const mat=lettering(label+'  ↑','#faf6dd',link?'#16754c':'#215989',link);
  if(mat){
   const face=new T.Mesh(new T.PlaneGeometry(3.38,.92),mat);
   face.rotation.y=angle;face.position.set(x+.06*Math.sin(angle),y+3.39,z+.06*Math.cos(angle));scene.add(face);
  }
  pointSolid(x,z,.1);
 }
 for(const [items,geometry] of [[shrubs,hedgeCrown],[pots,()=>new T.CylinderGeometry(1,1,1,32)]]){
  if(!items.length)continue;
  const batch=new T.InstancedMesh(geometry(),new T.MeshStandardMaterial({roughness:.91,vertexColors:items===shrubs}),items.length);
  const o=new T.Object3D();
  items.forEach(([x,y,z,w,h,d,color],i)=>{
   o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=i*2.39;o.updateMatrix();
   batch.setMatrixAt(i,o.matrix);batch.setColorAt(i,new T.Color(color));
  });
  batch.receiveShadow=true;scene.add(batch);
 }
}

export function avenueOccupancy(cell=24){
 const bins=new Map();
 const push=(...points)=>{
  for(const p of points){
   const x=Math.floor(p[0]/cell),z=Math.floor(p[1]/cell);
   if(!bins.has(x))bins.set(x,new Map());
   const row=bins.get(x);
   if(!row.has(z))row.set(z,[]);
   row.get(z).push(p);
  }
 };
 const free=(p,d)=>{
  const maxX=Math.floor((p[0]+d)/cell),maxZ=Math.floor((p[1]+d)/cell);
  for(let x=Math.floor((p[0]-d)/cell);x<=maxX;x++){
   const row=bins.get(x);if(!row)continue;
   for(let z=Math.floor((p[1]-d)/cell);z<=maxZ;z++){
    const points=row.get(z);if(!points)continue;
    for(const q of points)if(Math.hypot(q[0]-p[0],q[1]-p[1])<=d)return false;
   }
  }
  return true;
 };
 return {push,free};
}

export function avenueLayout(world,areas,origin){
 const plan={walks:[],parking:[],palms:[],trees:[],fences:[],lamps:[],paved:[],lawn:[],courts:courtsFor(areas)};
 const green=areas.filter(a=>a.tags.leisure==='pitch'||a.tags.natural==='water');
 const entrance=shopApron(world,plan.paved);
 plan.shopAccess=entrance;
 const outsidePlaza=([x,z],r)=>{
  if(!world.reunion)return true;
  const u=x-world.reunion[0],v=z-world.reunion[1];
  return Math.hypot(u,v)>30+r&&!(u>0&&u<58&&Math.abs(v)<12+r);
 };
 const safe=(p,r)=>outsidePlaza(p,r)&&
  (!world.expressIsland||Math.hypot(p[0]-world.expressIsland[0],p[1]-world.expressIsland[1])>9+r)&&
  entrance.every(q=>Math.hypot(p[0]-q.x,p[1]-q.z)>r+2.75)&&Math.max(...p.map(Math.abs))<642&&!world.roadSurfaceAt(...p)&&!world.surfaceAt?.(...p)?.sidewalk&&
  !world.blocked(...p,r)&&!green.some(a=>insidePolygon(...p,a.points));
 const gateAt=(side,z)=>side<0?(Math.abs(z-50)<7||Math.abs(z+382)<6):Math.abs(z+217)<6;
 const occupied=avenueOccupancy();
 const free=occupied.free;
 for(const r of world.roadSegments){
  if(!avenue.has(r.id))continue;
  const dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],len=Math.hypot(dx,dz);
  if(len<2)continue;
  for(const side of [-1,1]){
   const at=(s,d)=>[r.a[0]+(dx*s-side*dz*(r.width/2+d))/len,r.a[1]+(dz*s+side*dx*(r.width/2+d))/len];
   const referenceZ=s=>at(s,0)[1]+(3.8743242-origin[1])*111320;
   for(let s=0;s<len;s+=3){
    const t=Math.min(len,s+3),mid=(s+t)/2,z=referenceZ(mid);
    const school=side<0&&z> -70&&z<149;
    const radio=side<0&&z< -330&&z> -420;
    const court=side>0&&z< -154&&z> -275;
    const office=side>0&&z> -57&&z<250;
    const gate=gateAt(side,z);
    const depth=radio?25:school?17:office?13:side<0&&z< -90?18:7;
    const verge=school||court||(!office&&!radio);
    for(const [a,b,faces] of [[0,2.95,plan.paved],[2.95,depth,verge&&!gate?plan.lawn:plan.paved]]){
     const u=at(s,a),v=at(t,a),w=at(t,b),q=at(s,b);
     if(world.blocked(...at(mid,(a+b)/2),.12))continue;
     faces.push([u,v,w],[u,w,q]);
    }
    if(side<0&&z< -90&&z> -320&&Math.floor(mid/3)%4===1){
     const p=at(mid,13+2*Math.sin(z*.16));
     if(safe(p,2)&&free(p,6)){plan.trees.push(p);occupied.push(p);}
    }
    if((school||radio||court)&&!gate&&t-s>1){
     const off=radio?12:school?9:4.5;
     const a=at(s,off),b=at(t,off);
     if([a,b,at(mid,off)].every(p=>safe(p,.46))){
      plan.fences.push({a,b,style:radio?'radio':school?'school':'club'});
     }
    }
   }
   for(let s=4;s<len-10;s+=32){
    const t=Math.min(s+24,len-3);
    if([s,(s+t)/2,t].every(k=>safe(at(k,1.94),.48)))plan.walks.push([at(s,1.94),at(t,1.94)]);
   }
   for(let s=7;s<len-3;s+=28){
    const p=at(s,2.85);
    if(!gateAt(side,referenceZ(s))&&safe(p,.55)&&free(p,5)){
     plan.lamps.push({p,angle:-Math.atan2(dz,dx),side});occupied.push(p);
    }
   }
   for(let s=4;s<len-3;s+=8.2){
    const z=referenceZ(s);
    if(gateAt(side,z))continue;
    const streetParking=side>0&&z> -50&&z<246||side<0&&z< -336&&z> -416;
    const p=at(s,streetParking?5.8:5.6);
    if(!safe(p,streetParking?2.55:1)||!free(p,3.8))continue;
    if(streetParking&&Math.floor(s/8)%4!==2){
     plan.parking.push({x:p[0],z:p[1],dx,dz});occupied.push(p);
    }else if(!streetParking&&side<0&&z< -60){
     plan.trees.push(p);occupied.push(p);
    }else if(!streetParking||z>150){
     plan.palms.push({x:p[0],z:p[1],seed:plan.palms.length,h:4.6+.94*Math.sin(z),crown:1.75,full:true});occupied.push(p);
    }
   }
  }
 }
 extendAvenue(plan,world,areas,origin,safe,free,occupied);
 plan.coaches=[];
 linkSigns(plan,world,safe,free,occupied);
 corridorLayout(plan,world,safe,free,occupied,grassPatch);
 if(world.stadiumCentre)stadiumGrounds(plan,world,safe,free,occupied);
 // Include the pedestal and check other lanes at intersections.
 plan.lamps=plan.lamps.filter(({p:[x,z]})=>{
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4;
   if(world.roadSurfaceAt(x+.39*Math.cos(a),z+.39*Math.sin(a)))return false;
  }
  return !world.roadSurfaceAt(x,z);
 });
 return plan;
}

export function addAdenauer(scene,world,areas,origin,pavingTexture,grassTexture){
 if(!world.roadSegments.some(r=>r.frontage||avenue.has(r.id)||streets.has(r.id)))return;
 const plan=avenueLayout(world,areas,origin),solids=[],parts=[];
 const box=(x,y,z,w,h,d,angle,color)=>parts.push({x,y,z,w,h,d,angle,color});
 const surface=(faces,offset,color,map=null,scale=3)=>{
  if(!faces.length)return;
  const g=world.drapedGeometry(faces,offset,scale);
  if(!g)return;
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({map,color,roughness:1,side:T.DoubleSide}));
  mesh.receiveShadow=true;scene.add(mesh);
 };
 surface(plan.paved,.029,'#bba58c',pavingTexture);
 surface(plan.lawn,.016,'#8a9b5b',grassTexture,5);
 const clay=[],lines=[];
 const along=(a,b,h,d,y,color)=>{
  const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
  box(x,world.groundY(x,z)+y,z,Math.hypot(b[0]-a[0],b[1]-a[1]),h,d,-Math.atan2(b[1]-a[1],b[0]-a[0]),color);
 };
 for(const {a,b,red} of plan.curbs)along(a,b,.145,.27,.078,red?'#ac412f':'#e9dfc9');
 for(const {at} of plan.courts){
  const quad=(faces,u,v,w,h)=>{
   const a=at(u,v),b=at(w,v),c=at(w,h),d=at(u,h);
   faces.push([a,b,c],[a,c,d]);
  };
  quad(clay,0,0,1,1);
  for(const u of [.02,.14,.86,.98])quad(lines,u-.004,.015,u+.004,.985);
  for(const v of [.015,.232,.768,.985])quad(lines,v<.1||v>.9?.02:.14,v-.002,v<.1||v>.9?.98:.86,v+.002);
  quad(lines,.496,.232,.504,.768);
  for(let i=0;i<8;i++){
   const a=at(i/8,.5),b=at((i+1)/8,.5);
   along(a,b,.055,.07,1,'#eee9d9');
   for(let k=1;k<9;k++)along(a,b,.022,.03,k*.11,'#414544');
  }
  for(const u of [0,1]){
   const [x,z]=at(u,.5);
   box(x,world.groundY(x,z)+.55,z,.084,1.1,.084,0,'#254934');
  }
  solids.push({a:at(0,.5),b:at(1,.5),r:.05});
 }
 surface(clay,.034,'#b46346');surface(lines,.046,'#f1e7d2');
 const steel='#4d534b';
 for(const {a,b,style} of plan.fences){
  const radio=style==='radio',club=style==='club',h=club?.28:radio?1.18:1.42;
  const stone=radio?'#bd9078':'#d7c8ad';
  along(a,b,h,.22,h/2,stone);along(a,b,.085,.29,h,radio?'#835a47':'#ece0ca');
  if(radio){
   // Raised piers and a dipped coping along the Radio frontage.
   const point=t=>a.map((v,i)=>v+(b[i]-v)*t);
   for(let j=0;j<12;j++){
    const rise=.12+.54*(1-Math.sin(Math.PI*(j+.5)/12));
    along(point(j/12),point((j+1)/12),rise,.22,h+rise/2,stone);
    along(point(j/12),point((j+1)/12),.065,.27,h+rise,'#835a47');
   }
  }else along(a,b,.048,.045,h+.63,steel);
  const angle=-Math.atan2(b[1]-a[1],b[0]-a[0]);
  for(let i=0;i<13;i++){
   const x=a[0]+(b[0]-a[0])*i/13,z=a[1]+(b[1]-a[1])*i/13;
   if(i===0)box(x,world.groundY(x,z)+h/2+.39,z,.245,h+.78,.27,angle,stone);
   else if(!radio)box(x,world.groundY(x,z)+h+.37,z,.028,.75,.03,angle,steel);
  }
  solids.push({a,b,r:.15});
 }
 addGroundcover(scene,world,plan.grassClumps);
 addCourtyards(plan.courtside,world,box,solids,scene);
 addSquares(scene,world,plan,solids,box);
 if(world.reunion)addReunion(scene,world,solids,box,surface,grassTexture,pavingTexture);
 for(const {a,b,tags,width} of world.roadSegments){
  if(tags?.deck!=='yes')continue;
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),n=Math.ceil(len/2.5);
  for(const side of [-1,1]){
   const offset=(width/2+1.6)*side;
   for(let j=0;j<n;j++){
    const x=a[0]+dx*(j+.5)/n-dz*offset/len,z=a[1]+dz*(j+.5)/n+dx*offset/len;
    if(world.roadSurfaceAt(x,z))continue;
    const y=world.groundY(x,z),angle=-Math.atan2(dz,dx);
    box(x,y+.58,z,.13,1.22,.13,angle,'#827c71');
    for(const h of [.46,1.08])box(x,y+h,z,len/n+.02,.092,.088,angle,'#dcd3bd');
   }
  }
 }
 bananaStand(scene,world,plan.bananas,solids);
 addWestStands(scene,world,plan.westStands,box,solids);
 addEastEdges(plan,world,box,solids);
 addKiosks(world,plan.kiosks,solids,box);
 addStalls(scene,world,plan.stalls,solids,box);
 addCoach(scene,world,plan.coach,solids);
 addCoach(scene,world,plan.mezam,solids);
 for(const coach of plan.coaches)addCoach(scene,world,coach,solids);
 for(const {p:[x,z],angle,side,twin} of plan.lamps){
  const y=world.groundY(x,z);
  box(x,y+3.9,z,.105,7.8,.105,angle,steel);
  box(x,y+.43,z,.24,.86,.24,angle,'#8c8981');
  for(const [d,w,h,color] of [[1.05,2.1,7.75,steel],[2.16,.85,7.71,'#a4a59e'],[2.16,.72,7.63,'#e1ddc2']])
   for(const dir of twin?[1,-1]:[side])
    box(x-dir*d*Math.sin(angle),y+h,z-dir*d*Math.cos(angle),d===1.05?.09:.32,.095,w,angle,color);
  solids.push({a:[x,z],b:[x+.01,z],r:.13});
 }
 if(parts.length){
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.88}),parts.length);
  const o=new T.Object3D();
  parts.forEach(({x,y,z,w,h,d,angle,color},i)=>{
   o.position.set(x,y,z);o.rotation.y=angle;o.scale.set(w,h,d);o.updateMatrix();
   mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,new T.Color(color));
  });
  mesh.receiveShadow=true;scene.add(mesh);
 }
 if(plan.palms.length)addPalms(scene,world,plan.palms);
 if(plan.trees.length)woodland(scene,world,plan.trees,leafSpray(),origin);
 for(const [x,z] of [...plan.trees,...plan.palms.map(p=>[p.x,p.z])])solids.push({a:[x,z],b:[x+.01,z],r:.23});
 const grid=new Map();
 for(const s of solids){
  for(let i=Math.floor((Math.min(s.a[0],s.b[0])-s.r)/16);i<=Math.floor((Math.max(s.a[0],s.b[0])+s.r)/16);i++)
   for(let j=Math.floor((Math.min(s.a[1],s.b[1])-s.r)/16);j<=Math.floor((Math.max(s.a[1],s.b[1])+s.r)/16);j++){
    const key=i+','+j;if(!grid.has(key))grid.set(key,[]);grid.get(key).push(s);
   }
 }
 const before=world.blocked;
 world.blocked=(x,z,r=.35)=>{
  if(before(x,z,r))return true;
  for(let i=Math.floor((x-r)/16);i<=Math.floor((x+r)/16);i++)
   for(let j=Math.floor((z-r)/16);j<=Math.floor((z+r)/16);j++)
    if(grid.get(i+','+j)?.some(s=>segmentDistance(x,z,s.a,s.b)<r+s.r))return true;
  return false;
 };
 const bays=plan.parking.filter(p=>!world.blocked(p.x,p.z,2.45));
 // Sample the complete sequence so both one-way streets receive parked vehicles.
 world.avenueParking=bays.length<=20?bays:Array.from({length:20},(_,i)=>bays[Math.floor((i+.5)*bays.length/20)]);
 world.roadSigns=plan.signs;
 world.shopAccess=plan.shopAccess;
 world.avenueWalks=plan.walks;
 return plan;
}

// Corrugated market shelters and repair yards share the avenue's box batch.
// Tyres use a separate instanced ring mesh, including a standing display.
// Draped lengths of fabric share a single mesh and a repeating wax-print motif.
function fabricRack(count){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const ctx=canvas.getContext('2d');
 ctx.fillStyle='#fffbec';ctx.fillRect(0,0,128,128);
 for(const [x,y] of [[0,0],[128,0],[0,128],[128,128],[64,64]]){
  ctx.save();ctx.translate(x,y);
  for(let i=0;i<8;i++){
   ctx.rotate(Math.PI/4);ctx.fillStyle=i%2?'#8f5365':'#1a243a';
   ctx.beginPath();ctx.ellipse(0,28,7,17,0,0,Math.PI*2);ctx.fill();
  }
  for(const [r,color] of [[17,'#162a46'],[12,'#ffb766'],[6,'#31214a']]){
   ctx.fillStyle=color;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 map.wrapS=map.wrapT=T.RepeatWrapping;
 const strip=new T.PlaneGeometry(1,1,16,24),pos=strip.attributes.position;
 for(let i=0;i<pos.count;i++){
  const u=pos.getX(i),t=.5-pos.getY(i),fold=Math.sin(u*19+t)*.016;
  pos.setXYZ(i,u*.366, -t*1.24+fold,Math.min(.995,t*1.7)+fold*1.4);
  strip.attributes.uv.setXY(i,(u+.5)*1.5,t*6);
 }
 strip.computeVertexNormals();
 return new T.InstancedMesh(strip,new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.95}),count);
}

// Approximate the silhouette at the centre of OSM plaza 188121375.
// Two tapered concrete ribbons share a spine and converge at the summit.
function addReunion(scene,world,solids,box,surface,grass,paving){
 const [x,z]=world.reunion,y=world.groundY(x,z);
 const lawn=[],walk=[],at=(r,a)=>[x+r*Math.cos(a),z+r*Math.sin(a)];
 const step=Math.PI/48;
 for(let i=0;i<96;i++){
  const a=i*step,b=a+step,mid=(a+b)/2;
  const gate=Math.abs(Math.sin(mid*4))<.32;
  for(const [lo,hi,faces] of [[7,16,walk],[16,26,gate?walk:lawn],[26,28,walk],[28,31,gate?walk:lawn]]){
   const u=at(lo,a),v=at(lo,b),w=at(hi,b),q=at(hi,a);
   if(lo===28&&Math.cos(mid)>.9)continue;
   if([u,v,w,q].every(p=>!world.roadSurfaceAt(...p)))faces.push([u,v,w],[u,w,q]);
  }
  if(gate)continue;
  const [u,v]=at(28,mid),h=world.groundY(u,v),angle=-mid-Math.PI/2;
  const [hx,hz]=at(24.8,mid);
  box(hx,world.groundY(hx,hz)+.34,hz,1.67,.76,1.14,angle,['#5a792c','#537028','#49682b'][i%3]);
  box(u,h+.18,v,1.88,.42,.42,angle,'#b1a68d');
  for(const y of [.48,1.45])box(u,h+y,v,1.86,.058,.07,angle,'#273234');
  for(let j=0;j<7;j++){
   const [px,pz]=at(28,a+j*step/7);
   box(px,h+.95,pz,j?.036:.095,1.25,j?.036:.095,angle,'#253034');
  }
  solids.push({a:at(28,a),b:at(28,b),r:.22});
 }
 // East entrance and flanking lawns follow the ground up to the pavement.
 for(let u=28;u<50;u+=2)for(let v=-12;v<12;v+=2){
  const q=[[x+u,z+v],[x+u+2,z+v],[x+u+2,z+v+2],[x+u,z+v+2]];
  if(q.some(p=>world.roadSurfaceAt(...p)))continue;
  const faces=Math.abs(v+1)<4?walk:lawn;
  faces.push([q[0],q[1],q[2]],[q[0],q[2],q[3]]);
 }
 surface(walk,.046,'#d7c8b3',paving,3);
 surface(lawn,.033,'#839c50',grass,5);
 const stone=new T.MeshStandardMaterial({color:'#ded2b8',roughness:.94,side:T.DoubleSide});
 const bronze=new T.MeshStandardMaterial({color:'#695241',roughness:.76});
 function add(geo,mat,h){
  const m=new T.Mesh(geo,mat);
  m.position.set(x,y+h,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);
 }
 for(let i=0;i<5;i++)add(new T.CylinderGeometry(11-i*.62,11.3-i*.62,i?.25:1.55,64),stone,i?.32+i*.25:-.3);
 add(new T.CylinderGeometry(.76,3.8,20,48),bronze,11.5);
 add(new T.CylinderGeometry(.06,1.1,7,32),stone,24.5);
 const pos=[],faces=[];
 for(const start of [0,Math.PI]){
  for(let i=0;i<=144;i++){
   const t=i/144,a=start+t*Math.PI*4.5,r=1.05+7.9*(1-t)**1.35;
   const k=pos.length/3;
   for(const [w,h] of [[.45,0],[1,0],[.96,2.2],[.44,2.68]])
    pos.push(r*w*Math.cos(a),1.27+t*19.7+h*(1-.38*t),r*w*Math.sin(a));
   if(!i)continue;
   for(let j=0;j<4;j++){
    const u=k+j,v=k+(j+1)%4;
    faces.push(u-4,v-4,v,u-4,v,u);
   }
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setIndex(faces);geo.computeVertexNormals();add(geo,stone,0);
 solids.push({a:[x,z],b:[x+.01,z],r:11.3});
}

function addWestStands(scene,world,stands,box,solids){
 const count=stands.filter(s=>s.garage).length;
 const tyres=count&&new T.InstancedMesh(new T.TorusGeometry(.298,.099,9,24),new T.MeshStandardMaterial({color:'#262327',roughness:.89}),count*8);
 let index=0;
 const grills=stands.filter(s=>s.grill).length;
 const drum=grills&&new T.InstancedMesh(new T.CylinderGeometry(.36,.36,1.58,20,1,false,Math.PI,Math.PI),
  new T.MeshStandardMaterial({color:'#423833',roughness:.88,side:T.DoubleSide}),grills);
 const clothCount=stands.filter(s=>s.textiles).length;
 const fabrics=clothCount&&fabricRack(clothCount*6);
 const labels=new Map();
 let fabricIndex=0,braziers=0;
 for(const {p:[x,z],angle,side,seed,garage,grill,textiles,books,phones,parts} of stands){
  const c=Math.cos(angle),s=Math.sin(angle),ground=world.groundY(x,z);
  const at=(u,v)=>[x+c*u-s*side*v,z-s*u-c*side*v];
  function part(u,y,v,w,h,d,color){
   const [px,pz]=at(u,v);box(px,ground+y,pz,w,h,d,angle,color);
  }
  const beam='#785337',metal=['#8c9699','#92634d','#6d827d'][seed%3];
  for(const u of [-1.17,1.17])for(const v of [-.72,.72])part(u,1.16,v,.094,2.4,.094,beam);
  for(const v of [-.72,.72])part(0,2.26,v,2.72,.13,.1,beam);
  for(let i=0;i<5;i++){
   const h=2.33+i*.04;
   part(0,h,i*.46-.92,2.97,.055,.5,metal);
   for(let j=-5;j<=5;j++)part(j*.26,h+.043,i*.46-.92,.04,.05,.5,metal);
  }
  if(books||phones||parts){
   const [label,color]=parts?['PIÈCES AUTO','#a03523']:books?
    [seed%2?'LIBRAIRIE':'PAPETERIE','#10655c']:[seed%2?'TÉLÉPHONIE':'ACCESSOIRES','#164886'];
   // The local positive v axis faces the street on both sides.
   part(0,2.38,1.15,2.94,.55,.09,color);
   part(0,2.12,1.16,2.96,.04,.11,'#f7d192');
   if(!labels.has(label))labels.set(label,lettering(label,'#fff6df',color,true));
   const mat=labels.get(label);
   if(mat){
    const [px,pz]=at(0,1.203);
    const face=new T.Mesh(new T.PlaneGeometry(2.84,.46),mat);
    face.position.set(px,ground+2.39,pz);
    face.rotation.y=angle+(side>0?Math.PI:0);
    scene.add(face);
   }
   for(const u of [-1.22,1.22])part(u,2.34,.93,.056,.08,.51,beam);
  }
  if(books||phones){
   const palette=['#eac259','#418384','#db6b4c','#4f5593','#d5d9c9'];
   part(0,.84,.42,2.38,.085,.77,beam);
   for(const u of [-1.03,1.03])part(u,.42,.42,.08,.84,.66,beam);
   part(0,1.44,-.64,2.34,1.48,.074,'#473a32');
   for(let j=0;j<3;j++){
    const y=.86+j*.42;
    part(0,y,-.47,2.31,.048,.36,beam);
    for(let i=0;i<8;i++){
     const u=(i-3.5)*.274,col=palette[(seed+i+j*3)%5];
     if(books){
      part(u,y+.19,-.45,.245,.31,.06,col);
      part(u,y+.25,-.414,.196,.03,.01,'#f5eace');
     }else{
      part(u,y+.19,-.45,.15,.28,.05,col);
      part(u,y+.19,-.42,.12,.23,.012,'#1d2831');
     }
    }
   }
   for(let j=0;j<5;j++)for(let k=0;k<1+(seed+j)%4;k++){
    const u=(j-2)*.428,y=.916+k*.079;
    part(u,y,.44,.36,.076,.46,palette[(seed+j+k)%5]);
    if(books)part(u,y,.672,.34,.058,.01,'#ded4b6');
   }
  }else if(textiles){
   part(0,1.58,-.32,2.4,.048,.045,'#463934');
   part(0,.84,.42,2.26,.084,.84,beam);
   for(const u of [-.98,.98])part(u,.42,.42,.075,.84,.69,beam);
   const o=new T.Object3D();
   for(let j=0;j<6;j++){
    const [px,pz]=at((j-2.5)*.371,-.32);
    o.position.set(px,ground+1.6,pz);
    o.rotation.y=angle+(side===1?Math.PI:0);
    o.scale.set(1,1+.024*Math.sin(seed+j),1);
    o.updateMatrix();
    fabrics.setMatrixAt(fabricIndex,o.matrix);
    fabrics.setColorAt(fabricIndex++,new T.Color(['#ff993c','#1bc8bd','#ffca3c','#e75f83','#629fe7','#a1d459'][(seed+j)%6]));
   }
  }else if(grill){
   // Half steel drum on a welded frame, with charcoal and skewers facing the street.
   const o=new T.Object3D(),[px,pz]=at(0,.35);
   o.position.set(px,ground+.96,pz);
   o.rotation.set(0,angle,Math.PI/2,'YXZ');
   o.updateMatrix();drum.setMatrixAt(braziers++,o.matrix);
   for(const u of [-.65,.65]){
    for(const v of [.08,.62])part(u,.43,v,.043,.86,.043,'#393332');
    part(u,.74,.35,.055,.05,.68,'#393332');
   }
   part(0,.89,.35,1.54,.12,.66,'#292523');
   for(let j=0;j<14;j++){
    const u=(j-6.5)*.11;
    part(u,.956,.35,.013,.012,.73,'#807775');
    if((j+seed)%4===0)continue;
    part(u,.99,.47,.018,.02,.94,'#c59861');
    for(let k=0;k<4;k++)part(u,.994,.12+k*.126,.084,.073,.107,['#702e15','#a04921','#502516'][(k+j+seed)%3]);
   }
   part(0,1.16,-.71,2.24,.08,.42,beam);
   for(let i=0;i<5;i++)part(.15*i-.8,1.34,-.7,.095,.28,.1,i%2?'#b83b22':'#dda936');
  }else if(garage){
   if(parts){
    for(const u of [-1,1])part(u,1.05,-.65,.063,2.1,.07,'#41494b');
    for(let i=0;i<3;i++){
     const y=1+i*.39;
     part(0,y,-.61,2.04,.05,.35,'#535756');
     for(let j=0;j<7;j++){
      const u=(j-3)*.265;
      part(u,y+.165,-.58,.22,.28,.16,['#ac3421','#dba237','#365382'][(seed+i+j)%3]);
      part(u,y+.16,-.495,.19,.1,.015,'#f1e7c9');
      part(u+.054,y+.325,-.58,.064,.043,.065,'#272522');
     }
    }
   }
   const o=new T.Object3D();
   for(let i=0;i<8;i++){
    const [px,pz]=at(i<4?-.68:i<7?.28:.65,i===7?.65:-.19);
    o.position.set(px,ground+(i===7?.4:.1+(i%4)*.201),pz);
    o.rotation.set(i===7?0:Math.PI/2,i===7?angle+.32:0,0);
    o.updateMatrix();tyres.setMatrixAt(index++,o.matrix);
   }
  }else{
   const colors=['#be4835','#e7b648','#167477','#394e88','#e4dac1','#9d4051'];
   part(0,2.12,-.54,2.35,.052,.054,beam);
   for(let i=0;i<7;i++){
    const h=.98+.25*Math.sin(i+seed),u=(i-3)*.302;
    part(u,2.12-h/2,-.54,.29,h,.038,colors[(i+seed)%6]);
    for(let k=0;k<2;k++)part(u,2.22-h+k*.09,-.515,.292,.044,.023,colors[(i+seed+3)%6]);
   }
   part(0,.78,.4,2.33,.092,.73,beam);
   for(const u of [-.97,.97])part(u,.39,.4,.09,.78,.52,beam);
   for(let j=0;j<4;j++)for(let i=0;i<3+(seed+j)%3;i++)
    part((j-1.5)*.51,.87+i*.08,.42,.46,.078,.52,colors[(seed+j+i)%6]);
  }
  solids.push({a:at(-.68,0),b:at(.68,0),r:.93});
 }
 if(fabrics){fabrics.castShadow=true;fabrics.receiveShadow=true;scene.add(fabrics);}
 if(drum){drum.castShadow=true;drum.receiveShadow=true;scene.add(drum);}
 if(tyres){tyres.castShadow=true;tyres.receiveShadow=true;scene.add(tyres);}
}
