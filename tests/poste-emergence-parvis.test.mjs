import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFileSync} from 'node:fs';
register('./three-vendor-loader.mjs',import.meta.url);
const {planEmergenceParvis}=await import('../dist/poste-emergence-parvis.js');
const {roadWidth,segmentDistance,insidePolygon}=await import('../dist/world.js');
const data=JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/yaounde-world.json',import.meta.url)));
const nearby=b=>b.points.some(([x,z])=>x>110&&x<230&&z>-70&&z<50);
const roads=data.roads.filter(nearby).flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,buffer:roadWidth(r.tags)/2+1.4})));
const buildings=data.buildings.filter(nearby);
const road=(x,z)=>roads.some(r=>segmentDistance(x,z,r.a,r.b)<r.buffer);
const inside=(x,z)=>buildings.some(b=>insidePolygon(x,z,b.points));
const world={buildings,surfaceAt:road,roadSurfaceAt:road,blocked:inside,
 groundY:()=>0,surfaceY:()=>0};
const area=([[x,z],[a,b],[c,d]])=>Math.abs((a-x)*(d-z)-(b-z)*(c-x))*.5;

test('the Émergence parvis reads as continuous hardscape on the hotel-facing side',()=>{
 const {verge,paving,planted}=planEmergenceParvis(world);
 assert.ok(paving.reduce((total,t)=>total+area(t),0)>700);
 assert.ok(planted.reduce((total,t)=>total+area(t),0)>70);
 for(const triangle of [...verge,...paving,...planted])for(const [x,z] of triangle){
  assert.ok(x>=136&&x<=212&&z>=-48&&z<=29);
  assert.ok(!inside(x,z)&&!road(x,z));
 }
 assert.deepEqual(planEmergenceParvis({...world,buildings:[]}),{verge:[],paving:[],planted:[]});
});

test('the photographed ground finish yields to existing supports and steps',()=>{
 const step=(x,z)=>x>154&&x<181&&z>-29&&z<-12;
 const {verge,paving,planted}=planEmergenceParvis({...world,surfaceY:(x,z)=>step(x,z)?.15:0});
 for(const t of [...verge,...paving,...planted])assert.ok(t.every(p=>!step(...p)));
});

test('the photographed terrace adds mineral finish between the tower and wing only',async()=>{
 const {planEmergenceTerrace}=await import('../dist/poste-emergence-parvis.js');
 const protectedStep=(x,z)=>x>154&&x<181&&z>-29&&z<-12;
 const source={...world,surfaceY:(x,z)=>protectedStep(x,z)?.15:0};
 const plan=planEmergenceTerrace(source);
 assert.ok(plan.reduce((total,t)=>total+area(t),0)>100);
 assert.ok(plan.some(t=>t.some(([x])=>x<139)));
 for(const tri of plan)for(const [x,z] of tri){
  assert.ok(x>=129&&x<=170&&z>=-43&&z<=0);
  assert.ok(!inside(x,z)&&!road(x,z)&&!protectedStep(x,z));
 }
 assert.deepEqual(planEmergenceTerrace({...world,buildings:buildings.filter(b=>b.id!=='192839551')}),[]);
});

test('the Émergence terrace finish uses sparse warm insets on light square tiles',async()=>{
 const {emergenceTerraceTile}=await import('../dist/poste-emergence-parvis.js');
 const tones=Array.from({length:64},(_,i)=>emergenceTerraceTile(i%8,Math.floor(i/8)));
 assert.equal(tones.filter(t=>t==='#a38c75'||t==='#ad9b80').length,4);
 assert.ok(new Set(tones).size>5);
 assert.equal(emergenceTerraceTile(2,1),'#a38c75');
 assert.notEqual(emergenceTerraceTile(1,1),emergenceTerraceTile(2,1));
});

test('the Émergence mosaic follows a visible front curve without entering roads or sidewalks',async()=>{
 const {emergenceMosaicPlan,emergenceMosaicCamera,emergenceMosaicBlocked}=await import('../dist/poste-emergence-parvis.js');
 const clear={...world,blocked:()=>false,roadSurfaceAt:()=>null,surfaceAt:()=>null,surfaceY:(x,z)=>x*.01+z*.01};
 const p=emergenceMosaicPlan(clear);
 assert.equal(p.edge.length,7);
 assert.ok(p.edge.every(e=>Math.hypot(e.x-e.ix,e.z-e.iz)>2));
 assert.ok(p.bottom>Math.max(...p.edge.map(e=>clear.surfaceY(e.x,e.z)))+3);
 assert.equal(emergenceMosaicPlan({...clear,surfaceAt:()=>({sidewalk:true})}),null);
 assert.equal(emergenceMosaicPlan({...clear,roadSurfaceAt:()=>({})}),null);
 assert.equal(emergenceMosaicPlan({...clear,buildings:[]}),null);
 assert.ok(emergenceMosaicCamera(clear,p));
 assert.ok(p.front.every(({x,z})=>emergenceMosaicBlocked(p,x,z)));
 assert.ok(p.edge.every(({x,z})=>!emergenceMosaicBlocked(p,x,z,.2)));
 assert.equal(emergenceMosaicBlocked(null,113,-10),false);
});

