import {addPalms} from './poste-residence-court.js';
import * as T from 'three';

// Front edges of the three mapped grandstands, ordered along the boulevard.
const fronts=new Map([['192841463',[3,2]],['192846726',[6,1]],['192839939',[2,1]]]);
export function grandstandPlan(b){
 const edge=fronts.get(String(b.id));
 if(!edge||b.tags?.building!=='grandstand')return null;
 const [a,c]=edge.map(i=>b.points[i]);
 if(!a||!c)return null;
 const w=Math.hypot(c[0]-a[0],c[1]-a[1]);
 if(w<40||w>55)return null;
 const tx=(c[0]-a[0])/w,tz=(c[1]-a[1])/w;
 const at=(u,v)=>[(a[0]+c[0])/2+tx*u+tz*v,(a[1]+c[1])/2+tz*u-tx*v];
 return {at,w,yaw:-Math.atan2(tz,tx),official:edge[0]===6};
}
export function buildTribune(b,plan,add){
 const {w,yaw,at,official}=plan;
 const mats=new Map();
 function piece(u,y,v,width,h,d,color,angle=0){
  if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.82}));
  const [x,z]=at(u,v);
  const g=new T.BoxGeometry(width,h,d);
  g.rotateX(angle);g.rotateY(yaw);g.translate(x,b.baseY+y,z);add(g,mats.get(color),x,z);
 }
 const ivory='#e3d3b4',metal='#544946',roof=official?'#b53226':'#a64232';
 const height=official?8.7:7.25;
 for(let i=0;i<13;i++){
  const h=.29+i*.31;
  piece(0,h/2,.83+i*1.3,w-.5,h,1.31,'#82766a');
  for(const s of [-1,1])piece(s*w*.246,h+.14,.9+i*1.3,w*.44,.2,.39,i%3===0?'#745954':'#524947');
 }
 for(const s of [-1,1]){
  const tilt=-s*.21;
  piece(0,height+1.06,9.7+s*5.45,w+1,.19,11.22,roof,tilt);
  for(let i=0;i<72;i++)piece((i/71-.5)*w,height+1.16,9.7+s*5.45,.045,.045,11.15,'#cb6249',tilt);
 }
 piece(0,height+2.25,9.7,w+1.2,.15,.38,metal);
 for(const depth of [.35,18.55]){
  piece(0,height-.3,depth,w,.44,.49,ivory);
  for(let i=0;i<=8;i++){
   const u=(i/8-.5)*(w-1.6);
   piece(u,height*.5,depth,.36,height,.44,ivory);
   piece(u,.49,depth,.7,.98,.69,'#996749');
   piece(u,1.02,depth,.8,.12,.8,ivory);
   piece(u,height-.58,depth,.87,.17,.7,metal);
  }
 }
 for(const y of [.68,1.05])piece(0,y,-.09,w,.052,.054,metal);
 for(let i=0;i<=32;i++)piece((i/32-.5)*w,.51,-.09,.046,1.02,.054,metal);
 b.visualStatus='tribune-20-mai';b.h=height+2.35;
}

// Outer curbs only. At crossings, omit the entire section rather than painting
// over an intersecting road. Both carriageways are mapped one way.
export function boulevardEdges(world){
 const ids=new Set(['206009240','1240405040','1240405086','35811026']);
 const edges=[];
 for(const r of world.roadSegments){
  if(!ids.has(String(r.id)))continue;
  const dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],length=Math.hypot(dx,dz);
  const at=(s,d)=>[r.a[0]+(dx*s-dz*d)/length,r.a[1]+(dz*s+dx*d)/length];
  const count=Math.floor(length/2.1);
  for(let i=0;i<count;i++){
   const s=i*length/count,t=(i+1)*length/count,d=r.width/2+.065;
   const corners=[at(s,d),at(t,d),at(t,d+.21),at(s,d+.21)];
   if([...corners,at((s+t)/2,d)].some(p=>world.roadSurfaceAt(...p)||world.blocked(...p,.08)))continue;
   edges.push({corners,side:r.id==='206009240'?'right':'left',red:i%2===0});
  }
 }
 return edges;
}
export function addBoulevard(scene,world){
 const edges=boulevardEdges(world);
 for(const red of [true,false]){
  const tris=edges.filter(e=>e.red===red).flatMap(({corners:[a,b,c,d]})=>[[a,b,c],[a,c,d]]);
  const geo=world.drapedGeometry(tris,.144,2);
  if(!geo)continue;
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:red?'#ae4939':'#e0d9c9',roughness:1,side:T.DoubleSide}));
  mesh.receiveShadow=true;scene.add(mesh);
 }
 return edges;
}

