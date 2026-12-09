import {register} from 'node:module';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {posteFacade,RIGHT_WING,facadeModules} from '../dist/poste-facades.js';
register('./three-vendor-loader.mjs',import.meta.url);
const {POSTE_VIEW,POSTE_RIGHT_VIEW}=await import('../dist/poste-art.js');
const data=JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/yaounde-world.json',import.meta.url)));
test('the two camera headings pivot around one reference point',()=>{
 assert.deepEqual([POSTE_VIEW.x,POSTE_VIEW.z,POSTE_VIEW.eye],[POSTE_RIGHT_VIEW.x,POSTE_RIGHT_VIEW.z,POSTE_RIGHT_VIEW.eye]);
 const heading=v=>Math.atan2(v.z-v.targetZ,v.x-v.targetX)*180/Math.PI;
 assert.ok(heading(POSTE_RIGHT_VIEW)-heading(POSTE_VIEW)>22);
});
test('right-hand architectural profiles are tied to the mapped buildings and opt-in',()=>{
 for(const id of Object.values(RIGHT_WING)){
  assert.ok(data.buildings.some(b=>b.id===id),id);
  assert.ok(posteFacade(id,true,true,true));
  assert.equal(posteFacade(id,false,true,true),null);
 }
 assert.equal(posteFacade(RIGHT_WING.tower,true,true,false),null);
 assert.equal(posteFacade(RIGHT_WING.steppedBands,true,true,true).kind,'stepped-bands');
 const tower=posteFacade(RIGHT_WING.tower,true,true,true);
 assert.equal(tower.height,43.4);
 const modules=facadeModules(tower.kind,21,tower.height);
 assert.ok(modules.filter(m=>m.material==='towerRose').length>=15);
 assert.ok(modules.every(m=>m.y-m.h/2>=-1e-8&&m.y+m.h/2<=tower.height+1e-8));
});
