import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFileSync} from 'node:fs';
register('./three-vendor-loader.mjs',import.meta.url);
const {leclercPlan,leclercCamera,LECLERC_NODE,addLeclerc}=await import('../dist/poste-leclerc.js');
const T=await import('three');
const data=JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/yaounde-world.json',import.meta.url)));
const plain={roadSurfaceAt:()=>false,blocked:()=>false,surfaceY:()=>.22};
test('obelisk uses its mapped node and does not occupy the adjoining Rue 3.014',()=>{
 const plan=leclercPlan(plain,data.places);
 const place=data.places.find(p=>p.id===LECLERC_NODE);
 assert.deepEqual([plan.x,plan.z],place.point);
 assert.ok(plan.blocked(plan.x,plan.z));assert.ok(!plan.blocked(...plan.point(2.2,0),.35));
 assert.ok(data.roads.find(r=>r.id==='199028554').points.every(q=>!plan.blocked(...q)));
 assert.equal(leclercPlan({...plain,roadSurfaceAt:()=>true},data.places),null);
 assert.equal(leclercPlan(plain,[]),null);
});
test('photo comparison stays framed on the memorial without adding any geometry in before mode',()=>{
 const scene=new T.Scene(),before=addLeclerc(scene,plain,data.places,false);
 assert.equal(scene.children.length,0);
 const after=addLeclerc(scene,plain,data.places);
 assert.ok(scene.children[0].children.length>12);
 assert.deepEqual(leclercCamera(plain,before),leclercCamera(plain,after));
 assert.ok(leclercCamera(plain,after,true).x>after.x);
});
