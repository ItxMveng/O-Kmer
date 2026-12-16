import * as T from 'three';
import {memoizeGroundTest} from './world-math.js';
import {pilotRoadside} from './poste-pilot.js';

const HOTEL='192838868', MINISTRY='198990014';
const AREAS=[
 // East terrace of the ministry, between the existing footprints and Rue 1.031.
 // Approximate surface edges traced on World Imagery, not a survey of height.
 ['verge',[[166,-48],[172,-47],[179,-37],[187,-23],[201,0],[212,18],[207,23],[197,24],[184,7],[176,-18],[167,-31]]],
 ['paving',[[143,-34],[156,-38],[175,-39],[192,-12],[204,6],[209,21],[196,25],[181,19],[168,9],[151,-5],[136,-17]]],
 ['planted',[[143,-33],[151,-35],[157,-23],[149,-13],[143,-16],[151,-24]]],
 ['planted',[[154,-5],[161,-8],[168,-3],[165,1],[158,1]]],
 ['planted',[[169,12],[176,4],[178,5],[172,14]]],
 ['planted',[[169,17],[180,22],[189,29],[176,27],[165,22]]],
 ['planted',[[149,-40],[157,-43],[170,-47],[173,-40],[164,-39],[153,-37]]],
];

const mid=([ax,az],[bx,bz])=>[(ax+bx)/2,(az+bz)/2];
function subdivide(points,triangles,ok,maxEdge=2.7){
 const [a,b,c]=points, ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);
 if(Math.max(...[[a,b],[b,c],[c,a]].map(([p,q])=>Math.hypot(p[0]-q[0],p[1]-q[1])))>maxEdge){
  for(const t of [[a,ab,ca],[ab,b,bc],[ca,bc,c],[ab,bc,ca]])subdivide(t,triangles,ok,maxEdge);
 }else{
  const center=mid(mid(a,b),c);
  if([a,b,c,ab,bc,ca,center].every(ok))triangles.push(points);
 }
}

export function planEmergenceParvis(world){
 const plan={verge:[],paving:[],planted:[]};
 if(![HOTEL,MINISTRY].every(id=>world.buildings.some(b=>String(b.id)===id)))return plan;
 const safe=memoizeGroundTest(([x,z])=>!world.surfaceAt(x,z)&&!world.roadSurfaceAt(x,z)&&
  !world.blocked(x,z,.85)&&world.surfaceY(x,z)-world.groundY(x,z)<.02);
 for(const [kind,poly] of AREAS){
  const indices=T.ShapeUtils.triangulateShape(poly.map(([x,z])=>new T.Vector2(x,z)),[]);
  for(const tri of indices)subdivide(tri.map(i=>poly[i]),plan[kind],safe);
 }
 return plan;
}

// The light mineral surface in World Imagery, between the wing and the tower.
// No assumed stair profile: the visual finish follows the existing terrain.
const TERRACE=[[134.77,-22.57],[144.3,-30.61],[153.53,-34.48],
 [164.56,-42.82],[167.54,-33.89],[169.03,-25.54],[163.66,-19.88],
 [158,-14.52],[152.64,-7.07],[147.28,-2.01],[140.43,-7.07],[129.4,-17.2]];
const inside=([x,z],p)=>p.reduce((hit,[ax,az],i)=>{
 const [bx,bz]=p[(i+1)%p.length];
 return ((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)?!hit:hit;
},false);

export function planEmergenceTerrace(world){
 if(![MINISTRY,'192839551'].every(id=>world.buildings.some(b=>String(b.id)===id)))return [];
 const safe=memoizeGroundTest(([x,z])=>!world.roadSurfaceAt(x,z)&&!world.surfaceAt(x,z)&&
  !world.blocked(x,z,.4)&&Math.abs(world.surfaceY(x,z)-world.groundY(x,z))<.02&&
  !AREAS.some(([kind,p])=>kind==='planted'&&inside([x,z],p)));
 const result=[];
 const indices=T.ShapeUtils.triangulateShape(TERRACE.map(([x,z])=>new T.Vector2(x,z)),[]);
 for(const tri of indices)subdivide(tri.map(i=>TERRACE[i]),result,safe);
 return result;
}

export function emergenceTerraceCamera(world){
 if(!world.buildings.some(b=>String(b.id)===MINISTRY))return null;
 const p=pilotRoadside(world,[194,-25],{roadId:'816266272',maxDistance:23});
 return p?{x:p.x,z:p.z,eye:16,targetX:144,targetZ:-19,rise:.8,fov:42}:null;
}

// Ground-level motif only: reference tiles are light mineral with scattered
// warm insets, not uniformly tan. No copied photo texture or restaurant logo.
export function emergenceTerraceTile(col,row){
 const index=(col*13+row*23+(col*row)%13)%7;
 const base=['#b9b9ae','#c5c6b7','#c1c2b9','#c9c7bc','#bfc1b6','#c4c5bb','#b6baae'];
 const inset=(col===2&&row===1)||(col===5&&row===4)||(col===0&&row===6)||(col===6&&row===7);
 return inset?(row%2?'#a38c75':'#ad9b80'):base[index];
}

export function addEmergenceTerrace(scene,world,enabled=true,refined=true){
 if(!enabled)return [];
 const plan=planEmergenceTerrace(world);
 if(!plan.length)return plan;
 const geometry=world.drapedGeometry(plan,.043,12);
 if(!geometry)return plan;
 const map=parvisTexture(true,true,refined);
 map.rotation=-.48;
 const material=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.96});
 const mesh=new T.Mesh(geometry,material);
 mesh.name='Émergence – dallage de la terrasse entre l’aile et la tour';
 mesh.receiveShadow=true;
 scene.add(mesh);
 return plan;
}

