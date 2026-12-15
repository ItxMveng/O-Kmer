import assert from 'node:assert/strict';import {test} from 'node:test';
import {register} from 'node:module';import {readFileSync as file} from 'node:fs';register('./three-vendor-loader.mjs',import.meta.url);
const {buildWorld}=await import('../dist/world.js');const T=await import('../dist/vendor/three.module.js');
const {createPosteElevation}=await import('../dist/poste-relief.js');
const {cathedralPlan}=await import('../dist/poste-cathedral.js');
const read=f=>JSON.parse(file(new URL('../dist/data/sectors/poste-centrale/'+f,import.meta.url)));
const full=read('yaounde-world.json'),near=([x,z])=>Math.hypot(x-41,z+236)<115,d={...full,roads:full.roads.filter(r=>r.points.some(near)),buildings:full.buildings.filter(b=>b.points.some(near))};
const e=createPosteElevation(read('elevation-srtm30m.json'));const mat=()=>new T.MeshStandardMaterial({side:T.DoubleSide});
const materials={asphalt:mat(),dirt:mat(),walls:[mat(),mat(),mat()],roof:mat(),concrete:mat(),frame:mat(),window:mat(),shutter:mat(),shoulder:mat(),unpaved:mat(),grass:mat(),sidewalk:mat(),roadMark:mat()};
const build=wide=>buildWorld(new T.Scene(),d,materials,undefined,{elevationAt:e.groundY,extent:650,gridSize:73,posteCathedral:true,posteCathedralSteps:true,posteCathedralPorch:true,posteCathedralForecourt:true,posteCathedralTransept:true,posteCathedralWestWall:true,posteCathedralWide:wide});
test('the reference lower flight is wider and walkable on both sides without moving carriageways',()=>{
 const old=build(false),w=build(true),record=world=>world.buildings.find(b=>b.id==='188702599'),b=record(w),a=record(old),p=cathedralPlan(b);
 assert.equal(a.cathedralApproach.width,22.22);
 assert.ok(Math.abs(b.cathedralApproach.width-30.2)<1e-8);
 assert.deepEqual({...b.cathedralApproach,width:22.22},a.cathedralApproach);
 assert.equal(b.cathedralSteps,a.cathedralSteps);
 let checked=0;
 for(let x=6;x<77;x+=1.2)for(let z=-264;z< -182;z+=1.2){
  const r=old.roadSurfaceAt(x,z);
  if(!r||String(r.id)==='188702648')continue;
  assert.equal(w.roadSurfaceAt(x,z)?.id,r.id);
  assert.equal(w.surfaceY(x,z),old.surfaceY(x,z));
  assert.equal(w.blocked(x,z,.35),old.blocked(x,z,.35));
  checked++;
 }
 assert.ok(checked>100);
 for(const u of [-12.5,14]){
  const q=p.toWorld(u,15.2),center=p.toWorld(0,15.2);
  assert.ok(w.surfaceY(...q)>old.surfaceY(...q)+.5);
  assert.equal(w.surfaceY(...q),w.surfaceY(...center));
  assert.equal(w.blocked(...q,.35),false);
 }
});
