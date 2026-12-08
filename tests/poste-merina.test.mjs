import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {register} from 'node:module';
register('./three-vendor-loader.mjs',import.meta.url);
const {MERINA_ID,merinaPlan,merinaFront,merinaCamera}=await import('../dist/poste-merina.js');
const {insidePolygon,roadWidth,segmentDistance}=await import('../dist/world.js');
const data=JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/yaounde-world.json',import.meta.url)));
const b=data.buildings.find(o=>o.id===MERINA_ID);

test('the opposite hotel keeps its existing footprint and only one photographed elevation is detailed',()=>{
 const p=merinaPlan(b);
 assert.strictEqual(p.points,b.points);
 assert.equal(b.tags.tourism,'hotel');
 assert.ok(p.front>=0&&p.front<b.points.length-1);
 assert.equal(merinaPlan({...b,id:'192839074'}),null);
 assert.equal(merinaPlan({...b,points:[]}),null);
 const el=merinaFront(p.length,p.height),windows=el.filter(o=>o.mat==='glass');
 assert.equal(windows.length,50);
 assert.equal(new Set(windows.map(o=>o.y)).size,5);
 for(const o of el){
  assert.ok(o.x-o.w/2>=0&&o.x+o.w/2<=p.length);
  if(o.mat==='sign')assert.ok(o.y-o.h/2>p.height);
  else assert.ok(o.y-o.h/2>=0&&o.y+o.h/2<=p.height+.001);
 }
});

test('the Mérina camera observes the facade from the roadside and not the carriageway',()=>{
 const roadSegments=data.roads.flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,id:r.id,width:roadWidth(r.tags)})));
 const world={buildings:data.buildings,roadSegments,blocked:(x,z)=>data.buildings.some(b=>insidePolygon(x,z,b.points)),roadSurfaceAt:(x,z)=>roadSegments.some(r=>segmentDistance(x,z,r.a,r.b)<r.width/2)};
 const p=merinaCamera(world);
 assert.ok(p&&p.z<p.targetZ);
 assert.equal(world.blocked(p.x,p.z),false);
 assert.equal(world.roadSurfaceAt(p.x,p.z),false);
 assert.equal(merinaCamera({...world,buildings:[]}),null);
});
