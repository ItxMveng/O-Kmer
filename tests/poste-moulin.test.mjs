import {register} from 'node:module';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {posteFacade,RIGHT_WING,facadeModules} from '../dist/poste-facades.js';
register('./three-vendor-loader.mjs',import.meta.url);
const {moulinFacadePlan}=await import('../dist/poste-moulin.js');
const {shopApron,moulinPhotoCamera}=await import('../dist/poste-shopfronts.js');
test('the reference facade has a continuous three-panel fascia and distinct full-height bays',()=>{
 const plan=moulinFacadePlan();
 assert.deepEqual(plan.signs.map(s=>s.role),['bread','name','tea']);
 assert.equal(plan.glass.length,5);
 assert.ok(plan.glass.some(b=>b.x===plan.door.x&&b.w>=plan.door.w));
 for(let i=1;i<plan.signs.length;i++){
  const left=plan.signs[i-1],right=plan.signs[i];
  assert.ok(right.x-right.w/2-(left.x+left.w/2)<.55);
 }
 assert.equal(moulinFacadePlan(12).width,12);
});
test('only the bakery receives the green shell; the previous appearance remains selectable',()=>{
 assert.equal(posteFacade(RIGHT_WING.bakery,true,true,true,true).kind,'mill-wing');
 assert.equal(posteFacade(RIGHT_WING.bakery,true,true,true,false).kind,'shop-wing');
 assert.equal(posteFacade(RIGHT_WING.pharmacy,true,true,true,true).kind,'shop-wing');
 assert.ok(facadeModules('mill-wing',20,8.25).filter(p=>p.material==='moulinGlass'&&p.y>4).length>=8);
});
test('the shop approach is aligned to the shifted door without stepping into a road',()=>{
 const plan=moulinFacadePlan(),world={blocked:()=>false,roadSurfaceAt:(x,z)=>x>2.7};
 const q=shopApron({x:0,z:0,nx:1,nz:0},world,{span:plan.width/2,siteOffset:plan.door.x});
 assert.equal(q.site.z,-plan.door.x);
 assert.ok(q.cells.every(c=>c.quad.every(p=>!world.roadSurfaceAt(p.x,p.z))));
});

test('the close Moulin frame is left-oblique, and skips occupied or drivable points',()=>{
 const entry={x:33,z:22,nx:1,nz:0};
 const world={blocked:(x,z)=>z<30,roadSurfaceAt:x=>x<39};
 const frame=moulinPhotoCamera(world,entry);
 assert.ok(frame.x>entry.x&&frame.z>entry.z);
 assert.ok(frame.z>frame.targetZ&&frame.targetZ>entry.z);
 assert.ok(!world.blocked(frame.x,frame.z)&&!world.roadSurfaceAt(frame.x,frame.z));
 assert.equal(moulinPhotoCamera({...world,blocked:()=>true},entry),null);
});

const {MOULIN_POTS,moulinFoliage}=await import('../dist/poste-moulin-planting.js');
test('the Moulin uses six compact planters, varied silhouettes and a bounded mesh budget',()=>{
 assert.deepEqual(MOULIN_POTS.map(p=>p.form),['cycad','palm','palm','cycad','shrub','shrub']);
 let triangles=0;
 for(const [i,p] of MOULIN_POTS.entries()){
  assert.ok(p.rx<=.42&&p.rz<=.35&&p.h<=.5);
  const v=moulinFoliage(p.form,i);
  assert.deepEqual(v,moulinFoliage(p.form,i));
  for(const a of v){
   assert.ok(a.length>0&&a.length%9===0&&a.every(Number.isFinite));
   triangles+=a.length/9;
   for(let j=0;j<a.length;j+=3){
    assert.ok(Math.hypot(a[j],a[j+2])<=.82);
    const height=a[j+1]+p.h-.029;
    assert.ok(height>=.12&&height<=1.55);
   }
  }
 }
 assert.ok(triangles>=3500&&triangles<9500,triangles+' foliage triangles');
});

const {millRightPlan}=await import('../dist/poste-moulin-edge.js');
test('the right apron continues from the Moulin and cannot resume past asphalt or a wall',()=>{
 const entry={x:0,z:0,nx:0,nz:1};
 const world={blocked:(x,z)=>z<2.1&&x>10.9&&x<11.3,roadSurfaceAt:x=>x>12.2};
 const p=millRightPlan(entry,world,{x:1.4,z:2.5});
 assert.ok(p.tiles.length>40);
 assert.ok(p.umbrella);
 assert.ok(p.tiles.filter(c=>c.row<=1).every(c=>c.mid.x<10.9));
 for(const tile of p.tiles)for(const z of tile.q){
  assert.ok(z.x>=8.82&&!world.roadSurfaceAt(z.x,z.z)&&!world.blocked(z.x,z.z));
 }
 assert.equal(millRightPlan(entry,{...world,blocked:()=>true}).tiles.length,0);
 assert.equal(millRightPlan(entry,{...world,roadSurfaceAt:x=>x>9.4}).umbrella,null);
});
