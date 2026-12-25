import * as T from 'three';
import {addPalms} from './poste-residence-court.js';

// Footprints are mapped. Heights, repeating bays and finishes are estimates.
export const landmarkHeight=id=>({'37757299':18,'192866062':8.4,'207197253':7.6,'971965944':8.8})[id];

function fascia(text){
 if(typeof document==='undefined')return null;
 const canvas=document.createElement('canvas');
 canvas.width=1024;canvas.height=96;
 const ctx=canvas.getContext('2d');
 ctx.fillStyle='#efe4c8';ctx.fillRect(0,0,1024,96);
 ctx.font='bold 54px Arial';ctx.textAlign='center';ctx.fillStyle='#463933';
 ctx.fillText(text,512,68,980);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 return new T.MeshStandardMaterial({map,roughness:.8,side:T.DoubleSide});
}

export function buildLandmark(b,{add,wall,rect,flatPlane,registerSolid,groundY}){
 if(b.id==='207197253'||b.id==='971965944')return southwestLandmark(b,add,wall,rect,flatPlane,registerSolid,groundY);
 const market=String(b.id)==='192866062',p=b.points,h=b.h;
 const mat=(color,roughness=.85)=>new T.MeshStandardMaterial({color,roughness,side:T.DoubleSide});
 const stone=mat(market?'#dd9572':'#dec7a6'),trim=mat('#f3e7d0'),frame=mat('#635b55');
 const glass=mat('#385361',.32),roof=mat(market?'#80394b':'#bcb8ac'),blind=mat('#aaa69e'),brick=mat('#c87856');
 const sign=fascia(market?'MARCHÉ D’EKOUNOU':'PALAIS DES CONGRÈS DE YAOUNDÉ');
 const winding=Math.sign(p.slice(1).reduce((sum,[x,z],i)=>sum+p[i][0]*z-p[i][1]*x,0));
 const cap=new T.ShapeGeometry(new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z))));
 cap.rotateX(-Math.PI/2);cap.translate(0,b.baseY+h,0);
 add(cap,roof,(b.minX+b.maxX)/2,(b.minZ+b.maxZ)/2);
 for(let i=0;i<p.length-1;i++){
  const [x,z]=p[i],dx=p[i+1][0]-x,dz=p[i+1][1]-z,len=Math.hypot(dx,dz);
  wall(p[i],p[i+1],b.baseY,h,stone);
  if(len<2)continue;
  const nx=winding*dz/len,nz=-winding*dx/len,angle=-Math.atan2(dz,dx);
  const at=(u,v)=>[x+dx*u/len+nx*v,z+dz*u/len+nz*v];
  function band(u,y,v,w,height,depth,material){
   const [a,c]=at(u,v);
   rect(w,height,depth,a,b.baseY+y,c,material,angle);
  }
  band(len/2,h,.16,len+.12,.48,.68,roof);
  if(len<6)continue;
  const n=Math.floor(len/(market?3.7:5)),span=len/n;
  const entrance=market?i===0||len>25&&nz>.7:i===3;
  if(market&&len>13){
   // Folded sheet-metal eaves. Extend inward so they don't cover the street.
   const [mx,mz]=at(len/2,-1.55);
   const slope=new T.BoxGeometry(len,.18,4.6);
   slope.rotateX(winding*-.28);slope.rotateY(angle);
   slope.translate(mx,b.baseY+h+.65,mz);add(slope,roof,mx,mz);
   for(let j=0;j<n;j++){
    const u=(j+.5)*span;
    band(j*span+.1,1.87,.45,.37,3.74,.44,brick);
    // A continuous soffit casts shade over the roller shutters.
    const r=span/2,profile=new T.Shape();
    profile.moveTo(-r,3.8);profile.lineTo(-r,2.52);
    profile.quadraticCurveTo(0,4.7,r,2.52);
    profile.lineTo(r,3.8);profile.closePath();
    const arch=new T.ExtrudeGeometry(profile,{depth:.33,bevelEnabled:false,curveSegments:12});
    const [px,pz]=at(u,.46+.165*winding);
    arch.rotateY(angle);arch.translate(px,b.baseY,pz);add(arch,brick,px,pz);
   }
  }
  const floors=market?2:3;
  for(let j=0;j<n;j++){
   const u=(j+.5)*span;
   for(let f=0;f<floors;f++){
    const shutter=market&&!f&&j%4!==1;
    const y=f*h/floors+(market?1.77:2.55);
    if(market&&f===1){
     for(const q of [-2,-1,0,1,2])band(u+q*(span-.44)/4,y,.21,.064,2.4,.11,trim);
     for(const q of [-2,-1,0,1,2])band(u,y+q*.59,.21,span-.44,.06,.11,trim);
    }
    band(u,y,.08,span-.44,market?(f?2.36:3):4.6,.12,shutter?blind:glass);
    if(shutter){
     const lift=j%3===0?.68:0;
     for(let k=1;k<14;k++)band(u,.28+k*.21,.16,span-.45,.024,.035,frame);
     if(lift)band(u,.28+lift/2,.17,span-.46,lift,.06,frame);
    }else{
     band(u,y,.2,.11,market?(f?2.36:3):4.6,.12,trim);
     band(u,y+.64,.2,span-.44,.09,.13,frame);
    }
   }
   band(j*span+.1,h/2,.22,market?.29:.55,h,.54,trim);
  }
  if(market){
   band(len/2,3.8,.52,len,.29,1.3,roof);
   band(len/2,4.07,.42,len,.26,.81,stone);
  }
  if(entrance){
   const w=Math.min(len*.85,market?22:39),depth=market?1.9:5.8,y=market?3.8:5.65;
   band(len/2,y,depth*.5,w,.46,depth,market?roof:stone);
   if(!market){
    for(let j=0;j<4;j++)band(len/2,y-.26,1+j*1.35,w,.18,.12,frame);
    for(const offset of [-16,-8,8,16]){
     const [px,pz]=at(len/2+offset,depth-1);
     band(len/2+offset,y/2,depth-1,1.05,y,1.05,stone);
     (b.canopyPosts??=[]).push({x:px,z:pz});
    }
   }
   for(let j=0;j<=12;j++)band(len/2+w*(j/12-.5),y-.23,depth*.5,.13,.23,depth,trim);
   if(sign){
    const [a,c]=at(len/2,depth+.065);
    flatPlane(w*.86,w*.08,a,b.baseY+y+.43,c,Math.atan2(nx,nz),sign);
   }
  }
 }
 b.visualStatus=market?'ekounou-market':'tsinga-congress';
}

