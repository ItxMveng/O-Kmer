import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {register} from 'node:module';
register('./three-vendor-loader.mjs',import.meta.url);
const T=await import('../dist/vendor/three.module.js');
const {GLTFLoader}=await import('../dist/vendor/loaders/GLTFLoader.js');
const {createInstanceFrustum}=await import('../dist/instance-frustum.js');
const {createDistanceLods,registerDistanceLod}=await import('../dist/distance-lod.js');

test('auto mode draws only in-frustum vegetation copies; photo restores all instance data',()=>{
 const scene=new T.Scene(),group=new T.Group();scene.add(group);group.position.x=5;
 const geo=new T.SphereGeometry(1,32,24),mesh=new T.InstancedMesh(geo,new T.MeshStandardMaterial(),4);
 mesh.userData.staticPlantBatch=true;group.add(mesh);
 [[-5,0,-12],[500,0,-12],[-5,0,-20],[-5,0,20]].forEach((p,i)=>mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(...p)));
 const saved=mesh.instanceMatrix.array.slice(),mask=createInstanceFrustum(scene),camera=new T.PerspectiveCamera(60,1,.1,1000);
 mask.update(camera,true);
 assert.equal(mesh.count,2);
 assert.deepEqual(mesh.instanceMatrix.array.slice(16,32),saved.slice(32,48));
 const version=mesh.instanceMatrix.version;
 mask.update(camera,true);
 assert.equal(mesh.instanceMatrix.version,version);
 group.visible=false;
 camera.rotation.y=Math.PI;mask.update(camera,true);
 group.visible=true;mask.update(camera,true);
 assert.equal(mesh.count,1);
 assert.deepEqual(mesh.instanceMatrix.array.slice(0,16),saved.slice(48,64));
 mask.update(camera,false);
 assert.equal(mesh.count,4);
 assert.deepEqual(mesh.instanceMatrix.array,saved);
});

test('far Auto reduces vehicle and stall triangles, then restores originals before gameplay',async t=>{
 const raw=await fs.readFile(new URL('../dist/data/vehicle-prop-lod.json',import.meta.url));
 t.mock.method(globalThis,'fetch',async()=>new Response(raw));
 globalThis.self=globalThis;globalThis.document={};
 globalThis.Image=class {constructor(){this.height=1;queueMicrotask(()=>this.onload?.());}};
 globalThis.createImageBitmap=async()=>({width:1024,height:1024,close(){}});
 const scene=new T.Scene(),cars=[];
 try{
  for(const name of ['taxi-sedan','motorcycle','plastic-stacking-chair','patio-umbrella']){
   const file=await fs.readFile(new URL('../dist/assets/'+name+'.glb',import.meta.url));
   const obj=await new GLTFLoader().parseAsync(new Uint8Array(file).buffer,'');
   const {scene:car}=await registerDistanceLod(name,obj);
   let mesh;car.traverse(o=>{if(o.isMesh)mesh=o;});
   cars.push({car,mesh,high:mesh.geometry});scene.add(car);
  }
  const camera=new T.PerspectiveCamera(),lods=createDistanceLods(scene);
  for(const {car} of cars)car.position.set(0,0,-10);
  lods.apply(camera,true);
  for(const {mesh,high} of cars)assert.equal(mesh.geometry,high);
  for(const {car} of cars)car.position.set(0,0,-80);
  lods.apply(camera,false);
  for(const {mesh,high} of cars)assert.equal(mesh.geometry,high);
  lods.apply(camera,true);
  for(const {mesh,high} of cars){
   assert.ok(mesh.geometry.index.count<high.index.count*.55);
   assert.equal(mesh.geometry.attributes.position,high.attributes.position);
  }
  lods.restore();
  for(const {mesh,high} of cars)assert.equal(mesh.geometry,high);
 }finally{delete globalThis.document;delete globalThis.Image;delete globalThis.createImageBitmap;delete globalThis.self;}
});
