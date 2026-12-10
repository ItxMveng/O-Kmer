import {register} from 'node:module';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
register('./three-vendor-loader.mjs',import.meta.url);
const {camtelFrontPlan}=await import('../dist/poste-camtel-front.js');
const dataset=JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/yaounde-world.json',import.meta.url),'utf8'));
test('the Blue canvas wraps the mapped low Camtel wing, not a shelter or the main tower',()=>{
 const plan=camtelFrontPlan(dataset.buildings);
 assert.ok(plan.face.width>55&&plan.face.width<65);
 assert.ok(plan.side.width>13&&plan.side.width<18);
 assert.ok(plan.face.nx>0&&plan.side.nx>0);
 assert.equal(camtelFrontPlan(dataset.buildings.filter(b=>String(b.id)!=='192838469')),null);
});
test('the gallery bases follow the slope while the canopy/board height stays fixed',async()=>{
 const {camtelGalleryBay}=await import('../dist/poste-camtel-front.js');
 const f=camtelFrontPlan(dataset.buildings).face;
 const ground=(x,z)=>3+.075*(x-f.x)-.025*(z-f.z);
 const values=[-20,-10,0,10,20].map(u=>camtelGalleryBay(f,7,ground,u,2.4));
 assert.ok(values.every(v=>v.sill<0&&v.top===2.4&&v.height>2.4));
 assert.ok(Math.max(...values.map(v=>v.sill))-Math.min(...values.map(v=>v.sill))>1.3);
 const expected=ground(f.x+f.nx*.26,f.z+f.nz*.26)-7+.11;
 assert.equal(values[2].sill,expected);
});
