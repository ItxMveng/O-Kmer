import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as nodeModule from 'node:module';
import {readFileSync} from 'node:fs';
import {sectorRoute,routeEntry,tunnelAt,tunnelExit} from '../dist/north-route.js';
import {createElevationSampler,streetElevation} from '../dist/elevation.js';
import {gaitPose,stride} from '../dist/gait.js';
if(nodeModule.registerHooks){
 nodeModule.registerHooks({resolve(specifier,context,next){
  if(specifier==='three')return {url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true};
  return next(specifier,context);
 }});
}else nodeModule.register('./three-vendor-loader.mjs',import.meta.url);
const {grandstandPlan,boulevardEdges}=await import('../dist/boulevard-mai.js');
const {roadWidth,segmentDistance,insidePolygon}=await import('../dist/world.js');
const read=f=>JSON.parse(readFileSync('dist/data/'+f+'.json'));
const axis=read('axe-nord'),catalog=read('sectors/index').sectors;
function local(id){
 const data=read('sectors/'+id+'/yaounde-world');
 const roads=data.roads.flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,id:r.id,width:roadWidth(r.tags)})));
 // Test fixture broad phase only; retain exact predicates and original order.
 const index=items=>{
  const cells=new Map(),cell=x=>Math.floor(x/32);
  for(const item of items){
   const p=item.points||[item.a,item.b],x=p.map(q=>q[0]),z=p.map(q=>q[1]),r=item.width||0;
   for(let i=cell(Math.min(...x)-r);i<=cell(Math.max(...x)+r);i++)
    for(let j=cell(Math.min(...z)-r);j<=cell(Math.max(...z)+r);j++){
     const k=i+','+j;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(item);
    }
  }
  return (x,z)=>cells.get(cell(x)+','+cell(z))||[];
 };
 let length=roads.length,near=index(roads);const homes=index(data.buildings);
 return {data,world:{roadSegments:roads,roadSurfaceAt:(x,z)=>{
  if(length!==roads.length){near=index(roads);length=roads.length;}
  return near(x,z).find(r=>segmentDistance(x,z,r.a,r.b)<r.width/2);
 },blocked:(x,z)=>homes(x,z).some(b=>insidePolygon(x,z,b.points))}};
}
for(const direction of ['nord','sud','est','ouest','so','ne','no','se'])test(direction+' route has overlapping mapped sectors and two-sided coverage',()=>{
 const axis=read('axe-'+direction);
 assert.ok(axis.meters>9500&&axis.meters<10500);
 for(const stop of axis.stops){
  const {id,m}=stop,{data,world}=local(id);
  const spec=catalog.find(s=>s.id===id);
  assert.deepEqual(data.origin,spec.origin);
  const tile=sectorRoute(axis,id,spec.origin);
  const terrain=streetElevation(createElevationSampler(read('sectors/'+id+'/elevation-srtm30m')));
  for(const [x,z,d] of tile.points){
   if(Math.abs(d-m)>500)continue;
   assert.ok(Math.max(Math.abs(x),Math.abs(z))<640);
   assert.ok(Number.isFinite(terrain.groundY(x,z)));
   if(direction!=='nord'||d<2440||d>2535)assert.ok(world.roadSurfaceAt(x,z),id+' '+d);
  }
  if(tile.previous){
   for(const at of [m,(m+tile.previous.m)/2]){
    const p=routeEntry(tile,world,at);
    assert.ok(p&&!world.blocked(p.x,p.z)&&!world.roadSurfaceAt(p.x,p.z),id+' '+at);
   }
  }
  const banks=[0,0];
  for(const b of data.buildings){
   const [x,z]=b.points[0];
   let dist=80,sign;
   for(let i=1;i<tile.points.length;i++){
    const [u,v]=tile.points[i-1],[a,c]=tile.points[i];
    const d=segmentDistance(x,z,tile.points[i-1],tile.points[i]);
    if(d<dist){dist=d;sign=(a-u)*(z-v)-(c-v)*(x-u)>0?1:0;}
   }
   if(sign!==undefined)banks[sign]++;
  }
  assert.ok(banks.every(n=>n>0),id);
 }
});
test('tunnel portals have safe walking and driving exits in both directions',()=>{
 const id='axe-nord-03',{world,data}=local(id);
 for(const [lon,lat] of [[11.5163881,3.8807569],[11.5166547,3.8816673]]){
  const p=tunnelAt(id,data.origin,{x:(lon-data.origin[0])*111070,z:(data.origin[1]-lat)*111320});
  assert.ok(p);
  for(const car of [false,true]){
   assert.ok(tunnelExit(p,car,world,()=>false));
   assert.equal(tunnelExit(p,car,world,()=>true),null);
  }
 }
});
test('three mapped stands and painted edges on both carriageways',()=>{
 const {world,data}=local('poste-centrale');
 const stands=data.buildings.map(grandstandPlan).filter(Boolean);
 assert.equal(stands.length,3);
 assert.equal(stands.filter(s=>s.official).length,1);
 const edges=boulevardEdges(world);
 for(const side of ['left','right'])assert.ok(edges.filter(e=>e.side===side).length>65);
});
test('gait cycles close smoothly and distinguish running from walking',()=>{
 for(const run of [0,1]){
  const a=gaitPose(.9999,run),b=gaitPose(.0001,run);
  assert.ok(a.every((v,i)=>Math.abs(v-b[i])<.01));
  for(let i=0;i<100;i++)assert.ok(gaitPose(i/100,run)[1]>0);
 }
 assert.ok(stride(4.65)>stride(1.75));
 assert.ok(gaitPose(.66,1)[1]>gaitPose(.66,0)[1]);
});