export function streetDetails(world){
 const posts=world.buildings.flatMap(b=>b.canopyPosts||[]);
 if(posts.length){
  const before=world.blocked;
  world.blocked=(x,z,r=.35)=>before(x,z,r)||posts.some(p=>Math.abs(p.x-x)<r+.54&&Math.abs(p.z-z)<r+.54);
 }
 const market=world.buildings.find(b=>b.visualStatus==='ekounou-market');
 if(!market)return;
 // Rue 8.751 follows the long edge facing the market. Try both shoulders,
 // leaving the corner, pedestrian paths and driveways free.
 const bays=[],[cx,cz]=market.points[0];
 const access=new Set(['198805725','736396045','1250025980','1263272991']);
 const segments=world.roadSegments.filter(r=>access.has(String(r.id)));
 for(const {a,b,width} of segments){
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
  for(let s=3;s<len;s+=6.6)for(const side of [-1,1]){
   for(const margin of [3.4,4.6,6.2]){
    const gap=side*(width/2+margin);
    const x=a[0]+(dx*s+dz*gap)/len,z=a[1]+(dz*s-dx*gap)/len;
    if(Math.hypot(x-cx,z-cz)>110||Math.max(Math.abs(x),Math.abs(z))>610)continue;
    if(world.blocked(x,z,2.4)||bays.some(p=>Math.hypot(x-p.x,z-p.z)<5.4))continue;
    if([-2,0,2].some(t=>[-1,0,1].some(v=>{
     const u=x+(dx*t+dz*v)/len,w=z+(dz*t-dx*v)/len;
     return world.roadSurfaceAt(u,w)||world.surfaceAt(u,w)?.sidewalk;
    })))continue;
    bays.push({x,z,dx,dz,taxi:true});break;
   }
   if(bays.length>=8)break;
  }
  if(bays.length>=8)break;
 }
 bays.sort((a,b)=>Math.hypot(a.x-cx,a.z-cz)-Math.hypot(b.x-cx,b.z-cz));
 world.marketParking=bays.slice(0,8);
}

