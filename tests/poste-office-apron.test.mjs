import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFileSync} from 'node:fs';
register('./three-vendor-loader.mjs',import.meta.url);
const {planOfficeApron,rightSideOfWay}=await import('../dist/poste-office-apron.js');
const {insidePolygon,roadWidth,segmentDistance}=await import('../dist/world-math.js');
const d=JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/yaounde-world.json',import.meta.url)));
const b=d.buildings.find(o=>o.id==='192838410');
const roads=d.roads.flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,id:r.id,w:roadWidth(r.tags)/2})));
const roadway=(x,z)=>roads.find(p=>segmentDistance(x,z,p.a,p.b)<p.w);
const world={roadSurfaceAt:roadway,surfaceAt:()=>null,blocked:(x,z)=>insidePolygon(x,z,b.points),surfaceY:()=>0,groundY:()=>0};
test('physical right is south for an eastbound way and east for a northbound way',()=>{
 assert.ok(rightSideOfWay([0,0],[4,0],2,1));
 assert.ok(!rightSideOfWay([0,0],[4,0],2,-1));
 assert.ok(rightSideOfWay([0,4],[0,0],1,2));
});
test('office hardscape meets the adjacent road without eating the roadway or the building',()=>{
 const p=planOfficeApron(world,b);
 assert.ok(p.triangles.length>200);
 assert.ok(Math.max(...p.depths)>9&&Math.min(...p.depths)<6);
 assert.ok(p.triangles.flat().every(([x,z])=>!roadway(x,z)&&!world.blocked(x,z)));
 assert.equal(planOfficeApron(world,{...b,id:'wrong'}),null);
 assert.equal(planOfficeApron({...world,surfaceY:()=>.4},b).triangles.length,0);
});
