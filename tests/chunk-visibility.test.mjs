import test from 'node:test';
import assert from 'node:assert/strict';
import {createChunkVisibilityUpdate} from '../dist/chunk-visibility.js';
test('exact old visibility is preserved while stationary views skip redundant math',()=>{
 const chunks=new Map();
 for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++)chunks.set(i+','+j,{x:i*80+40,z:j*80+40,group:{}});
 const update=createChunkVisibilityUpdate(chunks,80);
 for(const [x,z,r] of [[0,0,240],[13,-41,310],[80,40,420],[0,0,0],[0,0,240]]){
  assert.equal(update(x,z,r),true);
  for(const c of chunks.values())assert.equal(c.group.visible,Math.hypot(c.x-x,c.z-z)<r+80);
  assert.equal(update(x,z,r),false);
 }
});
