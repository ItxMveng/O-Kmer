import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFileSync} from 'node:fs';
register('./three-vendor-loader.mjs',import.meta.url);
const {planResidenceGarden,residenceGardenCamera}=await import('../dist/poste-residence-garden.js');
const {roadWidth,segmentDistance,insidePolygon}=await import('../dist/world.js');
const {createPosteElevation}=await import('../dist/poste-relief.js');
const json=n=>JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/'+n,import.meta.url)));
const d=json('yaounde-world.json');
const nearby=b=>b.points.some(([x,z])=>x>185&&x<305&&z>10&&z<120);
const buildings=d.buildings.filter(nearby);
const roadway=d.roads.filter(nearby).flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,buffer:roadWidth(r.tags)/2})));
const road=(x,z)=>roadway.some(r=>segmentDistance(x,z,r.a,r.b)<r.buffer);
const building=(x,z)=>buildings.some(b=>insidePolygon(x,z,b.points));
const groundY=createPosteElevation(json('elevation-srtm30m.json')).groundY;
const world={buildings,surfaceAt:road,roadSurfaceAt:road,blocked:building,groundY,surfaceY:groundY};


const {residencePoolPlan,poolXZ}=await import('../dist/poste-residence-pool.js');
const {planResidenceFountain,fountainXZ}=await import('../dist/poste-residence-fountain.js');
const pool=residencePoolPlan(world), fountain=planResidenceFountain(world);
const mapped={...world,blocked:(x,z,r)=>building(x,z)||pool.blocked(x,z,r)||fountain.blocked(x,z,r),
 surfaceY:(x,z)=>Math.max(groundY(x,z),pool.support(x,z),fountain.support(x,z))};
test('garden meets the deck and fountain walk without covering water or mapped routes',()=>{
 const p=planResidenceGarden(mapped);
 assert.ok(p.lawn.length>100&&p.paving.length>100);
 for(const site of [poolXZ(15.05,0),[254,82],[261,77],fountainXZ(-21,0)]){
  assert.ok(p.paving.some(t=>insidePolygon(...site,[...t,t[0]])),String(site));
 }
 for(const t of [...p.lawn,...p.paving])for(const [x,z] of t){
  assert.ok(!road(x,z)&&!mapped.blocked(x,z,.35));
 }
 const camera=residenceGardenCamera(mapped);
 assert.ok(camera&&!mapped.blocked(camera.x,camera.z,.45)&&!road(camera.x,camera.z));
});
test('garden overlay yields to the mapped or absent sites',()=>{
 assert.deepEqual(planResidenceGarden({...mapped,buildings:[]}),{lawn:[],paving:[]});
 assert.deepEqual(planResidenceGarden({...mapped,surfaceAt:()=>true}),{lawn:[],paving:[]});
});
