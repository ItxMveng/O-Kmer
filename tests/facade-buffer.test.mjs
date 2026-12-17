import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('./three-vendor-loader.mjs',import.meta.url);
const T=await import('../dist/vendor/three.module.js');
const {FacadeBuffer,packFacadeBuffers}=await import('../dist/facade-buffer.js');

test('buffered facade quads match Three positions, normals, UVs and vertex order',()=>{
 const batch=new FacadeBuffer(),reference=[];
 for(let i=0;i<48;i++){
  const w=.08+i*.113,h=.18+i*.149,x=i*.01-16.1,y=4.07+i*.23,z=-14.03+i*2.013,angle=i*Math.PI/19,u=w/3,v=h/3;
  batch.push(w,h,x,y,z,angle,u,v);
  const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv;
  for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*u,uv.getY(k)*v);
  g.rotateY(angle);g.translate(x,y,z);reference.push(g.toNonIndexed());
 }
 const out=batch.geometry();
 const joined=packFacadeBuffers([batch]),expanded=joined.toNonIndexed();
 assert.equal(joined.index.count,out.attributes.position.count);
 assert.equal(joined.attributes.position.count,out.attributes.position.count*2/3);
 for(const key of ['position','normal','uv'])
  assert.deepEqual(expanded.attributes[key].array,out.attributes[key].array);

 for(const key of ['position','normal','uv']){
  const expected=reference.flatMap(g=>Array.from(g.attributes[key].array));
  const values=Array.from(out.attributes[key].array);
  assert.equal(values.length,expected.length);
  assert.ok(values.every((v,i)=>Math.abs(v-expected[i])<1e-8),key);
 }
});

test('buffered facade trims keep exact Three transforms and six-face UVs beside quads',()=>{
 const batch=new FacadeBuffer(),reference=[];
 for(let i=0;i<30;i++){
  const w=.08+i*.113,h=.18+i*.149,d=.07+i*.077,x=i*.01-16.1,y=4.07+i*.23,z=-14.03+i*2.013,angle=i*Math.PI/19;
  batch.box(w,h,d,x,y,z,angle);
  const g=new T.BoxGeometry(w,h,d);
  g.rotateY(angle);g.translate(x,y,z);reference.push(g.toNonIndexed());
  batch.push(w,h,x,y,z,angle);
  reference.push(new T.PlaneGeometry(w,h).rotateY(angle).translate(x,y,z).toNonIndexed());
 }
 const out=batch.geometry();
 const joined=packFacadeBuffers([batch]),expanded=joined.toNonIndexed();
 assert.equal(joined.index.count,out.attributes.position.count);
 assert.equal(joined.attributes.position.count,out.attributes.position.count*2/3);
 for(const key of ['position','normal','uv'])
  assert.deepEqual(expanded.attributes[key].array,out.attributes[key].array);

 for(const key of ['position','normal','uv']){
  const expected=reference.flatMap(g=>Array.from(g.attributes[key].array));
  const values=Array.from(out.attributes[key].array);
  assert.equal(values.length,expected.length);
  assert.ok(values.every((v,i)=>Math.abs(v-expected[i])<1e-8),key);
 }
});

test('several facade chunks pack into one buffer without reserved index values',()=>{
 const first=new FacadeBuffer(),second=new FacadeBuffer();
 first.box(2,3,4,-4,4,0,.4);second.push(1,2,8,2,2,.8);
 const combined=packFacadeBuffers([first,second]),expanded=combined.toNonIndexed();
 for(const key of ['position','normal','uv'])
  assert.deepEqual(Array.from(expanded.attributes[key].array),[...first.geometry().attributes[key].array,...second.geometry().attributes[key].array]);
 assert.equal(combined.attributes.position.data,combined.attributes.normal.data);
 assert.equal(combined.attributes.position.data,combined.attributes.uv.data);
 const large=new FacadeBuffer();for(let i=0;i<16384;i++)large.push(1,1,i,0,0,0);
 const huge=packFacadeBuffers([large]);
 assert.ok(huge.index.array instanceof Uint32Array);
 assert.equal(huge.index.array.at(-2),65535);
});
