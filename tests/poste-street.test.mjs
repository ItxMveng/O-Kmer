import {register} from 'node:module';
import {test} from 'node:test';
import assert from 'node:assert/strict';
register('./three-vendor-loader.mjs',import.meta.url);
const {planPosteStands,posteTrafficPriority}=await import('../dist/poste-street.js');

test('stalls leave space for the active mission and walking paths remain off the road',()=>{
 const world={blocked:()=>false,roadSurfaceAt:(x,z)=>Math.abs(z+131)<.8&&x>30};
 const protectedSites=[{x:41,z:-66}];
 const stands=planPosteStands(world,protectedSites);
 assert.equal(stands.length,6);
 assert.ok(stands.some(s=>s.routes.length>0));
 for(const s of stands){
  for(const [x,z] of [[s.x,s.z],[s.x+1.85,s.z+1.6],[s.x-1.85,s.z-1.6]])assert.equal(world.roadSurfaceAt(x,z),false);
  assert.ok(Math.hypot(s.x-41,s.z+66)>=5);
  for(const [a,b] of s.routes)for(let i=0;i<=10;i++)assert.equal(world.roadSurfaceAt(a.x+(b.x-a.x)*i/10,a.z+(b.z-a.z)*i/10),false);
 }
});
test('short, viable roundabout arcs are seeded before the normal arterial lanes',()=>{
 const lane=(id,road,p,q)=>({id,road,p,q,len:Math.hypot(p[0]-q[0],p[1]-q[1])});
 const lanes=[lane(0,'river',[0,0],[22,0]),lane(1,'35811035',[18,0],[22,0]),lane(2,'35811035',[0,0],[2,0]),lane(3,'35811035',[1,0],[5,0]),lane(4,'35811035',[200,0],[212,0])];
 const viable=new Set([0,1,2,4]);
 assert.deepEqual(posteTrafficPriority(lanes,viable,{x:0,z:0}).map(l=>l.id),[1,0]);
 assert.deepEqual(posteTrafficPriority(lanes,viable,null),[]);
});