export function boulevardPalms(scene,world,roads){
 const palms=[];
 for(const r of roads){
  if(!/Boulevard Saint Jean Paul II/i.test(r.tags.name))continue;
  for(let i=1;i<r.points.length;i++){
   const [x,z]=r.points[i-1],[u,v]=r.points[i],len=Math.hypot(u-x,v-z);
   if(len<2)continue;
   for(let d=Math.min(9,len*.5);d<len;d+=19)for(const side of [-1,1]){
    const a=x+((u-x)*d+(v-z)*side*9)/len,c=z+((v-z)*d-(u-x)*side*9)/len;
    if(Math.max(Math.abs(a),Math.abs(c))>607||world.roadSurfaceAt(a,c)||world.surfaceAt(a,c)?.sidewalk||world.blocked(a,c,1))continue;
    if(palms.some(p=>Math.hypot(p.x-a,p.z-c)<13))continue;
    const seed=Number(r.id)%19+i;
    palms.push({x:a,z:c,seed,h:4.3+(seed%5)*.39,crown:1.55});
    if(palms.length===48)break;
   }
   if(palms.length>=48)break;
  }
  if(palms.length>=48)break;
 }
 if(palms.length){
  addPalms(scene,world,palms);
  const before=world.blocked;
  world.blocked=(x,z,r=.35)=>before(x,z,r)||palms.some(p=>Math.hypot(x-p.x,z-p.z)<r+.15);
 }
 return palms;
}

