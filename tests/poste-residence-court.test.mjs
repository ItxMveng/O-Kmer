import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFileSync} from 'node:fs';
register('./three-vendor-loader.mjs',import.meta.url);
const {planResidenceCourt,residenceCourtCamera}=await import('../dist/poste-residence-court.js');
const {roadWidth,segmentDistance,insidePolygon}=await import('../dist/world.js');
const d=JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/yaounde-world.json',import.meta.url)));
const nearby=b=>b.points.some(([x,z])=>x>185&&x<305&&z>10&&z<105);
const buildings=d.buildings.filter(nearby);
const roads=d.roads.filter(nearby).flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,buffer:roadWidth(r.tags)/2+1.4})));
const roadway=(x,z)=>roads.some(r=>segmentDistance(x,z,r.a,r.b)<r.buffer);
const inside=(x,z)=>buildings.some(b=>insidePolygon(x,z,b.points));
const world={buildings,surfaceAt:roadway,roadSurfaceAt:roadway,blocked:inside,groundY:()=>0,surfaceY:()=>0};
const area=([[x,z],[a,b],[c,d]])=>Math.abs((a-x)*(d-z)-(b-z)*(c-x))*.5;

test('the real courtyard provides connected paving and does not modify existing streets',()=>{
 const {surfaces,palms}=planResidenceCourt(world);
 assert.ok(surfaces.paving.reduce((total,t)=>total+area(t),0)>650);
 assert.ok(surfaces.lane.reduce((total,t)=>total+area(t),0)>400);
 for(const triangle of Object.values(surfaces).flat())for(const [x,z] of triangle)assert.ok(!inside(x,z)&&!roadway(x,z));
 const corridor=Array.from({length:15},(_,i)=>[236+i*.36,42+i*1.35]);
 for(const [x,z] of corridor){
  assert.ok(!inside(x,z)&&!roadway(x,z));
  assert.ok(palms.every(p=>Math.hypot(p.x-x,p.z-z)>1.5));
 }
});

test('palms keep to the gardens and the camera stands outside the buildings',()=>{
 const {surfaces,palms}=planResidenceCourt(world);
 assert.equal(palms.length,8);
 for(const p of palms)assert.ok(surfaces.lawn.some(t=>insidePolygon(p.x,p.z,t)));
 const v=residenceCourtCamera(world);
 assert.ok(v&&v.targetX===239&&v.x>=253&&v.eye===1.75);
 assert.ok(!inside(v.x,v.z)&&!roadway(v.x,v.z));
 assert.deepEqual(planResidenceCourt({...world,buildings:[]}).palms,[]);
 assert.equal(residenceCourtCamera({...world,buildings:[]}),null);
});
