import {register} from 'node:module';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
register('./three-vendor-loader.mjs',import.meta.url);
const {POSTE_CATHEDRAL,cathedralPlan,buildPosteCathedral,cathedralCamera}=await import('../dist/poste-cathedral.js');
const {roadWidth,segmentDistance,insidePolygon}=await import('../dist/world.js');
const d=JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/yaounde-world.json',import.meta.url)));
const b=d.buildings.find(o=>o.id===POSTE_CATHEDRAL);

test('the cathedral uses the saved footprint and the south-facing gable',()=>{
 const p=cathedralPlan(b);
 assert.ok(p&&p.W>34&&p.W<36&&p.ridge>23);
 assert.equal(p.roofY(0),p.ridge);
 assert.ok(p.roofY(p.W/2)<5.2);
 for(const [i,[u,v]] of p.outline.entries()){
  const [x,z]=p.toWorld(u,v);
  assert.ok(Math.hypot(x-b.points[i][0],z-b.points[i][1])<1e-8);
  assert.ok(v<.03);
 }
 assert.equal(cathedralPlan({...b,id:'other'}),null);
 assert.equal(cathedralPlan({...b,points:b.points.slice(0,-1)}),null);
 assert.ok(p.toWorld(0,1)[1]>p.front[1]);
 assert.ok(p.pylons.every(([x,z])=>!insidePolygon(x,z,b.points)));
});

test('the mesh is finite and only unoccupied roadside tower bases are retained',()=>{
 const p=cathedralPlan(b),roof=[];
 const allocate=(g)=>{const a=g.getAttribute('position');assert.ok(a.count>=3&&a.array.every(Number.isFinite)&&g.getAttribute('uv').count===a.count);roof.push(a.count);g.dispose();};
 const clear=(x,z)=>z>-240;
 const pylon=buildPosteCathedral(p,6,()=>5,clear,allocate);
 assert.equal(pylon.length,1);assert.equal(pylon[0].z,-234.7);assert.ok(roof.length>100);
 assert.equal(buildPosteCathedral(p,6,()=>5,()=>false,allocate).length,0);
});

test('the cathedral view starts on clear ground south of the entrance',()=>{
 const roadSegments=d.roads.flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,id:r.id,width:roadWidth(r.tags)})));
 const world={buildings:d.buildings,roadSegments,blocked:(x,z)=>d.buildings.some(b=>insidePolygon(x,z,b.points)),roadSurfaceAt:(x,z)=>roadSegments.some(r=>segmentDistance(x,z,r.a,r.b)<r.width/2)};
 const v=cathedralCamera(world);
 assert.ok(v&&v.z>v.targetZ+28);assert.equal(world.blocked(v.x,v.z),false);assert.equal(world.roadSurfaceAt(v.x,v.z),false);
});

test('the shallow rounded porch covers the four existing front pillars',async()=>{
 const {cathedralPorchPlan}=await import('../dist/poste-cathedral.js');
 const p=cathedralPorchPlan(),cent=p.edge[Math.floor(p.edge.length/2)];
 assert.deepEqual(p.columns,[-6.6,-2.2,2.2,6.6]);
 assert.equal(cent[0],0);
 assert.ok(cent[1]>p.edge[0][1]+.9&&p.depth<.40);
 for(const u of p.columns){
  const i=p.edge.findIndex(q=>q[0]>u),a=p.edge[i-1],b=p.edge[i];
  assert.ok(a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0])>=2.49);
 }
});

test('the west retaining wall occupies only the documented edge outside the cathedral, steps and roads',async()=>{
 const {cathedralWestWallPlan,buildCathedralWestWall}=await import('../dist/poste-cathedral.js');
 const roads=d.roads.flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,width:roadWidth(r.tags)})));
 const free=(x,z)=>!d.buildings.some(o=>insidePolygon(x,z,o.points))&&!roads.some(r=>segmentDistance(x,z,r.a,r.b)<r.width/2+.18);
 const {createPosteElevation}=await import('../dist/poste-relief.js');
 const dem=JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/elevation-srtm30m.json',import.meta.url)));
 const p=cathedralWestWallPlan(b,createPosteElevation(dem).groundY,free);
 assert.ok(p&&p.length>20&&p.length<23);
 assert.equal(p.points.length,5);
 assert.equal(cathedralWestWallPlan(b,()=>14,(x,z)=>free(x,z)&&x>15),null);
 assert.equal(cathedralWestWallPlan({...b,id:'other'},()=>14,free),null);
 assert.equal(cathedralWestWallPlan(b,()=>NaN,free),null);
 let objects=0;
 buildCathedralWestWall(p,(g,m,x,z)=>{
  assert.ok(free(x,z));
  assert.ok(g.getAttribute('position').array.every(Number.isFinite));
  assert.equal(g.getAttribute('position').count,g.getAttribute('uv').count);
  objects++;g.dispose();
 });
 assert.equal(objects,7);
});

test('the raised transept roofs are anchored to the two mapped lateral projections',async()=>{
 const {cathedralTransepts}=await import('../dist/poste-cathedral.js');
 const p=cathedralPlan(b),wings=cathedralTransepts(p);
 assert.equal(wings.length,2);
 for(const a of wings){
  assert.ok(a.front< -50&&a.rear> -77&&a.end*a.sign>21);
  assert.ok(p.roofY(a.inner)>a.ridge&&a.ridge<p.ridge);
  assert.ok(a.eave>p.roofY(a.end));
 }
 const result={};
 const allocate=g=>{assert.equal(g.getAttribute('position').count,g.getAttribute('uv').count);g.dispose();};
 const towers=buildPosteCathedral(p,6,()=>5,()=>true,allocate,{transept:true,status:result});
 assert.equal(result.transepts,2);
 assert.equal(towers.length,2);
});
