import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as nodeModule from 'node:module';
import {readFileSync} from 'node:fs';
import {sectorRoute} from '../dist/north-route.js';
import {clearRouteEdges,joinKondengui,eastView,eastViews} from '../dist/east.js';
import {joinWest,westViews,westView} from '../dist/west-verges.js';
import {shopApron,joinFoe,northeastView,northeastViews} from '../dist/northeast.js';
import {northwestInfill,northwestView,northwestViews} from '../dist/northwest.js';
import {southeastView,southeastViews,southeastInfill} from '../dist/southeast.js';
import {joinSouthwest,southwestView,southwestViews,southwestInfill} from '../dist/southwest.js';
import {matchSouthwest,matchSoutheast,matchNorthwest,matchNortheast,matchWest,matchEast,matchSouth,southViews,southView} from '../dist/south.js';
if(nodeModule.registerHooks){
 nodeModule.registerHooks({resolve(specifier,context,next){
  if(specifier==='three')return {url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true};
  return next(specifier,context);
 }});
}else nodeModule.register('./three-vendor-loader.mjs',import.meta.url);
const {avenueLayout}=await import('../dist/adenauer.js'),{bataFronts}=await import('../dist/bata.js');
const {roadWidth,segmentDistance,insidePolygon}=await import('../dist/world.js');
const read=f=>JSON.parse(readFileSync('dist/data/'+f+'.json'));