function parvisTexture(tiled,terrace=false,refined=false){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=256;
 const g=canvas.getContext('2d');
 const tones=terrace?['#b4a083','#b8a683','#b2a288','#b4a589','#bbaa8c','#ad9d81','#b2a589']:['#918674','#9b8e79','#9a8b76','#938775','#9a8e7a','#9a8f7e','#958773'];
 g.fillStyle=terrace?(refined?'#a8a99c':'#a6987e'):tiled?'#867b69':'#857969';g.fillRect(0,0,256,256);
 if(tiled)for(let j=0;j<8;j++)for(let i=0;i<8;i++){
  g.fillStyle=refined?emergenceTerraceTile(i,j):tones[(i*13+j*23+(i*j)%13)%tones.length];
  g.fillRect(i*32+.6,j*32+.6,30.8,30.8);
 }
 const pixels=g.getImageData(0,0,256,256);
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
  const n=((Math.imul(x+971,Math.imul(y+223,0x31097))>>>7)&127)/127-.5;
  const wash=Math.cos(x*Math.PI/64)*Math.sin(y*Math.PI/128)*3;
  const off=(x+y*256)*4;
  for(let c=0;c<3;c++)pixels.data[off+c]+=n*(tiled?12:24)+wash;
 }
 g.putImageData(pixels,0,0);
 const map=new T.CanvasTexture(canvas);
 map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
 return map;
}

export function addEmergenceParvis(scene,world,enabled=true){
 const plan=planEmergenceParvis(world);
 if(!enabled)return plan;
 const root=new T.Group();
 root.name='Émergence – transition de sol vers la rue 1.031';
 const tones=['#68715b','#6f7558','#737a5e'];
 for(const [kind,triangles] of Object.entries(plan)){
  if(!triangles.length)continue;
  const isPaving=kind==='paving';
  const geometry=world.drapedGeometry(triangles,{verge:.018,paving:.025,planted:.032}[kind],kind==='verge'?5:10);
  if(!geometry)continue;
  const material=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.94});
  if(kind!=='planted'){
   material.map=parvisTexture(isPaving);
   if(isPaving)material.map.rotation=-.48;
  }
  else{
   // Adjacent triangles share the same vertex colors: no mosaic-shaped patches.
   const v=geometry.attributes.position,colors=[];
   const palette=tones.map(s=>new T.Color(s));
   for(let i=0;i<v.count;i++){
    const t=(Math.sin(v.getX(i)*.56)+Math.cos(v.getZ(i)*.6)+2)*.5;
    const lo=Math.min(1,Math.floor(t));
    const c=palette[lo].clone().lerp(palette[lo+1],t-lo);
    colors.push(c.r,c.g,c.b);
   }
   geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));material.vertexColors=true;
  }
  const mesh=new T.Mesh(geometry,material);
  mesh.receiveShadow=true;root.add(mesh);
 }
 if(root.children.length)scene.add(root);
 return plan;
}

// Only the pale apron between the front band and the Boulevard du 20 Mai.
// The footprint deliberately stops before the uncertain stair/basin shadow.
const STREET_APRON=[[89.7,-29.1],[98.2,-21.5],[102.1,-19.2],[106.5,-19.1],
 [109.3,-17.2],[111.4,-12.1],[114.2,-8.4],[116.7,-6.2],
 [118.4,.4],[111.8,3.3],[107.8,-1.6],[103.4,-7.9],[99.3,-14],[95.9,-19.9],[87.4,-26.2]];
export function planEmergenceStreetApron(world){
 if(![MINISTRY,'192839551'].every(id=>world.buildings.some(b=>String(b.id)===id)))return [];
 const safe=([x,z])=>!world.roadSurfaceAt(x,z)&&!world.surfaceAt(x,z)&&
  !world.blocked(x,z,.25)&&Math.abs(world.surfaceY(x,z)-world.groundY(x,z))<.035;
 const out=[];
 const indices=T.ShapeUtils.triangulateShape(STREET_APRON.map(([x,z])=>new T.Vector2(x,z)),[]);
 for(const tri of indices)subdivide(tri.map(i=>STREET_APRON[i]),out,safe,.95);
 return out;
}

