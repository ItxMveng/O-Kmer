import test from 'node:test';
import assert from 'node:assert/strict';
import {AUTO_QUALITY,createAutoQuality,renderPixelRatio} from '../dist/auto-quality.js';

test('very long foreground frames still trigger a fluid fallback',()=>{
 const q=createAutoQuality();
 assert.equal(q.sample(.62),null);
 assert.equal(q.sample(.62),'minimum');
 assert.equal(AUTO_QUALITY[q.mode].pixelCap,.68);
});
test('steady slow rendering falls back while sustained headroom can restore quality',()=>{
 const q=createAutoQuality();
 for(let i=0;i<22;i++)q.sample(.05);
 assert.equal(q.mode,'minimum');
 for(let i=0;i<169;i++)q.sample(1/60);
 assert.equal(q.mode,'fluid');
 for(let i=0;i<169;i++)q.sample(1/60);
 assert.equal(q.mode,'balanced');
 for(let i=0;i<169;i++)q.sample(1/60);
 assert.equal(q.mode,'shaded');
 assert.equal(AUTO_QUALITY[q.mode].shadows,true);
});
test('discarding an interrupted sample does not downgrade the active preset',()=>{
 const q=createAutoQuality();
 q.sample(.64);q.discard();q.sample(.64);
 assert.equal(q.mode,'fluid');q.reset();
 assert.equal(q.sample(1.7),'minimum');
});

test('sharpness raises only the selected pixel scale, never past native resolution',()=>{
 const minimum=AUTO_QUALITY.minimum;
 assert.equal(renderPixelRatio(1,minimum.pixelCap),.68);
 assert.equal(renderPixelRatio(3,minimum.pixelCap,{touch:true}),.68);
 assert.equal(renderPixelRatio(1,minimum.pixelCap,{sharp:true}),1);
 assert.equal(renderPixelRatio(3,minimum.pixelCap,{sharp:true,touch:true}),1.25);
 assert.equal(renderPixelRatio(1,minimum.pixelCap,{sharp:true,touch:true}),1);
 assert.equal(renderPixelRatio(2,1.8,{sharp:true,touch:true}),1.8);
 assert.equal(minimum.range,240);
 assert.equal(minimum.shadows,false);
});
