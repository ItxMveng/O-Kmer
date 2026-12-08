import {register} from 'node:module';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {posteFacade,RIGHT_WING,facadeModules} from '../dist/poste-facades.js';
register('./three-vendor-loader.mjs',import.meta.url);
const {moulinFacadePlan}=await import('../dist/poste-moulin.js');
const {shopApron}=await import('../dist/poste-shopfronts.js');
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