export function addEmergenceStreetApron(scene,world,enabled=true){
 if(!enabled)return [];
 const plan=planEmergenceStreetApron(world);
 if(!plan.length)return plan;
 const geometry=world.drapedGeometry(plan,.039,6);
 if(!geometry)return [];
 const v=geometry.attributes.position,colors=[];
 const clean=new T.Color('#a89c87'),worn=new T.Color('#8a7f6d');
 for(let i=0;i<v.count;i++){
  const [x,z]=[v.getX(i),v.getZ(i)];
  const patch=.44+.20*Math.sin(x*.44+z*.07)+.14*Math.sin(z*.63-x*.14);
  const c=worn.clone().lerp(clean,patch);
  colors.push(c.r,c.g,c.b);
 }
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const c=document.createElement('canvas');c.width=c.height=128;
 const g=c.getContext('2d'),image=g.createImageData(128,128);
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){
  const v=235+((Math.imul(x+73,73856093)^Math.imul(y+51,19349663))&31)-15;
  const i=4*(y*128+x);
  image.data[i]=image.data[i+1]=image.data[i+2]=v;image.data[i+3]=255;
 }
 g.putImageData(image,0,0);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;
 const material=new T.MeshStandardMaterial({map,vertexColors:true,side:T.DoubleSide,roughness:.99});
 const mesh=new T.Mesh(geometry,material);
 mesh.name='Émergence – revêtement du parvis côté boulevard';
 mesh.receiveShadow=true;scene.add(mesh);
 return plan;
}

// The blue basin is corroborated by the 2014 CNPS inauguration photo.
// Put it on the mineral apron; neither present-day operation nor depth
// is established, so there is no water simulation or access inside the rim.
export function planEmergenceBasin(world){
 if(![MINISTRY,'192839551'].every(id=>world.buildings.some(b=>String(b.id)===id)))return null;
 const x=114.9,z=-2.7,r=3.48;
 const levels=[],skirt=[],innerLevels=[];
 for(const radius of [0,r/2,2.50,r,r+.36])for(let i=0;i<56;i++){
  const t=i*Math.PI/28,px=x+Math.cos(t)*radius,pz=z+Math.sin(t)*radius;
  const h=world.surfaceY(px,pz);
  if(world.roadSurfaceAt(px,pz)||world.surfaceAt(px,pz)||world.blocked(px,pz,.26)||
   !Number.isFinite(h)||Math.abs(h-world.groundY(px,pz))>.04)return null;
  levels.push(h);
  if(radius===2.50)innerLevels.push(h);
  if(radius===r||radius===2.50)(skirt[i]??={})[radius===r?'outer':'inner']=[px-x,h+.14,pz-z];
 }
 if(Math.max(...levels)-Math.min(...levels)>1.48)return null;
 return {x,z,r,top:Math.max(...innerLevels),bottom:Math.min(...innerLevels)-.04,skirt};
}

export function emergenceBasinBlocks(plan,x,z,r=.35){
 return !!plan&&Math.hypot(x-plan.x,z-plan.z)<plan.r+r;
}

export function addEmergenceBasin(scene,plan){
 if(!plan)return;
 const root=new T.Group();root.name='Émergence – bassin bas';root.position.set(plan.x,0,plan.z);
 const light=new T.MeshStandardMaterial({color:'#437d94',roughness:.88});
 const bright=new T.MeshStandardMaterial({color:'#6599a7',roughness:.89});
 const inner=new T.MeshStandardMaterial({color:'#555c57',roughness:1});
 const recess=new T.MeshStandardMaterial({color:'#7a8584',roughness:1,side:T.DoubleSide});
 const {top,bottom,skirt}=plan;
 const cylinder=(r1,r2,low,hi,material,open=false)=>{
  const m=new T.Mesh(new T.CylinderGeometry(r1,r2,hi-low,56,1,open),material);
  m.position.y=(low+hi)/2;m.receiveShadow=true;m.castShadow=!open;root.add(m);
 };
 const vertices=[];
 const low=([x,y,z])=>[x,y-.19,z];
 for(let i=0;i<skirt.length;i++){
  const a=skirt[i],b=skirt[(i+1)%skirt.length];
  vertices.push(...a.outer,...a.inner,...b.outer,...b.outer,...a.inner,...b.inner,
   ...a.outer,...b.outer,...low(a.outer),...b.outer,...low(b.outer),...low(a.outer));
 }
 const floor=new T.BufferGeometry();
 floor.setAttribute('position',new T.Float32BufferAttribute(vertices,3));floor.computeVertexNormals();
 const lip=new T.Mesh(floor,new T.MeshStandardMaterial({color:'#588a9d',roughness:.92,side:T.DoubleSide}));
 lip.receiveShadow=true;root.add(lip);
 cylinder(2.42,2.50,bottom,top+.29,light,true);
 cylinder(2.25,2.25,top+.145,top+.157,inner);
 cylinder(2.18,2.27,top+.157,top+.29,recess,true);
 const rim=new T.Mesh(new T.RingGeometry(2.18,2.42,56),bright);
 rim.rotation.x=-Math.PI/2;rim.position.y=top+.295;root.add(rim);
 scene.add(root);
}