test('the Émergence upper ledges stay behind the lower curve and rise independently of gameplay surfaces',async()=>{
 const {emergenceUpperLedges}=await import('../dist/poste-emergence-parvis.js');
 const edge=[{x:0,z:0,ix:2,iz:0},{x:0,z:4,ix:2,iz:4}];
 const [lower,upper]=emergenceUpperLedges({edge,top:10});
 assert.ok(lower.height>10 && upper.height>lower.height);
 for(let i=0;i<edge.length;i++){
  assert.ok(lower.edge[i].outer[0]>edge[i].x);
  assert.ok(upper.edge[i].outer[0]>lower.edge[i].outer[0]);
  for(const tier of [lower,upper])assert.ok(tier.edge[i].inner[0]>tier.edge[i].outer[0]);
 }
 assert.deepEqual(emergenceUpperLedges(null),[]);
});

test('the Émergence street apron stays between boulevard frontage and tower, yielding to roads and obstructions',async()=>{
 const {planEmergenceStreetApron}=await import('../dist/poste-emergence-parvis.js');
 const obstacle=(x,z)=>x>103&&x<105&&z>-18&&z<-12;
 const curb=(x,z)=>x+z<71;
 const source={...world,surfaceAt:curb,roadSurfaceAt:curb,blocked:obstacle};
 const plan=planEmergenceStreetApron(source);
 assert.ok(plan.reduce((total,t)=>total+area(t),0)>90);
 for(const t of plan)for(const [x,z] of t){
  assert.ok(x>=87&&x<119&&z>=-30&&z<4);
  assert.ok(!curb(x,z)&&!obstacle(x,z));
 }
 assert.deepEqual(planEmergenceStreetApron({...source,roadSurfaceAt:()=>true}),[]);
 assert.deepEqual(planEmergenceStreetApron({...source,surfaceY:()=>.1}),[]);
 assert.deepEqual(planEmergenceStreetApron({...source,buildings:[]}),[]);
});

test('the Émergence basin has only a local collision and fails closed on roads or raised terrain',async()=>{
 const {planEmergenceBasin,emergenceBasinBlocks,emergenceBasinCamera}=await import('../dist/poste-emergence-parvis.js');
 const clear={...world,blocked:()=>false,roadSurfaceAt:()=>null,surfaceAt:()=>null};
 const p=planEmergenceBasin(clear);
 assert.ok(p&&p.r<4&&p.top===0);
 assert.ok(emergenceBasinCamera(clear,p));
 assert.ok(emergenceBasinBlocks(p,p.x,p.z));
 assert.ok(!emergenceBasinBlocks(p,p.x+p.r+1,p.z));
 assert.equal(planEmergenceBasin({...clear,surfaceAt:()=>({sidewalk:true})}),null);
 assert.equal(planEmergenceBasin({...clear,blocked:()=>true}),null);
 assert.equal(planEmergenceBasin({...clear,groundY:x=>x>115?2:0,surfaceY:x=>x>115?2:0}),null);
});

test('the Émergence main flight remains a local exterior volume and yields to existing streets',async()=>{
 const {planEmergenceBasin,planEmergenceFlight,emergenceFlightBlocks}=await import('../dist/poste-emergence-parvis.js');
 const clear={...world,blocked:()=>false,roadSurfaceAt:()=>null,surfaceAt:()=>null};
 const basin=planEmergenceBasin(clear),mosaic={top:4.2};
 const p=planEmergenceFlight(clear,mosaic,basin);
 assert.ok(p&&p.checks===165&&p.high>p.low);
 assert.ok(emergenceFlightBlocks(p,...p.point(.5,0)));
 assert.ok(!emergenceFlightBlocks(p,basin.x,basin.z));
 assert.ok(!emergenceFlightBlocks(p,99,-20));
 assert.equal(planEmergenceFlight({...clear,surfaceAt:(x,z)=>x<107&&z>-11},mosaic,basin),null);
 assert.equal(planEmergenceFlight({...clear,roadSurfaceAt:(x,z)=>x<107&&z>-11},mosaic,basin),null);
 assert.equal(planEmergenceFlight({...clear,blocked:()=>true},mosaic,basin),null);
 assert.equal(planEmergenceFlight(clear,mosaic,null),null);
 assert.equal(planEmergenceFlight(clear,{top:8},basin),null);
});

