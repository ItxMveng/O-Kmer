import {register} from 'node:module';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
register('./three-vendor-loader.mjs',import.meta.url);
const {posteIslandSignPlan,posteIslandSignCamera,POSTE_SIGN_PLATES}=await import('../dist/poste-island-signs.js');
const {inMappedGarden}=await import('../dist/poste-garden.js');
const areas=JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/landscape.json',import.meta.url))).areas;
const island=areas.filter(a=>a.id==='221836650');

test('island sign pair stays off the road and sidewalk and on the correct tip',()=>{
 const world={roadSurfaceAt:(x,z)=>z>-68,surfaceAt:(x,z)=>({sidewalk:z>-71}),blocked:()=>false};
 const p=posteIslandSignPlan(world,areas);
 assert.ok(p&&p.z>=-80&&p.z<=-75);
 for(const [x,z] of [[p.x,p.z],[p.dx,p.dz]])assert.ok(inMappedGarden(x,z,island)&&!world.roadSurfaceAt(x,z)&&!world.surfaceAt(x,z).sidewalk);
 assert.equal(posteIslandSignPlan(world,areas.filter(a=>a.id!=='221836650')),null);
 assert.equal(posteIslandSignPlan({...world,blocked:()=>true},areas),null);
 assert.equal(posteIslandSignPlan({...world,surfaceAt:()=>({sidewalk:true})},areas),null);
 const c=posteIslandSignCamera(world,p);
 assert.ok(c&&!world.roadSurfaceAt(c.x,c.z)&&c.targetX===p.x);
 assert.equal(posteIslandSignCamera({...world,blocked:()=>true},p),null);
 assert.deepEqual(POSTE_SIGN_PLATES.map(a=>[a.label,a.direction]),[['AMBASSADE DE FRANCE',-1],['P. T. T.',-1],['CENTRE COMMERCIAL',1]]);
});

test('two green plaques interleave with the existing three and differ in heading',async()=>{
 const {POSTE_GREEN_PLATES}=await import('../dist/poste-island-signs.js');
 const [town,hall]=POSTE_GREEN_PLATES;
 assert.deepEqual(POSTE_GREEN_PLATES.map(x=>x.label),['MAIRIE','MINISTERE']);
 assert.ok(town.y<POSTE_SIGN_PLATES[1].y&&town.y>POSTE_SIGN_PLATES[2].y);
 assert.ok(hall.y<POSTE_SIGN_PLATES[2].y);
 assert.ok(Math.abs(town.turn-hall.turn)>.3&&town.point&&!hall.point);
 for(const p of POSTE_GREEN_PLATES)assert.ok(p.w/2+.13<1.23);
});
