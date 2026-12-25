import test from 'node:test';
import assert from 'node:assert/strict';
import {walkingMotion} from '../dist/gait.js';
import {readFile} from 'node:fs/promises';
import {register} from 'node:module';
register('./three-vendor-loader.mjs',import.meta.url);
const T=await import('../dist/vendor/three.module.js');
const {canonicalBoneName}=await import('../dist/avatar-rig.js');
const {rocketboxWalk}=await import('../dist/real-assets.js');
const {expansionLoader}=await import('../dist/expansion-loader.js');
globalThis.self=globalThis;
globalThis.Image=class {constructor(){this.height=1;queueMicrotask(()=>this.onload?.());}};
globalThis.createImageBitmap=async()=>({width:1024,height:1024,close(){}});
test('starts and stops have short, frame-rate independent easing',()=>{
 const paths=[30,60,120].map(fps=>{
  const v={x:0,z:0};let distance=0;
  for(let i=0;i<fps;i++){
   walkingMotion(v,1.75,0,1/fps);
   distance+=v.dx;
   if(!i)assert.ok(v.dx<1.75/fps*.5);
  }
  let braking=0;
  for(let i=0;i<fps;i++)braking+=walkingMotion(v,0,0,1/fps).dx;
  assert.ok(braking>0&&braking<.08);
  assert.equal(v.x,0);
  return distance+braking;
 });
 assert.ok(Math.max(...paths)-Math.min(...paths)<.005);
});
test('both hands swing behind the shoulder and forward on every playable rig',async()=>{
 for(const id of ['Male_Adult_12','Female_Adult_07','Construction_Male_03','Business_Male_05','Male_Child_02']){
  const raw=await readFile(new URL('../dist/assets/expansion/'+id+'.glb',import.meta.url));
  const {scene}=await (await expansionLoader()).parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
  const bones={};scene.traverse(b=>{if(b.isBone)bones[canonicalBoneName(b.name)]=b;});
  const walk=rocketboxWalk(scene),v=new T.Vector3(),samples=[[],[]];
  for(let i=0;i<150;i++){
   walk(i/60,true);
   if(i<45)continue;
   for(const [j,side] of ['L','R'].entries()){
    samples[j].push(bones[side+' Hand'].getWorldPosition(v).z-bones[side+' UpperArm'].getWorldPosition(v).z);
   }
  }
  for(const s of samples)assert.ok(Math.min(...s)<-.06&&Math.max(...s)>.1,id);
 }
});

const {phonePose}=await import('../dist/phone-pose.js');
test('Lire puis décrocher sans étirer le bras sur les cinq squelettes',async()=>{
 for(const id of ['Male_Adult_12','Female_Adult_07','Construction_Male_03','Business_Male_05','Male_Child_02']){
  const raw=await readFile(new URL('../dist/assets/expansion/'+id+'.glb',import.meta.url));
  const {scene}=await (await expansionLoader()).parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
  const root=new T.Group();root.add(scene);root.rotation.y=.72;
  const bones={};scene.traverse(b=>{if(b.isBone)bones[canonicalBoneName(b.name)]=b;});
  const walk=rocketboxWalk(scene),rig=phonePose(root);
  assert.ok(rig,id);
  const at=name=>bones[name].getWorldPosition(new T.Vector3());
  let time=0;
  const pose=stage=>{for(let i=0;i<32;i++){walk(time+=.04,false);rig.step(stage,.04);}};
  pose(null);
  const length=()=>at('R Forearm').distanceTo(at('R Hand'));
  const forearm=length(),height=at('R Hand').y;
  pose('group');
  assert.ok(rig.phone.visible&&at('R Hand').y>height+.16,id);
  const before=at('Head').distanceTo(at('R Hand'));
  pose('talk');
  assert.ok(at('Head').distanceTo(at('R Hand'))<before,id);
  assert.ok(Math.abs(length()-forearm)<.001,id);
  pose(null);assert.ok(!rig.phone.visible);
  assert.ok(Math.abs(at('R Hand').y-height)<.05,id);
  rig.dispose();assert.equal(rig.phone.parent,null);
 }
});
