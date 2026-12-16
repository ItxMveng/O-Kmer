import {test} from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFileSync} from 'node:fs';
import {westShops,cleanName,localWestNames} from '../dist/west-places.js';
import {sectorRoute} from '../dist/north-route.js';
import {createBuildingCollider} from '../dist/world-math.js';
register('./three-vendor-loader.mjs',import.meta.url);
const {melenCanopy,melenShop,alongWest,roadSide}=await import('../dist/west-road.js');
const read=f=>JSON.parse(readFileSync('dist/data/'+f+'.json'));
const west=read('axe-ouest');
const data=id=>read('sectors/'+id+'/yaounde-world');
test('each western sector has roadside coverage on both sides',()=>{
 for(const {id} of west.stops.slice(1)){
  const w=data(id),route=sectorRoute(west,id,w.origin);
  const pts=w.buildings.map(b=>b.points[0]);
  const selected=alongWest(pts,route,p=>p,24);
  const sides=new Set(selected.map(([x,z])=>roadSide(route,x,z).side));
  assert.equal(sides.size,2,id);
 }
});
test('Melen canopy leaves space on either side of pump islands in both tiles',()=>{
 for(const id of ['axe-ouest-05','axe-ouest-06']){
  const w=data(id),b=w.buildings.find(o=>o.id==='410258797'),islands=[];
  const solid=o=>islands.push({...o,minX:-650,maxX:650,minZ:-650,maxZ:650});
  const add=g=>assert.ok(g.attributes.position.array.every(Number.isFinite));
  melenCanopy(b,()=>0,add,solid);
  melenShop({...w.buildings.find(o=>o.id==='609952992'),baseY:1.75},add);
  assert.equal(islands.length,2);
  const mid=b.points[0].map((v,i)=>(v+b.points[2][i])/2);
  const blocked=createBuildingCollider(new Map([['0,0',islands],['0,-1',islands]]),1000);
  assert.ok(!blocked(...mid));
  for(const p of islands)assert.ok(blocked(...p.points[0]));
  assert.ok(localWestNames(w.places).some(p=>p.name==='Melen'));
 }
});
test('commercial labels require a unique shop and a unique footprint',()=>{
 assert.equal(cleanName('P\u00c3\u0089LICAN'),'PÉLICAN');
 const footprint={tags:{building:'yes'},points:[[0,0],[0,2],[2,2],[2,0],[0,0]]};
 const shop={id:'node-4',point:[1,1],tags:{name:'A',shop:'bakery'}};
 assert.equal(westShops({buildings:[footprint],places:[shop,{...shop,id:'node-5'}]}),0);
 assert.equal(westShops({buildings:[footprint,{...footprint}],places:[shop]}),0);
 assert.equal(westShops({buildings:[footprint],places:[shop]}),1);
 assert.equal(footprint.tags.name,'A');
});
test('Les tribunes laissent les voies de service libres dans les trois secteurs',async()=>{
 const {addOmnisports}=await import('../dist/omnisports.js');
 const {Group}=await import('three');
 for(const id of ['axe-ne-05','axe-ne-06','axe-ne-07']){
  const w=data(id),world={surfaceY:()=>0,blocked:()=>false};
  const mesh=addOmnisports(new Group(),world,w.places);
  assert.ok(mesh.count>1000);
  assert.ok(world.blocked(mesh.position.x,mesh.position.z));
  for(const r of w.roads)for(const p of r.points)assert.ok(!world.blocked(...p,2),id+' '+r.id);
 }
});
for(const axis of ['so','ne','no','se'])test('Sélection des deux rives '+axis,()=>{
 const route=read('axe-'+axis);
 for(const {id} of route.stops.slice(1)){
  const w=data(id),r=sectorRoute(route,id,w.origin);
  const pts=w.buildings.flatMap(b=>b.points);
  const selected=alongWest(pts,r,p=>p,24);
  assert.equal(new Set(selected.map(([x,z])=>roadSide(r,x,z).side)).size,2,id);
 }
});
