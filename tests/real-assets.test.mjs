import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {register} from 'node:module';
register('./three-vendor-loader.mjs',import.meta.url);
const T=await import('../dist/vendor/three.module.js');
const {GLTFLoader}=await import('../dist/vendor/loaders/GLTFLoader.js');
const {realPerson,realVehicle}=await import('../dist/real-assets.js');
// Actual GLB geometry, skin and animation data. Image decode is substituted in Node.
globalThis.self=globalThis;
globalThis.Image=class {constructor(){this.height=1;queueMicrotask(()=>this.onload?.());}};
globalThis.createImageBitmap=async()=>({width:1024,height:1024,close(){}});
async function load(file){const b=await fs.readFile(new URL('../dist/assets/'+file,import.meta.url));return new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');}
test('original high definition player and optimized characters preserve rig and animation',async()=>{for(const file of ['person-hero.glb','person-animated.glb']){const a=await load(file);const p=realPerson(4,{},a);let count=0;p.g.traverse(o=>{if(o.isSkinnedMesh)count++;});assert.ok(count>0);const b=new T.Box3().setFromObject(p.g);assert.ok(Math.abs(b.min.y)<.001);assert.ok(b.max.y>1.5&&b.max.y<2);p.animate(0,false);p.animate(.08,true);p.g.updateMatrixWorld(true);assert.ok(p.g.children[0].matrixWorld.elements.every(Number.isFinite));}});
test('detailed sedan and motorcycle retain actual triangle meshes and metric ground contact',async()=>{for(const [file,bike] of [['taxi-sedan.glb',false],['motorcycle.glb',true]]){const a=await load(file);for(let i=0;i<5;i++){const o=realVehicle(i,bike,a);const b=new T.Box3().setFromObject(o),s=b.getSize(new T.Vector3());assert.ok(Math.abs(b.min.y)<.001);assert.ok(bike?Math.abs(s.z-2.05)<.001:s.x>=4.2&&s.x<=4.6);let vertices=0;o.traverse(m=>{if(m.isMesh)vertices+=m.geometry.attributes.position.count;});assert.ok(vertices>1000);}}});
test('mapped trees and shrubs replace spherical placeholders in real-asset vegetation path',async()=>{const {addTropicalGroves}=await import('../dist/local-visuals.js');const tree=await load('tree-lod.glb'),shrub=await load('shrub-lod.glb');const world={blocked:(x,z,r)=>Math.abs(x)<20+r,roadSurfaceAt:(x,z)=>Math.abs(z)<12?{}:null,surfaceAt:()=>null,groundY:(x,z)=>x*.02,nearestRoad:()=>({a:[-650,0],b:[650,0]})};const scene=new T.Scene(),areas=[{points:[[-620,-620],[620,-620],[620,-550],[-620,-550],[-620,-620]],tags:{natural:'water'}}];const res=addTropicalGroves(scene,world,areas,[],null,{tree,shrub},[[200,200]]);assert.ok(res.count>100);const cells=new Set(res.placements.map(p=>`${Math.floor(p.x/200)},${Math.floor(p.z/200)}`));assert.ok(cells.size>20);assert.ok(res.placements.every(p=>Math.hypot(p.x-200,p.z-200)>=5.5));let meshes=0;scene.traverse(o=>{if(o.isInstancedMesh){meshes++;assert.notEqual(o.geometry.type,'IcosahedronGeometry');assert.ok(o.instanceMatrix.array.every(Number.isFinite));}});assert.ok(meshes>10);});
test('new imported cars and locally available private women load as actual meshes with normalized contact',async(t)=>{for(const file of ['toyota_corolla_ke80','2008_toyota_corolla_photoscan']){const a=await load('expansion/'+file+'.glb');const g=realVehicle(1,false,a);const b=new T.Box3().setFromObject(g);assert.ok(Math.abs(b.min.y)<.001);assert.ok(b.max.y>0.5&&b.max.y<3);};for(const file of ['realistic-young-black-woman','elderly-woman-character','woman-in-hijab']){try{await fs.access(new URL('../dist/assets/expansion/'+file+'.glb',import.meta.url));}catch(e){if(e.code!=='ENOENT')throw e;t.diagnostic('Private preview not distributed: '+file);continue;}const a=await load('expansion/'+file+'.glb');const p=realPerson(1,{stationary:true},a);const b=new T.Box3().setFromObject(p.g);assert.ok(Math.abs(b.min.y)<.001);assert.ok(b.max.y>1.5);p.animate(0,false);}});

test('published female avatar has working procedural gait and relaxed arms',async()=>{const {rocketboxWalk}=await import('../dist/real-assets.js');const {canonicalBoneName}=await import('../dist/avatar-rig.js');const {expansionLoader}=await import('../dist/expansion-loader.js');const raw=await fs.readFile(new URL('../dist/assets/expansion/Female_Adult_07.glb',import.meta.url));const asset=await (await expansionLoader()).parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');const model=asset.scene;const bones=new Map();model.traverse(b=>{if(b.isBone)bones.set(canonicalBoneName(b.name),b);});const animate=rocketboxWalk(model);assert.equal(typeof animate,'function');animate(0,false);const thigh=bones.get('L Thigh'),rest=thigh.quaternion.clone();for(let i=1;i<=15;i++)animate(i*.05,true);assert.ok(thigh.quaternion.angleTo(rest)>.02,'walking changes thigh rotation');for(const b of bones.values())assert.ok(b.quaternion.toArray().every(Number.isFinite));for(let i=16;i<=60;i++)animate(i*.05,false);assert.ok(thigh.quaternion.angleTo(rest)<.01,'idle restores thigh pose');});

test('stance does not slide more than 15mm on the five playable rigs',async()=>{
 const {rocketboxWalk}=await import('../dist/real-assets.js');
 const {expansionLoader}=await import('../dist/expansion-loader.js');
 const {canonicalBoneName}=await import('../dist/avatar-rig.js');
 for(const [seed,id] of ['Male_Adult_12','Female_Adult_07','Construction_Male_03','Business_Male_05','Male_Child_02'].entries()){
  const raw=await fs.readFile(new URL('../dist/assets/expansion/'+id+'.glb',import.meta.url));
  const {scene:model}=await (await expansionLoader()).parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
  const group=new T.Group();group.add(model);
  const walk=rocketboxWalk(model,seed),feet=[];
  for(const name of ['L Foot','R Foot'])model.traverse(b=>{
   if(b.isBone&&canonicalBoneName(b.name)===name)feet.push(b);
  });
  assert.equal(feet.length,2);
  const anchors=[],samples=[0,0],v=new T.Vector3();
  for(let i=0;i<200;i++){
   const distance=i/60*1.48;
   group.position.z=distance;walk(i/60,true,'walk',1.48);
   const phase=distance/(walk.stepLength*2);
   if(phase<1)continue;
   feet.forEach((foot,j)=>{
    const t=(phase+j*.5)%1,z=foot.getWorldPosition(v).z;
    if(t<.12)anchors[j]=z;
    if(anchors[j]!=null&&t>=.12&&t<.39){
     samples[j]++;
     assert.ok(Math.abs(z-anchors[j])<.015,id+' foot '+j);
    }
   });
  }
  assert.ok(samples.every(n=>n>10));
 }
});

test('moving stock sedan and motorcycle retain every original face and roll only their wheels',async()=>{
 const {attachTrafficWheels,orientTrafficBike,setWheelDistance}=await import('../dist/traffic-visuals.js');
 for(const [file,bike,count] of [['taxi-sedan.glb',false,4],['motorcycle.glb',true,2]]){
  const a=await load(file),vehicle=realVehicle(0,bike,a);
  if(bike)orientTrafficBike(vehicle);
  let shell;vehicle.traverse(o=>{if(o.isMesh)shell=o;});
  const all=shell.geometry.index.count,attribute=shell.geometry.attributes.position;
  const wheels=attachTrafficWheels(vehicle,bike,true);
  assert.equal(wheels.length,count);
  let actual=0;vehicle.traverse(o=>{
   if(o.isMesh&&o.name!=='Jante mobile'){actual+=o.geometry.index.count;assert.equal(o.geometry.attributes.position,attribute);}
  });
  assert.equal(actual,all);
  const original=vehicle.children[0].quaternion.clone(),initial=wheels[0].pivot.quaternion.clone();
  setWheelDistance(wheels,.18);
  const rolling=wheels[0].pivot.quaternion.clone();
  assert.ok(rolling.angleTo(initial)>.16);
  setWheelDistance(wheels,.18);
  assert.ok(rolling.angleTo(wheels[0].pivot.quaternion)<1e-6);
  assert.ok(original.angleTo(vehicle.children[0].quaternion)<1e-6);
  const worldAxis=wheels[0].axis.clone().applyQuaternion(wheels[0].pivot.getWorldQuaternion(new T.Quaternion()));
  assert.ok(worldAxis.distanceTo(new T.Vector3(0,0,1))<.00001);
 }
});

test('the rider straddles the saddle, bends both knees and grips the bars',async()=>{
 const {seatMotorcyclist}=await import('../dist/traffic-visuals.js');
 const asset=await load('person-animated.glb');
 const rig=realPerson(5,{baseOnly:true,height:1.55},asset).g;
 const bones=seatMotorcyclist(rig,5),loc=name=>bones[name].getWorldPosition(new T.Vector3());
 assert.ok(loc('hips').distanceTo(new T.Vector3(-.20,.96,0))<.001);
 for(const side of ['L','R']){
  const z=side==='L'?-1:1;
  assert.ok(loc('hand'+side).distanceTo(new T.Vector3(.35,1.20,.34*z))<.10);
  assert.ok(loc('foot'+side).distanceTo(new T.Vector3(-.24,.46,.207*z))<.009);
  assert.ok(loc('shin'+side).x>loc('foot'+side).x+.12);
 }
});

test('taxi driver is visible close by, and a back seat is occupied only after actual boarding',async()=>{
 const {addCarOccupants}=await import('../dist/traffic-visuals.js');
 const cab=realVehicle(0,false,await load('taxi-sedan.glb'));cab.userData.taxi=true;
 const visuals=addCarOccupants(cab,0,true),root=cab.getObjectByName('Occupants assis');
 const rear=root.children.filter(c=>c.isGroup).at(-1);
 assert.equal(root.visible,false);
 visuals.update(4,false);assert.equal(root.visible,true);assert.equal(rear.visible,false);
 visuals.update(4,true);assert.equal(rear.visible,true);
 visuals.update(46*46,true);assert.equal(root.visible,false);
});