// The north-facing porch and rounded shop entrance are part of the surveyed
// polygons. Use their local axes so adjoining sectors draw the same facade.
function southwestLandmark(b,add,wall,rect,flatPlane,registerSolid,groundY){
 const palace=b.id==='207197253',p=b.points,h=b.h;
 const paint=color=>new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.82});
 const plaster=paint(palace?'#eddfc9':'#efaa27'),trim=paint(palace?'#fff5dc':'#c72f24');
 const roof=paint(palace?'#41644c':'#a52629'),shadow=paint('#443431'),glass=paint('#354957'),steel=paint('#c2c7c0');
 const tread=paint('#a08468'),edge=paint('#725641');
 const [x,z]=p[0],[u,v]=p[palace?3:8],len=Math.hypot(u-x,v-z);
 const c=(u-x)/len,s=(v-z)/len,angle=-Math.atan2(s,c);
 const at=(a,d)=>[x+(a+len/2)*c+s*d,z+(a+len/2)*s-c*d];
 function part(a,d,y,w,depth,height,m){
  const [px,pz]=at(a,d);rect(w,height,depth,px,b.baseY+y,pz,m,angle);
 }
 const cap=new T.ShapeGeometry(new T.Shape(p.slice(0,-1).map(([x,z])=>new T.Vector2(x,-z))));
 cap.rotateX(-Math.PI/2);cap.translate(0,b.baseY+h,0);add(cap,roof,x,z);
 for(let i=1;i<p.length;i++){
  const a=p[i-1],q=p[i],dx=q[0]-a[0],dz=q[1]-a[1],l=Math.hypot(dx,dz);
  wall(a,q,b.baseY,h,plaster);
  const midX=(a[0]+q[0])/2,midZ=(a[1]+q[1])/2,yaw=-Math.atan2(dz,dx);
  rect(l+.18,.29,1.04,midX,b.baseY+h,midZ,roof,yaw);
  if(l<11)continue;
  const n=Math.floor(l/3.6);
  for(let k=0;k<n;k++)for(const y of [1.85,5.55]){
   const t=(k+.5)/n;
   rect(1.46,1.84,.16,a[0]+dx*t,b.baseY+y,a[1]+dz*t,glass,yaw);
   rect(.065,1.88,.21,a[0]+dx*t,b.baseY+y,a[1]+dz*t,steel,yaw);
  }
 }
 if(palace){
  const points=[at(-10.9,2.85),at(10.9,2.85),at(10.9,4.52),at(-10.9,4.52),at(-10.9,2.85)];
  const xs=points.map(p=>p[0]),zs=points.map(p=>p[1]);
  registerSolid({points,minX:Math.min(...xs),maxX:Math.max(...xs),minZ:Math.min(...zs),maxZ:Math.max(...zs)});
  // Hipped roof with a narrow ridge and two symmetric outside staircases.
  const positions=[],vertex=(a,d,y)=>{const [px,pz]=at(a,d);return [px,b.baseY+y,pz];};
  const A=vertex(-14.9,1,h),B=vertex(14.9,1,h),C=vertex(14.9,-16.5,h),D=vertex(-14.9,-16.5,h);
  const L=vertex(-7,-7.75,h+3),R=vertex(7,-7.75,h+3);
  for(const face of [[A,B,R],[R,L,A],[B,C,R],[C,D,L],[L,R,C],[D,A,L]])positions.push(...face.flat());
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(new Array(36).fill(0),2));g.computeVertexNormals();add(g,roof,x,z);
  part(0,3.38,5.15,3.2,.12,3,shadow);
  for(const a of [-2.7,-1.7,1.7,2.7])part(a,3.55,5.55,.18,.18,3.78,trim);
  for(const a of [-.77,.77]){
   part(a,3.48,5.15,1.39,.1,2.88,edge);
   for(const y of [4.51,5.8])part(a,3.55,y,1.14,.1,1.08,shadow);
  }
  part(0,3.84,3.72,6.65,1.55,.08,tread);
  part(0,3.74,7.34,7.92,2.45,.12,edge);
  part(0,3.75,7.53,7.9,2.4,.28,roof);
  part(0,3.82,3.56,6.6,1.5,.28,plaster);
  for(const side of [-1,1]){
   for(let j=0;j<3;j++)for(const y of [.22,3.96]){
    const a=side*(5.2+3.26*j),r=1.27,arch=new T.Shape();
    arch.moveTo(-r,0);arch.lineTo(-r,1.48);arch.absarc(0,1.48,r,Math.PI,0,true);arch.lineTo(r,0);arch.closePath();
    const [px,pz]=at(a,.065),opening=new T.ShapeGeometry(arch);
    opening.rotateY(angle);opening.translate(px,b.baseY+y,pz);add(opening,shadow,px,pz);
    for(let k=-4;k<=4;k++)part(a+k*.245,.13,y+.67,.047,.05,1.34,trim);
    part(a,.14,y+1.31,2.58,.12,.1,trim);
   }
   for(let i=0;i<20;i++){
    const a=side*(3.46+i*.38),top=(20-i)*.185;
    part(a,3.68,top/2,.39,1.65,top,plaster);
    part(a,3.68,top,.41,1.77,.055,tread);
    part(a,4.52,top-.036,.405,.06,.063,edge);
    part(a,4.46,top+.46,.092,.1,.92,trim);
    part(a,4.46,top+.92,.41,.15,.13,tread);
   }
  }
 }else{
  for(const side of [-1,1]){
   for(let i=0;i<4;i++){
    const a=side*(5.15+i*2.7);
    part(a,.15,2.1,2.61,.24,3.45,glass);
    part(a,.29,2.08,.065,.09,3.48,steel);
    part(a,.14,6,2.4,.19,2.8,glass);
   }
   for(const a of [4.1,13.55])part(side*a,1.1,4.25,.5,.5,8.5,trim);
  }
  const [doorX,doorZ]=at(0,3.83);
  b.shopDoor={x:doorX,z:doorZ,nx:s,nz:-c};
  // Match the visible plinth to local terrain, including on the downhill side.
  const drop=Math.max(.24,b.baseY+.24-groundY(...at(0,6.8)));
  const steps=Math.min(10,Math.ceil(drop/.17));
  for(let j=0;j<steps;j++){
   const d=3.98+2.9*(j+.5)/steps,top=.24-j*drop/steps;
   const low=Math.min(top-.1,groundY(...at(-3,d))-b.baseY-.1,groundY(...at(3,d))-b.baseY-.1);
   part(0,d,(top+low)/2,6.5,2.9/steps+.015,top-low,steel);
   part(0,d,top,6.55,2.9/steps+.025,.045,tread);
   for(const a of [-3.15,3.15]){
    part(a,d,top+.45,.06,.06,.9,steel);
    part(a,d,top+.91,.075,2.9/steps+.03,.075,trim);
   }
  }
  part(0,3.65,2.1,5.35,.2,3.8,glass);
  for(let j=-2;j<=2;j++)part(j*1.04,3.79,2.08,.08,.08,3.78,steel);
  part(0,1.22,4.12,len,2.72,.38,trim);
  part(0,3.66,4.13,8.6,2.66,.47,trim);
  for(const a of [-2.4,-.92,.92,2.4]){
   const [px,pz]=at(a,3.53);
   const pane=new T.CircleGeometry(1,28);
   pane.scale(.55,Math.abs(a)<1?1.18:.82,1);pane.rotateY(angle);
   pane.translate(px,b.baseY+5.88,pz);add(pane,glass,px,pz);
  }
  part(0,3.65,7.68,8,.35,1.26,plaster);
  const sign=fascia('DÔVV MENDONG'),[px,pz]=at(0,3.87);
  if(sign)flatPlane(7.6,1.03,px,b.baseY+7.68,pz,angle+Math.PI,sign);
 }
 b.visualStatus=palace?'efoulan-palace':'mendong-shop';
}
