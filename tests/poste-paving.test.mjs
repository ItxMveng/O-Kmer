import {register} from 'node:module';
import {test} from 'node:test';
import assert from 'node:assert/strict';
register('./three-vendor-loader.mjs',import.meta.url);
const {planMillPaving,addMillPaving}=await import('../dist/poste-paving.js');
const T=await import('three');
const entry={x:0,z:0,nx:1,nz:0};
test('tiled walkway connects the entrance to the road edge without crossing asphalt',()=>{
 const world={blocked:()=>false,roadSurfaceAt:(x,z)=>x>=6.8,surfaceY:(x,z)=>.15*x};
 const plan=planMillPaving(entry,world);
 assert.ok(plan.cells.length>400);
 assert.ok(Math.max(...plan.extent)>6.2&&Math.max(...plan.extent)<6.8);
 assert.ok(plan.cells.every(c=>c.quad.every(q=>!world.roadSurfaceAt(q.x,q.z))));
 const group=new T.Group(),pavement=addMillPaving(group,world,entry);
 assert.equal(pavement.tiles,plan.cells.length);
 assert.ok(pavement.deck>0);
 assert.equal(group.children.length,1);
 assert.ok(pavement.onPaving(4,0));
 assert.ok(!pavement.onPaving(7,0));
 const p=group.children[0].geometry.getAttribute('position');
 for(let i=0;i<p.count;i++)assert.ok(p.getY(i)-world.surfaceY(p.getX(i),p.getZ(i))<.071);
});
test('a blocked tile stops subsequent pavement in the same column',()=>{
 const world={blocked:(x,z)=>Math.abs(z)<.41&&x>=2.7&&x<=3.3,roadSurfaceAt:()=>false};
 const plan=planMillPaving(entry,world);
 assert.ok(plan.extent[21]<2.7);
 assert.ok(plan.extent[16]>8);
});
