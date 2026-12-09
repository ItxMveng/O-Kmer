import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFileSync} from 'node:fs';
register('./three-vendor-loader.mjs',import.meta.url);
const {residenceBoundaryPlan,residenceBoundaryCamera,southGardenLimit}=await import('../dist/poste-residence-boundary.js');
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


test('panels follow the observed southern line and protect only the fence',()=>{
 const p=residenceBoundaryPlan(world);
 assert.ok(p.panels.length>50);
 for(const {a,b,ya,yb} of p.panels){
  const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
  assert.ok(p.blocked(x,z)&&!road(x,z));
  assert.ok(Math.abs(z-southGardenLimit(x))<1e-8);
  assert.equal(ya,groundY(...a));assert.equal(yb,groundY(...b));
  assert.ok(!p.blocked(x,z-2)&&!p.blocked(x,z+2));
 }
 for(const [x,z] of [[203,112],[301,78],[255,82],[271,73],[235,52]])assert.ok(!p.blocked(x,z));
 const cam=residenceBoundaryCamera(world);assert.ok(cam&&!p.blocked(cam.x,cam.z));
});
test('existing mapped accesses take priority over archival barrier',()=>{
 const p=residenceBoundaryPlan({...world,roadSurfaceAt:(x,z)=>Math.abs(x-263)<2});
 assert.ok(p.panels.length>40);assert.ok(!p.blocked(263,southGardenLimit(263)));
 assert.equal(residenceBoundaryPlan({...world,buildings:[]}).panels.length,0);
});