test('Boulevard du 20 Mai joins the parallel lanes only and keeps parking off the road',async()=>{
 const {paradeSurface,boulevardApron}=await import('../dist/boulevard-mai.js');
 const {Scene}=await import('three');
 const {world}=local('poste-centrale');
 const roads=world.roadSegments.map(r=>({...r,paved:true}));
 const tris=paradeSurface(roads);
 assert.ok(tris.length>=8);
 assert.deepEqual(paradeSurface(roads.filter(r=>r.id!=='206009240')),[]);
 for(const t of tris){
  assert.equal(t.offset,.075);
  assert.ok(t.paved);
  assert.ok(t.triangle.every(p=>Number.isFinite(p[0]+p[1])));
 }
 for(const p of [[-234,-288],[-260,-311],[-307,-352]]){
  assert.ok(tris.some(t=>insidePolygon(...p,t.triangle)),String(p));
 }
 const stage=new Scene();
 const parking=boulevardApron(stage,{...world,groundY:()=>0,drapedGeometry:()=>null},null);
 assert.ok(parking.filter(p=>p.plaza).length>12);
 assert.ok(parking.every(p=>!world.roadSurfaceAt(p.x,p.z)&&!world.blocked(p.x,p.z)));
 assert.ok(stage.children.some(m=>m.isInstancedMesh&&m.count>8));
});

test('Central office facades retain the same shape and height across northern and western sectors',async()=>{
 const {centralTower,towerFace,towerFinish}=await import('../dist/central-towers.js');
 for(const id of ['axe-nord-01','axe-no-01','axe-ouest-01']){
  const {data}=local(id);
  const buildings=data.buildings.filter(centralTower);
  assert.equal(buildings.length,2);
  for(const b of buildings){
   const plan=centralTower(b),materials=towerFinish(plan);
   assert.equal(plan.height,plan.name==='scb'?31.5:58.5);
   let arches=0,panes=0;
   const check=(...args)=>assert.ok(args.filter(x=>typeof x==='number').every(Number.isFinite));
   const render={wall(){},panel(...args){panes++;check(...args);},rect:check,add(g){arches++;check(...g.attributes.position.array);g.dispose();}};
   for(let i=0;i<b.points.length-1;i++)towerFace({...b,baseY:0,h:plan.height},i,materials,render);
   assert.ok(panes>200);
   assert.equal(arches>0,plan.name==='scb');
  }
 }
});

test('Hilton planting is confined to the two mapped gardens away from roads',async()=>{
 const {hiltonBeds}=await import('../dist/landscape.js');
 const {world}=local('axe-nord-01'),areas=read('sectors/axe-nord-01/landscape').areas;
 const beds=hiltonBeds(world,areas);
 assert.ok(beds.palms.length>=3&&beds.shrubs.length>=15);
 for(const p of [...beds.palms,...beds.shrubs]){
  assert.ok(areas.some(a=>['221842754','222228925'].includes(String(a.id))&&insidePolygon(p.x,p.z,a.points)));
  assert.ok(!world.roadSurfaceAt(p.x,p.z));
 }
 assert.deepEqual(hiltonBeds({...world,blocked:()=>true},areas).palms,[]);
});

