import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {register} from 'node:module';
register('./three-vendor-loader.mjs',import.meta.url);
const {MERINA_ID,merinaPlan,merinaFront,merinaCamera}=await import('../dist/poste-merina.js');
const {insidePolygon,roadWidth,segmentDistance}=await import('../dist/world.js');
const data=JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/yaounde-world.json',import.meta.url)));
const b=data.buildings.find(o=>o.id===MERINA_ID);

test('the opposite hotel keeps its existing footprint and only one photographed elevation is detailed',()=>{
 const p=merinaPlan(b);
 assert.strictEqual(p.points,b.points);
 assert.equal(b.tags.tourism,'hotel');
 assert.ok(p.front>=0&&p.front<b.points.length-1);
 assert.equal(merinaPlan({...b,id:'192839074'}),null);
 assert.equal(merinaPlan({...b,points:[]}),null);
 const el=merinaFront(p.length,p.height),windows=el.filter(o=>o.mat==='glass');
 assert.equal(windows.length,50);
 assert.equal(new Set(windows.map(o=>o.y)).size,5);
 for(const o of el){
  assert.ok(o.x-o.w/2>=0&&o.x+o.w/2<=p.length);
  if(o.mat==='sign')assert.ok(o.y-o.h/2>p.height);
  else assert.ok(o.y-o.h/2>=0&&o.y+o.h/2<=p.height+.001);
 }
});

test('the Mérina camera observes the facade from the roadside and not the carriageway',()=>{
 const roadSegments=data.roads.flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,id:r.id,width:roadWidth(r.tags)})));
 const world={buildings:data.buildings,roadSegments,blocked:(x,z)=>data.buildings.some(b=>insidePolygon(x,z,b.points)),roadSurfaceAt:(x,z)=>roadSegments.some(r=>segmentDistance(x,z,r.a,r.b)<r.width/2)};
 const p=merinaCamera(world);
 assert.ok(p&&p.x<p.targetX);
 assert.equal(world.blocked(p.x,p.z),false);
 assert.equal(world.roadSurfaceAt(p.x,p.z),false);
 assert.equal(merinaCamera({...world,buildings:[]}),null);
});

test('the forecourt keeps a gap towards the photographed entrance and does not pave a public lane',async()=>{
 const {planMerinaApron}=await import('../dist/poste-merina-apron.js');
 const roadSegments=data.roads.flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,id:r.id,width:roadWidth(r.tags)})));
 const world={buildings:data.buildings,roadSegments,surfaceY:()=>0,blocked:(x,z)=>data.buildings.some(b=>insidePolygon(x,z,b.points)),roadSurfaceAt:(x,z)=>roadSegments.some(r=>segmentDistance(x,z,r.a,r.b)<r.width/2)};
 const p=planMerinaApron(world,[],{street:false});
 assert.ok(p.awning&&p.paving.length>=25);
 assert.equal(p.fence.length,2);
 assert.ok(p.gate[1]-p.gate[0]>2.5);
 const gap=p.at((p.gate[0]+p.gate[1])/2,p.fence[0].d);
 assert.ok(p.fence.every(s=>segmentDistance(...gap,s.a,s.b)>1.3));
 for(const [x,z] of [...p.paving.flat(),...p.fence.flatMap(s=>[s.a,s.b]),...p.awning.posts]){
  assert.equal(world.roadSurfaceAt(x,z),false);
  assert.equal(world.blocked(x,z),false);
 }
 const blockedPlan=planMerinaApron({...world,surfaceAt:()=>({sidewalk:true})});
 assert.equal(blockedPlan.awning,null);
 assert.equal(blockedPlan.fence.length,0);
 assert.equal(blockedPlan.paving.length,0);
});

test('the Mérina steps ascend from the clear gate and parking stays on the apron',async()=>{
 const {planMerinaApron}=await import('../dist/poste-merina-apron.js');
 const roadSegments=data.roads.flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,id:r.id,width:roadWidth(r.tags)})));
 const world={buildings:data.buildings,roadSegments,surfaceY:()=>0,blocked:(x,z)=>data.buildings.some(b=>insidePolygon(x,z,b.points)),roadSurfaceAt:(x,z)=>roadSegments.some(r=>segmentDistance(x,z,r.a,r.b)<r.width/2)};
 const p=planMerinaApron(world,[],{street:false});
 assert.equal(p.steps.length,6);
 assert.equal(p.parking.length,2);
 assert.ok(p.steps.every((s,i)=>s.y>(p.steps[i-1]?.y??0)&&s.corners.every(c=>!world.roadSurfaceAt(...c)&&!world.blocked(...c))));
 for(const park of p.parking){
  assert.ok(park.u+park.halfU<p.gate[0]);
  assert.ok(park.d+park.halfD<p.fence[0].d);
 }
 const old=planMerinaApron(world,[],{detail:false,street:false});
 assert.deepEqual(old.steps,[]);
 assert.deepEqual(old.parking,[]);
 assert.equal(old.paving.length,p.paving.length);
});

