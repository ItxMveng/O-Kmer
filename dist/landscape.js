import * as T from 'three';
import {addPalms} from './poste-residence-court.js';
import {growPosteFoliage} from './poste-foliage.js';

// Planting follows the mapped perimeter, so overlapping tiles use the same beds.
export function hiltonBeds(world,areas){
 const palms=[],shrubs=[];
 for(const a of areas){
  if(!['221842754','222228925'].includes(String(a.id))||a.tags.leisure!=='garden')continue;
  const p=a.points.slice(0,-1);
  const cx=p.reduce((s,v)=>s+v[0],0)/p.length,cz=p.reduce((s,v)=>s+v[1],0)/p.length;
  let next=2;
  for(let i=0;i<p.length;i++){
   const [u,v]=p[i],[w,q]=p[(i+1)%p.length],length=Math.hypot(w-u,q-v);
   if(!length)continue;
   for(;next<length;next+=4.2){
    const px=u+(w-u)*next/length,pz=v+(q-v)*next/length;
    const seed=i*17+Math.floor(next),palm=seed%5===0;
    const k=palm?.76:.89,x=cx+(px-cx)*k,z=cz+(pz-cz)*k;
    if(![[0,0],[1,0],[0,1],[-1,0],[0,-1]].every(([dx,dz])=>inPolygon(x+dx,z+dz,p)&&!world.roadSurfaceAt(x+dx,z+dz)&&!world.surfaceAt?.(x+dx,z+dz)?.sidewalk))continue;
    if(world.blocked(x,z,1)||palms.some(b=>Math.hypot(x-b.x,z-b.z)<(palm?7:2)))continue;
    if(palm)palms.push({x,z,seed,h:4.7+Math.sin(i)*.9,crown:1.75,full:true});
    else shrubs.push({x,z,seed});
   }
   next-=length;
  }
 }
 return {palms,shrubs,trees:[],tufts:[]};
}
import {bakeLodGeometry,registerDistanceLod} from './distance-lod.js';
import {mergeGeometries} from './vendor/utils/BufferGeometryUtils.js';
import {distanceToSegment,inPolygon} from './infill-layout.js';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';