test('Warda buildings, park planting and the two hotels survive a sector handoff',async()=>{
 const {wardaPlan,wardaBeds,fochBlocks,wardaFace,wardaFinish,pavilionRoof,vergeFinish}=await import('../dist/warda.js');
 let previous;
 for(const id of ['axe-nord-01','axe-nord-02']){
  const {world,data}=local(id),areas=read('sectors/'+id+'/landscape').areas;
  const blocks=fochBlocks(data,world.roadSegments);
  assert.ok(blocks.length>=8);
  const names=blocks.map(b=>b.id);
  if(previous)assert.deepEqual(names,previous);
  previous=names;
  for(const b of blocks)for(const [x,z] of b.points){
   assert.ok(!world.blocked(x,z)&&!world.roadSurfaceAt(x,z));
  }
  const landmarks=data.buildings.filter(wardaPlan);
  assert.deepEqual(landmarks.map(b=>wardaPlan(b).name).filter(name=>name!=='foch').sort(),['anastasie','djeuga','falaise']);
  for(const b of [...landmarks,...blocks]){
   const plan=wardaPlan(b),m=wardaFinish(plan);
   const asset={...b,baseY:2,h:plan.height};
   const valid=(...args)=>{assert.ok(args.every(x=>x!==undefined));assert.ok(args.filter(x=>typeof x==='number').every(Number.isFinite));};
   for(let i=0;i<b.points.length-1;i++)wardaFace(asset,i,m,{rect:valid,panel:valid,wall:valid,groundY:()=>-1,add:(g,mat)=>{assert.ok(mat?.isMaterial);valid(...g.attributes.position.array);g.dispose();}});
   if(m.park){let ribs=0,faces=0;pavilionRoof(asset,m,(g,material)=>{if(material===m.roof)faces+=g.attributes.position.count/3;else ribs++;g.dispose();});assert.equal(ribs,8);assert.equal(faces,8);}
  }
  const {palms,trees,hedge}=wardaBeds(world,areas);
  const park=areas.find(a=>a.id==='96318407');
  assert.ok(trees.length>60&&palms.length>10&&hedge.length>20);
  for(const [x,z] of trees)assert.ok(insidePolygon(x,z,park.points)&&!world.roadSurfaceAt(x,z));
  for(const {x,z} of palms)assert.ok(!world.roadSurfaceAt(x,z));
  const view={...world,buildings:data.buildings,drapedGeometry:()=>null};
  vergeFinish(null,view,null);
  assert.ok(view.wardaParking.length>0&&view.wardaWalks.length>0);
  for(const {x,z} of view.wardaParking)assert.ok(!world.roadSurfaceAt(x,z));
 }
});
test('Northern skyline uses only mapped buildings beyond the active tile',async()=>{
 const {wardaSkyline}=await import('../dist/warda.js');
 const rows=(await import('../dist/warda-background.js')).default;
 const near=new Set(local('axe-nord-01').data.buildings.map(b=>Number(b.id)));
 const far=new Set(local('axe-nord-02').data.buildings.map(b=>Number(b.id)));
 assert.ok(rows.length>150);
 for(const [id,h,ring] of rows){
  assert.ok(!near.has(id)&&far.has(id)&&h>0);
  assert.ok(ring.every(p=>p[1]<-650));
 }
 const batch=wardaSkyline(rows,{groundY:()=>0});
 assert.ok(batch.geometry.attributes.position.array.every(Number.isFinite));
 assert.ok(batch.geometry.attributes.position.count<60000);
});

test('Adenauer façades, courts and both verges follow the mapped avenue',async()=>{
 const {avenuePlan,avenueLayout,avenueFinish,avenueFace}=await import('../dist/adenauer.js');
 const {world,data}=local('axe-nord-02');
 const names=[];
 for(const b of data.buildings){
  const plan=avenuePlan(b);
  if(!plan)continue;
  names.push(plan.name);
  const m=avenueFinish(plan);
  const check=(...args)=>assert.ok(args.every(a=>a!=null&&(typeof a!=='number'||Number.isFinite(a))));
  for(let i=0;i<b.points.length-1;i++)avenueFace({...b,baseY:0,h:plan.height},i,m,{rect:check,panel:check,wall:check,groundY:()=>0});
 }
 assert.deepEqual(names.sort(),['afriland','classes','college','csph','radio']);
 const p=avenueLayout(world,read('sectors/axe-nord-02/landscape').areas,data.origin);
 assert.equal(p.courts.length,4);
 for(const c of p.courts)assert.ok(insidePolygon(...c.at(.5,.5),c.points));
 assert.deepEqual([...new Set(p.fences.map(f=>f.style))].sort(),['club','radio','school']);
 assert.ok(p.trees.length>5&&p.palms.length>5&&p.parking.length>3&&p.walks.length>2);
 for(const q of [...p.trees,...p.parking.map(({x,z})=>[x,z]),...p.palms.map(({x,z})=>[x,z]),...p.fences.flatMap(f=>[f.a,f.b])]){
  assert.ok(!world.roadSurfaceAt(...q)&&!world.blocked(...q));
 }
});
test('Adenauer background contains only distant footprints from the next sector',async()=>{
 const {default:rows}=await import('../dist/adenauer-background.js');
 const ids=id=>new Set(local(id).data.buildings.map(b=>Number(b.id)));
 const near=ids('axe-nord-02'),far=ids('axe-nord-03');
 assert.ok(rows.length>200);
 for(const [id,h,ring] of rows)assert.ok(far.has(id)&&!near.has(id)&&h>0&&ring.every(([,z])=>z< -650));
});

