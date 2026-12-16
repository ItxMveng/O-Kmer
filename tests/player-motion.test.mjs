import test from 'node:test';
import assert from 'node:assert/strict';
import {playerMotionSteps,playerMotionTime,stepWalkingPosition} from '../dist/player-motion.js';

test('motion time catches up at 10 fps but never replays a stall or resumes with a large step',()=>{
 assert.equal(playerMotionTime(1/60),1/60);
 assert.equal(playerMotionSteps(playerMotionTime(1/60)),1);
 assert.equal(playerMotionTime(.1),.1);
 assert.equal(playerMotionSteps(.1),2);
 assert.equal(playerMotionTime(10),.125);
 assert.equal(playerMotionSteps(.125),3);
 assert.equal(playerMotionTime(10,false),.05);
 assert.equal(playerMotionTime(NaN),.016);
});

test('walking at 10, 20 and 60 fps covers approximately the same ground',()=>{
 const walks=[10,20,60].map(fps=>{
  const p={x:0,z:0},v={x:0,z:0};
  for(let i=0;i<fps*2;i++){
   const t=playerMotionTime(1/fps),n=playerMotionSteps(t);
   for(let j=0;j<n;j++)stepWalkingPosition(p,v,1.75,0,t/n,()=>false);
  }
  return p.x;
 });
 assert.ok(walks[0]>3.3);
 assert.ok(Math.max(...walks)-Math.min(...walks)<.005);
});

test('bounded substeps still collide and slide along a barrier rather than skipping it',()=>{
 const p={x:0,z:0},v={x:4.65,z:1.75};
 for(let i=0;i<playerMotionSteps(.125);i++)stepWalkingPosition(p,v,4.65,1.75,.125/3,x=>x>=.20&&x<=.55);
 assert.ok(p.x<.20&&p.z>.2);
 assert.equal(v.x,0);
});
