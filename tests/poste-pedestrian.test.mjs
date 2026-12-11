import {register} from 'node:module';
import {readFileSync} from 'node:fs';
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

test('the inner white curb and the paved strip stay on the photographed island arc',()=>{
 const data=JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/landscape.json',import.meta.url)));
 const a=data.areas.find(o=>String(o.id)==='221836650');
 const world={roadSegments:[],roadSurfaceAt:(x,z)=>x>48?{id:'35811035',paved:true}:null,blocked:()=>false};
 const p=planPostePedestrian(world,[a]);
 assert.ok(p.islandRim.length>=15);
 assert.ok(p.rimJoins.length>=3);
 assert.ok(p.rimJoins.flatMap(o=>o.band).every(([x,z])=>!world.roadSurfaceAt(x,z)));
 assert.ok(p.islandRim.flatMap(o=>[...o.band,...o.lip]).every(([x,z])=>x>31&&z>-117&&z<-79&&!world.roadSurfaceAt(x,z)));
 for(const {band,lip} of p.islandRim){
  assert.deepEqual(band.slice(2).reverse(),lip.slice(0,2));
  assert.ok(Math.abs(Math.hypot(lip[3][0]-lip[0][0],lip[3][1]-lip[0][1])-.20)<1e-8);
 }
 assert.equal(planPostePedestrian(world,[{...a,id:'221833341'}]).islandRim.length,0);
 assert.equal(planPostePedestrian({...world,roadSurfaceAt:(x,z)=>x>48?{id:'other',paved:true}:null},[a]).islandRim.length,0);
 const reduced=planPostePedestrian(world,[a],[{x:46,z:-96}]);
 assert.ok(reduced.islandRim.length<p.islandRim.length);
 assert.deepEqual(reduced.curbs,p.curbs);
});
