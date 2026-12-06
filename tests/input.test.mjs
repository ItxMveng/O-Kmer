import test from 'node:test';
import assert from 'node:assert/strict';
import {InputController,deadzone,readStandardGamepad} from '../src/input.mjs';
const target = () => new EventTarget();
test('stick drift is suppressed and full range preserved',()=>{
  assert.equal(deadzone(.1),0);assert.equal(deadzone(-1),-1);assert.equal(deadzone(1),1);
});
test('diagonal movement cannot increase movement speed',()=>{
  const c=new InputController(target(),()=>[]);c.keys.add('KeyW');c.keys.add('KeyD');
  const s=c.sample();assert.ok(Math.abs(Math.hypot(s.moveX,s.moveY)-1)<1e-10);c.dispose();
});
test('interact triggers once per press and clears after focus loss',()=>{
  const t=target(),c=new InputController(t,()=>[]);c.keys.add('KeyE');
  assert.equal(c.sample().interactPressed,true);assert.equal(c.sample().interactPressed,false);
  t.dispatchEvent(new Event('blur'));assert.equal(c.sample().interact,false);c.dispose();
});
test('touch and gamepad share actions; disconnected pads stop affecting state',()=>{
  const p={connected:true,mapping:'standard',axes:[.8,0,0,0],buttons:[]};let pads=[p];
  const c=new InputController(target(),()=>pads);assert.ok(c.sample().moveX>0);
  pads=[];assert.equal(c.sample().moveX,0);c.setTouch({moveY:1,interact:true});assert.equal(c.sample().interactPressed,true);
  c.setTouch({moveY:0,interact:false});assert.equal(c.sample().moveY,0);c.dispose();
});
test('unknown mappings are not silently interpreted as standard controllers',()=>{
  assert.equal(readStandardGamepad({mapping:'',connected:true}),null);
});
test('a short key tap between frames is not lost',()=>{
  const c=new InputController(target(),()=>[]);
  c.down({code:'KeyE'});c.up({code:'KeyE'});
  assert.equal(c.sample().interactPressed,true);assert.equal(c.sample().interactPressed,false);c.dispose();
});
test('a short touch tap between frames is not lost',()=>{
  const c=new InputController(target(),()=>[]);c.setTouch({interact:true});c.setTouch({interact:false});
  assert.equal(c.sample().interactPressed,true);assert.equal(c.sample().interactPressed,false);c.dispose();
});
