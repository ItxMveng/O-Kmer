import {createChunkVisibilityUpdate} from './chunk-visibility.js';
import {registerDistanceLod} from './distance-lod.js';
import {nextSlice} from './sector-stream.js';
import {alongWest} from './west-road.js';
import {spatialOrder} from './sector-distribution.js';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
import * as T from 'three';
import {mergeGeometries} from './vendor/utils/BufferGeometryUtils.js';

function segmentDistanceLocal(x,z,a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1],length=dx*dx+dz*dz;
 const t=length?Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/length)):0;
 return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);
}

export function loadStreetDetails(){
 const loader=new GLTFLoader();
 return Promise.all(['plastic-stacking-chair','patio-umbrella','tyre'].map(name=>
  loader.loadAsync(`assets/${name}.glb`).then(a=>registerDistanceLod(name,a)).catch(()=>null)));
}

// Keep simulated stalls and their parasol footprint out of mapped gardens.
export function commerceFootprintClear(x,z,excluded){
 return ![[0,0],[2.5,0],[-2.5,0],[0,2.5],[0,-2.5]].some(([dx,dz])=>excluded(x+dx,z+dz));
}

// Reconstitution scénique générique, sans enseignes commerciales réelles.
// A pole can stand off the tarmac and still hide a whole place name.
export function obscuresRoadSign(signs,x,z){
 return signs?.some(({p,angle})=>{
  const dx=x-p[0],dz=z-p[1];
  if(Math.abs(dx)>21||Math.abs(dz)>21)return false;
  const u=Math.sin(angle),v=Math.cos(angle),ahead=dx*u+dz*v;
  if(ahead<-.6||ahead>18)return false;
  const lateral=dx*v-dz*u;
  // The driver approaches from the left of the post on the right verge.
  return lateral<2.1&&lateral> -2.1-.2*Math.max(0,ahead);
 })??false;
}