test('the new curb and link from the Mérina gate stay on the hotel side of the road',async()=>{
 const {planMerinaLink}=await import('../dist/poste-merina-link.js');
 const gate=[19,18], road={id:'204406544',a:[0,0],b:[44,0],width:7};
 const world={roadSegments:[road],roadSurfaceAt:(_x,z)=>Math.abs(z)<3.5,blocked:()=>false};
 const p=planMerinaLink(world,gate,undefined,{street:false});
 assert.ok(p.slabs.length>=6&&p.walk.length>=10);
 assert.deepEqual(p.centers[0],gate);
 assert.ok(p.centers.at(-1)[1]>3.5&&p.centers.at(-1)[1]<6);
 assert.ok([...p.slabs,...p.walk].flat().every(q=>q[1]>3.5));
 assert.equal(planMerinaLink(world,gate,(_x,z)=>z>11||z<9,{street:false}),null);
 assert.equal(planMerinaLink({...world,roadSegments:[{...road,id:'fake'}]},gate,undefined,{street:false}),null);
 assert.equal(planMerinaLink(world,null),null);
});

test('the aerial-checked elevation faces Rue 1.031 and preserves the mapped footprints',()=>{
 const next=merinaPlan(b),old=merinaPlan(b,{street:false});
 assert.strictEqual(next.points,old.points);
 assert.equal(next.height,old.height);
 const r=data.roads.find(o=>o.id==='816266272');
 const gap=p=>Math.min(...r.points.slice(1).map((end,i)=>segmentDistance(...p,r.points[i],end)));
 const mid=p=>[(p.a[0]+p.end[0])/2,(p.a[1]+p.end[1])/2];
 assert.ok(gap(mid(next))<7);
 assert.ok(gap(mid(old))>20);
});

test('the adjusted frontage connects only to the adjoining mapped sidewalk',async()=>{
 const {planMerinaLink}=await import('../dist/poste-merina-link.js');
 const gate=[12,5.4],road={id:'816266272',a:[0,0],b:[30,0],width:6};
 const scenario={roadSegments:[road],roadSurfaceAt:(_x,z)=>Math.abs(z)<3,blocked:()=>false,
  surfaceAt:(_x,z)=>z>=3&&z<4.4?{sidewalk:true,id:road.id}:null};
 const p=planMerinaLink(scenario,gate);
 assert.ok(p); assert.deepEqual(p.centers[0],gate);
 assert.ok(p.walk.length&&p.slabs.length===0);
 assert.ok(p.walk.flat().every(q=>q[1]>=3));
 assert.equal(planMerinaLink({...scenario,surfaceAt:()=>null},gate),null);
});

test('the street-side planting borders the hotel entrance without obstructing its flight',async()=>{
 const {planMerinaApron}=await import('../dist/poste-merina-apron.js');
 const roadSegments=data.roads.flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,id:r.id,width:roadWidth(r.tags)})));
 const world={buildings:data.buildings,roadSegments,surfaceY:()=>0,blocked:(x,z)=>data.buildings.some(b=>insidePolygon(x,z,b.points)),roadSurfaceAt:(x,z)=>roadSegments.some(r=>segmentDistance(x,z,r.a,r.b)<r.width/2)};
 const p=planMerinaApron(world);
 assert.ok(p.beds.length>=3&&p.pots.length>=1);
 assert.ok(p.beds.every(b=>b.u0>p.gate[1]&&b.d<p.fence[1].d));
 assert.ok(p.pots.every(b=>p.steps.every(s=>Math.abs(s.u-b.u)>s.half+.25)));
 const old=planMerinaApron(world,[],{landscaping:false});
 assert.deepEqual(old.beds,[]);
 assert.deepEqual(old.pots,[]);
 assert.deepEqual(old.fence,p.fence);
 assert.deepEqual(old.steps,p.steps);
});

test('the street finish follows the correct sidewalk and does not pave a junction gap',async()=>{
 const {planMerinaCorner}=await import('../dist/poste-merina-corner.js');
 const r={id:'816266272',a:[180,-49],b:[180,-9],width:5,tags:{sidewalk:'left'}};
 const world={roadSegments:[r],roadSurfaceAt:(x,z)=>Math.abs(x-180)<2.5||Math.abs(z+27)<1.9,
  surfaceAt:(x,z)=>x<177.5&&x>=176.15&&Math.abs(z+27)>=1.9?{sidewalk:true,id:r.id}:null};
 const p=planMerinaCorner(world);
 assert.ok(p.strips.length>30);
 assert.equal(p.strips.length,p.curbs.length);
 assert.ok([...p.strips.map(s=>s.poly),...p.curbs].flat().every(q=>world.surfaceAt(...q)?.sidewalk&&!world.roadSurfaceAt(...q)));
 assert.equal(planMerinaCorner({...world,surfaceAt:()=>null}).strips.length,0);
 assert.equal(planMerinaCorner({...world,roadSegments:[{...r,id:'another-street'}]}).strips.length,0);
});

test('the two tour angles approach the hotel from different ends without occupying the road',async()=>{
 const {merinaCornerCamera}=await import('../dist/poste-merina-corner.js');
 const roads=data.roads.flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,id:r.id,width:roadWidth(r.tags)})));
 const world={buildings:data.buildings,roadSegments:roads,blocked:(x,z)=>data.buildings.some(b=>insidePolygon(x,z,b.points)),roadSurfaceAt:(x,z)=>roads.some(r=>segmentDistance(x,z,r.a,r.b)<r.width/2)};
 const a=merinaCornerCamera(world),b=merinaCornerCamera(world,true);
 assert.ok(a&&b&&b.z-a.z>28);
 assert.ok([a,b].every(p=>!world.blocked(p.x,p.z)&&!world.roadSurfaceAt(p.x,p.z)));
 assert.equal(merinaCornerCamera({...world,buildings:[]}),null);
});
