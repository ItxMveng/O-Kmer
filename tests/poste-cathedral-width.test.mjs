import assert from 'node:assert/strict';import {test} from 'node:test';
import {register} from 'node:module';import {readFileSync as file} from 'node:fs';register('./three-vendor-loader.mjs',import.meta.url);
const {buildWorld}=await import('../dist/world.js');const T=await import('../dist/vendor/three.module.js');
const {createPosteElevation}=await import('../dist/poste-relief.js');
const {cathedralPlan}=await import('../dist/poste-cathedral.js');
const read=f=>JSON.parse(file(new URL('../dist/data/sectors/poste-centrale/'+f,import.meta.url)));
const full=read('yaounde-world.json'),near=([x,z])=>Math.hypot(x-41,z+236)<115,d={...full,roads:full.roads.filter(r=>r.points.some(near)),buildings:full.buildings.filter(b=>b.points.some(near))};
const e=createPosteElevation(read('elevation-srtm30m.json'));const mat=()=>new T.MeshStandardMaterial({side:T.DoubleSide});
const materials={asphalt:mat(),dirt:mat(),walls:[mat(),mat(),mat()],roof:mat(),concrete:mat(),frame:mat(),window:mat(),shutter:mat(),shoulder:mat(),unpaved:mat(),grass:mat(),sidewalk:mat(),roadMark:mat()};
const build=(wide,terrain=e)=>buildWorld(new T.Scene(),d,materials,undefined,{elevationAt:terrain.groundY,extent:terrain===e?650:terrain.extent*2,gridSize:terrain===e?73:(terrain.size-1)*2+1,posteCathedral:true,posteCathedralSteps:true,posteCathedralPorch:true,posteCathedralForecourt:true,posteCathedralTransept:true,posteCathedralWestWall:true,posteCathedralWide:wide});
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

test('the documented lower plaza meets the stair apron without repainting a road or a sidewalk',async()=>{
 const {planCathedralLowerPlaza,addCathedralLowerPlaza}=await import('../dist/poste-cathedral-plaza.js');
 const w=build(true),b=w.buildings.find(o=>o.id==='188702599'),p=cathedralPlan(b),apron=b.cathedralApproach.apron;
 const ts=planCathedralLowerPlaza(w);
 assert.ok(ts.length>240&&ts.length<10000);
 let reachesApron=false;
 for(const t of ts){
  assert.equal(t.length,3);
  const a=t.reduce(([x,z],p)=>[x+p[0]/3,z+p[1]/3],[0,0]);
  for(const q of [...t,a]){
   assert.ok(!w.surfaceAt(...q)&&!w.roadSurfaceAt(...q)&&!w.blocked(...q,.27));
   const [u,v]=p.toLocal(q);
   assert.ok(Math.abs(u)<16&&v>=apron-.030001&&v<apron+9.81);
   if(v<apron+.10)reachesApron=true;
  }
 }
 assert.ok(reachesApron);
 const walk=Array.from({length:45},(_,i)=>p.toWorld(0,22+i/4));
 const read=()=>walk.map(q=>[w.surfaceY(...q),w.roadSurfaceAt(...q)?.id,w.blocked(...q,.32)]);
 const state=read(),scene=new T.Scene();
 assert.ok(state.every(([,r,blocked])=>!blocked&&!r));
 assert.deepEqual(addCathedralLowerPlaza(scene,w,false),[]);
 assert.deepEqual(addCathedralLowerPlaza(scene,w),ts);
 assert.deepEqual(read(),state);
 assert.equal(scene.children.length,1);
 const g=scene.children[0].geometry;
 assert.equal(g.getAttribute('position').count,g.getAttribute('color').count);
 assert.equal(g.getAttribute('position').count,g.getAttribute('uv').count);
 assert.ok(g.getAttribute('position').array.every(Number.isFinite));
});

test('smoothed street grade still reaches the cathedral landing',async()=>{
 const {streetElevation}=await import('../dist/elevation.js');
 const w=build(true,streetElevation(e,true));
 const b=w.buildings.find(o=>o.id==='188702599'),p=cathedralPlan(b);
 assert.ok(b.cathedralSteps>0);
 assert.ok(Math.abs(b.cathedralApproach.width-30.2)<1e-6);
 let previous=b.baseY;
 for(let v=.4;v<20;v+=.08){
  const y=w.surfaceY(...p.toWorld(0,v));
  assert.ok(y<=previous+.001&&previous-y<=.221);
  previous=y;
 }
 assert.ok(Math.abs(previous-b.cathedralApproach.low)<.01);
});