export function emergenceBasinCamera(world,plan){
 if(!plan)return null;
 for(const [x,z] of [[85,5],[80,11],[76,12],[82,24]]){
  if(!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.44))return {x,z,eye:2.08,targetX:plan.x,targetZ:plan.z,rise:1.55,fov:38};
 }
 return null;
}

// The canopy edge visible from the Place and in the CNPS elevated view.
// Approximate trace, not the terrace floor, stairs, or covered interior.
const MOSAIC_EDGE=[[109.3,-19.8],[111.1,-15],[113.8,-10.7],[117.4,-7.2],[121.5,-4.5],[125.3,-3.55],[129.25,-3.1]];
export function emergenceMosaicPlan(world){
 if(![MINISTRY,'192839551'].every(id=>world.buildings.some(b=>String(b.id)===id)))return null;
 const n=MOSAIC_EDGE.length;
 const edge=MOSAIC_EDGE.map(([x,z],i)=>{
  const a=MOSAIC_EDGE[Math.max(0,i-1)],b=MOSAIC_EDGE[Math.min(n-1,i+1)];
  const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
  return {x,z,ix:x+dz/l*2.15,iz:z-dx/l*2.15};
 });
 const clear=(x,z)=>!world.roadSurfaceAt(x,z)&&!world.surfaceAt?.(x,z)?.sidewalk&&!world.blocked(x,z,.26);
 for(let i=1;i<edge.length;i++)for(let j=0;j<=8;j++)for(const u of [0,.5,1]){
  const a=edge[i-1],b=edge[i],t=j/8;
  const x=a.x+(b.x-a.x)*t+u*((a.ix-a.x)*(1-t)+(b.ix-b.x)*t);
  const z=a.z+(b.z-a.z)*t+u*((a.iz-a.z)*(1-t)+(b.iz-b.z)*t);
  // The inward last corner may tie into the tower wall, but not a road.
  if(!clear(x,z)&&!(i===edge.length-1&&t>=.75&&u>0&&
   !world.roadSurfaceAt(x,z)&&!world.surfaceAt?.(x,z)?.sidewalk))return null;
 }
 const hi=Math.max(...edge.flatMap(p=>[world.surfaceY(p.x,p.z),world.surfaceY(p.ix,p.iz)]));
 if(!Number.isFinite(hi))return null;
 const front=edge.map(p=>{const x=p.x+(p.ix-p.x)*.31,z=p.z+(p.iz-p.z)*.31;return {x,z,base:world.surfaceY(x,z)};});
 if(front.some(p=>!Number.isFinite(p.base)||p.base>hi+.1))return null;
 return {edge,front,top:hi+4.12,bottom:hi+3.16};
}

export function emergenceMosaicCamera(world,plan){
 if(!plan)return null;
 for(const [x,z] of [[85,5],[80,11],[76,12],[82,24],[90,30],[85,40],[70,32]]){
  if(!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.44))return {x,z,eye:2.08,targetX:119,targetZ:-11,rise:3.3,fov:37};
 }
 return null;
}

function emergenceMosaicMap(){
 const c=document.createElement('canvas');c.width=1024;c.height=96;
 const g=c.getContext('2d');g.fillStyle='#809da8';g.fillRect(0,0,c.width,c.height);
 const palette=['#829eaa','#c3cbbe','#a6babb','#638596','#b2b587','#c6a381','#b88e8b'];
 const paint=(points,color)=>{g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=color;g.fill();g.strokeStyle='#d9dfd4';g.lineWidth=1.1;g.stroke();};
 for(let j=0;j<4;j++)for(let i=0;i<32;i++){
  const x=i*32,y=j*24,s=(i*17+j*11+i*j*5)%palette.length,k=7+(i*11+j*7)%16;
  paint([[x,y],[x+32,y],[x+k,y+24]],palette[s]);
  paint([[x+32,y],[x+32,y+24],[x,y+24],[x+k,y+24]],palette[(s+3)%palette.length]);
 }
 for(let i=0;i<9;i++){
  const x=52+i*115,y=48;
  paint([[x-25,y],[x,y-41],[x+25,y],[x,y+41]],palette[(i+4)%palette.length]);
  paint([[x-11,y],[x,y-18],[x+11,y],[x,y+18]],palette[(i+2)%palette.length]);
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.anisotropy=4;return map;
}

export function emergenceMosaicBlocked(plan,x,z,r=.35){
 if(!plan)return false;
 return plan.front.slice(1).some((b,i)=>{
  const a=plan.front[i],dx=b.x-a.x,dz=b.z-a.z;
  const t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)));
  return Math.hypot(x-a.x-t*dx,z-a.z-t*dz)<r+.11;
 });
}

