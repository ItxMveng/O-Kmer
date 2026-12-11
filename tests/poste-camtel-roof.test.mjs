import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {register} from 'node:module';
register('./three-vendor-loader.mjs',import.meta.url);
const {camtelRoofPlan,addCamtelRoof,camtelRoofSigns}=await import('../dist/poste-camtel-roof.js');
const {insidePolygon}=await import('../dist/world-math.js');
const {Group}=await import('three');
const data=JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/yaounde-world.json',import.meta.url)));
test('the reconstructed rooftop silhouette uses only Camtel’s original roof',()=>{
 const tower={...data.buildings.find(b=>b.id==='192838342'),h:43.4,baseY:6};
 const p=camtelRoofPlan([tower]); assert.ok(p);
 assert.equal(p.y,49.4);assert.equal(p.levels.length,6);
 assert.ok(p.levels.at(-1)<p.top);
 assert.ok([-1.45,1.45].every(x=>[-1.45,1.45].every(z=>insidePolygon(p.x+x,p.z+z,tower.points))));
 assert.equal(camtelRoofPlan([]),null);
 assert.equal(camtelRoofPlan([{...tower,h:14}]),null);
 const group=new Group();assert.equal(addCamtelRoof(group,p).levels,6);
 assert.ok(group.children[0].children.length>60);
});

test('two outward-facing Camtel signs stay on the original roof',()=>{
 const tower={...data.buildings.find(b=>b.id==='192838342'),h:43.4,baseY:6};
 const signs=camtelRoofSigns([tower]);
 assert.equal(signs.length,2);
 assert.ok(signs.every(s=>s.y===49.4&&s.height<2&&Math.sin(s.angle)>0));
 assert.ok(signs.every(s=>[-.49,0,.49].every(t=>insidePolygon(
  s.x+t*s.width*Math.cos(s.angle),s.z-t*s.width*Math.sin(s.angle),tower.points
 ))));
 assert.deepEqual(camtelRoofSigns([{...tower,h:14}]),[]);
 assert.deepEqual(camtelRoofSigns([]),[]);
});
