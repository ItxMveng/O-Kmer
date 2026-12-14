import {register} from 'node:module';
import {test} from 'node:test';
import assert from 'node:assert/strict';
register('./three-vendor-loader.mjs',import.meta.url);
const {planLeclercRail,leclercOutlookCamera}=await import('../dist/poste-leclerc-rail.js');
const world={blocked:()=>false,roadSurfaceAt:(x,z)=>x>20};
const plan={point:(u,v)=>[u,v]};
test('historic railing stays on either side of the central walk',()=>{
 const p=planLeclercRail(world,plan);
 assert.ok(p.panels.length>=7);
 assert.ok(p.panels.every(({start,end})=>[start,end].every(([x,z])=>!world.roadSurfaceAt(x,z)&&Math.abs(z)>=3.6)));
 assert.ok(p.panels.every(({start,end})=>p.blocked((start[0]+end[0])/2,(start[1]+end[1])/2)));
 assert.ok([16,17,18,19,20].every(x=>!p.blocked(x,0)));
 const fewer=planLeclercRail({...world,roadSurfaceAt:(x,z)=>z<0},plan);
 assert.ok(fewer.panels.length>0&&fewer.panels.length<p.panels.length);
 assert.equal(planLeclercRail(world,null),null);
});
test('outlook is taken from inside the garden and looks toward the Poste',()=>{
 const c=leclercOutlookCamera(world,plan);
 assert.ok(c&&c.targetX>c.x&&!world.roadSurfaceAt(c.x,c.z));
});
