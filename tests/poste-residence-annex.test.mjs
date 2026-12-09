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


test('the approximate annex footprint lands off the lane and stays away from the mapped street',()=>{
 const p=residenceAnnexPlan(world);
 assert.ok(p);
 assert.ok(p.baseY<p.entranceY&&p.roofY-p.entranceY>6);
 for(const pt of [[0,0],[-5,10],[5,10],[5,-10]])assert.ok(p.blocked(...annexXZ(...pt)));
 for(const [x,z] of [[296,48],[299,58],[303,71],[314,22],[321,42]])assert.ok(!p.blocked(x,z));
 const cam=residenceAnnexCamera(world,false);
 assert.ok(cam&&!p.blocked(cam.x,cam.z)&&!road(cam.x,cam.z));
});
test('existing mapped surfaces or buildings win over the reconstructed annex',()=>{
 assert.equal(residenceAnnexPlan({...world,buildings:[]}),null);
 assert.equal(residenceAnnexPlan({...world,surfaceAt:()=>true}),null);
 assert.equal(residenceAnnexPlan({...world,blocked:()=>true}),null);
});