// Two stacked ledges between the copper volumes are visible in the CNPS
// elevated photograph and in the orbit footage. The setback and heights
// are scaled in game; this does not establish a walkable terrace level.
export function emergenceUpperLedges(plan){
 if(!plan?.edge?.length||!Number.isFinite(plan.top))return [];
 const profile=(p,offset)=>[p.x+(p.ix-p.x)*offset,p.z+(p.iz-p.z)*offset];
 return [
  {height:plan.top+2.55,edge:plan.edge.map(p=>({outer:profile(p,.98),inner:profile(p,2.24)}))},
  {height:plan.top+5.25,edge:plan.edge.map(p=>({outer:profile(p,1.53),inner:profile(p,2.46)}))},
 ];
}

export function addEmergenceMosaic(scene,plan,upper=true){
 if(!plan)return 0;
 const {edge,front,top,bottom}=plan;
 const root=new T.Group();root.name='Émergence – frise basse côté Poste';
 const m=new T.MeshStandardMaterial({map:emergenceMosaicMap(),roughness:.9,side:T.DoubleSide});
 const concrete=new T.MeshStandardMaterial({color:'#bab1a0',roughness:.93,side:T.DoubleSide});
 const panes=new T.MeshStandardMaterial({color:'#263b3d',metalness:.15,roughness:.48,side:T.DoubleSide});
 const frames=new T.MeshStandardMaterial({color:'#7a644c',roughness:.75,side:T.DoubleSide});
 const batches=new Map();
 function strip(vertices,uv,material){
  let batch=batches.get(material);
  if(!batch){batch={positions:[],uv:[]};batches.set(material,batch);}
  for(const p of vertices)batch.positions.push(...p);
  batch.uv.push(...uv);
 }
 let u=0;
 for(let i=1;i<edge.length;i++){
  const a=edge[i-1],b=edge[i],v=u+Math.hypot(a.x-b.x,a.z-b.z)/10;
  strip([[a.x,bottom,a.z],[b.x,bottom,b.z],[b.x,top,b.z],[a.x,bottom,a.z],[b.x,top,b.z],[a.x,top,a.z]],
   [u,0,v,0,v,1,u,0,v,1,u,1],m);
  strip([[a.x,top,a.z],[b.x,top,b.z],[b.ix,top,b.iz],[a.x,top,a.z],[b.ix,top,b.iz],[a.ix,top,a.iz]],
   [0,0,1,0,1,1,0,0,1,1,0,1],concrete);
  const c=front[i-1],d=front[i],len=Math.hypot(d.x-c.x,d.z-c.z);
  const point=(t,y,offset=0)=>[c.x+(d.x-c.x)*t+offset*(d.z-c.z)/len,y,c.z+(d.z-c.z)*t-offset*(d.x-c.x)/len];
  const base=t=>c.base+(d.base-c.base)*t;
  function wall(l,r,low,high,material,depth=0){
   const A=point(l,low(l),depth),B=point(r,low(r),depth),C=point(r,high(r),depth),D=point(l,high(l),depth);
   strip([A,B,C,A,C,D],[0,0,1,0,1,1,0,0,1,1,0,1],material);
  }
  wall(0,1,base,t=>base(t)+.34,concrete,-.025);
  wall(0,1,t=>base(t)+.34,()=>bottom+.03,panes);
  const n=Math.max(2,Math.round(len/1.23));
  for(let k=0;k<=n;k++){
   const t=k/n,l=Math.max(0,t-.039/len),r=Math.min(1,t+.039/len);
   wall(l,r,t=>base(t)+.34,()=>bottom,frames,-.041);
  }
  wall(0,1,t=>base(t)+.98,t=>base(t)+1.04,frames,-.041);
  u=v;
 }
 if(upper){
  const face=new T.MeshStandardMaterial({color:'#94948b',roughness:.88,side:T.DoubleSide});
  const shade=new T.MeshStandardMaterial({color:'#31383a',roughness:.93,side:T.DoubleSide});
  const glazing=new T.MeshStandardMaterial({color:'#465354',roughness:.48,metalness:.1,side:T.DoubleSide});
  const rectangle=(a,b,c,d,material)=>strip([a,b,c,a,c,d],[0,0,1,0,1,1,0,0,1,1,0,1],material);
  const at=([x,z],y)=>[x,y,z];
  let prev=top;
  for(const tier of emergenceUpperLedges(plan)){
   const h=tier.height;
   for(let i=1;i<tier.edge.length;i++){
    const a=tier.edge[i-1],b=tier.edge[i];
    rectangle(at(a.outer,h),at(b.outer,h),at(b.inner,h),at(a.inner,h),concrete);
    rectangle(at(a.outer,h-.48),at(b.outer,h-.48),at(b.outer,h),at(a.outer,h),face);
    rectangle(at(a.outer,h-.48),at(b.outer,h-.48),at(b.inner,h-.48),at(a.inner,h-.48),shade);
    const inner=p=>[p.outer[0]+(p.inner[0]-p.outer[0])*.57,p.outer[1]+(p.inner[1]-p.outer[1])*.57];
    const c=inner(a),d=inner(b);
    rectangle(at(c,prev),at(d,prev),at(d,h-.48),at(c,h-.48),glazing);
    const shifted=(p,q)=>[p[0]+(q.outer[0]-p[0])*.023,p[1]+(q.outer[1]-p[1])*.023];
    const cc=shifted(c,a),dd=shifted(d,b);
    const line=t=>[cc[0]+(dd[0]-cc[0])*t,cc[1]+(dd[1]-cc[1])*t];
    for(const t of [.03,.34,.67]){
     const e=line(t),f=line(t+.018);
     rectangle(at(e,prev),at(f,prev),at(f,h-.48),at(e,h-.48),face);
    }
   }
   for(const p of [tier.edge[0],tier.edge.at(-1)])
    rectangle(at(p.outer,h-.48),at(p.inner,h-.48),at(p.inner,h),at(p.outer,h),face);
   prev=h;
  }
 }
 // Opaque strips share materials, not transforms. Keep vertex/UV order
 // within each material and use the same flat normals on non-indexed triangles.
 for(const [material,b] of batches){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(b.positions,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));g.computeVertexNormals();
  const mesh=new T.Mesh(g,material);mesh.receiveShadow=true;root.add(mesh);
 }
 scene.add(root);return edge.length-1;
}