// Low pavilion across from the official stand. Its footprint fixes the
// longitudinal axis, while colours and proportions are estimated from CRTV.
export function buildPavilion(b,add){
 const [x,z]=b.points[6],[u,v]=b.points[11],width=Math.hypot(u-x,v-z);
 const tx=(u-x)/width,tz=(v-z)/width,yaw=-Math.atan2(tz,tx);
 const mats=new Map();
 function part(s,y,d,w,h,depth,color,pitch=0){
  if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.87}));
  const g=new T.BoxGeometry(w,h,depth),px=x+s*tx-d*tz,pz=z+s*tz+d*tx;
  g.rotateX(pitch);g.rotateY(yaw);g.translate(px,b.baseY+y,pz);add(g,mats.get(color),px,pz);
 }
 for(let i=0;i<12;i++){
  const color=i<4?'#497c53':i<8?'#a23c39':'#e4b83a';
  for(const sign of [-1,1])part((i+.5)*width/12,4.76,4+sign*2.52,width/12+.015,.21,5.3,color,sign*.28);
 }
 for(let i=0;i<=12;i++)for(const d of [.45,7.44]){
  part(.35+i*(width-.7)/12,2,d,.32,4,.34,'#ebdbb8');
  part(.35+i*(width-.7)/12,.36,d,.58,.72,.56,'#936e52');
 }
 for(const d of [0,8])part(width/2,3.98,d,width,.3,.44,'#e1cea8');
 for(let i=0;i<5;i++)part(width/2,.27+i*.32,1.66+i*1.16,width-.5,.5,.98,'#67584e');
 part(width/2,2.1,7.9,width,4,.14,'#5e544a');
 b.visualStatus='pavillon-20-mai';b.h=5.6;
}

export function boulevardApron(scene,world,texture){
 const tris=[],parking=[],palms=[];
 world.boulevardWalks=[];
 const ids=new Set(['206009240','1240405040','1240405086','35811026']);
 for(const r of world.roadSegments){
  if(!ids.has(String(r.id)))continue;
  const dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],length=Math.hypot(dx,dz);
  if(length<22)continue;
  const at=(s,d)=>[r.a[0]+(dx*s-dz*d)/length,r.a[1]+(dz*s+dx*d)/length];
  const right=r.id==='206009240',depth=right?14:23;
  // Below the road and pavement surfaces. Crop against buildings, intersections
  // and mapped obstacles instead of paving the full axis-aligned bounding box.
  for(let i=0;i<length;i+=2){
   const t=Math.min(length,i+2);
   for(let j=0;j<depth;j+=2){
    const d=r.width*.5+j;
    const c=at((i+t)/2,d+1);
    if(world.roadSurfaceAt(...c)||world.blocked(...c,.3))continue;
    const a=at(i,d),b=at(t,d),e=at(t,d+2),f=at(i,d+2);
    tris.push([a,b,e],[a,e,f]);
   }
  }
  for(let s=10;s<length-9;s+=21){
   const [x,z]=at(s,r.width/2+(right?4.7:7));
   if(world.blocked(x,z,1.3)||world.roadSurfaceAt(x,z)||world.surfaceAt?.(x,z)?.sidewalk)continue;
   const seed=palms.length;
   palms.push({x,z,seed,h:4.7+Math.sin(seed*17)*.65,crown:1.55});
  }
  for(let s=4;s<length-15;s+=73){
   const lane=r.width/2+(right?2.45:3.75),end=Math.min(length-3,s+38);
   world.boulevardWalks.push([at(s,lane),at(end,lane)]);
  }
  if(!right)for(let s=5;s<length-5;s+=7.8){
   const [x,z]=at(s,18.3);
   if(!world.blocked(x,z,2.8)&&!world.roadSurfaceAt(x,z))parking.push({x,z,dx,dz});
  }
 }
 if(tris.length){
  const g=world.drapedGeometry(tris,.021,3.6);
  if(g){
   const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color:'#c8ab8c',map:texture,roughness:1,side:T.DoubleSide}));
   mesh.receiveShadow=true;scene.add(mesh);
  }
 }
 if(palms.length){
  addPalms(scene,world,palms);
  const blocked=world.blocked;
  world.blocked=(x,z,r=.35)=>blocked(x,z,r)||palms.some(p=>(p.x-x)**2+(p.z-z)**2<(r+.15)**2);
 }
 return parking;
}
