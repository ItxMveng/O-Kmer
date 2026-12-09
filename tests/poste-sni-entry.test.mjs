import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {register} from 'node:module';
register('./three-vendor-loader.mjs',import.meta.url);
const {planSniEntry,sniEntryCamera,SNI_ACCESS}=await import('../dist/poste-sni-entry.js');
const {insidePolygon,roadWidth,segmentDistance}=await import('../dist/world.js');
const data=JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/yaounde-world.json',import.meta.url)));
const roadSegments=data.roads.flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,id:r.id,width:roadWidth(r.tags)})));
const world={roadSegments,blocked:(x,z)=>data.buildings.some(b=>insidePolygon(x,z,b.points)),roadSurfaceAt:(x,z)=>roadSegments.some(r=>segmentDistance(x,z,r.a,r.b)<r.width/2)};

test('SNI hedge, wall and paving follow the surveyed frontage off the carriageway',()=>{
 const p=planSniEntry(world);
 assert.ok(p.hedge.length>35);
 assert.ok(p.paving.length>15);
 assert.ok(p.walls.some(w=>w.sign));
 for(const q of [...p.hedge.map(h=>h.band),...p.walls.map(h=>h.band),...p.paving])for(const [x,z] of q){
  assert.equal(world.roadSurfaceAt(x,z),false);
  assert.equal(world.blocked(x,z),false);
 }
});
test('retains the open access approach and does not add objects over protected gameplay points',()=>{
 const p=planSniEntry(world), [a,b]=SNI_ACCESS.gap;
 const q=planSniEntry(world,[{x:112,z:-86.3}]);
 assert.ok(q.hedge.length<p.hedge.length);
 assert.ok(roadSegments.some(r=>r.id===SNI_ACCESS.ways[3]&&r.a[0]>a&&r.a[0]<b));
 for(const h of [...p.hedge,...p.walls])for(const [x,z] of h.band)assert.ok(x<=a||x>=b||z<=-90);
 for(const r of roadSegments.filter(r=>r.id===SNI_ACCESS.ways[3])){
  const pts=Array.from({length:11},(_,n)=>[r.a[0]+(r.b[0]-r.a[0])*n/10,r.a[1]+(r.b[1]-r.a[1])*n/10]);
  for(const [x,z] of pts)assert.ok([...p.hedge,...p.walls].every(h=>segmentDistance(x,z,h.a,h.b)>1.05));
 }
});
test('the entrance can be photographed from a mapped roadside',()=>{
 const p=sniEntryCamera(world);
 assert.ok(p);
 assert.equal(world.blocked(p.x,p.z),false);
 assert.equal(world.roadSurfaceAt(p.x,p.z),false);
});

test('the refined entrance reads narrower, with paved parking outside the service lane',()=>{
 const old=planSniEntry(world,[],{refined:false}),p=planSniEntry(world);
 const width=q=>{const [l,r]=q.walls;return Math.hypot(l.b[0]-r.a[0],l.b[1]-r.a[1]);};
 assert.ok(width(p)<width(old)*.72&&width(p)>7);
 assert.equal(old.court.length,0);assert.equal(old.parked.length,0);
 assert.ok(p.court.length>100&&p.parked.length>=8&&p.plants.length>=3);
 assert.ok(p.hedge.some(q=>q.back));
 for(const q of p.court)for(const [x,z] of q){
  assert.equal(world.roadSurfaceAt(x,z),false);assert.equal(world.blocked(x,z),false);
 }
 for(const v of p.parked)for(const a of [-2.23,0,2.23])for(const b of [-1.03,0,1.03]){
  assert.equal(world.roadSurfaceAt(v.x+a,v.z+b),false);
  assert.equal(world.blocked(v.x+a,v.z+b),false);
 }
});

test('the photographic SNI canopy silhouettes stay off mapped lanes and leave the earlier ground plan unchanged',()=>{
 const old=planSniEntry(world,[],{canopy:false}),p=planSniEntry(world);
 assert.deepEqual(old.canopies,[]);
 assert.deepEqual(p.canopies.map(t=>t.kind),['upright','palm','palm','canopy']);
 assert.deepEqual(p.court,old.court);
 assert.deepEqual(p.parked,old.parked);
 for(const t of p.canopies){
  assert.ok(t.size>7&&t.size<17);
  assert.ok(roadSegments.every(r=>segmentDistance(t.x,t.z,r.a,r.b)>r.width/2+1.12));
  assert.equal(world.blocked(t.x,t.z),false);
 }
});

test('SNI reference framing keeps the roofline and sign visible on the 4:3 reference',async()=>{
 const T=await import('../dist/vendor/three.module.js');
 const {sniReferenceCamera,posteFrameFov}=await import('../dist/poste-sni-entry.js');
 const flat={...world,surfaceY:()=>20.73,groundY:()=>20.73};
 const f=sniReferenceCamera(flat);
 assert.ok(f&&!flat.blocked(f.x,f.z)&&!flat.roadSurfaceAt(f.x,f.z));
 assert.equal(sniReferenceCamera({...flat,blocked:()=>true}),null);
 const projected=aspect=>{
  const c=new T.PerspectiveCamera(posteFrameFov(f,aspect),aspect,.08,1200);
  c.position.set(f.x,flat.surfaceY(f.x,f.z)+f.eye,f.z);c.lookAt(f.targetX,flat.groundY(f.targetX,f.targetZ)+f.rise,f.targetZ);c.updateMatrixWorld();
  return [[128.7,70.12,-106.20],[147.55,70.12,-105.63],[190.40,22.25,-76.43]].map(v=>new T.Vector3(...v).project(c));
 };
 const [roofLeft,roofRight,sign]=projected(4/3);
 assert.ok(roofLeft.x<roofRight.x&&roofRight.x<0&&sign.x>.4);
 assert.ok(roofLeft.y>.55&&roofRight.y>.55&&sign.y<-.5);
 for(const aspect of [4/3,16/9,9/16])assert.ok(projected(aspect).every(p=>Math.abs(p.x)<1&&Math.abs(p.y)<1));
});

test('the single SNI street lamp sits clear of road, walkable paving, driveway and protected sites',async()=>{
 const {planSniLamp}=await import('../dist/poste-sni-entry.js');
 const plan=planSniEntry(world);
 const p=planSniLamp(world,plan);
 assert.ok(p&&p.x<160+12&&p.height>9);
 assert.equal(world.roadSurfaceAt(p.x,p.z),false);
 assert.equal(world.blocked(p.x,p.z),false);
 assert.ok(p.x<SNI_ACCESS.gap[0]);
 assert.equal(planSniLamp({...world,surfaceAt:()=>({sidewalk:true})},plan),null);
 assert.equal(planSniLamp(world,plan,[],()=>true),null);
 assert.notDeepEqual(planSniLamp(world,plan,[p]),p);
 assert.equal(planSniLamp({...world,roadSegments:[]},plan),null);
});