test('Djoungolo and Nlongkak keep tunnel approaches and garden paths open',async()=>{
 const {avenueLayout}=await import('../dist/adenauer.js');
 const {world,data}=local('axe-nord-03');
 const plan=avenueLayout(world,read('sectors/axe-nord-03/landscape').areas,data.origin);
 assert.deepEqual(plan.signs.map(v=>v.label),['Nlongkak','Centre-ville']);
 const left=plan.walks.filter(([[x,z]])=>z>135&&z<240&&x< -65);
 const right=plan.walks.filter(([[x,z]])=>z>135&&z<240&&x> -55);
 assert.ok(left.length&&right.length);
 const old=world.blocked;
 const obstacles=[...plan.trees,...plan.palms.map(v=>[v.x,v.z]),...plan.lamps.map(v=>v.p),...plan.signs.map(v=>v.p)];
 world.blocked=(x,z,r=.35)=>old(x,z)||obstacles.some(([u,v])=>Math.hypot(u-x,v-z)<r+.23)||
  plan.fences.some(f=>segmentDistance(x,z,f.a,f.b)<r+.15);
 assert.equal(plan.islands.length,2);
 assert.equal(plan.islands.filter(v=>v.ring).length,1);
 assert.ok(plan.beds.length>64);
 assert.ok(plan.walks.length>4&&plan.parking.length>2);
 for(const p of [...plan.palms.map(v=>[v.x,v.z]),...plan.trees,...plan.lamps.map(v=>v.p),...plan.beds.map(v=>v.p),...plan.signs.map(v=>v.p)]){
  assert.ok(!world.roadSurfaceAt(...p)&&!old(...p));
 }
 for(const [x,z] of [[-41,106],[-11,4]]){
  const portal=tunnelAt('axe-nord-03',data.origin,{x,z});
  assert.ok(portal);
  for(const car of [false,true])assert.ok(tunnelExit(portal,car,world,()=>false));
 }
});

test('Bata street fronts face the carriageways and retain their entrances',async()=>{
 const {bataFronts,bataFacade}=await import('../dist/bata.js');
 const {world,data}=local('axe-nord-04');
 const front=bataFronts(world.roadSegments,data.origin),names=[],sides=[0,0];
 for(const b of data.buildings){
  const f=front(b);if(!f)continue;
  if(f.title)names.push(f.title);
  const a=b.points[f.face],e=b.points[f.face+1],angle=-Math.atan2(e[1]-a[1],e[0]-a[0]);
  const nx=Math.sin(angle),nz=Math.cos(angle);
  const out=insidePolygon((a[0]+e[0])/2+nx*.12,(a[1]+e[1])/2+nz*.12,b.points)?-1:1;
  const check=(...args)=>assert.ok(args.every(v=>v!=null&&(typeof v!=='number'||Number.isFinite(v))));
  bataFacade(Object.assign(b,{baseY:0,h:6.3}),f,{rect:check,panel:check,angle,out,len:Math.hypot(e[0]-a[0],e[1]-a[1]),materials:{frame:{},concrete:{},window:{},shutter:{}}});
  const p=b.entry;
  assert.ok(!insidePolygon(p.x+p.nx*.1,p.z+p.nz*.1,b.points));
  sides[Number(p.nx>0)]++;
 }
 // Four early Vallée storefronts also fall within the Bata tile.
 assert.equal(names.length,12);
 for(const title of ['Pharmacie La Concorde','Oscar Matelas','Les Fleurettes','Quincaillerie Générale de la Paix'])assert.ok(names.includes(title));
 assert.ok(sides.every(n=>n>10));
 assert.ok(names.includes('1st Trust')&&names.includes('Kia Motors')&&names.includes('MRS'));
});
test('Bata verges leave mapped roads clear and trees use two shared batches',async()=>{
 const {world,data}=local('axe-nord-04');
 const {avenueLayout}=await import('../dist/adenauer.js');
 const {woodland}=await import('../dist/warda.js');
 const plan=avenueLayout(world,read('sectors/axe-nord-04/landscape').areas,data.origin);
 assert.ok(plan.parking.some(v=>v.dz>0)&&plan.parking.some(v=>v.dz<0));
 assert.ok(plan.curbs.length>30&&plan.trees.length>10&&plan.parking.length>3);
 for(const p of [...plan.trees,...plan.parking.map(v=>[v.x,v.z]),...plan.curbs.flatMap(v=>[v.a,v.b])])assert.ok(!world.roadSurfaceAt(...p));
 const batches=[];
 woodland({add:(...meshes)=>batches.push(...meshes)},{groundY:()=>0},plan.trees,null);
 assert.equal(batches.length,2);
 for(const mesh of batches)assert.ok(mesh.instanceMatrix.array.every(Number.isFinite));
});

