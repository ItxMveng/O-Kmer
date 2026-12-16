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
 // Breezeway shade, roof purlins and the open triangular end trusses.
 for(const s of [-1,1]){
  for(let i=1;i<6;i++)piece(0,height+2-i*.38,9.7+s*i*1.82,w,.11,.14,metal);
  for(const end of [-1,1]){
   piece(end*(w/2-.4),height-.14,9.7+s*4.6,.18,.18,9.4,ivory);
   for(let j=0;j<4;j++){
    const h=2.06-.47*j;
    piece(end*(w/2-.4),height-.12+h/2,9.7+s*j*2.2,.11,h,.12,metal);
   }
  }
 }
 for(let i=0;i<8;i++){
  const u=((i+.5)/8-.5)*(w-1.6);
  piece(u,height-.44,18.3,w/8-.12,.15,.23,metal);
  piece(u,5.25,18.3,w/8-.16,2.4,.15,'#504746');
 }
 for(const y of [.68,1.05])piece(0,y,-.09,w,.052,.054,metal);
 for(let i=0;i<=32;i++)piece((i/32-.5)*w,.51,-.09,.046,1.02,.054,metal);
 b.visualStatus='tribune-20-mai';b.h=height+2.35;
}

const outbound='206009240',inbound=new Set(['1240405040','1240405086','35811026']);
export const isMayWay=id=>id===outbound||inbound.has(id);
// The survey represents this continuous asphalt apron with two one-way lines.
// Project each return vertex onto the opposite polyline. Do not join the
// diverging approaches at the ends. The road union clips overlaps and walls.
export function paradeSurface(segments){
 const out=segments.filter(r=>r.id===outbound&&r.paved);
 function project([x,z]){
  let best=14,point=null;
  for(const {a,b} of out){
   const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
   if(!l)continue;
   const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(l*l)));
   const u=a[0]+t*dx,v=a[1]+t*dz,d=Math.hypot(x-u,z-v);
   if(d<best&&(z-v)*dx-(x-u)*dz<0){best=d;point=[u,v];}
  }
  return point;
 }
 const fill=[];
 for(const {id,a,b,paved,width} of segments){
  if(!paved||!inbound.has(id))continue;
  const c=project(b),d=project(a);
  if(!c||!d||(b[0]-a[0])*(c[0]-d[0])+(b[1]-a[1])*(c[1]-d[1])<=0)continue;
  for(const triangle of [[a,b,c],[a,c,d]])fill.push({triangle,offset:.075,paved:true,unpaved:false,width,id});
 }
 return fill;
}

