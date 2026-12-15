import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFileSync} from 'node:fs';
register('./three-vendor-loader.mjs',import.meta.url);
const {officeGroups,officeWalks}=await import('../dist/poste-street.js');
const {officeFrontPlan,officeStreetCamera,addOfficeLamp}=await import('../dist/poste-office.js');
const {roadWidth,segmentDistance,insidePolygon}=await import('../dist/world.js');
const data=JSON.parse(readFileSync('dist/data/sectors/poste-centrale/yaounde-world.json'));
const office=data.buildings.find(o=>String(o.id)==='192838410');
const front=officeFrontPlan(office);
const roads=data.roads.flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,w:roadWidth(r.tags)})));
const world={
 surfaceY:()=>0,
 blocked:(x,z)=>data.buildings.some(b=>insidePolygon(x,z,b.points)),
 roadSurfaceAt:(x,z)=>roads.some(r=>segmentDistance(x,z,r.a,r.b)<r.w/2)
};
test('street camera and lamp avoid mapped traffic and buildings',()=>{
 const camera=officeStreetCamera(world,front);
 assert.ok(camera.minAspect);
 assert.ok(!world.blocked(camera.x,camera.z)&&!world.roadSurfaceAt(camera.x,camera.z));
 const local={...world};
 const {position:p}=addOfficeLamp({add(){}},local,office);
 assert.ok(local.blocked(p.x,p.z));
 assert.ok(!world.blocked(p.x,p.z)&&!world.roadSurfaceAt(p.x,p.z));
 const full={...world,blocked:()=>true};
 assert.equal(officeStreetCamera(full,front),null);
 assert.equal(addOfficeLamp(null,full,office),null);
});
test('visitors leave a walking corridor and avoid the central stairs',()=>{
 const clear=(x,z)=>!world.blocked(x,z);
 const walks=officeWalks(front,world,clear);
 const pairs=officeGroups(front,world,clear,walks);
 assert.ok(pairs.length>=4&&pairs.length<=7);
 for(const {x,z} of pairs.flat()){
  assert.ok(clear(x,z)&&!world.roadSurfaceAt(x,z));
  assert.ok(Math.hypot(x-front.x,z-front.z)>6);
  assert.ok(walks.every(({a,b})=>segmentDistance(x,z,a,b)>.77));
 }
 assert.deepEqual(officeGroups(front,world,()=>false,walks),[]);
});

test('inbound traffic reaches the post office using only mapped legal turns',async()=>{
 const {makeLaneGraph,viableLanes}=await import('../dist/urban-routines.js');
 const {officeApproaches,approachTurn,posteTrafficPriority}=await import('../dist/poste-street.js');
 const segments=data.roads.flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,tags:r.tags,width:roadWidth(r.tags),id:r.id})));
 const lanes=makeLaneGraph(segments,()=>true),live=viableLanes(lanes);
 for(const l of lanes)l.next=l.next.filter(id=>live.has(id));
 const priority=posteTrafficPriority(lanes,live,{x:58,z:-101,office:true});
 const {starts,steps}=officeApproaches(lanes,priority);
 assert.ok(starts.length>1&&starts.length<=10);
 for(let l of starts){
  for(let i=0;steps.get(l.id)>0;i++){
   const id=approachTurn(l,steps,i);
   assert.ok(l.next.includes(id));
   assert.equal(steps.get(id),steps.get(l.id)-1);
   l=lanes[id];
  }
  assert.ok(priority.includes(l));
 }
});
