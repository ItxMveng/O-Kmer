import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFileSync} from 'node:fs';
register('./three-vendor-loader.mjs',import.meta.url);
const {residenceAnnexPlan,annexXZ,residenceAnnexCamera}=await import('../dist/poste-residence-annex.js');
const {roadWidth,segmentDistance,insidePolygon}=await import('../dist/world.js');
const {createPosteElevation}=await import('../dist/poste-relief.js');
const json=n=>JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/'+n,import.meta.url)));
const d=json('yaounde-world.json');
const nearby=b=>b.points.some(([x,z])=>x>185&&x<335&&z>10&&z<120);
const buildings=d.buildings.filter(nearby);
const roadway=d.roads.filter(nearby).flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,buffer:roadWidth(r.tags)/2})));
const road=(x,z)=>roadway.some(r=>segmentDistance(x,z,r.a,r.b)<r.buffer);
const building=(x,z)=>buildings.some(b=>insidePolygon(x,z,b.points));
const groundY=createPosteElevation(json('elevation-srtm30m.json')).groundY;
const world={buildings,surfaceAt:road,roadSurfaceAt:road,blocked:building,groundY,surfaceY:groundY,roadSegments:d.roads};



const {residenceThresholdPlan,residenceThresholdCamera}=await import('../dist/poste-residence-threshold.js');
const annex=residenceAnnexPlan(world);
const covers=(triangles,p)=>triangles.some(t=>insidePolygon(...p,[...t,t[0]]));
test('the pale threshold connects the doors and sidestep without paving the building or street',()=>{
 const plan=residenceThresholdPlan(world,annex);
 assert.ok(plan.lane.length>100&&plan.paving.length>100);
 assert.equal(plan.lights.length,3);
 for(const p of [[-6.2,5],[0,11.5],[3.1,13.4]])assert.ok(covers(plan.paving,annexXZ(...p)),String(p));
 for(const p of [[-9.2,5],[-8.9,13]])assert.ok(covers(plan.lane,annexXZ(...p)),String(p));
 for(const tri of [...plan.paving,...plan.lane])for(const [x,z] of tri)assert.ok(!road(x,z)&&!annex.blocked(x,z,.025));
 assert.ok(residenceThresholdCamera(world,false));
});
test('with no confirmed annex or an occupied surface there is no extension',()=>{
 const empty={lane:[],paving:[],lights:[]};
 assert.deepEqual(residenceThresholdPlan(world,null),empty);
 assert.deepEqual(residenceThresholdPlan({...world,surfaceAt:()=>true},annex),empty);
});
