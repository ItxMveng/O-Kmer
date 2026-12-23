import {register} from 'node:module';
import {test} from 'node:test';
import assert from 'node:assert/strict';
register('./three-vendor-loader.mjs',import.meta.url);
const {planPosteGarden,withinPosteGarden,addPosteGarden}=await import('../dist/poste-garden.js');
const T=await import('three');

test('greenery is limited to the island, protects walkways, and uses seeded placement',()=>{
 const world={
  roadSurfaceAt:(x,z)=>x>24,
  surfaceAt:(x,z)=>({sidewalk:z>-60}),
  blocked:(x,z)=>x<-29
 };
 const safeSites=[{x:22,z:-77}];
 const plan=planPosteGarden(world,safeSites);
 assert.deepEqual(plan,planPosteGarden(world,safeSites));
 assert.ok(plan.palms.length>=3&&plan.shrubs.length>=50&&plan.tufts.length>=20);
 for(const p of [...plan.palms,...plan.shrubs,...plan.tufts]){
  assert.ok(withinPosteGarden(p.x,p.z,2));
  assert.equal(world.roadSurfaceAt(p.x,p.z),false);
  assert.equal(world.surfaceAt(p.x,p.z).sidewalk,false);
  assert.ok(Math.hypot(p.x-22,p.z+77)>2);
 }
 assert.equal(withinPosteGarden(50,-85),false);
});
test('shrubs and tufts are batched instead of creating one mesh per plant',()=>{
 const group=new T.Group();
 const world={roadSurfaceAt:()=>false,blocked:()=>false,groundY:()=>0};
 const plan=addPosteGarden(group,world,[],[],false);
 const batches=group.children.filter(c=>c.isInstancedMesh);
 assert.equal(batches.length,2);
 assert.deepEqual(batches.map(b=>b.count),[plan.shrubs.length,plan.tufts.length]);
 assert.equal(plan.palms[0].size,1.38);
});

test('mapped contours take priority over the fallback ellipse',async()=>{
 const {readFileSync}=await import('node:fs');
 const {posteGardenAreas,inMappedGarden}=await import('../dist/poste-garden.js');
 const data=JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/landscape.json',import.meta.url)));
 const areas=posteGardenAreas(data.areas);
 const world={roadSurfaceAt:()=>false,blocked:()=>false,groundY:()=>0};
 const plan=planPosteGarden(world,[],areas);
 assert.equal(areas.length,3);
 assert.ok(plan.shrubs.length>=50&&plan.palms.length>=3);
 assert.ok(plan.palms[0].x>29);
 for(const p of [...plan.palms,...plan.shrubs,...plan.tufts])assert.ok(inMappedGarden(p.x,p.z,areas));
});

test('generic shop footprints stay out of verified Poste lawns across overlapping sectors',async()=>{
 const {readFileSync}=await import('node:fs');
 const {posteGardenAreas,inMappedGarden}=await import('../dist/poste-garden.js');
 const {commerceFootprintClear}=await import('../dist/street-life.js');
 for(const id of ['poste-centrale','axe-est-01','axe-ouest-01','axe-ne-01','axe-no-01']){
  const data=JSON.parse(readFileSync(new URL('../dist/data/sectors/'+id+'/landscape.json',import.meta.url)));
  const areas=posteGardenAreas(data.areas);assert.equal(areas.length,3,id);
  const a=areas[0],excluded=(x,z)=>inMappedGarden(x,z,areas);
  const [x,z]=[0,1].map(n=>a.points.reduce((sum,p)=>sum+p[n],0)/a.points.length);
  const interior=[...a.points.map(([px,pz])=>[(px+x)/2,(pz+z)/2]),[x,z]].find(([px,pz])=>excluded(px,pz));
  assert.ok(interior,id);assert.equal(commerceFootprintClear(...interior,excluded),false,id);
  assert.equal(commerceFootprintClear(600,600,excluded),true,id);
 }
 assert.equal(commerceFootprintClear(3,0,(x,z)=>Math.abs(x)<1&&Math.abs(z)<1),false);
});
