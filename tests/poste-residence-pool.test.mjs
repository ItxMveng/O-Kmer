import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFileSync} from 'node:fs';
register('./three-vendor-loader.mjs',import.meta.url);
const {residencePoolPlan,poolXZ,residencePoolCamera}=await import('../dist/poste-residence-pool.js');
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

test('the common deck levels the water but blends back to terrain all around',()=>{
 const p=residencePoolPlan(world);
 assert.ok(p);
 assert.ok(p.deckY>p.waterY&&p.deckY-p.waterY<.2);
 for(const [u,v] of [[-p.waterU,-p.waterV],[0,0],[p.waterU,p.waterV],[12,6]]){
  assert.ok(p.waterY>groundY(...poolXZ(u,v)));
  assert.equal(p.profile(u,v),p.deckY);
 }
 for(const v of [-10,0,10])for(const u of [-p.outerU,p.outerU]){
  assert.ok(Math.abs(p.profile(u,v)-groundY(...poolXZ(u,v)))<1e-8);
  assert.ok(Math.abs(p.profile(u*.99,v)-p.profile(u,v))<.10);
 }
 assert.equal(p.support(300,120),-Infinity);
});
test('the pool protects only the waterline and yields to existing streets and buildings',()=>{
 const p=residencePoolPlan(world);
 assert.ok(p.blocked(...poolXZ(0,0)));
 assert.ok(p.blocked(...poolXZ(0,p.waterV+.3)));
 for(const [u,v] of [[13.4,0],[0,5.25],[-14,-5],[14,5]])assert.ok(!p.blocked(...poolXZ(u,v)));
 assert.equal(residencePoolPlan({...world,buildings:[]}),null);
 assert.equal(residencePoolPlan({...world,roadSurfaceAt:(x,z)=>x>232&&x<238}),null);
 const cam=residencePoolCamera(world);
 assert.ok(cam&&!p.blocked(cam.x,cam.z)&&!road(cam.x,cam.z));
 const wide=residencePoolCamera(world,true);
 assert.ok(wide.eye>30&&wide.z>100&&wide.targetZ<90);
});
