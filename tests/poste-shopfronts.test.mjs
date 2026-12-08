import {register} from 'node:module';
import {test} from 'node:test';
import assert from 'node:assert/strict';
register('./three-vendor-loader.mjs',import.meta.url);
const {shopApron,frontageCamera,POSTE_SHOPS}=await import('../dist/poste-shopfronts.js');
const entry={x:0,z:0,nx:1,nz:0};
test('pavement and interaction stay on traversable ground outside the vehicle lane',()=>{
 const world={blocked:(x,z)=>x<.62,roadSurfaceAt:(x,z)=>x>=2.65&&x<=9};
 const r=shopApron(entry,world);
 assert.ok(r.cells.length>12&&r.site);
 assert.deepEqual(r.site,{x:2.5,z:0});
 for(const c of r.cells)for(const p of c.quad)assert.ok(p.x<2.65&&p.x>.62);
 const camera=frontageCamera(world,entry);
 assert.ok(camera.x>9);
 assert.equal(camera.targetX,0);
});
test('fully blocked frontage does not place a floor, interaction or camera',()=>{
 const world={blocked:()=>true,roadSurfaceAt:()=>false};
 assert.deepEqual(shopApron(entry,world),{cells:[],site:null});
 assert.equal(frontageCamera(world,entry),null);
 assert.equal(Object.keys(POSTE_SHOPS).length,2);
});
