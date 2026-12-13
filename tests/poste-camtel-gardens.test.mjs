import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('./three-vendor-loader.mjs',import.meta.url);
const {camtelGardenPlan}=await import('../dist/poste-camtel-gardens.js');
const {onCamtelCourt}=await import('../dist/poste-camtel-court.js');
test('the tower beds and low hedges do not cross the central paving, established access or street',()=>{
 const world={roadSurfaceAt:(x,z)=>z>-75,surfaceAt:(x,z)=>({sidewalk:z>-75.8}),blocked:(x,z)=>x<-143};
 const p=camtelGardenPlan(world,{});
 assert.ok(p.ground.length>150&&p.hedges.length>=10);
 assert.ok(new Set(p.hedges.map(q=>q.run)).size>=2);
 for(const [x,z] of [...p.ground,...p.hedges.map(q=>q.corners)].flat()){
  assert.ok(z<=-75.8&&x>=-143&&!onCamtelCourt(x,z));
 }
 assert.equal(camtelGardenPlan(world,null),null);
});