export async function addStreetLife(scene,world,materials,clearZones=[],mappedPlaces=[],{poleDistances,wireProfile,commercialAxis=false,detailAssets=null,genericCommerce=true,excludeCommerce=()=>false}={}){
 const sites=[],chunks=new Map(),obstacles=[],obstacleGrid=new Map(),gridSize=80,signCache=new Map();
 const templates=(genericCommerce?await (detailAssets??loadStreetDetails()):[]).map((asset,i)=>{
  if(!asset)return null;
  const o=asset.scene,b=new T.Box3().setFromObject(o),size=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3()),scale=(i===0?.85:i===1?2.45:.66)/(i===2?Math.max(size.x,size.y,size.z):size.y);
  o.scale.setScalar(scale);o.position.set(-c.x*scale,-b.min.y*scale,-c.z*scale);
  o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;m.material.envMapIntensity=.2;}});
  const group=new T.Group();group.add(o);return group;
 });

 function detail(root,i,x,z){if(!templates[i])return;const obj=templates[i].clone(true);obj.position.set(x,0,z);obj.applyMatrix4(root.matrix);if(world.roadSurfaceAt(obj.position.x,obj.position.z)||world.surfaceAt?.(obj.position.x,obj.position.z)?.sidewalk||world.blocked(obj.position.x,obj.position.z,.22))return;obj.position.y=world.surfaceY(obj.position.x,obj.position.z);bucket(root.x,root.z).group.add(obj);}
 function addObstacle(x,z,r){
  const o={x,z,r};obstacles.push(o);
  const pad=r+3;
  for(let ix=Math.floor((x-pad)/gridSize);ix<=Math.floor((x+pad)/gridSize);ix++)
   for(let iz=Math.floor((z-pad)/gridSize);iz<=Math.floor((z+pad)/gridSize);iz++){
    const k=`${ix},${iz}`;if(!obstacleGrid.has(k))obstacleGrid.set(k,[]);obstacleGrid.get(k).push(o);
   }
 }

 const mat=(color,roughness=.9)=>new T.MeshStandardMaterial({color,roughness});
 const coal=mat('#302a26'),ember=mat('#d65b20'),fish=mat('#a59a7e'),wood=mat('#66503a'),metal=mat('#423e38'),concrete=mat('#777568'),dark=mat('#262a25'),red=mat('#a4402e'),blue=mat('#325e75'),green=mat('#416342'),yellow=mat('#bda13e'),rose=mat('#a54e78'),cloth=[red,blue,green,yellow],fruit=[mat('#6a8a32'),mat('#d7ad32'),mat('#b74724')];

 function bucket(x,z){const key=`${Math.floor(x/100)},${Math.floor(z/100)}`;if(!chunks.has(key)){const group=new T.Group();scene.add(group);chunks.set(key,{group,x,z,batches:new Map()});}return chunks.get(key);}
 function geometry(g,m,x,z,matrix){if(matrix)g.applyMatrix4(matrix);const b=bucket(x,z).batches;if(!b.has(m))b.set(m,[]);const flat=g.index?g.toNonIndexed():g;if(flat!==g)g.dispose();b.get(m).push(flat);}
 function box(root,w,h,d,x,y,z,m){const g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);geometry(g,m,root.x,root.z,root.matrix);}
 function cylinder(root,rt,rb,h,x,y,z,m,n=10){const g=new T.CylinderGeometry(rt,rb,h,n);g.translate(x,y,z);geometry(g,m,root.x,root.z,root.matrix);}
 function rod(root,a,b,r,m){const av=new T.Vector3(...a),bv=new T.Vector3(...b),dir=bv.clone().sub(av);const g=new T.CylinderGeometry(r,r,dir.length(),6);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()));g.translate(...av.add(bv).multiplyScalar(.5));geometry(g,m,root.x,root.z,root.matrix);}
 function rootAt(x,z,angle){return{x,z,matrix:new T.Matrix4().makeRotationY(angle).setPosition(x,world.surfaceY(x,z),z)};}

 function sign(root,title,subtitle,color,y=2.7,w=3){
  const key=title+color;let material=signCache.get(key);
  if(!material){
   const canvas=document.createElement('canvas');canvas.width=768;canvas.height=256;const c=canvas.getContext('2d');
   c.fillStyle=color;c.fillRect(0,0,768,256);c.strokeStyle='#e7ddbb';c.lineWidth=7;c.strokeRect(12,12,744,232);
   c.textAlign='center';c.fillStyle='#f2e7cb';c.font='bold 62px Arial';c.fillText(title,384,112,710);c.font='28px Arial';c.fillText(subtitle,384,182,710);
   for(let i=0;i<140;i++){c.fillStyle=i%2?'#ffffff0a':'#00000012';c.fillRect((i*73)%768,(i*47)%256,2+(i%7),2);}
   const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
   material=new T.MeshStandardMaterial({map:tex,roughness:1,side:T.DoubleSide});signCache.set(key,material);
  }
  const g=new T.PlaneGeometry(w,.42);g.translate(0,y,.10);geometry(g,material,root.x,root.z,root.matrix);
 }

 const titles=[['ALIMENTATION','RIZ · HUILE · SAVON','#345c46'],['COUTURE','RETOUCHES · CONFECTION','#315875'],['COIFFURE','HOMMES · FEMMES','#784235'],['CALL BOX','APPELS · RECHARGES','#ad7c21'],['QUINCAILLERIE','OUTILS · PEINTURE','#3c5a73'],['BRAISERIE','POISSON · PLANTAIN','#843d28']];
 function stall(root,i){
  const color=cloth[i%cloth.length];
  if(i%6===3||i%6===4){
   box(root,1.3,.07,.72,0,.94,0,wood);for(const x of [-.54,.54])for(const z of [-.28,.28])box(root,.055,.92,.055,x,.46,z,wood);
   detail(root,1,0,-.18);detail(root,0,0,-.85);
   if(i%6===4){for(let j=0;j<6;j++){rod(root,[-.5+j*.17,1.02,.08],[-.5+j*.17,1.24,.08],.013,metal);}return;}
   
   box(root,.17,.025,.10,.46,1.0,.13,dark);
   for(let j=0;j<18;j++)box(root,.12,.065,.09,-.53+(j%6)*.14,.99,.24-Math.floor(j/6)*.14,cloth[j%4]);
   return;
  }
  if(i%6===5){
   detail(root,1,0,-.48);detail(root,0,-1.12,-.45);
   for(const x of [-.60,.60])for(const z of [-.31,.31])box(root,.055,.65,.055,x,.325,z,metal);
   box(root,1.42,.24,.77,0,.72,0,metal);box(root,1.33,.06,.69,0,.86,0,coal);
   for(let j=0;j<18;j++)box(root,.065,.04,.055,-.59+(j%9)*.145,.90,(j%2?1:-1)*.18,j%3?coal:ember);
   for(let j=0;j<14;j++)rod(root,[-.68+j*.102,.96,-.38],[-.68+j*.102,.96,.38],.012,metal);
   for(let j=0;j<4;j++){const g=new T.SphereGeometry(1,10,6);g.scale(.115,.055,.25);g.translate(-.48+j*.31,1.01,0);geometry(g,i%12===5?fish:yellow,root.x,root.z,root.matrix);if(i%12===5){const tail=new T.ConeGeometry(.10,.15,3);tail.rotateX(Math.PI/2);tail.translate(-.48+j*.31,1.01,-.27);geometry(tail,fish,root.x,root.z,root.matrix);}}
   cylinder(root,.24,.19,.16,1.0,.08,.28,blue);return;
  }
  detail(root,1,0,-.55);detail(root,0,-.8,-.8);
  box(root,2.1,.07,.8,0,.92,.35,wood);for(const x of [-.90,.90])for(const z of [.02,.68])box(root,.055,.9,.055,x,.45,z,wood);
  if(i%12===6){cylinder(root,.29,.21,.33,-.77,1.13,.32,metal);cylinder(root,.28,.28,.035,-.77,1.31,.32,concrete);cylinder(root,.22,.17,.22,.75,1.11,.32,blue);for(let j=0;j<12;j++){const g=new T.SphereGeometry(.09,8,6);g.scale(1,.75,1);g.translate(-.40+(j%4)*.20,1.07,.15+Math.floor(j/4)*.18);geometry(g,yellow,root.x,root.z,root.matrix);}cylinder(root,.11,.11,.42,.4,1.19,.04,red);}
  else if(i%6===0){for(let j=0;j<20;j++){const g=new T.SphereGeometry(.12,7,5);g.scale(1,1.15,1);g.translate(-1+(j%7)*.32,1.09+Math.floor(j/14)*.17,.08+Math.floor(j/7)*.24);geometry(g,fruit[j%3],root.x,root.z,root.matrix);}}
  else if(i%6===5){for(let j=0;j<9;j++){cylinder(root,.055,.065,.27,-.95+j*.23,1.12,.35,j%2?green:yellow,7);cylinder(root,.022,.03,.08,-.95+j*.23,1.295,.35,metal,6);}}
  else if(i%6===1){for(let j=0;j<5;j++)box(root,.39,.1,.65,-.95+j*.46,1.04,.35,cloth[j%4]);}
  else if(i%6===4){for(let j=0;j<4;j++)cylinder(root,.16,.16,.32,-.8+j*.5,1.14,.35,cloth[j%4]);}
  else if(i%6===2){box(root,.7,.1,.7,0,.52,1.8,red);box(root,.7,.65,.09,0,.85,1.5,red);cylinder(root,.06,.24,.5,0,.25,1.8,metal);box(root,.8,.8,.05,0,1.6,-.7,metal);}
  for(let j=0;j<2;j++){box(root,.5,.38,.55,-.8+j*.8,.2,-.55,wood);for(let k=0;k<3;k++)box(root,.52,.025,.57,-.8+j*.8,.12+k*.12,-.55,dark);}
  cylinder(root,.22,.18,.45,1.8,.225,.5,i%2?blue:green);
 }

 // Leave the surveyed central square to its authored storefronts. Other
 // districts still have their existing street economy.
 let total=0;
 if(genericCommerce){
 const ekounou=world.westRoute?.axis==='se'&&mappedPlaces.find(p=>p.id==='way-192866062');
 const biyem=world.westRoute?.axis==='so';
 const ivory=mat('#f3e7d0'),coral=mat('#da5045');
 const markets=commercialAxis?mappedPlaces.filter(p=>p.tags.amenity==='marketplace'||biyem&&/^(grand march. de biyem-assi|march. acacia)$/i.test(p.tags.name)||/mvog.mbi/i.test(p.tags.name)&&/march/i.test(p.tags.name)):[];
 const nearMarket=(x,z)=>markets.some(p=>Math.hypot(x-p.point[0],z-p.point[1])<135);
 const candidates=[];
 for(const r of world.roadSegments){
  const dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],len=Math.hypot(dx,dz);if(len<(world.westRoute?7:14)||r.width<3||len>180)continue;
  const nx=dz/len,nz=-dx/len;
  for(let d=world.westRoute?Math.min(len/2,8):8;d<len;d+=nearMarket(r.a[0]+dx*d/len,r.a[1]+dz*d/len)?10:23){
   const t=d/len;
   for(const side of [-1,1]){
    const offset=world.westRoute?5.3:3.1;
    const x=r.a[0]+dx*t+nx*(r.width/2+offset)*side,z=r.a[1]+dz*t+nz*(r.width/2+offset)*side;
    if(Math.abs(x)>620||Math.abs(z)>620||world.blocked(x,z,2)||[[0,0],[1.7,0],[-1.7,0],[0,1.7],[0,-1.7]].some(([dx,dz])=>world.roadSurfaceAt(x+dx,z+dz)||world.surfaceAt?.(x+dx,z+dz)?.sidewalk))continue;
    if(!commerceFootprintClear(x,z,excludeCommerce))continue;
    if(clearZones.some(p=>Math.hypot(p.x-x,p.z-z)<5))continue;
    if(candidates.some(p=>Math.hypot(p.x-x,p.z-z)<(nearMarket(x,z)?7:12)))continue;
    candidates.push({x,z,angle:Math.atan2(-nx*side,-nz*side),r});
   }
  }
 }
 // Prefer the mapped commercial clusters, but keep a distributed sample of neighborhood shops.
 const marketPoints=mappedPlaces.filter(p=>p.tags.shop||['marketplace','restaurant','fast_food','cafe','bar'].includes(p.tags.amenity)).map(p=>p.point);
 const distanceToMarket=p=>Math.min(300,...marketPoints.map(q=>Math.hypot(p.x-q[0],p.z-q[1])));
 const score=p=>distanceToMarket(p);
 const shopDensity=new Map();
 // Keep the existing object budget. Reserve some sites by the mapped
 // marketplace and shop fronts before distributing the rest across town.
 const spread=spatialOrder(candidates,p=>[p.x,p.z],{cell:200,score});
 const priority=commercialAxis?spread.filter(p=>nearMarket(p.x,p.z)||score(p)<36)
  .sort((a,b)=>Number(nearMarket(b.x,b.z))-Number(nearMarket(a.x,a.z))).slice(0,22):[];
 const roadside=alongWest(candidates,world.westRoute,p=>[p.x,p.z],24,p=>score(p)*.25);
 for(const p of new Set([...roadside,...priority,...spread])){
  const key=`${Math.floor(p.x/90)},${Math.floor(p.z/90)}`,n=shopDensity.get(key)||0;if(n>=(nearMarket(p.x,p.z)?10:6))continue;shopDensity.set(key,n+1);
  if(total>=85)break;
  if(world.streamingBuild&&total%8===0)await nextSlice();
  const root=rootAt(p.x,p.z,p.angle),i=total++;stall(root,i);
  const atEkounou=ekounou&&Math.hypot(p.x-ekounou.point[0],p.z-ekounou.point[1])<135;
  if(atEkounou&&i%3===0){
   // Bottles and a crate along the street-facing edge of the wooden shelf.
   box(root,1.14,.36,.42,0,.19,.94,blue);
   for(let j=0;j<6;j++){
    const u=j*.17-.43;
    cylinder(root,.062,.07,.29,u,.52,.94,ivory,8);
    cylinder(root,.028,.062,.062,u,.696,.94,ivory,8);
    cylinder(root,.029,.029,.046,u,.75,.94,blue,8);
   }
  }
  if(world.westRoute&&nearMarket(p.x,p.z)&&(biyem||atEkounou?i%3!==0:i%6===1||i%6===4)){
   // A second fabric awning and a tiered display on the back of the stand.
   // The poles and racks stay inside its existing collision footprint.
   const shade=biyem?(i%2?ivory:coral):cloth[(i+2)%cloth.length];
   cylinder(root,.035,.035,2.38,.68,1.19,-.55,metal);
   cylinder(root,.09,1.26,.44,.68,2.5,-.55,shade,12);
   cylinder(root,1.26,1.26,.12,.68,2.22,-.55,shade,12);
   for(const x of [-1.04,-.26])rod(root,[x,0,-.52],[x,1.83,-.52],.025,metal);
   for(let j=0;j<5;j++){
    const y=.42+j*.31;
    box(root,.88,.04,.39,-.65,y,-.52,wood);
    for(let k=0;k<4;k++){
     const g=new T.SphereGeometry(1,8,5);g.scale(.073,.067,.153);
     g.translate(-.95+k*.20,y+.064,-.5);
     geometry(g,cloth[(i+j+Math.floor(k/2))%cloth.length],root.x,root.z,root.matrix);
    }
   }
  }
  sites.push({x:p.x,z:p.z,angle:p.angle,type:i%12===5?'grill':i%12===11?'plantain':i%6===3?'mobile':i%12===6?'breakfast':i%6===0?'food':i%6===1?'tailor':i%6===2?'barber':'hardware'});addObstacle(p.x,p.z,1.55);
  if(i%6===4&&world.blocked(p.x,p.z,1)===false)detail(root,2,1.1,-.4);
  
 }

 // Remove the former long concrete strips generated indiscriminately along
 // residential walls. Only a short, terrain-conforming entrance apron is used
 // for a mapped commercial building with a low doorway.
 for(const b of world.buildings){
  if(!b.entry||(!b.tags.shop&&!['restaurant','cafe','bar','fast_food','bank','pharmacy'].includes(b.tags.amenity)))continue;
  const {x,z,nx,nz}=b.entry;
  if(b.baseY-world.groundY(x+nx*.8,z+nz*.8)>.22)continue;
  const cs=[[-.7,.08],[.7,.08],[.7,1.25],[-.7,1.25]].map(([u,v])=>[x-nz*u+nx*v,z+nx*u+nz*v]);
  if(cs.some(([x,z])=>world.roadSurfaceAt(x,z)||world.blocked(x,z,.02)))continue;
  const g=world.drapedGeometry([[cs[0],cs[1],cs[2]],[cs[0],cs[2],cs[3]]],.025,1.5);
  if(g)geometry(g,concrete,x,z);
 }

 let frontageCount=0;
 for(const building of spatialOrder(world.buildings.filter(b=>b.tags.shop||b.tags.amenity),b=>b.points[0],{cell:200})){
  if(frontageCount>=150)break;if(!building.tags.shop&&!['restaurant','cafe','bar','fast_food','bank','pharmacy'].includes(building.tags.amenity))continue;let best=null;
  for(let i=1;i<building.points.length;i++){
   const a=building.points[i-1],b=building.points[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(len<4||len>24)continue;
   const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,r=world.nearestRoad(x,z);if(!r)continue;
   const dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],l=dx*dx+dz*dz,t=Math.max(0,Math.min(1,((x-r.a[0])*dx+(z-r.a[1])*dz)/l)),rx=r.a[0]+t*dx,rz=r.a[1]+t*dz,d=Math.hypot(rx-x,rz-z);
   if(d>r.width/2+9||d<r.width/2+.5)continue;
   const nx=-(b[1]-a[1])/len,nz=(b[0]-a[0])/len,side=(rx-x)*nx+(rz-z)*nz>0?1:-1;
   if(!best||d<best.d)best={x:x+nx*side*.17,z:z+nz*side*.17,angle:Math.atan2(nx*side,nz*side),len,d};
  }
  if(!best)continue;
  const root=rootAt(best.x,best.z,best.angle);root.matrix.setPosition(best.x,building.baseY,best.z);const i=frontageCount++,w=Math.min(5.5,best.len-.35),style=i%6,panel=style===2?rose:style===3?yellow:cloth[style%4];
  box(root,w,2.9,.12,0,1.45,0,panel);box(root,w*.55,2.1,.14,0,1.05,.08,dark);
  box(root,w+.4,.12,1.1,0,3.04,.42,materials.roof);box(root,w,.13,1.15,0,.065,.5,concrete);box(root,w,.12,.6,0,.18,.2,concrete);
  for(const x of [-w*.3,w*.3])box(root,.08,2.2,.19,x,1.1,.14,metal);
  for(let k=0;k<6;k++)box(root,.025,2.1,.19,-w*.27+k*w*.108,1.05,.15,metal);
  const tag=building.tags,shopTypes={supermarket:'ALIMENTATION',convenience:'BOUTIQUE',bakery:'BOULANGERIE',hardware:'QUINCAILLERIE',clothes:'PRÊT-À-PORTER',hairdresser:'COIFFURE',computer:'INFORMATIQUE',mobile_phone:'TÉLÉPHONIE',restaurant:'RESTAURANT',fast_food:'RESTAURATION',cafe:'CAFÉ',bar:'BAR',bank:'BANQUE',pharmacy:'PHARMACIE'};const category=shopTypes[tag.shop]||shopTypes[tag.amenity]||'COMMERCE';const desc=[tag.name||category,tag.name?category:'QUARTIER LIBRE',titles[style][2]];if(tag.name)sign(root,...desc,2.55,Math.min(w*.8,3.2));
  box(root,.45,.65,.25,w*.42,1.6,.18,concrete);rod(root,[w*.45,.2,.2],[w*.45,2.8,.2],.018,metal);
 }

 }

 let poleCount=0;
 const electricNodes=[],electricEdges=[],byRoad=new Map();
 for(const r of world.roadSegments)if(r.width>=4){if(!byRoad.has(r.id))byRoad.set(r.id,[]);byRoad.get(r.id).push(r);}
 const chains=spatialOrder([...byRoad.values()],a=>a[Math.floor(a.length/2)].a,{cell:200});
 const roadClear=(x,z,r)=>!Array.from({length:9},(_,i)=>i===8?[x,z]:[x+Math.cos(i*Math.PI/4)*r,z+Math.sin(i*Math.PI/4)*r]).some(p=>world.roadSurfaceAt(...p));
 for(const chain of chains){
  if(poleCount>=320)break;
  let traveled=0,next=6,run=[],runSide=0;
  const flush=()=>{
   if(run.length<2){run=[];runSide=0;return;}
   for(const node of run){
    node.id=`pole-${++poleCount}`;electricNodes.push(node);const {root}=node;
    const anchorY=node.profile?.anchorY??7.15,height=anchorY+.25;
    cylinder(root,.09,.16,height,0,height/2,0,concrete,9);box(root,1.7,.1,.12,0,anchorY-.25,0,metal);
    for(const q of [-.65,0,.65])cylinder(root,.06,.06,.2,q,anchorY-.10,0,dark,7);
    addObstacle(node.x,node.z,.19);
   }
   for(let i=1;i<run.length;i++){
    const a=run[i-1],b=run[i],profile=a.profile??b.profile;
    const sag=profile?.sag??.5,radius=profile?.radius??.019;
    electricEdges.push({a,b,branch:chain[0].id,sag,radius});
    for(let k=0;k<3;k++){
     const A=a.anchors[k],B=b.anchors[k];let last=A;
     for(let j=1;j<=12;j++){const t=j/12,next=[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t-Math.sin(t*Math.PI)*sag,A[2]+(B[2]-A[2])*t];rod({x:(last[0]+next[0])/2,z:(last[2]+next[2])/2,matrix:new T.Matrix4()},last,next,radius,dark);last=next;}
    }
   }
   run=[];runSide=0;
  };
  for(const r of chain){
   const dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],len=Math.hypot(dx,dz);if(len<.01)continue;
   const nx=dz/len,nz=-dx/len;
   while(next<=traveled+len){
    const d=next-traveled;next+=27;if(d<0)continue;let node=null;
    for(const side of runSide?[runSide]:[1,-1])for(const extra of [1.8,2.7,3.6,4.6]){
     if(node)continue;const offset=(r.width/2+extra)*side;
     const x0=r.a[0]+dx*d/len+nx*offset,z0=r.a[1]+dz*d/len+nz*offset;
     for(const along of poleDistances?.(r.id,x0,z0,side,d,len)??[d]){
      const x=r.a[0]+dx*along/len+nx*offset,z=r.a[1]+dz*along/len+nz*offset;
      if(Math.abs(x)>635||Math.abs(z)>635||world.blocked(x,z,.55)||!roadClear(x,z,.95)||[1.2,2.4,3.6,4.8].some(d=>world.roadSurfaceAt(x+nx*side*d,z+nz*side*d))||[...electricNodes,...run].some(p=>Math.hypot(x-p.x,z-p.z)<10))continue;
      if(obscuresRoadSign(world.roadSigns,x,z))continue;
      if(along!==d&&clearZones.some(p=>Math.hypot(x-p.x,z-p.z)<2.5))continue;
      const root=rootAt(x,z,Math.atan2(-nz,nx));
      const profile=wireProfile?.(r.id,x,z,side)??null;
      const anchors=[-.65,0,.65].map(q=>new T.Vector3(q,profile?.anchorY??7.15,0).applyMatrix4(root.matrix).toArray());node={x,z,root,anchors,side,branch:r.id,profile};break;
     }
    }
    if(!node)continue;
    if(run.length&&Math.hypot(node.x-run.at(-1).x,node.z-run.at(-1).z)>42)flush();
    if(run.length){const prev=run.at(-1);let crossesBuilding=false;for(let t=.1;t<1;t+=.1){const x=prev.x+(node.x-prev.x)*t,z=prev.z+(node.z-prev.z)*t;if(world.blocked(x,z,.2)){crossesBuilding=true;break;}}if(crossesBuilding)flush();}
    runSide=node.side;run.push(node);
   }
   traveled+=len;
  }
  flush();
 }

 for(const c of chunks.values()){
  for(const [m,gs] of c.batches){
   const merged=mergeGeometries(gs);gs.forEach(g=>g.dispose());
   if(merged){const mesh=new T.Mesh(merged,m);mesh.castShadow=true;mesh.receiveShadow=true;c.group.add(mesh);}
  }
  c.batches.clear();
 }

 return{
  count:total,sites,poles:poleCount,electricNodes,electricEdges,
  blocked(x,z,r=.35){
   const list=obstacleGrid.get(`${Math.floor(x/gridSize)},${Math.floor(z/gridSize)}`);
   return list?list.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+r):false;
  },
  update:createChunkVisibilityUpdate(chunks,100)
 };
}
