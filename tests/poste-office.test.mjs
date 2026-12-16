import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {register} from 'node:module';
import {POSTE_PILOT} from '../dist/poste-pilot.js';
register('./three-vendor-loader.mjs',import.meta.url);
const {officeFrontPlan,officePhotoCamera,officeEntryBays,officeCanopyPiers,POSTE_OFFICE_HEIGHT}=await import('../dist/poste-office.js');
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

test('the four PTT canopy posts retain their axes and leave the entrance gap open',()=>{
 const p=officeFrontPlan(b),piers=officeCanopyPiers(p);
 assert.equal(piers.length,4);
 for(const [i,pier] of piers.entries()){
  const dx=pier.x-p.x,dz=pier.z-p.z;
  assert.ok(Math.abs(dx*p.nx+dz*p.nz-1.20)<1e-8);
  assert.ok(Math.abs(dx*(-p.nz)+dz*p.nx-[-5.45,-1.82,1.82,5.45][i])<1e-8);
  assert.ok(pier.radius<.25&&pier.baseHeight<pier.height);
 }
 assert.ok(Math.hypot(piers[1].x-piers[2].x,piers[1].z-piers[2].z)-.5>3);
 assert.deepEqual(officeCanopyPiers(null),[]);
});

test('the two short PTT perron rails leave the full stair width and yield to occupied space',async()=>{
 const {officePerronRails,buildOfficePerronRails}=await import('../dist/poste-office.js');
 const p=officeFrontPlan(b);
 const runs=officePerronRails(p,()=>1,()=>true);
 assert.equal(runs.length,2);
 for(const posts of runs)assert.ok(posts.every(([x,y,z])=>
  Math.abs((x-p.x)*(-p.nz)+(z-p.z)*p.nx)>5.85&&y===1.04));
 assert.deepEqual(officePerronRails(p,()=>1,()=>false),[]);
 let count=0;
 buildOfficePerronRails(runs,g=>{assert.equal(g.getAttribute('position').count,g.getAttribute('uv').count);count++;g.dispose();});
 assert.equal(count,42);
});

test('the Émergence-side portico stays on one facet and puts the blue posts in front of the grille',async()=>{
 const {officeWestGallery}=await import('../dist/poste-office.js');
 const p=officeFrontPlan(b),g=officeWestGallery(p);
 assert.ok(g.a>0&&g.e<p.lengths[1]&&g.e<p.center-12);
 assert.ok(g.floor>4.5&&g.ceiling<POSTE_OFFICE_HEIGHT&&g.projection<1.2);
 assert.equal(g.posts.length,4);
 assert.ok(g.posts.every(s=>s>g.a&&s<g.e));
 assert.ok(g.gate-g.gateWidth/2>g.a&&g.gate+g.gateWidth/2<g.e);
 assert.equal(officeWestGallery(null),null);
});

test('both traced hipped roofs sit above the PTT footprint with ridges inside each wing', async()=>{
 const {officeRoofWings}=await import('../dist/poste-office.js');
 const roofs=officeRoofWings(b);
 assert.equal(roofs.length,2);
 for(const {corners,ridge,rise} of roofs){
  assert.ok(rise>1&&rise<2);
  assert.ok(corners.every(([x,z])=>insidePolygon(x,z,b.points)));
  const loop=[...corners,corners[0]];
  assert.ok(ridge.every(([x,z])=>insidePolygon(x,z,loop)));
 }
 assert.deepEqual(officeRoofWings({...b,id:'0'}),[]);
});

test('PTT east fixtures stay clear of both doors and occupy distinct parts of the frontage',async()=>{
 const {officeEastFixtures}=await import('../dist/poste-office.js');
 const p=officeFrontPlan(b),{vent,plate}=officeEastFixtures(p);
 assert.ok(vent.s-vent.w/2>Math.max(...officeEntryBays(p).map(v=>v.center+v.width/2)));
 assert.ok(vent.s+vent.w/2<plate.s-plate.w/2);
 assert.ok(plate.s+plate.w/2<p.total);
 for(const f of [vent,plate])assert.ok(f.y-f.h/2>4.65&&f.y+f.h/2<POSTE_OFFICE_HEIGHT);
 assert.equal(officeEastFixtures(null),null);
});

test('PTT facade batches keep every box transform, material and shadow flag',async()=>{
 const T=await import('three');
 const {addOfficeFront}=await import('../dist/poste-office.js');
 const prev=globalThis.document,gradient={addColorStop(){}};
 globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{
  get(_t,key){return key==='createLinearGradient'?()=>gradient:()=>{}},
 })})};
 try{
  const building={...b,baseY:2,h:10.4,foundation:{depth:1}};
  for(const options of [{},{doubleEntry:false,tiledCanopy:false,westGallery:false,roofWings:false,eastFixtures:false,skyline:false}]){
   const render=batchBoxes=>addOfficeFront(new T.Group(),building,officeFrontPlan(building),{...options,batchBoxes});
   const before=render(false),after=render(true);
   const descriptors=root=>{
    const m=new T.Matrix4(),parts=[];
    root.traverse(o=>{
     if(o.geometry?.type!=='BoxGeometry')return;
     const key=[o.material.color.getHexString(),o.material.roughness,o.material.side,!!o.material.map,o.castShadow,o.receiveShadow];
     for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
      if(o.isInstancedMesh)o.getMatrixAt(i,m);else {o.updateMatrix();m.copy(o.matrix);}
      parts.push(JSON.stringify([...key,...m.elements.map(x=>Math.fround(x))]));
     }
    });
    return parts.sort();
   };
   assert.deepEqual(descriptors(before),descriptors(after));
   assert.ok(after.children.length<=before.children.length*.64, before.children.length+' -> '+after.children.length);
   const decals=root=>root.children.filter(o=>o.material?.transparent||o.material?.alphaTest).map(o=>[o.geometry.attributes.position.count,o.material.alphaTest,o.material.transparent]);
   assert.deepEqual(decals(after),decals(before));
  }
 }finally{if(prev===undefined)delete globalThis.document;else globalThis.document=prev;}
});
