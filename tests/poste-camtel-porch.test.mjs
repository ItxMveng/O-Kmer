import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {register} from 'node:module';
register('./three-vendor-loader.mjs',import.meta.url);
const {camtelPorchPlan,camtelPorchCamera}=await import('../dist/poste-camtel-porch.js');
const {camtelRoofSigns}=await import('../dist/poste-camtel-roof.js');
const {insidePolygon}=await import('../dist/world-math.js');
const b={...JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/yaounde-world.json',import.meta.url))).buildings.find(b=>b.id==='192838342'),h:43.4,baseY:6};
test('the original Camtel footprint separates the low canopy from the tower above',()=>{
 const p=camtelPorchPlan(b);assert.ok(p);
 assert.ok(p.underside+p.fascia<4);
 assert.ok(p.columns.every(([x,z])=>insidePolygon(x,z,p.porch)&&!insidePolygon(x,z,p.core)));
 const signs=camtelRoofSigns([b],true);
 assert.equal(signs.length,2);
 assert.ok(signs.every(({x,z})=>insidePolygon(x,z,p.core)));
 assert.equal(camtelPorchPlan({...b,id:'missing'}),null);
 assert.equal(camtelPorchCamera({roadSurfaceAt:()=>true,blocked:()=>false},p),null);
 assert.ok(camtelPorchCamera({roadSurfaceAt:()=>false,blocked:()=>false},p));
});

test('the decorative tile cap remains on the existing Camtel entrance platform',async()=>{
 const {camtelThresholdGeometry}=await import('../dist/poste-camtel-porch.js');
 const p=camtelPorchPlan(b),g=camtelThresholdGeometry(p);
 assert.ok(g.index.count>12);
 assert.equal(g.attributes.uv.count,g.attributes.position.count);
 for(let i=0;i<g.attributes.position.count;i++){
  const x=g.attributes.position.getX(i),z=g.attributes.position.getZ(i),y=g.attributes.position.getY(i);
  assert.ok(Math.abs(y-.026)<1e-5);
  assert.ok(p.porch.some(([a,c])=>Math.hypot(x-a,z-c)<.001));
 }
 assert.equal(camtelThresholdGeometry(null),null);
 g.dispose();
});