// Outer curbs only. At crossings, omit the entire section rather than painting
// over an intersecting road. Both carriageways are mapped one way.
export function boulevardEdges(world){

 const edges=[];
 for(const r of world.roadSegments){
  if(!isMayWay(r.id))continue;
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
 for(let i=0;i<5;i++){
  const h=.52+i*.32;
  part(width/2,h/2,1.66+i*1.16,width-.5,h,1.16,'#67584e');
  part(width/2,h,1.13+i*1.16,width-.48,.055,.12,'#b59273');
 }
 for(const s of [.34,width-.34]){
  part(s,3.98,4,.2,.26,8.35,'#ebdbb8');
  part(s,4.68,4,.13,1.43,.14,'#5e544a');
  for(const sign of [-1,1])part(s,4.68,4+sign*2,.15,.14,4.28,'#ebdbb8',sign*.28);
 }
 for(let i=0;i<=24;i++)part(.35+i*(width-.7)/24,.55,.72,.045,1.1,.05,'#5e544a');
 for(const y of [.58,1.1])part(width/2,y,.72,width-.6,.054,.06,'#5e544a');
 part(width/2,2.1,7.9,width,4,.14,'#5e544a');
 b.visualStatus='pavillon-20-mai';b.h=5.6;
}

export function boulevardApron(scene,world,texture){
 const tris=[],parking=[],palms=[],lights=[];
 world.boulevardWalks=[];

 for(const r of world.roadSegments){
  if(!isMayWay(r.id))continue;
  const dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],length=Math.hypot(dx,dz);
  if(length<3)continue;
  const at=(s,d)=>[r.a[0]+(dx*s-dz*d)/length,r.a[1]+(dz*s+dx*d)/length];
  const right=r.id==='206009240',depth=right?16:30;
  // Below the road and pavement surfaces. Crop against buildings, intersections
  // and mapped obstacles instead of paving the full axis-aligned bounding box.
  for(let i=0;i<length;i+=2){
   const t=Math.min(length,i+2);
   for(let j=0;j<depth;j+=2){
    const d=r.width*.5+j;
    const c=at((i+t)/2,d+1);
    if(world.blocked(...c,.3))continue;
    const a=at(i,d),b=at(t,d),e=at(t,d+2),f=at(i,d+2);
    tris.push([a,b,e],[a,e,f]);
   }
  }
  for(let s=20;s<length-5;s+=35){
   const [x,z]=at(s,r.width/2+1.85);
   if(world.blocked(x,z,.6)||world.roadSurfaceAt(x,z)||world.surfaceAt?.(x,z)?.sidewalk)continue;
   lights.push({x,z,dx:dx/length,dz:dz/length});
  }
  for(let s=10;s<length-6;s+=13){
   const [x,z]=at(s,r.width/2+(right?4.7:7));
   if(world.blocked(x,z,1.3)||[[0,0],[1,0],[-1,0],[0,1],[0,-1]].some(([u,v])=>
    world.roadSurfaceAt(x+u,z+v)||world.surfaceAt?.(x+u,z+v)?.sidewalk))continue;
   const seed=palms.length;
   palms.push({x,z,seed,h:4.95+Math.sin(seed*17)*.9,crown:2.05,full:true});
  }
  for(let s=4;s<length-15;s+=73){
   const lane=r.width/2+(right?2.45:3.75),end=Math.min(length-3,s+38);
   world.boulevardWalks.push([at(s,lane),at(end,lane)]);
  }
  // Distinct parking aisles facing the low pavilion. Leave gaps for access.
  if(!right)for(let s=6;s<length-5;s+=6.15){
   const plaza=r.id==='1240405086'||(r.id==='1240405040'&&length<150);
   for(const setback of plaza?[12.8,24.2]:[18.3]){
    const [x,z]=at(s,setback);
    if(world.blocked(x,z,2.8)||world.roadSurfaceAt(x,z)||world.surfaceAt?.(x,z)?.sidewalk)continue;
    parking.push({x,z,dx:plaza?-dz:dx,dz:plaza?dx:dz,plaza});
   }
  }
 }
 if(tris.length){
  const g=world.drapedGeometry(tris,.021,3.6);
  if(g){
   const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color:'#b79880',map:texture,roughness:1,side:T.DoubleSide}));
   mesh.receiveShadow=true;scene.add(mesh);
  }
 }
 if(lights.length)addLights(scene,world,lights);
 if(palms.length)addTreeWells(scene,world,palms);
 if(palms.length||lights.length){
  addPalms(scene,world,palms);
  const blocked=world.blocked,posts=[...palms,...lights];
  world.blocked=(x,z,r=.35)=>blocked(x,z,r)||posts.some(p=>(p.x-x)**2+(p.z-z)**2<(r+.15)**2);
 }
 return parking;
}
// Recessed soil and concrete collars give the planted verge a readable edge.
// Both layers follow the terrain grid, including at a change of grade.
function addTreeWells(scene,world,palms){
 const soil=[],rim=[];
 for(const {x,z} of palms){
  const at=(i,r)=>[x+r*Math.cos(i*Math.PI/8),z+r*Math.sin(i*Math.PI/8)];
  for(let i=0;i<16;i++){
   const a=at(i,.69),b=at(i+1,.69),c=at(i+1,.84),d=at(i,.84);
   soil.push([[x,z],a,b]);rim.push([a,b,c],[a,c,d]);
  }
 }
 for(const [faces,level,color] of [[soil,.032,'#624633'],[rim,.046,'#998575']]){
  const geo=world.drapedGeometry(faces,level,1);
  if(!geo)continue;
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:1}));
  mesh.receiveShadow=true;scene.add(mesh);
 }
}

// Galvanised shafts and raised arms. Instance by component across both verges.
function addLights(scene,world,lights){
 const metal=new T.MeshStandardMaterial({color:'#827f73',metalness:.27,roughness:.65});
 const body=new T.MeshStandardMaterial({color:'#4e5655',roughness:.72});
 const lens=new T.MeshStandardMaterial({color:'#e4e6d9',roughness:.55});
 const batch=(geometry,material)=>{
  const mesh=new T.InstancedMesh(geometry,material,lights.length);
  scene.add(mesh);return mesh;
 };
 const pole=batch(new T.CylinderGeometry(.046,.108,8.2,9),metal);
 const base=batch(new T.CylinderGeometry(.125,.175,.84,9),body);
 const arm=batch(new T.CylinderGeometry(.041,.052,1,7),metal);
 const head=batch(new T.SphereGeometry(1,10,6),body);
 const glass=batch(new T.SphereGeometry(1,10,5),lens);
 const obj=new T.Object3D(),up=new T.Vector3(0,1,0);
 lights.forEach(({x,z,dx,dz},i)=>{
  const y=world.groundY(x,z);
  function put(mesh,h,d=0,sx=1,sy=1,sz=1){
   obj.position.set(x+dz*d,y+h,z-dx*d);
   obj.scale.set(sx,sy,sz);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);
  }
  obj.quaternion.identity();put(pole,4.1);put(base,.42);
  const direction=new T.Vector3(dz*1.9,.45,-dx*1.9),length=direction.length();
  obj.quaternion.setFromUnitVectors(up,direction.normalize());
  put(arm,8.38,.95,1,length,1);
  obj.rotation.set(0,Math.atan2(dx,dz),0);
  put(head,8.61,2.1,.46,.115,.19);put(glass,8.55,2.1,.39,.082,.155);
 });
}
