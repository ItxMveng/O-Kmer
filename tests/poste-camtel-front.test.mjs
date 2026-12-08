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
