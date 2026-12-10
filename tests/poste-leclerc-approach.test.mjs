import {register} from 'node:module';
import {test} from 'node:test';
import assert from 'node:assert/strict';
register('./three-vendor-loader.mjs',import.meta.url);
const {planLeclercApproach}=await import('../dist/poste-leclerc-approach.js');
const world={blocked:()=>false,roadSurfaceAt:(x,z)=>x>19||Math.abs(z)>7};
const plan={point:(u,v)=>[u,v]};
test('the approach joins the terrace without painting the road or blocking the centre',()=>{
 const p=planLeclercApproach(world,plan);
 assert.ok(p.tiles.length>380&&p.hedges.length>15);
 assert.ok(p.tiles.flat().every(([x,z])=>!world.roadSurfaceAt(x,z)&&Math.abs(z)<=3.21));
 assert.ok(p.tiles.flat().some(([x,z])=>x===9.55&&Math.abs(z)<.1));
 assert.ok(p.tiles.flat().some(([x,z])=>x===18.4&&Math.abs(z)<.1));
 assert.ok([9.6,11,13,16,18].every(x=>!p.blocked(x,0)));
 assert.ok(p.hedges.every(({a,b})=>p.blocked((a[0]+b[0])/2,(a[1]+b[1])/2)));
});
test('paving and foliage respect road, neighbouring objects, and documented rail',()=>{
 const w={...world,blocked:(x,z)=>x<11,roadSurfaceAt:(x,z)=>x>17};
 const r={blocked:(x,z)=>z>2.65};
 const p=planLeclercApproach(w,plan,r);
 assert.ok(p.tiles.length&&p.tiles.flat().every(([x,z])=>!w.blocked(x,z)&&!w.roadSurfaceAt(x,z)&&!r.blocked(x,z)));
 assert.ok(p.hedges.length&&p.hedges.every(h=>[h.a,h.b].every(([x,z])=>z<0&&!w.blocked(x,z)&&!w.roadSurfaceAt(x,z))));
});
