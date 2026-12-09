import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFileSync} from 'node:fs';
register('./three-vendor-loader.mjs',import.meta.url);
const {residenceEastPlan,residenceEastCamera}=await import('../dist/poste-residence-east.js');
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


const {planResidenceFountain}=await import('../dist/poste-residence-fountain.js');
const {residenceBoundaryPlan}=await import('../dist/poste-residence-boundary.js');
const fountain=planResidenceFountain(world),boundary=residenceBoundaryPlan(world);
const mapped={...world,roadSegments:d.roads,blocked:(x,z,r)=>building(x,z)||fountain.blocked(x,z,r)||boundary.blocked(x,z,r)};
const covers=(triangles,p)=>triangles.some(t=>insidePolygon(...p,[...t,t[0]]));
test('the lane connects to the east garden but does not touch the public carriageway',()=>{
 const p=residenceEastPlan(mapped);
 assert.ok(p.lane.length>100&&p.paving.length>15);
 for(const site of [[296,48],[299,58],[303,71]])assert.ok(covers(p.lane,site),String(site));
 assert.ok(covers(p.paving,[293.6,64.5]));
 for(const triangle of [...p.lane,...p.paving])for(const [x,z] of triangle)assert.ok(!road(x,z)&&!mapped.blocked(x,z,.35));
 const cam=residenceEastCamera(mapped,false);
 assert.ok(cam&&!mapped.blocked(cam.x,cam.z,.45)&&!road(cam.x,cam.z));
});
test('road surface and building remain higher priority than decorative paving',()=>{
 const empty={lane:[],paving:[]};
 assert.deepEqual(residenceEastPlan({...mapped,roadSegments:[]}),empty);
 assert.deepEqual(residenceEastPlan({...mapped,surfaceAt:()=>true}),empty);
 assert.deepEqual(residenceEastPlan({...mapped,buildings:[]}),empty);
});