test('the Émergence frontage adds separate walkway and fence runs without covering a road or steps',async()=>{
 const {planEmergenceFrontage,emergenceFrontageBlocks,emergenceFrontageCamera}=await import('../dist/poste-emergence-parvis.js');
 const clear={...world,blocked:(x,z)=>x>101&&x<104&&z>-12&&z<-8,
  roadSurfaceAt:(x,z)=>x-z<106,surfaceAt:(x,z)=>x-z<106};
 const p=planEmergenceFrontage(clear);
 assert.ok(p.fence.length>=3&&p.paving.length>100);
 for(const pts of [...p.fence,...p.paving])for(const [x,z] of pts)assert.ok(!clear.roadSurfaceAt(x,z)&&!clear.blocked(x,z));
 assert.ok(emergenceFrontageBlocks(p,...p.fence[0][0]));
 assert.ok(!emergenceFrontageBlocks(p,85,5));
 assert.ok(emergenceFrontageCamera({...clear,roadSurfaceAt:()=>null}));
 assert.deepEqual(planEmergenceFrontage({...clear,buildings:[]}),{fence:[],paving:[]});
 assert.deepEqual(planEmergenceFrontage({...clear,surfaceAt:()=>true}),{fence:[],paving:[]});
});

test('the Émergence wing hardstand stays on the visible corner and yields to roads and stairs',async()=>{
 const {planEmergenceWingFloor}=await import('../dist/poste-emergence-parvis.js');
 const curb=(x,z)=>z>-32&&x<89, steps=(x,z)=>x>101&&z>-34;
 const w={...world,blocked:steps,roadSurfaceAt:curb,surfaceAt:curb};
 const plan=planEmergenceWingFloor(w);
 assert.ok(plan.reduce((total,t)=>total+area(t),0)>90);
 for(const pts of plan)for(const [x,z] of pts){
  assert.ok(x>=81&&x<=111&&z>=-53&&z<=-27);
  assert.ok(!curb(x,z)&&!steps(x,z));
 }
 assert.deepEqual(planEmergenceWingFloor({...w,surfaceY:()=>.12}),[]);
 assert.deepEqual(planEmergenceWingFloor({...w,buildings:[]}),[]);
});

test('the tower south court only finishes confirmed mineral ground outside roads and footprints',async()=>{
 const {planEmergenceTowerCourt,emergenceTowerCourtCamera}=await import('../dist/poste-emergence-parvis.js');
 const curb=(x,z)=>z>11&&x<119;
 const platform=(x,z)=>x>150&&z>37;
 const source={...world,surfaceAt:curb,surfaceY:(x,z)=>platform(x,z)?.20:0};
 const plan=planEmergenceTowerCourt(source);
 assert.ok(plan.reduce((total,t)=>total+area(t),0)>35);
 for(const t of plan)for(const [x,z] of t){
  assert.ok(x>=115&&x<=158&&z>=13&&z<=44);
  assert.ok(!curb(x,z)&&!road(x,z)&&!inside(x,z)&&!platform(x,z));
 }
 assert.deepEqual(planEmergenceTowerCourt({...source,buildings:[]}),[]);
 assert.equal(emergenceTowerCourtCamera({...source,blocked:()=>true}),null);
 const c=emergenceTowerCourtCamera({...source,blocked:()=>false,roadSurfaceAt:()=>null});
 assert.ok(c?.targetZ>20);
});

test('the static frieze keeps all triangles and shadow reception in one opaque batch per material',async()=>{
 const T=await import('three');
 const {emergenceMosaicPlan,addEmergenceMosaic}=await import('../dist/poste-emergence-parvis.js');
 const saved=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{},set:()=>true})})};
 try{
  const w={...world,blocked:()=>false,roadSurfaceAt:()=>null,surfaceAt:()=>null,surfaceY:(x,z)=>.01*(x+z)};
  const plan=emergenceMosaicPlan(w);
  for(const [upper,batches,vertices] of [[false,4,348],[true,7,876]]){
   const scene=new T.Scene();assert.equal(addEmergenceMosaic(scene,plan,upper),6);
   const children=scene.children[0].children;
   assert.equal(children.length,batches);
   assert.equal(children.reduce((n,m)=>n+m.geometry.attributes.position.count,0),vertices);
   assert.ok(children.every(m=>m.receiveShadow&&!m.material.transparent&&m.geometry.attributes.normal.count===m.geometry.attributes.position.count));
  }
 }finally{if(saved===undefined)delete globalThis.document;else globalThis.document=saved;}
});
