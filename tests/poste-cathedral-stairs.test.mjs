import {register} from 'node:module';
import {readFileSync as file} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
register('./three-vendor-loader.mjs',import.meta.url);
const {planCathedralStairs,buildCathedralStairs,stairTriangleHeight}=await import('../dist/poste-cathedral-stairs.js');
const {createPosteElevation}=await import('../dist/poste-relief.js');
const {cathedralPlan}=await import('../dist/poste-cathedral.js');
const read=f=>JSON.parse(file(new URL('../dist/data/sectors/poste-centrale/'+f,import.meta.url)));
const b={...read('yaounde-world.json').buildings.find(b=>b.id==='188702599'),baseY:22};
const way=read('yaounde-world.json').roads.find(r=>r.id==='188702648');
const {groundY}=createPosteElevation(read('elevation-srtm30m.json'));
const cp=cathedralPlan(b);
const free=(x,z)=>!cp.pylons.some(([u,v])=>Math.hypot(u-x,v-z)<.65||Math.hypot(u+(u<cp.front[0]?1.95:-1.95)-x,v-z)<.22);
test('cathedral stair flight offers a monotone approach on the existing terrain',()=>{
 const plan=planCathedralStairs(b,way,groundY,free);
 assert.ok(plan&&plan.count>=28&&plan.count<48);
 assert.equal(plan.steps[0].top,b.baseY);
 assert.ok(Math.abs(plan.steps.at(-1).top-plan.low)<1e-8);
 for(const [i,s] of plan.steps.slice(1).entries()){
  assert.ok(s.top<plan.steps[i].top&&plan.steps[i].top-s.top<=.220000001);
  assert.ok(s.b-s.a>=.30&&s.points.every(p=>free(...p)&&groundY(...p)<=s.top));
 }
 assert.ok(plan.apronFaces.length>100);
 assert.equal(planCathedralStairs(b,way,groundY,()=>false),null);
 assert.equal(planCathedralStairs(b,{...way,tags:{highway:'service'}},groundY,()=>true),null);
 assert.equal(planCathedralStairs({...b,baseY:56},way,groundY,()=>true),null);
});
test('stone geometry and walk support share the same tread heights',()=>{
 const plan=planCathedralStairs(b,way,groundY,free),support=[];
 const add=(g)=>{const a=g.getAttribute('position');assert.ok(a.count&&a.array.every(Number.isFinite)&&g.getAttribute('uv').count===a.count);g.dispose();};
 const rails=buildCathedralStairs(plan,groundY,add,(triangle,heights)=>support.push({triangle,heights}));
 assert.equal(rails.length,2);
 assert.equal(support.length,(plan.count+1)*2+plan.apronFaces.length);
 for(const {triangle,heights} of support.filter((_,i)=>i%5===0)){
  const [x,z]=[0,1].map(k=>triangle.reduce((s,v)=>s+v[k],0)/3);
  assert.ok(Math.abs(stairTriangleHeight(triangle,heights,x,z)-heights.reduce((s,v)=>s+v)/3)<1e-8);
 }
});

test('the upper tile finish never changes the stair or apron support',()=>{
 const plan=planCathedralStairs(b,way,groundY,free);
 function variant(tiles){
  const support=[],counts=[];
  const add=g=>{counts.push(g.getAttribute('position').count);g.dispose();};
  const rails=buildCathedralStairs(plan,groundY,add,(triangle,heights)=>support.push({triangle,heights}),{tiles});
  return {rails,support,vertices:counts.reduce((a,b)=>a+b)};
 }
 const a=variant(false),b1=variant(true);
 assert.deepEqual(a.rails,b1.rails);
 assert.deepEqual(a.support,b1.support);
 assert.ok(b1.vertices>a.vertices+2000);
});

test('the intermediate landing separates the flights without moving the apron or changing the rise',()=>{
 const old=planCathedralStairs(b,way,groundY,free);
 const now=planCathedralStairs(b,way,groundY,free,{forecourt:true});
 assert.ok(now.forecourt);
 const k=now.steps.findIndex(s=>s.forecourt),l=now.steps[k];
 assert.equal(k,4);
 assert.ok(Math.abs(l.b-l.a-4)<1e-8);
 assert.equal(now.count,old.count);assert.equal(now.steps.length,old.steps.length+1);
 assert.equal(now.steps[0].top,old.steps[0].top);
 assert.equal(now.steps.at(-1).top,old.steps.at(-1).top);
 assert.deepEqual(now.apronFaces,old.apronFaces);
 for(const [i,s] of now.steps.slice(1).entries()){
  const prev=now.steps[i];
  assert.ok(Math.abs(s.a-prev.b)<1e-8&&prev.top>=s.top&&prev.top-s.top<=.220000001);
  assert.ok(s.b-s.a>=.30&&s.points.every(p=>free(...p)&&groundY(...p)<=s.top));
 }
 let support=0,flat=0;
 buildCathedralStairs(now,groundY,g=>g.dispose(),(t,h)=>{
  if(t.every(p=>{const v=now.p.toLocal(p)[1];return v>=l.a-1e-8&&v<=l.b+1e-8;})&&h.every(y=>y===l.top))flat++;
  support++;
 });
 assert.equal(flat,2);
 assert.equal(support,(now.count+2)*2+now.apronFaces.length);
});

test('the street-photo masonry adds visual details without changing traversal',()=>{
 const plan=planCathedralStairs(b,way,groundY,free,{forecourt:true});
 function variant(masonry){
  const support=[],sizes=[];
  const edges=buildCathedralStairs(plan,groundY,g=>{
   const a=g.getAttribute('position');
   assert.ok(a.array.every(Number.isFinite));
   assert.equal(g.getAttribute('uv').count,a.count);
   sizes.push(a.count);g.dispose();
  },(t,h)=>support.push({t,h}),{masonry});
  return {edges,support,vertices:sizes.reduce((a,b)=>a+b,0)};
 }
 const a=variant(false),b1=variant(true);
 assert.deepEqual(a.edges,b1.edges);
 assert.deepEqual(a.support,b1.support);
 assert.ok(b1.vertices>a.vertices+1000&&b1.vertices<a.vertices+20000);
});
