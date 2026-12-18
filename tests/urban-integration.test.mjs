import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
register('./three-vendor-loader.mjs',import.meta.url);
const T=await import('../dist/vendor/three.module.js');
const {GLTFLoader}=await import('../dist/vendor/loaders/GLTFLoader.js');
const {buildWorld}=await import('../dist/world.js');
const {createElevationSampler}=await import('../dist/elevation.js');
const {addStreetLife}=await import('../dist/street-life.js');
const {addResidents}=await import('../dist/residents.js');
const {addTropicalGroves}=await import('../dist/local-visuals.js');
const {sectorAt}=await import('../dist/localities.js');
// Browser-independent integration: production Three.js, OSM, elevation, procedural assets,
// but dummy geometry for browser-only imported GLBs and canvas signs.
test('world + commercial activities + residents + greenery share the production spatial index',async()=>{
 const data=JSON.parse(fs.readFileSync(new URL('../dist/data/yaounde-world.json',import.meta.url))),land=JSON.parse(fs.readFileSync(new URL('../dist/data/landscape.json',import.meta.url))),e=createElevationSampler(JSON.parse(fs.readFileSync(new URL('../dist/data/elevation-srtm30m.json',import.meta.url))));
 const scene=new T.Scene(),mat=()=>new T.MeshStandardMaterial({side:T.DoubleSide});const materials={asphalt:mat(),dirt:mat(),walls:[mat(),mat(),mat()],roof:mat(),concrete:mat(),frame:mat(),window:mat(),shutter:mat(),shoulder:mat(),unpaved:mat(),grass:mat(),sidewalk:mat(),roadMark:mat()};
 const world=buildWorld(scene,data,materials,undefined,{elevationAt:e.groundY,extent:e.extent*2,gridSize:(e.size-1)*2+1});world.refZone={spawnPoint:{x:192,z:0}};
 const old=GLTFLoader.prototype.loadAsync,oldDocument=globalThis.document;globalThis.document={createElement(){return {width:0,height:0,getContext(){return {fillRect(){},strokeRect(){},fillText(){}};}};},querySelector(){return {setAttribute(){}};}};
 GLTFLoader.prototype.loadAsync=async function(path){const scene=new T.Group(),size=path.includes('sedan')?[1.7,1.4,4.2]:path.includes('person')?[.5,1.8,.4]:[.5,1,.5];const g=new T.Mesh(new T.BoxGeometry(...size),mat());g.position.y=size[1]/2;scene.add(g);return {scene,animations:[new T.AnimationClip('Walk',1,[]),new T.AnimationClip('Idle',1,[])]};};
 try{
 const life=await addStreetLife(scene,world,materials,[],data.places);assert.ok(life.sites.length>15);assert.ok(life.sites.some(s=>s.type==='grill'));assert.ok(life.sites.some(s=>s.type==='mobile'));assert.ok(life.electricNodes.length>20);assert.ok(life.electricEdges.length>10);
 for(const p of life.electricNodes)assert.equal(world.roadSurfaceAt(p.x,p.z),null);
 for(const p of life.sites)assert.equal(world.roadSurfaceAt(p.x,p.z),null);
 const res=await addResidents(scene,world,[],{x:192,z:0},life);assert.ok(res.cars.length>5);assert.ok(res.motorcycles.length>5);assert.ok(res.people.some(p=>p.stationary));assert.ok(res.people.some(p=>p.procedural));
 assert.ok(res.traffic.agents.length>5,'circulation réelle générée');
 const before=res.traffic.agents.map(a=>a.g.position.clone());
 const camera=new T.Vector3(192,world.surfaceY(192,0),0);
 for(let k=0;k<200;k++)res.update(.05,camera,400,false,480);
 const moving=res.traffic.agents.filter((a,i)=>a.g.position.distanceTo(before[i])>1).length;
 assert.ok(moving>0,'des véhicules doivent réellement avancer');
 for(const a of res.traffic.agents){assert.ok(world.roadSurfaceAt(a.g.position.x,a.g.position.z));assert.ok(!world.blocked(a.g.position.x,a.g.position.z,.85));}
 const frozen=res.traffic.agents.map(a=>a.g.position.clone());res.update(.1,camera,400,true,480);assert.ok(res.traffic.agents.every((a,i)=>a.g.position.equals(frozen[i])));
 console.log('Circulation:',JSON.stringify({lanes:res.traffic.lanes.length,vehicles:res.traffic.agents.length,moved:moving}));
 const plants=addTropicalGroves(scene,world,land.areas,life.sites,materials.grass);assert.ok(plants.count>10);
 res.update(.016,new T.Vector3(192,world.surfaceY(192,0),0),400,false);scene.updateMatrixWorld(true);scene.traverse(o=>{if(o.isMesh){assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite));}});
 const coverage={};const register=(kind,x,z)=>{const district=sectorAt(x,z).name;coverage[district]??={shops:0,poles:0,cars:0,bikes:0,people:0};coverage[district][kind]++;};for(const p of life.sites)register('shops',p.x,p.z);for(const p of life.electricNodes)register('poles',p.x,p.z);for(const p of res.cars)register('cars',p.position.x,p.position.z);for(const p of res.motorcycles)register('bikes',p.position.x,p.position.z);for(const p of res.people)register('people',p.g.position.x,p.g.position.z);console.log('Couverture secteurs:',JSON.stringify(coverage));
 for(const name of ['Mvog-Mbi','Mvog-Atangana-Mballa','Olézoa','Nkolndongo','Montée Zoé'])assert.ok(coverage[name]&&coverage[name].shops>0&&coverage[name].cars>0&&coverage[name].people>0,`${name} sous-peuplé`);
 console.log('Integration réelle OSM (GLB simulés):',JSON.stringify({shops:life.sites.length,poles:life.electricNodes.length,links:life.electricEdges.length,cars:res.cars.length,bikes:res.motorcycles.length,people:res.people.length,groves:plants.count}));
 }finally{GLTFLoader.prototype.loadAsync=old;globalThis.document=oldDocument;}
});

test('surveyed Poste skips synthetic commerce and its assets but retains electrical lines',async()=>{
 const initial=[{id:'test',width:7,a:[-90,0],b:[160,0]}];
 const world={roadSegments:initial,buildings:[],blocked:()=>false,roadSurfaceAt:(_x,z)=>Math.abs(z)<3.5,surfaceY:()=>0};
 const mat=new T.MeshStandardMaterial(),scene=new T.Scene();
 const shouldNotLoad={get then(){throw new Error('unneeded decor should not be fetched');}};
 const life=await addStreetLife(scene,world,{roof:mat},[],[],{genericCommerce:false,detailAssets:shouldNotLoad});
 assert.equal(life.count,0);
 assert.deepEqual(life.sites,[]);
 assert.ok(life.poles>1);
 assert.ok(life.electricEdges.length>0);
});