// Broad exterior flight on the left of the historic basin, not the
// narrower access to the tower. Exact dimensions and access unverified.
export function planEmergenceFlight(world,mosaic,basin){
 if(!mosaic||!basin)return null;
 const foot=[103.8,-9.2],head=[112.4,-14.5],width=3.65,steps=32;
 const dx=head[0]-foot[0],dz=head[1]-foot[1],run=Math.hypot(dx,dz);
 const point=(t,u)=>[foot[0]+t*dx-u*dz/run,foot[1]+t*dz+u*dx/run];
 const low=world.surfaceY(...foot),high=mosaic.top;
 if(!Number.isFinite(low)||high-low<2||high-low>7.4)return null;
 for(let i=0;i<=steps;i++)for(const u of [-width/2,-width/4,0,width/4,width/2]){
  const [x,z]=point(i/steps,u);
  if(world.roadSurfaceAt(x,z)||world.surfaceAt(x,z)||emergenceBasinBlocks(basin,x,z,.1))return null;
  if(world.blocked(x,z,.1))return null;
 }
 return {point,dx,dz,run,width,steps,low,high,checks:5*(steps+1)};
}

export function emergenceFlightBlocks(plan,x,z,r=.35){
 if(!plan)return false;
 const [ax,az]=plan.point(0,0),px=x-ax,pz=z-az;
 const along=(px*plan.dx+pz*plan.dz)/plan.run;
 const across=(pz*plan.dx-px*plan.dz)/plan.run;
 return along>=-r&&along<=plan.run+r&&Math.abs(across)<plan.width/2+r;
}

