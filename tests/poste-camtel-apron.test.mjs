import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFileSync} from 'node:fs';
register('./three-vendor-loader.mjs',import.meta.url);
const {planCamtelApron,camtelApronCamera,CAMTEL_APPROACH_WAY}=await import('../dist/poste-camtel-apron.js');
const {insidePolygon,roadWidth,segmentDistance}=await import('../dist/world-math.js');
const d=JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/yaounde-world.json',import.meta.url)));
const roads=d.roads.flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,id:r.id,w:roadWidth(r.tags)/2})));
const roadway=(x,z)=>roads.find(p=>segmentDistance(x,z,p.a,p.b)<p.w);
const world={buildings:d.buildings,roadSurfaceAt:roadway,surfaceAt:()=>null,blocked:(x,z)=>d.buildings.some(b=>insidePolygon(x,z,b.points)),surfaceY:()=>0,groundY:()=>0};
test('Camtel apron keeps the true setback and stops before the documented boulevard',()=>{
 const p=planCamtelApron(world);
 assert.ok(p.foot.length>100&&p.court.length>100);
 assert.ok(Math.max(...p.depths)>16&&Math.max(...p.depths)<21);
 assert.ok(p.court.flat().every(([x,z])=>!roadway(x,z)&&!world.blocked(x,z)));
 assert.ok(d.roads.some(r=>r.id===CAMTEL_APPROACH_WAY));
 assert.equal(planCamtelApron({...world,buildings:[]}),null);
});
test('photo camera remains outside roadway in the Camtel half of the place',()=>{
 const v=camtelApronCamera(world);
 assert.ok(v&&v.targetX<-80&&v.targetZ<-100);
 assert.ok(!world.roadSurfaceAt(v.x,v.z)&&!world.blocked(v.x,v.z));
});
