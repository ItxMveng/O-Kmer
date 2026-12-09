import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFileSync} from 'node:fs';
register('./three-vendor-loader.mjs',import.meta.url);
const {planResidenceFountain,fountainXZ,residenceFountainCamera}=await import('../dist/poste-residence-fountain.js');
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


test('the octagonal basin leaves a continuous west approach and keeps out of circulation',()=>{
 const p=planResidenceFountain(world);
 assert.ok(p);
 assert.ok(p.slabs.length>=20);
 assert.ok(p.blocked(...fountainXZ(0,0)));
 assert.ok(p.blocked(...fountainXZ(2.5,2)));
 for(const point of [[-5.3,0],[-8,1],[-19,-1],[0,5.3],[5.3,0]])assert.ok(!p.blocked(...fountainXZ(...point)));
 for(const [a,b] of p.slabs)assert.ok(a<b&&!road(...fountainXZ((a+b)/2,0)));
 for(let i=0;i<8;i++){
  const a=Math.PI/8+i*Math.PI/4,u=Math.cos(a)*7.65,v=Math.sin(a)*7.65;
  assert.ok(Math.abs(p.profile(u,v)-groundY(...fountainXZ(u,v)))<1e-8);
 }
 assert.equal(p.support(...fountainXZ(-20,0)),-Infinity);
 const camera=residenceFountainCamera(world);
 assert.ok(camera&&!p.blocked(camera.x,camera.z)&&!road(camera.x,camera.z));
});
test('existing streets or a raised platform take priority over the new landmark',()=>{
 assert.equal(planResidenceFountain({...world,buildings:[]}),null);
 assert.equal(planResidenceFountain({...world,roadSurfaceAt:(x,z)=>Math.abs(x-285)<1}),null);
 assert.equal(planResidenceFountain({...world,surfaceY:(x,z)=>groundY(x,z)+.1}),null);
});