test('Jamot has two-sided frontage, mapped signs and safe market stands',async()=>{
 const {avenueLayout}=await import('../dist/adenauer.js');
 const {bataFronts}=await import('../dist/bata.js');
 const {addStalls}=await import('../dist/jamot.js');
 const {world,data}=local('axe-nord-05');
 const {clearJamotRoad}=await import('../dist/jamot.js');
 data.buildings=clearJamotRoad(data).buildings;
 const plan=avenueLayout(world,read('sectors/axe-nord-05/landscape').areas,data.origin);
 const front=bataFronts(world.roadSegments,data.origin);
 const fronts=data.buildings.map(front).filter(f=>f?.jamot&&!f.tongolo);
 const names=fronts.map(f=>f.title).filter(Boolean);
 assert.ok(fronts.length>=85&&names.length===11);
 assert.ok(plan.stalls.length>=10&&plan.stalls.length<35);
 const overlap=local('axe-nord-04');
 const prev=bataFronts(overlap.world.roadSegments,overlap.data.origin);
 const overlapNames=overlap.data.buildings.map(prev).map(f=>f?.title).filter(Boolean);
 assert.ok(overlapNames.filter(title=>names.includes(title)).length>=4);
 for(const name of ['Masque Hôtel','CAMTEL Jamot','Pharmacie La Concorde'])assert.ok(names.includes(name),name);
 for(const dir of [-1,1]){
  assert.ok(plan.stalls.some(v=>Math.sin(v.angle)*dir>0));
  assert.ok(plan.parking.some(v=>v.dz*dir>0));
 }
 for(const {p:[x,z],angle} of plan.stalls){
  for(const u of [-1,0,1])for(const v of [-.5,.5]){
   const a=x+Math.cos(angle)*u+Math.sin(angle)*v,b=z-Math.sin(angle)*u+Math.cos(angle)*v;
   assert.ok(!world.blocked(a,b)&&!world.roadSurfaceAt(a,b));
  }
 }
 const meshes=[],solids=[];
 addStalls({add:(...m)=>meshes.push(...m)},{groundY:()=>0},plan.stalls,solids,()=>{});
 assert.equal(solids.length,plan.stalls.length);
 assert.equal(meshes.length,3);
 for(const mesh of meshes)assert.ok(mesh.instanceMatrix.array.every(Number.isFinite));
});

test('Jamot road and return lanes clear of building walls, including adjoining tiles',async()=>{
 const {clearJamotRoad}=await import('../dist/jamot.js');
 const {bataWays}=await import('../dist/bata.js');
 for(const id of ['axe-nord-04','axe-nord-05','axe-nord-06']){
  const {world,data}=local(id);
  const original=JSON.stringify(data.buildings);
  const fixed=clearJamotRoad(data);
  assert.equal(JSON.stringify(data.buildings),original);
  for(const b of fixed.buildings.filter(b=>['762834704','762838653','192690935'].includes(b.id))){
   assert.deepEqual(b.points[0],b.points.at(-1));
   for(const r of world.roadSegments.filter(r=>bataWays.has(r.id))){
    for(const [x,z] of b.points)assert.ok(segmentDistance(x,z,r.a,r.b)>r.width/2+.5,id+' '+b.id);
   }
  }
  if(id!=='axe-nord-05')continue;
  for(const r of world.roadSegments.filter(r=>bataWays.has(r.id))){
   const dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],l=Math.hypot(dx,dz);
   const nearby=fixed.buildings.filter(b=>b.points.some(p=>segmentDistance(...p,r.a,r.b)<35));
   for(let s=0;s<l;s+=.75)for(const d of [0,r.width/2-.2,.2-r.width/2]){
    const x=r.a[0]+(s*dx-d*dz)/l,z=r.a[1]+(s*dz+d*dx)/l;
    assert.ok(!nearby.some(b=>insidePolygon(x,z,b.points)),r.id+' '+x+','+z);
   }
  }
 }
});