function index(items){
 const cells=new Map(),cell=x=>Math.floor(x/32);
 for(const item of items){
  const p=item.points||[item.a,item.b],x=p.map(q=>q[0]),z=p.map(q=>q[1]),r=item.width||0;
  for(let i=cell(Math.min(...x)-r);i<=cell(Math.max(...x)+r);i++)
   for(let j=cell(Math.min(...z)-r);j<=cell(Math.max(...z)+r);j++){
    const k=i+','+j;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(item);
   }
 }
 return (x,z)=>cells.get(cell(x)+','+cell(z))||[];
}
for(const direction of ['est','sud','ouest','ne','no','se','so']){
const so=direction==='so',se=direction==='se',nw=direction==='no',ne=direction==='ne',east=direction==='est',west=direction==='ouest';
const axis=read('axe-'+direction);
assert.equal(axis.points.at(-1)[2],10000);
for(const [n,{id,m}] of axis.stops.entries())test(direction+' corridor '+id,()=>{
 const file=f=>read('sectors/'+id+'/'+f),raw=joinKondengui(file('yaounde-world'));
 const {points}=sectorRoute(axis,id,raw.origin);
 const shared=(so||se)&&n<=2?matchSouth(sectorRoute(read('axe-sud'),id.replace('axe-'+direction+'-','axe-sud-'),raw.origin).points):()=>null;
 const branch=so?matchSouthwest(points):se&&matchSoutheast(points);
 const diagonalMark=(...args)=>shared(...args)??branch(...args);
 const mark=se||so?diagonalMark:nw?matchNorthwest(points):ne?matchNortheast(points):west?matchWest(points):east?matchEast(points):matchSouth(points);
 const d=east||west||ne||nw||se||so?clearRouteEdges(so?joinSouthwest(raw):west?joinWest(raw):ne?joinFoe(raw):raw,mark):raw;
 const roads=d.roads.flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,id:r.id,tags:r.tags,width:roadWidth(r.tags),frontage:mark(r.points[i],b,r.tags)})));
 if(nw&&n>=3&&n<=5){
  const extra=northwestInfill(d,roads,file('landscape'),mark);
  assert.ok(extra.buildings.length>0&&extra.buildings.every(b=>b.reconstructed));
  d.buildings.push(...extra.buildings);
 }
 if(se&&n>=3){
  const extra=southeastInfill(d,roads,file('landscape'),mark);
  d.buildings.push(...extra.buildings);
 }
 if(so&&n>=4){
  const extra=southwestInfill(d,roads,file('landscape'),branch);
  d.buildings.push(...extra.buildings);
 }
 const near=index(roads),homes=index(d.buildings);
 const world={roadSegments:roads,roadSurfaceAt:(x,z)=>near(x,z).find(r=>segmentDistance(x,z,r.a,r.b)<r.width/2),
  blocked:(x,z)=>homes(x,z).find(b=>insidePolygon(x,z,b.points))};
 if(ne&&[5,6].includes(n)){
  const [x,z]=d.places.find(p=>p.id==='way-496137255').point;
  world.stadiumCentre=[x+10,z-4];
 }
 if(so)world.expressIsland=d.places.find(p=>p.id==='node-2178449700')?.point;
 const plan=avenueLayout(world,file('landscape').areas,d.origin);
 const fronts=d.buildings.map(bataFronts(roads,d.origin)).filter(f=>f?.frontage);
 const blocked=new Set(),gaps=[],sides=[0,0];
 for(let i=1;i<points.length;i++){
  const [x,z,start]=points[i-1],[u,v,end]=points[i];
  for(let s=Math.ceil(start);s<end;s++){
   if(Math.abs(s-m)>410)continue;
   const t=(s-start)/(end-start),p=[x+t*(u-x),z+t*(v-z)];
   if(!world.roadSurfaceAt(...p))gaps.push(s);
   const b=world.blocked(...p);if(b)blocked.add(b.id);
  }
 }
 for(const [x,z] of [...plan.trees,...plan.stalls.map(a=>a.p),...plan.parking.map(a=>[a.x,a.z])]){
  let best=Infinity,side,at;
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],dist=segmentDistance(x,z,a,b);
   if(dist>=best)continue;
   best=dist;side=Number((b[0]-a[0])*(z-a[1])>(b[1]-a[1])*(x-a[0]));at=(a[2]+b[2])/2;
  }
  if(best<50&&Math.abs(at-m)<=410)sides[side]++;
 }
 assert.deepEqual([...blocked],[]);
 if(east||west||ne||nw||se||so){
  const hit=new Set();
  for(const r of roads.filter(r=>r.frontage)){
   const [x,z]=r.a,dx=r.b[0]-x,dz=r.b[1]-z,len=Math.hypot(dx,dz);
   for(let j=0;j<len;j+=.65){
    for(const offset of [-1,1]){
     const v=offset*(r.width/2-.1);
     const b=world.blocked(x+(j*dx-v*dz)/len,z+(j*dz+v*dx)/len);
     if(b)hit.add(b.id);
    }
   }
  }
  assert.deepEqual([...hit],[]);
 }
 assert.deepEqual(gaps,[]);
 if(so){
  assert.equal(joinSouthwest(d),d);
  assert.ok(sides.every(count=>count>=(n?40:10)));
  if(n>=2)assert.ok(fronts.some(f=>f.frontage.so));
  if(n>=7&&n<=9)assert.ok(roads.some(r=>r.id==='mvolye-link'));
  if(n>=8&&n<=10)assert.ok(roads.some(r=>r.id==='biyem-link'));
  if(n===8)assert.ok(plan.stalls.some(s=>s.produce));
  if(n===9){
   const [x,z]=world.expressIsland;
   assert.ok(plan.parking.every(p=>Math.hypot(p.x-x,p.z-z)>9));
  }
  if(n===12)assert.ok(roads.some(r=>r.frontage?.span&&r.frontage.m===10000));
  if(n){
   const view=southwestView(id,southwestViews[n-1][0]);
   assert.ok(!world.blocked(view.x,view.z)&&world.roadSurfaceAt(view.x,view.z));
  }
  return;
 }
 if(se){
  assert.ok(sides.every(count=>count>=(n?30:10)));
  if(n>=2)assert.ok(fronts.some(f=>f.frontage.se));
  if(n>=3)assert.ok(d.buildings.some(b=>b.reconstructed));
  if(n===5){
   assert.ok(plan.stalls.some(s=>s.produce));
   const market=d.buildings.find(b=>b.id==='192866062');
   assert.ok(market&&market.points.length>10);
  }
  if(n===12)assert.ok(roads.some(r=>r.frontage?.span&&r.frontage.m===10000));
  if(n){
   const view=southeastView(id,southeastViews[n-1][0]);
   assert.ok(!world.blocked(view.x,view.z)&&world.roadSurfaceAt(view.x,view.z));
  }
  return;
 }
 if(nw){
  if(n){
   assert.ok(sides.every(count=>count>=(n===1?5:60)));
   assert.ok(fronts.some(f=>f.frontage.nw));
   if(n===3)assert.ok(plan.westStands.some(s=>s.grill));
   if(n===4)assert.ok(plan.stalls.some(s=>s.produce));
   if(n===12){
    assert.ok(roads.some(r=>r.frontage?.span&&r.frontage.m===10000));
    assert.ok(plan.lawn.length>500&&plan.bananas.length&&plan.courtside.length&&plan.grassClumps.length);
   }
   const view=northwestView(id,northwestViews[n-1][0]);
   assert.ok(!world.blocked(view.x,view.z)&&world.roadSurfaceAt(view.x,view.z));
  }
  return;
 }
 if(ne){
  assert.equal(joinFoe(d),d);
  if(world.stadiumCentre){
   assert.ok(roads.some(r=>r.id==='1049330509'&&r.frontage?.stadium));
   assert.ok(plan.lawn.length>300&&plan.paved.length>200);
   assert.ok(plan.palms.length>5);
  }
  if(n===4)assert.ok(roads.some(r=>r.id==='foe-crossing'&&r.frontage));
  if(n===1||n===8)assert.ok(plan.stalls.some(s=>s.produce));
  if(n===7||n===8)assert.ok(fronts.some(f=>f.blue&&f.title==='SANTA LUCIA'));
  if(n>=11)assert.ok(plan.covers.length>300);
  if(n===12)assert.ok(roads.some(r=>r.frontage?.span));
  if(n){
   assert.ok(sides.every(count=>count>10));
   for(const {p} of [...plan.stalls,...plan.westStands,...plan.covers])
    assert.ok(!world.blocked(...p)&&!world.roadSurfaceAt(...p));
   const view=northeastView(id,northeastViews[n-1][0]);
   assert.ok(!world.blocked(view.x,view.z)&&world.roadSurfaceAt(view.x,view.z));
  }
  return;
 }
 if(west){
  assert.equal(joinWest(d),d);
  if(n>=2){
   assert.ok(sides.every(count=>count>=20));
   assert.ok(fronts.some(f=>f.title));
   for(const {p} of plan.westStands)assert.ok(!world.blocked(...p)&&!world.roadSurfaceAt(...p));
  }
  if(n===5)assert.ok(plan.westStands.some(s=>!s.garage));
  if(n===9)assert.ok(plan.westStands.some(s=>s.garage));
  if(n===11)for(const id of ['oyom-out','oyom-in'])assert.ok(d.roads.some(r=>r.id===id&&r.tags.oneway==='yes'));
  if(n===12){
   assert.ok(d.roads.some(r=>r.id==='nkolbisson-crossing'));
   assert.ok(roads.some(r=>r.frontage?.span));
  }
  if(n){
   const view=westView(id,westViews[n-1][0]);
   assert.ok(!world.blocked(view.x,view.z)&&world.roadSurfaceAt(view.x,view.z));
  }
  return;
 }
 assert.ok(fronts.some(f=>f.title));
 assert.ok(sides.every(count=>count>=20));
 if(east){
  if(n>=1&&n<=3){
   assert.ok(roads.some(r=>r.id==='kondengui-crossing'));
   assert.equal(joinKondengui(d),d);
  }
  if(n===4)assert.ok(plan.enclosure.length>20);
  if(n>=7&&n<=11)assert.ok(plan.covers.length>300);
  if(n===12){
   assert.ok(roads.some(r=>r.frontage?.span));
   const shop=d.buildings.find(b=>b.id==='1031987775');
   assert.equal(shop.tags['building:levels'],'1');
   for(const p of shop.points)assert.ok(roads.filter(r=>r.frontage).every(r=>segmentDistance(...p,r.a,r.b)>r.width/2+2));
  }
  for(const {p} of [...plan.covers,...plan.enclosure,...plan.kiosks])
   assert.ok(!world.roadSurfaceAt(...p)&&!world.blocked(...p));
  assert.equal(plan.coaches.length,0);
  if(n){
   const view=eastView(id,eastViews[n-1][0]);
   assert.ok(!world.blocked(view.x,view.z)&&world.roadSurfaceAt(view.x,view.z));
  }
  return;
 }
 if(n===5||n===6)assert.equal(plan.coaches.length,2);
 if(n===12){
  const final=roads.find(r=>r.frontage?.span);
  assert.ok(final);
  const [x,z]=points.at(-1);
  assert.ok(final.frontage.span.some(([u,v])=>Math.hypot(x-u,z-v)<.2));
  assert.ok(plan.courtside.length>5);
  assert.ok(plan.grassClumps.length>20);
 }
 if(n>=9)assert.ok(plan.kiosks.length);
 for(const {p} of plan.kiosks)assert.ok(!world.roadSurfaceAt(...p)&&!world.blocked(...p));
 if(n){
  const view=southView(id,southViews[n-1][0]);
  assert.ok(!world.blocked(view.x,view.z));
 }
});
}

