import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('./three-vendor-loader.mjs',import.meta.url);
const {planCamtelCourt,camtelCourtCamera}=await import('../dist/poste-camtel-court.js');
test('the Camtel tower court keeps planted recesses, pavement edges and traffic free of decorative slabs',()=>{
 const world={roadSurfaceAt:(x,z)=>z>-80,surfaceAt:(x,z)=>({sidewalk:z>-83}),blocked:(x,z)=>x<-135,
  groundY:()=>2,surfaceY:()=>2};
 const p=planCamtelCourt(world,{});
 assert.ok(p.stone.length>800&&p.trim.length>15);
 const points=[...p.stone,...p.trim].flat();
 assert.ok(points.every(([x,z])=>z<=-83&&x>=-135));
 assert.ok(!points.some(([x,z])=>x<-114&&x>-115&&z<-93&&z>-97));
 assert.equal(planCamtelCourt(world,null),null);
 assert.ok(camtelCourtCamera(world,{}));
});
