import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFileSync} from 'node:fs';
register('./three-vendor-loader.mjs',import.meta.url);
const {planCaaApron,caaApronCamera,CAA_BOULEVARD}=await import('../dist/poste-caa-apron.js');
const {insidePolygon,roadWidth,segmentDistance}=await import('../dist/world-math.js');
const d=JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/yaounde-world.json',import.meta.url)));
const roadSegments=d.roads.flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,id:r.id,w:roadWidth(r.tags)/2})));
const roadway=(x,z)=>roadSegments.find(p=>x>=Math.min(p.a[0],p.b[0])-p.w&&x<=Math.max(p.a[0],p.b[0])+p.w
 &&z>=Math.min(p.a[1],p.b[1])-p.w&&z<=Math.max(p.a[1],p.b[1])+p.w&&segmentDistance(x,z,p.a,p.b)<p.w);
const bounds=points=>[Math.min(...points.map(p=>p[0])),Math.max(...points.map(p=>p[0])),Math.min(...points.map(p=>p[1])),Math.max(...points.map(p=>p[1]))];
const buildings=d.buildings.map(b=>({...b,bounds:bounds(b.points)}));
const world={buildings,roadSegments,roadSurfaceAt:roadway,surfaceAt:()=>null,blocked:(x,z)=>buildings.some(b=>{
 const [x0,x1,z0,z1]=b.bounds;
 return x>=x0&&x<=x1&&z>=z0&&z<=z1&&insidePolygon(x,z,b.points);
}),surfaceY:()=>0,groundY:()=>0};
test('CAA apron reaches the approved curb without painting asphalt or footprints',()=>{
 const p=planCaaApron(world);
 assert.ok(p.court.length>200&&p.seam.length>100);
 assert.ok(Math.max(...p.depths)<23&&Math.min(...p.depths)>1.5);
 assert.ok([...p.court,...p.seam].flat().every(([x,z])=>!roadway(x,z)&&!world.blocked(x,z)));
 assert.equal(planCaaApron({...world,buildings:[]}),null);
 const wrong=planCaaApron({...world,roadSurfaceAt:(x,z)=>roadway(x,z)&&({id:'another-street'})});
 assert.equal(wrong.court.length,0);
 assert.ok(roadSegments.some(r=>r.id===CAA_BOULEVARD));
});
test('CAA curb comparison camera is framed from off the road',()=>{
 const p=caaApronCamera(world);
 assert.ok(p&&!roadway(p.x,p.z)&&!world.blocked(p.x,p.z));
 assert.ok(p.targetX<-140&&p.targetZ<-180);
});
test('covered paving continues the forecourt without crossing a column, roadway or the rear wall',()=>{
 const canopy=world.buildings.find(b=>b.id==='886697878');
 const withPosts={...world,blocked:(x,z)=>world.buildings.some(b=>{
  if(b===canopy)return false;
  const [x0,x1,z0,z1]=b.bounds;
  return x>=x0&&x<=x1&&z>=z0&&z<=z1&&insidePolygon(x,z,b.points);
 })||Math.hypot(x+166,z+194)<.32};
 const before=planCaaApron(withPosts),after=planCaaApron(withPosts,{covered:true});
 assert.equal(before.gallery.length,0);
 assert.ok(after.gallery.length>600);
 assert.deepEqual(after.court,before.court);
 for(const [x,z] of after.gallery.flat()){
  assert.ok(!withPosts.blocked(x,z)&&!roadway(x,z));
  assert.ok(insidePolygon(x,z,canopy.points)||(x+181.8)*.66-(z+206.74)*.751>=-.18001);
 }
});
