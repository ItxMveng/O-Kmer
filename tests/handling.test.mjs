import test from 'node:test';
import assert from 'node:assert/strict';
import {driveStep,vehicleSpace} from '../dist/driving.js';
import {InputController} from '../dist/input.js';
for(const bike of [false,true])for(const direction of [1,-1]){
 test((bike?'Moto':'Voiture')+' · virage et contre-braquage '+direction,()=>{
  const keys=new InputController(new EventTarget(),()=>[]);
  keys.keys.add(direction>0?'ArrowUp':'ArrowDown');
  for(const steer of [-1,1]){
   const key=steer<0?'ArrowLeft':'ArrowRight';keys.keys.add(key);
   let state={speed:0,yaw:0};
   for(let i=0;i<60;i++)state=driveStep(state.speed,state.yaw,keys.sample(true),1/60,bike);
   assert.ok(state.yaw*direction*steer<0);
   assert.ok(state.dx*steer>0);
   keys.keys.delete(key);
  }
  keys.dispose();
 });
}
test('Steering is independent from walking and from the touch accelerator',()=>{
 const keys=new InputController(new EventTarget(),()=>[]);
 keys.keys.add('ArrowLeft');assert.equal(keys.sample().moveX,0);keys.clear();
 keys.setTouch({moveX:1,run:true});assert.ok(driveStep(0,0,keys.sample(true),.05,true).yaw<0);
 const pad=new InputController(new EventTarget(),()=>[{mapping:'standard',axes:[-.8,0],buttons:Array.from({length:8},(_,i)=>({value:i===7?1:0}))}]);
 assert.ok(driveStep(0,0,pad.sample(true),.05).yaw>0);
 assert.ok(vehicleSpace(true).half<vehicleSpace(false).half);
 assert.equal(driveStep(0,0,pad.sample(true),.05,false,false).speed,0);
});
