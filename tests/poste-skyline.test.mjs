import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFileSync} from 'node:fs';
register('./three-vendor-loader.mjs',import.meta.url);
const {officeSkylinePlan,officeFrontPlan,addOfficeSkyline}=await import('../dist/poste-office.js');
const {insidePolygon}=await import('../dist/world.js');
const {posteTrafficPriority}=await import('../dist/poste-street.js');
const {Group,Box3}=await import('three');
const b=JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/yaounde-world.json',import.meta.url))).buildings.find(b=>b.id==='192838410');
test('roof details sit on the PTT footprint above the parapet',()=>{
 const root=new Group();addOfficeSkyline(root,{...b,h:10.4},officeFrontPlan(b));
 assert.equal(officeSkylinePlan({...b,id:'other'}).length,0);
 assert.ok(root.children.length>0);
 for(const child of root.children){
  assert.ok(insidePolygon(child.position.x,child.position.z,b.points));
  assert.ok(new Box3().setFromObject(child).min.y>10.3);
 }
});
test('Rue 3.007 and the original roundabout share traffic priority, excluding dead ends',()=>{
 const lanes=['688531012','740596758','35811035'].map((road,id)=>({road,id,len:14,p:[-30,-26],q:[-30,-12]}));
 lanes.push({id:3,road:'35811035',p:[55,-100],q:[61,-100],len:6});
 const live=new Set([0,2,3]),focus={x:58,z:-101,office:true};
 assert.deepEqual(posteTrafficPriority(lanes,live,focus).map(l=>l.id),[0,2,3]);
 assert.deepEqual(posteTrafficPriority(lanes,live,{...focus,office:false}).map(l=>l.id),[3]);
});
test('walkers keep the central steps clear and never bridge a blocked strip',async()=>{
 const {officeWalks}=await import('../dist/poste-street.js');
 const front={center:25,total:50,at:s=>({x:s-25,z:0,nx:0,nz:1})};
 const paths=officeWalks(front,{roadSurfaceAt:(x,z)=>z>7,surfaceY:()=>0},(x,z)=>Math.abs(x-15)>1);
 assert.ok(paths.length>=2);
 for(const {a,b} of paths){
  assert.ok(a[1]<7&&b[1]<7);
  assert.ok(Math.abs(a[0])>=8&&Math.abs(b[0])>=8);
  assert.ok((a[0]-15)*(b[0]-15)>0);
 }
});