export function addLandscape(scene,world,materials,data,parcels){
 const chunks=new Map(),barriers=[],barrierGrid=new Map(),gridSize=80;
 const grass=materials.grass||materials.dirt.clone();if(!materials.grass)grass.color.set('#a2a780');grass.polygonOffset=false;
 const yard=materials.dirt.clone();yard.color.set('#baa98c');yard.polygonOffset=false;
 const water=new T.MeshStandardMaterial({color:'#4c6057',roughness:.72,metalness:0});
 const masonry=materials.walls[1],metal=materials.shutter,roof=materials.roof;

 function registerBarrier(b){
  barriers.push(b);
  const pad=b.r+3;
  const minIx=Math.floor((Math.min(b.a[0],b.b[0])-pad)/gridSize),maxIx=Math.floor((Math.max(b.a[0],b.b[0])+pad)/gridSize);
  const minIz=Math.floor((Math.min(b.a[1],b.b[1])-pad)/gridSize),maxIz=Math.floor((Math.max(b.a[1],b.b[1])+pad)/gridSize);
  for(let ix=minIx;ix<=maxIx;ix++)for(let iz=minIz;iz<=maxIz;iz++){
   const k=`${ix},${iz}`;if(!barrierGrid.has(k))barrierGrid.set(k,[]);barrierGrid.get(k).push(b);
  }
 }

 function add(g,m,x,z,radius=80){
  const key=Math.floor(x/100)+','+Math.floor(z/100);let c=chunks.get(key);
  if(!c){c={group:new T.Group(),x,z,radius,batches:new Map()};chunks.set(key,c);scene.add(c.group);}
  c.radius=Math.max(c.radius,radius);if(!c.batches.has(m))c.batches.set(m,[]);
  const flat=g.index?g.toNonIndexed():g;c.batches.get(m).push(flat);if(flat!==g)g.dispose();
 }
 const uv=g=>{const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/6,p.getZ(i)/6);};

 // Drape polygon surfaces on the same triangles as the visible terrain.
 function drapePolygon(points,offset){const p=points.slice();if(p.length>1&&p[0][0]===p.at(-1)[0]&&p[0][1]===p.at(-1)[1])p.pop();const tris=T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[]).map(t=>t.map(i=>p[i]));return world.drapedGeometry(tris,offset,2.5);}
 for(const a of data.areas){
  if(a.tags.landuse==='military'||a.tags.leisure==='swimming_pool')continue;
  const g=drapePolygon(a.points,.008);if(!g)continue;
  const x=a.points.reduce((s,p)=>s+p[0],0)/a.points.length,z=a.points.reduce((s,p)=>s+p[1],0)/a.points.length,r=Math.max(...a.points.map(p=>Math.hypot(p[0]-x,p[1]-z)));
  add(g,a.tags.natural==='water'?water:['grass','forest','farmland','meadow'].includes(a.tags.landuse)||['garden','park'].includes(a.tags.leisure)||['wetland','wood','scrub'].includes(a.tags.natural)?grass:yard,x,z,r);
 }
 for(const w of data.waterways)for(let i=1;i<w.points.length;i++){
  const a=w.points[i-1],b=w.points[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]),width=w.tags.waterway==='river'?5:w.tags.waterway==='stream'?2:1;
  if(len<.1)continue;const nx=-(b[1]-a[1])/len*width/2,nz=(b[0]-a[0])/len*width/2;
  const g=drapePolygon([[a[0]+nx,a[1]+nz],[b[0]+nx,b[1]+nz],[b[0]-nx,b[1]-nz],[a[0]-nx,a[1]-nz]],.014);
  if(g)add(g,water,(a[0]+b[0])/2,(a[1]+b[1])/2,len/2+5);
 }
 for(const p of parcels){
  const building=world.buildings.find(b=>b.reconstructed&&Math.abs((b.minX+b.maxX)/2-p.cx)<.05&&Math.abs((b.minZ+b.maxZ)/2-p.cz)<.05);
  if(!building)continue;
  const matrix=new T.Matrix4().makeRotationY(p.angle).setPosition(p.cx,0,p.cz),front=-p.side;
  const local=(x,z)=>new T.Vector3(x,0,z).applyMatrix4(matrix);
  function box(w,h,d,x,y,z,m,collision=false){
   const g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);g.applyMatrix4(matrix);const pos=local(x,z);g.translate(0,world.groundY(pos.x,pos.z),0);add(g,m,p.cx,p.cz);
   if(collision){const a=local(x-w/2,z),b=local(x+w/2,z);registerBarrier({a:[a.x,a.z],b:[b.x,b.z],r:d/2});}
  }
  if(p.h<5){
   const x=p.w/2+.4,z=p.depth/2+.4,e=p.h+.2,r=e+.85;
   const vertices=[-x,e,-z,-x,r,0,x,r,0,-x,e,-z,x,r,0,x,e,-z,-x,r,0,-x,e,z,x,e,z,-x,r,0,x,e,z,x,r,0];
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(vertices.flatMap((v,i)=>i%3===0?[v/3,vertices[i+2]/3]:[]),2));
   g.computeVertexNormals();g.applyMatrix4(matrix);g.translate(0,building.baseY,0);add(g,roof,p.cx,p.cz);
   const ends=new T.BufferGeometry();
   ends.setAttribute('position',new T.Float32BufferAttribute([-p.w/2,p.h,-p.depth/2,-p.w/2,p.h,p.depth/2,-p.w/2,r,0,p.w/2,p.h,p.depth/2,p.w/2,p.h,-p.depth/2,p.w/2,r,0],3));
   ends.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,.5,1,0,0,1,0,.5,1],2));
   ends.computeVertexNormals();ends.applyMatrix4(matrix);ends.translate(0,building.baseY,0);add(ends,masonry,p.cx,p.cz);
  }
  const z=front*(p.depth/2+1.4),corners=[[-p.w/2-1,z-1.4],[p.w/2+1,z-1.4],[p.w/2+1,z+1.4],[-p.w/2-1,z+1.4]].map(([x,z])=>{const q=local(x,z);return [q.x,q.z];});
  const ground=drapePolygon(corners,.018);if(ground)add(ground,yard,p.cx,p.cz);
  const edge=front*(p.depth/2+2.7),part=(p.w-2)/2;
  for(const side of [-1,1]){box(part,1.05,.2,side*(part/2+1.5),.525,edge,masonry,true);box(.28,1.4,.28,side*1.5,.7,edge,materials.concrete,true);}
  for(const x of [-p.w/2-.6,p.w/2+.6]){box(.2,1.05,2.8,x,.525,z,masonry);const a=local(x,front*p.depth/2),b=local(x,edge);registerBarrier({a:[a.x,a.z],b:[b.x,b.z],r:.1});}
  box(2,.12,1.1,0,.06,front*(p.depth/2+.5),materials.concrete);
  box(p.w*.7,.09,1.7,0,2.7,front*(p.depth/2+.6),roof);
  for(const x of [-p.w*.32,p.w*.32])box(.065,2.7,.065,x,1.35,front*(p.depth/2+1.25),metal,true);
  const drum=new T.CylinderGeometry(.31,.28,.8,14);drum.translate(p.w*.36,.4,z);drum.applyMatrix4(matrix);const dp=local(p.w*.36,z);drum.translate(0,world.groundY(dp.x,dp.z),0);add(drum,metal,p.cx,p.cz);
 }

 const garden=hiltonBeds(world,data.areas);
 if(garden.palms.length||garden.shrubs.length){
  const root=new T.Group();
  addPalms(root,world,garden.palms);
  growPosteFoliage(root,world,garden);
  for(const p of garden.palms)registerBarrier({a:[p.x,p.z],b:[p.x+.01,p.z],r:.15});
  scene.add(root);
 }
 for(const c of chunks.values()){
  for(const [m,gs] of c.batches){
   const merged=mergeGeometries(gs);gs.forEach(g=>g.dispose());
   if(merged){const mesh=new T.Mesh(merged,m);mesh.receiveShadow=true;mesh.castShadow=m!==grass&&m!==yard&&m!==water;c.group.add(mesh);}
  }
  c.batches.clear();
 }

 return{
  blocked(x,z,r=.35){
   const list=barrierGrid.get(`${Math.floor(x/gridSize)},${Math.floor(z/gridSize)}`);
   return list?list.some(b=>distanceToSegment(x,z,b.a,b.b)<r+b.r):false;
  },
  update(x,z,range){for(const c of chunks.values())c.group.visible=Math.hypot(x-c.x,z-c.z)<range+c.radius;}
 };
}