test('Tongolo continuous route, coach and streetscape on both verges',async()=>{
 const {joinTongolo,coachBay,addCoach,twoWay}=await import('../dist/tongolo.js');
 const {bataFronts}=await import('../dist/bata.js');
 const {avenueLayout}=await import('../dist/adenauer.js');
 const {data,world}=local('axe-nord-06');
 const joined=joinTongolo(data);
 assert.equal(joined.roads.length,data.roads.length+1);
 assert.equal(joinTongolo(joined),joined);
 const link=joined.roads.at(-1),[a,b]=link.points;
 world.roadSegments.push({a,b,width:roadWidth(link.tags),id:link.id});
 const front=bataFronts(world.roadSegments,data.origin);
 const fronts=data.buildings.map(front).filter(f=>f?.tongolo);
 const plan=avenueLayout(world,read('sectors/axe-nord-06/landscape').areas,data.origin);
 const names=fronts.map(f=>f.title).filter(Boolean);
 assert.ok(fronts.length>115);
 assert.deepEqual(names.sort(),['General Express','Groupe scolaire bilingue Les Martinets','Le Rolis','Les Merveilles de Fololo','Pharmacie de Tongolo']);
 for(const dir of [-1,1]){
  assert.ok(plan.stalls.some(({p:[x,z]})=>z< -240&&dir*(x-(172+z*.3))>1));
 }
 const violations=new Set();
 for(const r of world.roadSegments.filter(r=>twoWay.has(r.id))){
  const dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],l=Math.hypot(dx,dz);
  const nearby=data.buildings.filter(b=>b.points.some(p=>segmentDistance(...p,r.a,r.b)<35));
  for(let s=0;s<l;s+=.75)for(const d of [0,r.width/2-.2,.2-r.width/2]){
   const x=r.a[0]+(s*dx-d*dz)/l,z=r.a[1]+(s*dz+d*dx)/l;
   for(const b of nearby)if(insidePolygon(x,z,b.points))violations.add(b.id);
  }
 }
 assert.deepEqual([...violations],[]);
 assert.ok(plan.coach);
 const objects=[],solids=[];
 addCoach({add:o=>objects.push(o)},{groundY:()=>0},plan.coach,solids);
 assert.ok(objects[0].children[0].geometry.attributes.position.array.every(Number.isFinite));
 assert.equal(solids.length,1);
 for(const p of [...plan.trees,...plan.stalls.map(s=>s.p)])assert.ok(!world.roadSurfaceAt(...p));
});

