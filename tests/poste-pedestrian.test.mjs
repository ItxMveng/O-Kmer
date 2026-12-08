import {register} from 'node:module';
import {test} from 'node:test';
import assert from 'node:assert/strict';
register('./three-vendor-loader.mjs',import.meta.url);
const {planPostePedestrian,POSTE_ZEBRA,posteZebraCamera}=await import('../dist/poste-pedestrian.js');

test('curb paint follows only the mapped islands and does not spill onto the road',()=>{
 const areas=[{id:'221836650',points:[[0,0],[12,0],[12,8],[0,8],[0,0]]}];
 const world={roadSegments:[],roadSurfaceAt:(x,z)=>z<.4,blocked:()=>false};
 const p=planPostePedestrian(world,areas);
 assert.ok(p.curbs.length>15&&p.curbs.some(z=>z.red));
 for(const c of p.curbs)for(const q of [c.a,c.b,c.c,c.d])assert.ok(!world.roadSurfaceAt(...q));
 assert.equal(p.zebra.length,0);
});
test('rail stays outside traffic and clear of playable stops',()=>{
 const seg={a:[-5,-148],b:[18,-148],id:'35811035',width:8};
 const world={roadSegments:[seg],roadSurfaceAt:(x,z)=>Math.abs(z+148)<4,blocked:()=>false};
 const stop={x:4,z:-152.9};
 const p=planPostePedestrian(world,[],[stop]);
 assert.ok(p.rail.length>3&&p.rail.length<planPostePedestrian(world,[]).rail.length);
 assert.ok(p.rail.every(r=>[r.a,r.b].every(([x,z])=>!world.roadSurfaceAt(x,z)&&Math.hypot(x-stop.x,z-stop.z)>=2.9)));
});
test('the only zebra is at the mapped point and its paint cannot cross to another road',()=>{
 const {x,z,road}=POSTE_ZEBRA,r={a:[x-8,z],b:[x+8,z],width:6,id:road};
 const world={roadSegments:[r],roadSurfaceAt:(a,b)=>Math.abs(b-z)<=3?{id:b<z-1.6?'other':road,paved:true}:null,blocked:()=>false};
 const p=planPostePedestrian(world,[]);
 assert.ok(p.zebra.length>3);
 assert.ok(p.zebra.every(q=>q.every(([a,b])=>world.roadSurfaceAt(a,b)?.id===road)));
 assert.equal(planPostePedestrian({...world,roadSegments:[]},[]).zebra.length,0);
 assert.ok(posteZebraCamera(world));
});
