import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {register} from 'node:module';
import {POSTE_PILOT} from '../dist/poste-pilot.js';
register('./three-vendor-loader.mjs',import.meta.url);
const {officeFrontPlan,officePhotoCamera,officeEntryBays,POSTE_OFFICE_HEIGHT}=await import('../dist/poste-office.js');
const {insidePolygon,roadWidth,segmentDistance}=await import('../dist/world.js');
const d=JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/yaounde-world.json',import.meta.url)));
const b=d.buildings.find(o=>o.id===POSTE_PILOT.postOffice);

test('the PTT front follows the correct post office footprint and faces outward',()=>{
 const p=officeFrontPlan(b);
 assert.ok(p.center>15&&p.total-p.center>15);
 p.lengths.forEach((s,i)=>{const a=p.at(s);assert.ok(Math.hypot(a.x-p.path[i][0],a.z-p.path[i][1])<.0001)});
 for(let s=.5;s<p.total;s+=.5){
  const a=p.at(s);
  assert.ok(!insidePolygon(a.x+a.nx*.15,a.z+a.nz*.15,b.points));
  assert.ok(insidePolygon(a.x-a.nx*.15,a.z-a.nz*.15,b.points));
 }
 assert.ok(POSTE_OFFICE_HEIGHT>9&&POSTE_OFFICE_HEIGHT<12);
 assert.equal(officeFrontPlan({...b,id:'192847164'}),null);
 assert.equal(officeFrontPlan({...b,points:b.points.slice(0,6)}),null);
});

test('the real-photo angle does not put the camera inside a building or in traffic',()=>{
 const r=d.roads.flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,w:roadWidth(r.tags)})));
 const world={
  blocked:(x,z)=>d.buildings.some(b=>insidePolygon(x,z,b.points)),
  roadSurfaceAt:(x,z)=>r.some(r=>segmentDistance(x,z,r.a,r.b)<r.w/2),
 };
 const p=officeFrontPlan(b),camera=officePhotoCamera(world,p);
 assert.ok(camera);
 assert.ok(!world.blocked(camera.x,camera.z)&&!world.roadSurfaceAt(camera.x,camera.z));
 assert.ok((camera.x-p.x)*p.nx+(camera.z-p.z)*p.nz>25);
 assert.equal(officePhotoCamera({...world,blocked:()=>true},p),null);
});

test('two PTT portals flank a solid center and fit within their own facade facets',()=>{
 const p=officeFrontPlan(b),bays=officeEntryBays(p);
 assert.equal(bays.length,2);
 assert.ok(bays[0].center+bays[0].width/2<p.center);
 assert.ok(bays[1].center-bays[1].width/2>p.center);
 for(const bay of bays){
  const n=bay.width/2,L=p.at(bay.center-n),R=p.at(bay.center+n);
  assert.ok(Math.abs(L.nx-R.nx)<1e-8&&Math.abs(L.nz-R.nz)<1e-8);
  assert.ok(bay.height<3.4);
 }
 assert.deepEqual(officeEntryBays(null),[]);
});
