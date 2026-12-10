import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {caaCanopyPlan,CAA_CANOPY_ID} from '../dist/poste-caa-canopy.js';
import {insidePolygon} from '../dist/world-math.js';
const map=JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/yaounde-world.json',import.meta.url)));
const b=map.buildings.find(o=>o.id===CAA_CANOPY_ID),grade=(x,z)=>3+.075*(x+199)-.025*(z+208);
test('only the CAA mapped overhang is treated as an open canopy',()=>{
 const p=caaCanopyPlan(b,grade);
 assert.deepEqual(p.points,b.points.slice(0,-1));
 assert.equal(caaCanopyPlan({...b,id:'another-roof'},grade),null);
 assert.equal(caaCanopyPlan({...b,tags:{building:'yes'}},grade),null);
});
test('thin canopy follows the slope with pedestrian clearance and discrete supports',()=>{
 const p=caaCanopyPlan(b,grade);
 assert.ok(p.thickness<.35&&p.posts.length>=9&&p.posts.length<=15);
 for(const u of p.posts){
  assert.ok(u.corners.every(c=>insidePolygon(...c,b.points)));
  assert.ok(u.top-grade(u.x,u.z)>2.7);
 }
 for(let i=1;i<p.posts.length;i++)assert.ok(Math.hypot(p.posts[i-1].x-p.posts[i].x,p.posts[i-1].z-p.posts[i].z)>4.8);
});