test('Tongolo street views are outside walls and the skyline uses the next sector only',async()=>{
 const {default:rows}=await import('../dist/tongolo-background.js');
 const {world,data}=local('axe-nord-06');
 const current=new Set(data.buildings.map(b=>Number(b.id)));
 const next=new Set(local('axe-nord-07').data.buildings.map(b=>Number(b.id)));
 assert.ok(rows.length>400);
 for(const [id,h,ring] of rows)assert.ok(next.has(id)&&!current.has(id)&&h>0&&ring.every(([,z])=>z< -650));
 for(const [x,z] of [[-79,228],[-31,78],[90,-259],[5,-542]])assert.ok(!world.blocked(x,z),x+','+z);
});
test('Etoudi streetscape and coach',async()=>{
 const {bataFronts}=await import('../dist/bata.js');
 const {avenueLayout}=await import('../dist/adenauer.js');
 const {data,world}=local('axe-nord-07');
 const fronts=data.buildings.map(bataFronts(world.roadSegments,data.origin)).filter(f=>f?.etoudi);
 const plan=avenueLayout(world,read('sectors/axe-nord-07/landscape').areas,data.origin);
 assert.ok(fronts.length>=130&&fronts.filter(f=>f.market).length>=25);
 assert.equal(fronts.filter(f=>f.title).length,8);
 assert.ok(plan.mezam?.mezam);
 for(const dir of [-1,1]){
  assert.ok(plan.stalls.filter(({p:[x,z],market})=>market&&x*dir>5).length>=5);
  assert.ok(plan.trees.some(([x,z])=>z< -196&&z> -380&&(x+27)*dir>8));
 }
 for(const {p} of plan.stalls)assert.ok(!world.blocked(...p)&&!world.roadSurfaceAt(...p));
 for(const [x,z] of [[0,-5],[-31,-294],[-9,-537]])assert.ok(!world.blocked(x,z));
 const tile=sectorRoute(axis,'axe-nord-07',data.origin);
 const route=tile.points.filter(([x,z,m])=>m>=5725&&m<6650);
 assert.ok(route.length>10);
 for(const [x,z] of route)assert.ok(!world.blocked(x,z));
 const {default:rows}=await import('../dist/etoudi-background.js');
 assert.ok(rows.length>500);
});
test('Emana corridor follows both carriageways beyond Etoudi',async()=>{
 const {bataFronts}=await import('../dist/bata.js');
 const {avenueLayout}=await import('../dist/adenauer.js');
 const {data,world}=local('axe-nord-08');
 const fronts=data.buildings.map(bataFronts(world.roadSegments,data.origin)).filter(f=>f?.emana);
 const plan=avenueLayout(world,read('sectors/axe-nord-08/landscape').areas,data.origin);
 const route=sectorRoute(axis,'axe-nord-08',data.origin).points.filter(([x,z,m])=>m>=6642&&m<7700);
 const obstructions=new Set();
 for(let i=1;i<route.length;i++){
  const [x,z]=route[i-1],[u,v]=route[i],len=Math.hypot(u-x,v-z);
  for(const b of data.buildings.filter(b=>b.points.some(p=>segmentDistance(...p,[x,z],[u,v])<30))){
   for(let j=0;j<len;j+=.65)if(insidePolygon(x+(u-x)*j/len,z+(v-z)*j/len,b.points))obstructions.add(b.id);
  }
 }
 assert.ok(route.length>30);
 assert.deepEqual([...obstructions],[]);
 assert.ok(fronts.length>=120);
 assert.deepEqual(fronts.map(f=>f.title).filter(Boolean).sort(),['Boulangerie du Palais','CCA-Bank','Pharmacie d’Étoudi']);
 for(const [x,z] of [[16,0],[-330,-127],[-481,-342]])assert.ok(!world.blocked(x,z));
 for(const side of [-1,1]){
  const verge=([x,z])=>z< -230&&z> -580&&side*(x+457-.23*(z+210))>5;
  assert.ok(plan.trees.filter(verge).length>=5);
  assert.ok(plan.stalls.some(({p})=>verge(p)));
  assert.ok(plan.parking.some(({x,z})=>verge([x,z])));
 }
 for(const p of [...plan.stalls.map(a=>a.p),...plan.trees,...plan.parking.map(a=>[a.x,a.z])]){
  if(p[1]<0)assert.ok(!world.blocked(...p)&&!world.roadSurfaceAt(...p));
 }
 const {default:rows}=await import('../dist/emana-background.js');
 const existing=new Set(data.buildings.map(b=>Number(b.id)));
 assert.ok(rows.length>800&&rows.every(([id])=>!existing.has(id)));
});
test('Bonne Fontaine and Tradex have open roads, verges and a walkable forecourt',async()=>{
 const {bataFronts}=await import('../dist/bata.js');
 const {avenueLayout}=await import('../dist/adenauer.js');
 const {station,bananaStand}=await import('../dist/bonne-fontaine.js');
 const {emanaZ}=await import('../dist/tongolo.js');
 const fronts=new Map();
 for(const [id,bg,frames] of [
  ['axe-nord-09','fontaine',[[-30,-228],[-8,-456]]],
  ['axe-nord-10','tradex',[[-46,181],[-9,-154]]]
 ]){
  const {data,world}=local(id);
  const front=bataFronts(world.roadSegments,data.origin);
  for(const b of data.buildings){
   const f=front(b);
   if(f?.fontaine)fronts.set(b.id,f.title);
  }
  const plan=avenueLayout(world,read('sectors/'+id+'/landscape').areas,data.origin);
  const route=sectorRoute(axis,id,data.origin).points.filter(([x,z,m])=>m>=7700&&m<=8744&&Math.abs(z)<640);
  const blocked=new Set();
  for(let i=1;i<route.length;i++){
   const [x,z]=route[i-1],[u,v]=route[i],len=Math.hypot(u-x,v-z);
   for(const b of data.buildings.filter(b=>b.points.some(p=>segmentDistance(...p,[x,z],[u,v])<30))){
    for(let j=0;j<len;j+=.65)if(insidePolygon(x+(u-x)*j/len,z+(v-z)*j/len,b.points))blocked.add(b.id);
   }
  }
  assert.ok(route.length>12);
  assert.deepEqual([...blocked],[]);
  assert.ok(frames.every(p=>!world.blocked(...p)));
  assert.ok(plan.bananas.length>15);
  for(const side of [-1,1]){
   const verge=([x,z])=>{
    if(emanaZ(z,data.origin)> -600)return false;
    const [u]=route.reduce((a,b)=>Math.abs(a[1]-z)<Math.abs(b[1]-z)?a:b);
    return side*(x-u)>5;
   };
   assert.ok(plan.bananas.some(verge));
   assert.ok(plan.stalls.some(({p})=>verge(p)));
   assert.ok(plan.parking.some(({x,z,taxi})=>taxi&&verge([x,z])));
  }
  const {default:rows}=await import('../dist/'+bg+'-background.js');
  const existing=new Set(data.buildings.map(b=>Number(b.id)));
  assert.ok(rows.length>350&&rows.every(([id])=>!existing.has(id)));
  const objects=[],solids=[];
  bananaStand({add:m=>objects.push(m)},{groundY:()=>0},plan.bananas,solids);
  assert.equal(solids.length,plan.bananas.length);
  assert.ok(objects[0].geometry.attributes.position.array.every(Number.isFinite));
  for(const p of [...plan.bananas,...plan.stalls.map(a=>a.p),...plan.trees,...plan.parking.map(a=>[a.x,a.z])]){
   if(emanaZ(p[1],data.origin)< -600)assert.ok(!world.blocked(...p)&&!world.roadSurfaceAt(...p));
  }
  if(bg==='tradex'){
   const roof=data.buildings.find(b=>b.id==='218222040'),posts=[],shapes=[];
   station(roof.points,{groundY:()=>0,add:g=>shapes.push(g),rect:()=>{},registerSolid:s=>posts.push(s)});
   assert.equal(posts.length,3);assert.equal(shapes.length,6);
   for(const post of posts)for(const p of post.points)assert.ok(!world.roadSurfaceAt(...p));
  }
 }
 assert.ok(fronts.size>=165);
 assert.deepEqual([...fronts.values()].filter(Boolean).sort(),['Nezafi Émana','Quifeutou']);
});
test('Okolo final kilometre has two verges and a continuous path to 10 km',async()=>{
 const {joinOkolo}=await import('../dist/okolo.js');
 const {bataFronts}=await import('../dist/bata.js');
 const {avenueLayout}=await import('../dist/adenauer.js');
 const id='axe-nord-11',{data,world}=local(id);
 const joined=joinOkolo(data);
 assert.equal(joinOkolo(joined),joined);
 assert.equal(joined.roads.length,data.roads.length+2);
 for(const r of joined.roads.slice(-2))world.roadSegments.push({a:r.points[0],b:r.points[1],width:roadWidth(r.tags),id:r.id});
 const fronts=data.buildings.map(bataFronts(world.roadSegments,data.origin)).filter(f=>f?.okolo);
 const plan=avenueLayout(world,read('sectors/'+id+'/landscape').areas,data.origin);
 const route=sectorRoute(axis,id,data.origin).points.filter(p=>p[2]>=8743);
 assert.equal(axis.meters,10000);
 assert.equal(route.at(-1)[2],10000);
 const collisions=new Set(),holes=new Set();
 for(let i=1;i<route.length;i++){
  const [x,z,m]=route[i-1],[u,v]=route[i],len=Math.hypot(u-x,v-z);
  const buildings=data.buildings.filter(b=>b.points.some(p=>segmentDistance(...p,[x,z],[u,v])<30));
  const roads=world.roadSegments.filter(r=>segmentDistance(x,z,r.a,r.b)<len+20);
  for(let j=0;j<=len;j+=.65){
   const px=x+(u-x)*j/len,pz=z+(v-z)*j/len;
   if(!roads.some(r=>segmentDistance(px,pz,r.a,r.b)<r.width/2))holes.add(m);
   for(const b of buildings)if(insidePolygon(px,pz,b.points))collisions.add(b.id);
  }
 }
 assert.ok(fronts.filter(f=>f.residential).length>85);
 assert.ok(fronts.some(f=>f.title==='EPC · Chapelle d’Okolo'));
 assert.ok(plan.grassClumps.length>40);
 const {addCourtyards}=await import('../dist/okolo.js');
 const walls=[],meshes=[];
 addCourtyards(plan.courtside,{groundY:()=>0},()=>{},walls,{add:o=>meshes.push(o)});
 assert.ok(meshes[0].count>=150);
 for(const side of [-1,1]){
  const verge=([x,z])=>x> -150&&x<140&&side*(z+x*.1)>3;
  assert.ok(walls.filter(w=>verge(w.a)).length>=6);
  assert.ok(plan.trees.some(verge));
 }
 for(const wall of walls)for(const t of [0,.25,.5,.75,1]){
  const p=wall.a.map((v,i)=>v+(wall.b[i]-v)*t);
  assert.ok(!world.blocked(...p)&&!world.roadSurfaceAt(...p));
 }
 for(const p of [[-296,162],[-135,17],[-45,6],[320,-280]])assert.ok(!world.blocked(...p));
 const {finishNorth}=await import('../tools/finish-north.mjs');
 const rebuilt=finishNorth({...axis,points:axis.points.filter(p=>p[2]<=9785)},data);
 assert.deepEqual(rebuilt.points,axis.points);
 assert.ok(Math.abs(route.reduce((m,p,i)=>i?m+Math.hypot(p[0]-route[i-1][0],p[1]-route[i-1][1]):m,8743)-10000)<1);
 assert.deepEqual([...holes],[]);
 assert.deepEqual([...collisions],[]);
});
