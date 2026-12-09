import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFileSync} from 'node:fs';
register('./three-vendor-loader.mjs',import.meta.url);
const {residencePlan,residenceFields,residenceCamera,RESIDENCE_IDS}=await import('../dist/poste-residences.js');
const {roadWidth,segmentDistance,insidePolygon}=await import('../dist/world.js');
const d=JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/yaounde-world.json',import.meta.url)));

test('the two confirmed residence blocks preserve their separate mapped outlines',()=>{
 const plans=RESIDENCE_IDS.map(id=>{
  const b=d.buildings.find(o=>o.id===id);
  const p=residencePlan(b);
  assert.deepEqual(p.points,b.points);
  assert.equal(p.levels,11);
  const a=p.points[p.front],e=p.points[p.front+1];
  assert.ok(Math.hypot(a[0]-e[0],a[1]-e[1])>35);
  return p;
 });
 assert.equal(plans[0].height,plans[1].height);
 assert.equal(residencePlan({...d.buildings.find(o=>o.id===RESIDENCE_IDS[0]),id:'192838868'}),null);
});

test('the southern face has balcony rows without assuming a matching rear',()=>{
 for(const size of [19.6,37.7]){
  const other=residenceFields(size,false);
  const face=residenceFields(size,size>28);
  assert.equal(new Set(face.windows.map(w=>w.y)).size,11);
  assert.ok(!other.windows.some(w=>w.balcony));
  assert.equal(face.windows.some(w=>w.balcony),size>28);
  assert.ok(face.windows.every(w=>w.u-w.w/2>0&&w.u+w.w/2<size&&w.y+w.h/2<35.1));
 }
});

test('the horizon camera stands off the road and stays between the three reference points',()=>{
 const roads=d.roads.flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,buffer:roadWidth(r.tags)/2})));
 const world={buildings:d.buildings,roadSurfaceAt:(x,z)=>roads.some(r=>segmentDistance(x,z,r.a,r.b)<r.buffer),
  blocked:(x,z)=>d.buildings.some(b=>insidePolygon(x,z,b.points))};
 const v=residenceCamera(world);
 assert.ok(v&&v.x>=166&&v.x<=173&&v.targetX===218&&v.targetZ===38);
 assert.ok(!world.roadSurfaceAt(v.x,v.z)&&!world.blocked(v.x,v.z));
 assert.equal(residenceCamera({...world,buildings:[]}),null);
 const aerial=residenceCamera(world,true);
 assert.ok(aerial.z>100&&aerial.eye>20&&aerial.targetZ<aerial.z);
});
