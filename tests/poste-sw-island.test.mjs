import {register} from 'node:module';
import {readFileSync as file} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
register('./three-vendor-loader.mjs',import.meta.url);
const {planSouthwestWalks,southwestWalksCamera}=await import('../dist/poste-sw-island.js');
const {buildWorld}=await import('../dist/world.js');
const {createPosteElevation}=await import('../dist/poste-relief.js');
const T=await import('../dist/vendor/three.module.js');
const read=f=>JSON.parse(file(new URL('../dist/data/sectors/poste-centrale/'+f,import.meta.url)));
const area=read('landscape.json').areas.find(a=>String(a.id)==='583753616');
const spanPoint=a=>a.quad.reduce(([x,z],p)=>[x+p[0]/4,z+p[1]/4],[0,0]);

test('the southwest walks follow the observed interior and skip obstructions',()=>{
 const world={roadSurfaceAt:()=>null,blocked:()=>false};
 const rim=planSouthwestWalks(world,[area]);
 assert.ok(rim.length>45&&rim.length<110);
 assert.ok(rim.every(a=>a.kind==="anneau"||a.kind==="sentier"));
 assert.equal(planSouthwestWalks(world,[{...area,id:'221836650'}]).length,0);
 const reserved=spanPoint(rim[18]);
 const safe=planSouthwestWalks(world,[area],[{x:reserved[0],z:reserved[1]}]);
 assert.ok(safe.length<rim.length);
 assert.ok(safe.every(a=>a.quad.every(p=>Math.hypot(p[0]-reserved[0],p[1]-reserved[1])>=2.9)));
 assert.equal(planSouthwestWalks({...world,roadSurfaceAt:()=>({paved:true})},[area]).length,0);
});

test('the real southwest island leaves all surfaces and travel unchanged',()=>{
 const full=read('yaounde-world.json'),near=([x,z])=>Math.hypot(x+20,z+62)<108;
 const d={...full,roads:full.roads.filter(r=>r.points.some(near)),buildings:full.buildings.filter(b=>b.points.some(near))};
 const e=createPosteElevation(read('elevation-srtm30m.json')),mat=()=>new T.MeshStandardMaterial({side:T.DoubleSide});
 const materials={asphalt:mat(),dirt:mat(),walls:[mat(),mat(),mat()],roof:mat(),concrete:mat(),frame:mat(),window:mat(),shutter:mat(),shoulder:mat(),unpaved:mat(),grass:mat(),sidewalk:mat(),roadMark:mat()};
 const w=buildWorld(new T.Scene(),d,materials,undefined,{elevationAt:e.groundY,extent:650,gridSize:73});
 const rim=planSouthwestWalks(w,[area]);
 assert.ok(rim.length>30);
 assert.ok(southwestWalksCamera(w));
 for(const a of rim)for(const p of [...a.quad,spanPoint(a)]){
  assert.equal(w.roadSurfaceAt(...p),null);
  assert.notEqual(w.surfaceAt(...p)?.sidewalk,true);
  assert.equal(w.blocked(...p,.13),false);
 }
});
