import {register} from 'node:module';
import {test} from 'node:test';
import assert from 'node:assert/strict';
register('./three-vendor-loader.mjs',import.meta.url);
const {planLeclercThreshold,leclercThresholdCamera,LECLERC_THRESHOLD:s}=await import('../dist/poste-leclerc-threshold.js');
const plan={point:(x,z)=>[x,z]};
const w={blocked:()=>false,roadSurfaceAt:()=>null,surfaceY:()=>0,groundY:()=>0};
test('landing adjoins the walk and stops at the documented extent',()=>{
 const p=planLeclercThreshold(w,plan),coords=p.tiles.flat();
 assert.equal(p.tiles.length,280);
 assert.ok(coords.every(([x,z])=>x>=s.start&&x<=s.end&&Math.abs(z)<=s.halfWidth));
 assert.ok(coords.some(([x,z])=>x===s.start&&z===0));
 const c=leclercThresholdCamera(w,plan);assert.ok(c&&c.x<s.start&&c.targetX>s.end);
});
test('landing avoids the road, stairs, pillars and pre-existing sidewalk',()=>{
 const world={...w,roadSurfaceAt:(x,z)=>x>21.5,surfaceAt:(x,z)=>z>2.9?{sidewalk:true}:null,
  surfaceY:(x,z)=>z<-2.9?.25:0,blocked:(x,z)=>Math.hypot(x-20,z)<.22};
 const rail={blocked:(x,z)=>x<19&&z<-.65};
 const p=planLeclercThreshold(world,plan,rail);
 assert.ok(p.tiles.length>100&&p.tiles.length<280);
 assert.ok(p.tiles.flat().every(([x,z])=>!world.roadSurfaceAt(x,z)&&!world.surfaceAt(x,z)&&world.surfaceY(x,z)===0&&!world.blocked(x,z)&&!rail.blocked(x,z)));
});
