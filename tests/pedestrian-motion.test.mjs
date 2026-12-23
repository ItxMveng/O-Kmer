import test from 'node:test';
import assert from 'node:assert/strict';
import {pedestrianMotion,pedestrianObstacle} from '../dist/pedestrian-motion.js';
test('pedestrians turn on the spot without sliding or walking animation',()=>{
 assert.equal(pedestrianMotion({pause:0,turn:Math.PI,speed:1,pace:1.6,dt:.1}).canAdvance,false);
 assert.equal(pedestrianMotion({pause:.2,turn:0,speed:1,pace:1.6,dt:.1}).canAdvance,false);
 const straight=pedestrianMotion({pause:0,turn:0,speed:1,pace:1.6,dt:.1});
 assert.equal(straight.canAdvance,true);assert.ok(straight.speed>1);
});
test('moving vehicles and player cause waiting not reversing; static blockers reroute',()=>{
 assert.equal(pedestrianObstacle({staticBlocked:false,transientBlocked:true}),'wait');
 assert.equal(pedestrianObstacle({staticBlocked:true,transientBlocked:false}),'reroute');
 assert.equal(pedestrianObstacle({staticBlocked:false,transientBlocked:false}),'advance');
});
