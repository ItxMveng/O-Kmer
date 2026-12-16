import test from 'node:test';
import assert from 'node:assert/strict';
import {mobileStartPolicy,mobileReloadUrl} from '../dist/mobile-start.js';
test('touch starts without preview downloads, HDR, nonessential maps or MSAA by default',()=>{
 assert.deepEqual(mobileStartPolicy({touch:true}),{
  light:true,lazyStudio:true,materialMaps:['Diffuse'],environment:false,antialias:false
 });
});
test('desktop, normal override and photo keep surface maps and lighting',()=>{
 for(const args of [{},{touch:true,mode:'normal'},{touch:true,mode:'leger',photo:true}]){
  const result=mobileStartPolicy(args);
  assert.equal(result.light,false);
  assert.equal(result.materialMaps,null);
  assert.equal(result.environment,true);
 }
});
test('light reload preserves the place and drops photo mode so it can play',()=>{
 const url=new URL(mobileReloadUrl('https://o-kmer.vercel.app/?sector=axe-ne-06&vue=photo'));
 assert.equal(url.searchParams.get('sector'),'axe-ne-06');
 assert.equal(url.searchParams.get('mobile'),'leger');
 assert.equal(url.searchParams.has('vue'),false);
});
