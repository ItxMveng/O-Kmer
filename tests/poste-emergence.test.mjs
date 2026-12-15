import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {register} from 'node:module';
register('./three-vendor-loader.mjs',import.meta.url);
const {EMERGENCE,emergenceVolumes,bronzeBands,emergencePhotoCamera}=await import('../dist/poste-emergence.js');
const {insidePolygon,roadWidth,segmentDistance}=await import('../dist/world.js');
const d=JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/yaounde-world.json',import.meta.url)));
const area=p=>Math.abs(p.slice(0,-1).reduce((s,[x,z],i)=>s+x*p[i+1][1]-z*p[i+1][0],0))/2;
const tower=d.buildings.find(o=>o.id===EMERGENCE.tower),wing=d.buildings.find(o=>o.id===EMERGENCE.wing);
test('the checked-in tower and the three wing volumes keep their mapped footprint',()=>{
 assert.equal(tower.tags['building:levels'],'18');
 assert.deepEqual(emergenceVolumes(tower)[0].points,tower.points);
 const volumes=emergenceVolumes(wing);
 assert.equal(volumes.length,3);
 assert.deepEqual(volumes.map(v=>v.height),[15.8,20.5,24.8]);
 assert.ok(volumes.every(v=>area(v.points)>290));
 assert.ok(Math.abs(volumes.reduce((s,v)=>s+area(v.points),0)-area(wing.points))<.0001);
 assert.equal(emergenceVolumes({...wing,id:'100'}),null);
});
test('the tower has three separate gridded fields, set in from every edge',()=>{
 const bands=bronzeBands(21,62.4,true);
 assert.equal(bands.length,3);
 bands.forEach(b=>{assert.ok(b.w<21&&b.w>16);assert.equal(b.rows,12);assert.ok(b.y-b.h/2>0&&b.y+b.h/2<62.4)});
 for(let i=1;i<bands.length;i++)assert.ok(bands[i].y-bands[i].h/2>bands[i-1].y+bands[i-1].h/2+2);
 assert.deepEqual(bronzeBands(1.7,20),[]);
});
test('the context view is on a clear mapped roadside',()=>{
 const roadSegments=d.roads.flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,id:r.id,width:roadWidth(r.tags)})));
 const world={buildings:d.buildings,roadSegments,blocked:(x,z)=>d.buildings.some(b=>insidePolygon(x,z,b.points)),roadSurfaceAt:(x,z)=>roadSegments.some(r=>segmentDistance(x,z,r.a,r.b)<r.width/2)};
 const v=emergencePhotoCamera(world);
 assert.ok(v&&v.x<0&&v.z<0&&v.targetX>0);
 assert.equal(world.blocked(v.x,v.z),false);
 assert.equal(world.roadSurfaceAt(v.x,v.z),false);
});
test('the three glass bands use height-dependent copper, with a darker side and unchanged plinth',async()=>{
 const {bronzeGlazingProfile}=await import('../dist/poste-emergence.js');
 const bands=bronzeBands(21,62.4,true);
 assert.deepEqual(bands.map(b=>b.tier),[0,1,2]);
 const warm=bands.map(b=>bronzeGlazingProfile(b.tier,true).base);
 const cool=bands.map(b=>bronzeGlazingProfile(b.tier,false).base);
 assert.ok(warm[0][0]<warm[1][0]&&warm[1][0]<warm[2][0]);
 assert.ok(warm.every(([r,g],i)=>r>cool[i][0]&&g>cool[i][1]));
 assert.deepEqual(bronzeGlazingProfile(2,true,true).base,bronzeGlazingProfile(0,false,true).base);
});
test('the Émergence low-wing arcade stays on the two documented faces',async()=>{
 const {emergencePodiumPlan}=await import('../dist/poste-emergence.js');
 const plans=emergenceVolumes(wing).flatMap(v=>v.points.slice(1).map((b,i)=>emergencePodiumPlan(wing.id,v.height,v.points[i],b))).filter(Boolean);
 assert.deepEqual(plans.map(p=>[p.side,p.bays.length]),[['place',4],['ouest',3]]);
 for(const p of plans){
  assert.ok(p.top<4.85&&p.bottom>0);
  assert.ok(p.bays.every(({u,width})=>width>3&&u-width/2>0&&u+width/2<p.len));
  assert.ok(p.bays.every(({u,width},i)=>!i||u-width/2>p.bays[i-1].u+p.bays[i-1].width/2));
 }
 assert.equal(emergencePodiumPlan(tower.id,15.8,[109.19,-37.54],[91.13,-32.94]),null);
});
test('only the photographed low wing is re-seated, never through local terrain',async()=>{
 const {emergenceLowVolumeDatum}=await import('../dist/poste-emergence.js');
 assert.ok(Math.abs(emergenceLowVolumeDatum(wing.id,15.8,18.6,13.67)-15.8)<1e-8);
 assert.equal(emergenceLowVolumeDatum(wing.id,15.8,18.6,18),18.08);
 assert.equal(emergenceLowVolumeDatum(wing.id,15.8,18.6,18.55),18.6);
 assert.equal(emergenceLowVolumeDatum(wing.id,20.5,18.6,15),18.6);
 assert.equal(emergenceLowVolumeDatum(tower.id,15.8,18.6,15),18.6);
});
test('the deep copper-window frame is confined to the two observed low-wing faces',async()=>{
 const {emergenceWingFramePlan}=await import('../dist/poste-emergence.js');
 const plans=emergenceVolumes(wing).flatMap(v=>v.points.slice(1).map((b,i)=>emergenceWingFramePlan(wing.id,v.height,v.points[i],b))).filter(Boolean);
 assert.deepEqual(plans.map(p=>p.side),['place','ouest']);
 for(const {frame,joints,hood} of plans){
  assert.equal(frame.length,4);
  assert.ok(frame.every(f=>f.y-f.h/2>4.1&&f.y+f.h/2<15.8&&f.offset+f.depth/2<.55));
  assert.ok(joints.length>30&&joints.every(f=>f.y+f.h/2<15.8&&f.y-f.h/2>4.9));
  assert.ok(hood.w>13&&hood.h<.1);
 }
});

test('the open visual colonnade is formed only on the two documented faces and bears on local ground',async()=>{
 const {emergenceColonnadePlan}=await import('../dist/poste-emergence.js');
 const ground=(x,z)=>12+x*.02+z*.01;
 const plans=emergenceVolumes(wing).flatMap(v=>v.points.slice(1).map((b,i)=>emergenceColonnadePlan(wing.id,v.height,v.points[i],b,15.8,ground))).filter(Boolean);
 assert.deepEqual(plans.map(p=>[p.side,p.posts.length]),[['place',5],['ouest',4]]);
 for(const p of plans){
  assert.ok(p.depth>2&&p.depth<3);
  assert.ok(p.posts.every(o=>o.u>0&&o.u<p.len&&p.ceiling>o.bottom+2.7));
 }
 const [a,b]=emergenceVolumes(wing)[0].points.slice(2,4);
 assert.equal(emergenceColonnadePlan(wing.id,15.8,a,b,15.8,()=>19),null);
 assert.equal(emergenceColonnadePlan(wing.id,15.8,a,b,15.8,()=>NaN),null);
});
