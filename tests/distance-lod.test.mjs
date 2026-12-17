import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFileSync} from 'node:fs';
register('./three-vendor-loader.mjs',import.meta.url);
const T=await import('three');
const {registerDistanceLod,bakeLodGeometry,createDistanceLods}=await import('../dist/distance-lod.js');

function sample(){
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,0,0,1,1,0,0,1,0],3));
 geometry.setIndex([0,1,2,0,2,3]);
 return geometry;
}
function definition(g,valid=true){
 let signature=2166136261;
 for(const v of g.index.array)signature=Math.imul(signature^v,16777619);
 return {vertexCount:4,indexCount:6,signature:valid?signature>>>0:0,data:Buffer.from([0,0,1,0,2,0]).toString('base64')};
}

test('plant LOD is optional, preserves near instances, and restores normal geometry',async()=>{
 const src=sample(),wrong=sample();wrong.setIndex([2,1,0,0,2,3]);
 const sourceRoot=new T.Group();
 const mat=new T.MeshBasicMaterial();
 sourceRoot.add(new T.Mesh(src,mat),new T.Mesh(wrong,mat));
 const prevFetch=globalThis.fetch;
 globalThis.document={};
 globalThis.fetch=async()=>({ok:true,json:async()=>({'tree-lod':[definition(src),definition(wrong,false)]})});
 try{await registerDistanceLod('tree-lod',{scene:sourceRoot});}
 finally{delete globalThis.document;globalThis.fetch=prevFetch;}
 const translation=new T.Matrix4().makeTranslation(3,0,0);
 const high=bakeLodGeometry(src,translation),invalid=bakeLodGeometry(wrong,translation);
 const root=new T.Group(),mesh=new T.InstancedMesh(high,mat,2),unmatched=new T.Mesh(invalid,mat),cam=new T.PerspectiveCamera();
 mesh.setMatrixAt(0,new T.Matrix4().makeTranslation(0,0,0));
 mesh.setMatrixAt(1,new T.Matrix4().makeTranslation(70,0,0));
 mesh.computeBoundingSphere();root.add(mesh,unmatched);
 const lods=createDistanceLods(root);
 cam.position.set(6,0,0);
 lods.apply(cam,true);
 assert.equal(mesh.geometry,high,'near plant protects the whole batch');
 cam.position.set(200,0,0);
 lods.apply(cam,false);
 assert.equal(mesh.geometry,high,'manual or photo passes never switch');
 lods.apply(cam,true);
 const low=mesh.geometry;
 assert.notEqual(low,high);assert.equal(low.index.count,3);
 assert.equal(low.attributes.position,high.attributes.position);
 assert.equal(high.attributes.position.getX(0),3);
 assert.equal(unmatched.geometry,invalid,'signature mismatch falls back to original');
 lods.restore();assert.equal(mesh.geometry,high);assert.equal(mesh.count,2);
 lods.apply(cam,true);
 let disposed=0;low.addEventListener('dispose',()=>disposed++);
 lods.dispose();assert.equal(disposed,1);assert.equal(mesh.geometry,high);
});

test('vegetation index manifests are bounded and narrower than the source',()=>{
 const data=JSON.parse(readFileSync(new URL('../dist/data/vehicle-prop-lod.json',import.meta.url)));
 for(const name of ['tree-lod','shrub-lod']){
  for(const entry of [data[name]].flat()){
   const bytes=Buffer.from(entry.data,'base64');
   assert.ok(bytes.length>0&&bytes.length<entry.indexCount*2&&bytes.length%6===0);
   assert.ok(entry.error<=.019);
   for(let i=0;i<bytes.length;i+=2)assert.ok(bytes.readUInt16LE(i)<entry.vertexCount);
  }
 }
});

test('distant Corolla glass skips transmission only in the minimum render pass',()=>{
 const root=new T.Group(),car=new T.Group(),other=new T.Group(),cam=new T.PerspectiveCamera();
 car.userData.assetId='toyota_corolla_ke80';other.userData.assetId='another-model';
 const material=new T.MeshPhysicalMaterial({transmission:1,transparent:true,opacity:.25,depthWrite:false});
 const glass=new T.Mesh(sample(),material),unrelated=new T.Mesh(sample(),material),second=new T.Mesh(sample(),material);
 car.add(glass,second);other.add(unrelated);root.add(car,other);
 car.position.z=70;
 const lod=createDistanceLods(root);
 lod.apply(cam,false);assert.equal(glass.material,material);
 cam.position.z=30;
 lod.apply(cam,true);assert.equal(glass.material,material);
 cam.position.z=0;
 lod.apply(cam,true);
 const fallback=glass.material;
 assert.notEqual(fallback,material);
 assert.equal(fallback.transmission,0);
 assert.equal(fallback.transparent,true);
 assert.equal(fallback.depthWrite,false);
 assert.equal(second.material,fallback);
 assert.equal(unrelated.material,material);
 lod.restore();assert.equal(glass.material,material);
 car.visible=false;lod.apply(cam,true);assert.equal(glass.material,material);
 car.visible=true;lod.apply(cam,true);
 let disposed=0;fallback.addEventListener('dispose',()=>disposed++);
 lod.dispose();assert.equal(disposed,1);assert.equal(glass.material,material);
});