test('Ngousso shop approach stops before the roadway and avoids walls',()=>{
 const faces=[];
 const access=shopApron({buildings:[{id:'527204580',entry:{x:10,z:20,nx:1,nz:0}}],
  blocked:(x,z)=>z<18,roadSurfaceAt:x=>x>=18},faces);
 assert.ok(access.length>2&&faces.length>10);
 assert.ok(access.every(p=>p.x<18&&p.z===20));
 assert.ok(faces.flat().every(([x,z])=>x<18&&z>=18));
});

test('Ekounou arcades follow both mapped street fronts',async()=>{
 const {buildLandmark}=await import('../dist/diagonal-landmarks.js');
 const market=read('sectors/axe-se-05/yaounde-world').buildings.find(b=>b.id==='192866062');
 const parts=[],panes=[];
 buildLandmark({...market,h:8.4,baseY:0},{add:g=>parts.push(g),rect:(...args)=>panes.push(args),wall:()=>{},flatPlane:()=>{}});
 assert.ok(parts.length>30&&panes.length>300);
 for(const g of parts){
  assert.ok(g.attributes.position.array.every(Number.isFinite));
  g.dispose();
 }
});

test('District occupancy registers every point of walls and vegetation',async()=>{
 const {avenueOccupancy}=await import('../dist/adenauer.js');
 const occupied=avenueOccupancy();
 occupied.push([0,0],[24,-25],[-25,24],[47,-48]);
 for(const p of [[0,0],[24,-25],[-25,24],[47,-48]])assert.equal(occupied.free(p,.1),false);
 assert.equal(occupied.free([120,120],.1),true);
});