export async function addGroundCover(scene,world,data,preloadedAsset=null,excluded=()=>false){
 const asset=preloadedAsset||await registerDistanceLod('shrub-lod',await new GLTFLoader().loadAsync('assets/shrub-lod.glb'));
 const root=asset.scene.clone(true);
 const box=new T.Box3().setFromObject(root),s=.9/box.getSize(new T.Vector3()).y;
 root.scale.setScalar(s);root.position.y=-box.min.y*s;root.updateMatrixWorld(true);
 const sources=[];root.traverse(m=>{if(m.isMesh)sources.push({geometry:bakeLodGeometry(m.geometry,m.matrixWorld),material:m.material});});
 const green=data.areas.filter(a=>['grass','forest','farmland','meadow'].includes(a.tags.landuse)||['wetland','wood','scrub'].includes(a.tags.natural)||['garden','park'].includes(a.tags.leisure)),water=data.areas.filter(a=>a.tags.natural==='water');
 const chunks=new Map();let count=0;
 for(let x=-630;x<630;x+=9)for(let z=-630;z<630;z+=9){
  const px=x+Math.sin(x*13+z*7)*3,pz=z+Math.cos(x*3-z*11)*3;
  if(excluded(px,pz)||!green.some(a=>inPolygon(px,pz,a.points))||water.some(a=>inPolygon(px,pz,a.points))||world.blocked(px,pz,1)||world.roadSurfaceAt(px,pz)||world.surfaceAt?.(px,pz)?.sidewalk)continue;
  const road=world.nearestRoad(px,pz);if(road&&distanceToSegment(px,pz,road.a,road.b)<road.width/2+1.6)continue;
  const key=Math.floor(px/60)+','+Math.floor(pz/60);if(!chunks.has(key))chunks.set(key,[]);chunks.get(key).push([px,pz]);count++;
 }
 const groups=[];
 for(const [key,points] of chunks){
  const [ix,iz]=key.split(',').map(Number),gx=ix*60+30,gz=iz*60+30,gy=world.groundY(gx,gz),group=new T.Group();group.position.set(gx,gy,gz);
  for(const src of sources){
   const mesh=new T.InstancedMesh(src.geometry,src.material,points.length);
   for(let i=0;i<points.length;i++){const [x,z]=points[i],sc=.5+(i%7)*.13,m=new T.Matrix4().makeRotationY(i*2.39);m.scale(new T.Vector3(sc,sc,sc));m.setPosition(x-group.position.x,world.groundY(x,z)-gy,z-group.position.z);mesh.setMatrixAt(i,m);}
   mesh.userData.staticPlantBatch=true;mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.receiveShadow=true;group.add(mesh);
  }
  scene.add(group);groups.push(group);
 }
 document.querySelector('#scene').dataset.groundCover=String(count);
 return{update(x,z,range){for(const g of groups)g.visible=Math.hypot(g.position.x-x,g.position.z-z)<Math.min(range,160)+45;}};
}