export function addEmergenceFlight(scene,p,groundY){
 if(!p)return;
 const root=new T.Group();root.name='Émergence – volée extérieure du parvis bas';
 const mats=['#aaa194','#bbb2a4','#947f6d','#bc9e82'].map(color=>new T.MeshStandardMaterial({color,roughness:.96,side:T.DoubleSide}));
 const surfaces=mats.map(()=>[]);
 const at=(t,u,h)=>{const [x,z]=p.point(t,u);return [x,h,z]};
 const quad=(k,a,b,c,d)=>surfaces[k].push(...a,...b,...c,...a,...c,...d);
 const h=t=>p.low+(p.high-p.low)*t;
 for(let i=0;i<p.steps;i++){
  const t=i/p.steps,s=(i+1)/p.steps,l=-p.width/2+.24,r=p.width/2-.24;
  quad(0,at(t,l,h(s)),at(t,r,h(s)),at(s,r,h(s)),at(s,l,h(s)));
  quad(1,at(t,l,h(t)),at(t,r,h(t)),at(t,r,h(s)),at(t,l,h(s)));
 }
 for(const sign of [-1,1]){
  const o=sign*p.width/2,n=o-sign*.24;
  for(let i=0;i<8;i++){
   const a=i/8,b=(i+1)/8,lo=(t,u)=>Math.min(h(t)-.08,groundY(...p.point(t,u))-.06);
   const ha=h(a)+.72,hb=h(b)+.72;
   for(const u of [o,n])quad(2,at(a,u,lo(a,u)),at(b,u,lo(b,u)),at(b,u,hb),at(a,u,ha));
   quad(3,at(a,o,ha),at(b,o,hb),at(b,n,hb),at(a,n,ha));
  }
  for(const t of [0,1])quad(2,at(t,o,h(t)-.1),at(t,n,h(t)-.1),at(t,n,h(t)+.72),at(t,o,h(t)+.72));
 }
 surfaces.forEach((v,i)=>{
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(v,3));
  geometry.computeVertexNormals();
  const mesh=new T.Mesh(geometry,mats[i]);mesh.receiveShadow=true;root.add(mesh);
 });
 scene.add(root);
}

// Cross-checked frontage, not a reconstruction of the unobserved gates.
// From the lower wing towards the basin, with the pavement on the street side.
const FENCE_EDGE=[[89.7,-23.9],[95.6,-17.5],[101.1,-10.4],[106.7,-2.7],[112.1,4.7]];
export function planEmergenceFrontage(world){
 const fence=[],paving=[];
 if(![MINISTRY,'192839551'].every(id=>world.buildings.some(b=>String(b.id)===id)))return {fence,paving};
 const safe=([x,z])=>!world.roadSurfaceAt(x,z)&&!world.surfaceAt(x,z)&&
  !world.blocked(x,z,.22)&&Math.abs(world.surfaceY(x,z)-world.groundY(x,z))<.035;
 for(let i=1;i<FENCE_EDGE.length;i++){
  const a=FENCE_EDGE[i-1],b=FENCE_EDGE[i];
  const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),n=Math.ceil(l/3.6);
  const xz=(t,o=0)=>[a[0]+dx*t-dz/l*o,a[1]+dz*t+dx/l*o];
  for(let j=0;j<n;j++){
   const s=j/n,t=(j+1)/n;
   const samples=[s,(s+t)/2,t].flatMap(k=>[-.27,0,.27].map(u=>xz(k,u)));
   if(samples.every(safe))fence.push([xz(s),xz(t)]);
  }
  const p=[xz(0,.15),xz(1,.15),xz(1,3.8),xz(0,3.8)];
  for(const tri of [[p[0],p[1],p[2]],[p[0],p[2],p[3]]])subdivide(tri,paving,safe,.55);
 }
 return {fence,paving};
}

export function emergenceFrontageBlocks(plan,x,z,r=.35){
 return plan.fence.some(([a,b])=>{
  const dx=b[0]-a[0],dz=b[1]-a[1];
  const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
  return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)<r+.13;
 });
}

export function addEmergenceFrontage(scene,world,plan){
 const root=new T.Group();root.name='Émergence – grille et passage côté boulevard';
 const piers=[],steel=[],plinth=[],postKeys=new Set();
 const box=(list,x,y,z,w,h,d,yaw=0)=>list.push([x,y,z,w,h,d,yaw]);
 for(const [a,b] of plan.fence){
  const [dx,dz]=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(dx,dz),rot=-Math.atan2(dz,dx);
  const at=t=>{const x=a[0]+dx*t,z=a[1]+dz*t;return [x,world.groundY(x,z),z]};
  for(const p of [a,b]){
   const k=p.map(v=>v.toFixed(3)).join();
   if(postKeys.has(k))continue;
   postKeys.add(k);
   const [x,z]=p,y=world.groundY(x,z);
   box(piers,x,y+.77,z,.34,1.58,.34,rot);
   box(plinth,x,y+1.57,z,.39,.09,.39,rot);
  }
  const n=Math.max(4,Math.round(l/.18));
  for(let j=1;j<n;j++){const [x,y,z]=at(j/n);box(steel,x,y+.84,z,.036,1.33,.034,rot);}
  for(let i=0;i<5;i++){
   const [x,y,z]=at((i+.5)/5);
   box(plinth,x,y+.10,z,l/5+.02,.25,.20,rot);
   for(const h of [.35,1.47])box(steel,x,y+h,z,l/5+.025,.05,.05,rot);
  }
 }
 const cube=new T.BoxGeometry(1,1,1),obj=new T.Object3D();
 for(const [entries,color] of [[piers,'#947965'],[plinth,'#a79785'],[steel,'#51534e']]){
  if(!entries.length)continue;
  const mesh=new T.InstancedMesh(cube,new T.MeshStandardMaterial({color,roughness:.89}),entries.length);
  entries.forEach(([x,y,z,w,h,d,r],i)=>{obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.y=r;obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);});
  mesh.receiveShadow=true;root.add(mesh);
 }
 const g=world.drapedGeometry(plan.paving,.044,6);
 if(g){
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color:'#ac9c87',roughness:.99,side:T.DoubleSide}));
  mesh.receiveShadow=true;root.add(mesh);
 }
 if(root.children.length)scene.add(root);
}

