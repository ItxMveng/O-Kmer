import test from 'node:test';
import assert from 'node:assert/strict';
import {createShadowCadence} from '../dist/shadow-cadence.js';
const frame={mode:'medium',exterior:true,view:'walk',x:0,z:0,hour:14};
test('medium retains shadows and halves atlas updates during steady rendering',()=>{
 const s=createShadowCadence();
 const updates=Array.from({length:60},(_,i)=>s.update({...frame,x:i*.1}));
 assert.equal(updates.filter(Boolean).length,30);
 assert.ok(updates.every((update,i)=>i%2===0?update:!update));
});
test('high updates each frame and low and interior do not update',()=>{
 const s=createShadowCadence();
 for(let i=0;i<5;i++){
  assert.equal(s.update({...frame,mode:'high'}),true);
  assert.equal(s.update({...frame,mode:'off'}),false);
  assert.equal(s.update({...frame,exterior:false}),false);
  assert.equal(s.update(frame),true);
 }
});
test('a scene, orientation, location or quality change refreshes immediately',()=>{
 for(const next of [{view:{}},{x:2.1},{hour:15},{mode:'high'},{hour:11.99}]){
  const s=createShadowCadence();
  assert.ok(s.update(frame));
  assert.ok(s.update({...frame,...next}));
 }
 const s=createShadowCadence();assert.ok(s.update(frame));s.reset();assert.ok(s.update(frame));
 const noon=createShadowCadence();assert.ok(noon.update({...frame,hour:11.99}));assert.ok(noon.update({...frame,hour:12.01}));
});