export function emergenceFrontageCamera(world){
 for(const [x,z] of [[80,11],[85,5],[82,24],[76,12]])
  if(!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.44))return {x,z,eye:3.5,targetX:105,targetZ:-9,rise:1.55,fov:43};
 return null;
}

// Visible hardstand in front of the two faces of the copper wing.
// Do not fill the planted setback or infer an inside parking entrance.
const WING_FLOOR=[
 [[86.04,-52.95],[91.13,-32.94],[90.42,-27.00],[81.84,-51.84]],
 [[91.13,-32.94],[109.19,-37.54],[110.60,-32.15],[90.42,-27.00]],
];
export function planEmergenceWingFloor(world){
 if(![MINISTRY,'192839551'].every(id=>world.buildings.some(b=>String(b.id)===id)))return [];
 const safe=([x,z])=>!world.roadSurfaceAt(x,z)&&!world.surfaceAt(x,z)&&!world.blocked(x,z,.075)&&
  Math.abs(world.surfaceY(x,z)-world.groundY(x,z))<.035;
 const result=[];
 for(const ring of WING_FLOOR){
  const indices=T.ShapeUtils.triangulateShape(ring.map(([x,z])=>new T.Vector2(x,z)),[]);
  for(const tri of indices)subdivide(tri.map(i=>ring[i]),result,safe,1.15);
 }
 return result;
}

export function addEmergenceWingFloor(scene,world,enabled=true){
 if(!enabled)return [];
 const plan=planEmergenceWingFloor(world);
 if(!plan.length)return plan;
 const g=world.drapedGeometry(plan,.056,6);
 if(!g)return [];
 const v=g.attributes.position,colors=[],a=new T.Color('#93897b'),b=new T.Color('#746e62'),c=new T.Color();
 for(let i=0;i<v.count;i++){
  const [x,z]=[v.getX(i),v.getZ(i)];
  c.copy(a).lerp(b,.45+.16*Math.sin(x*.45+z*.18)+.12*Math.sin(z*.81-x*.13));
  colors.push(c.r,c.g,c.b);
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.98}));
 mesh.name='Émergence – assise minérale devant l’aile basse';
 mesh.receiveShadow=true;scene.add(mesh);
 return plan;
}

// Visible apron at the southern end of the tower, not the lot across
// Rue 1.031 or the approach to the underground parking. Leave the uncertain
// mapped footprint to the south intact and project onto the existing grade.
const TOWER_PARKING_EDGE=[[115,18],[121,13],[126,14],[133,21],[141,26],[150,29],
 [157,35],[158,42],[151,44],[143,35],[133,27],[122,36],[118,30]];
export function planEmergenceTowerCourt(world){
 if(!world.buildings.some(b=>String(b.id)===MINISTRY))return [];
 const safe=([x,z])=>!world.roadSurfaceAt(x,z)&&!world.surfaceAt(x,z)&&!world.blocked(x,z,.44)
  &&!AREAS.some(([,p])=>inside([x,z],p))&&!inside([x,z],TERRACE)
  &&Math.abs(world.surfaceY(x,z)-world.groundY(x,z))<.035;
 const result=[];
 const indices=T.ShapeUtils.triangulateShape(TOWER_PARKING_EDGE.map(([x,z])=>new T.Vector2(x,z)),[]);
 for(const tri of indices)subdivide(tri.map(i=>TOWER_PARKING_EDGE[i]),result,safe,1.05);
 return result;
}

export function emergenceTowerCourtCamera(world){
 for(const [x,z] of [[91,35],[92,47],[96,50],[97,38],[101,57],[98,34],[97,46]]){
  if(!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.45))
   return {x,z,eye:16,targetX:132,targetZ:24,rise:1.75,fov:43};
 }
 return null;
}

export function addEmergenceTowerCourt(scene,world,enabled=true){
 if(!enabled)return [];
 const plan=planEmergenceTowerCourt(world);
 if(!plan.length)return plan;
 const geometry=world.drapedGeometry(plan,.046,8);
 if(!geometry)return plan;
 const map=parvisTexture(false);
 const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({map,color:'#aaa8a1',side:T.DoubleSide,roughness:.98}));
 mesh.name='Émergence – sol minéral visible de la cour sud';mesh.receiveShadow=true;
 scene.add(mesh);return plan;
}
