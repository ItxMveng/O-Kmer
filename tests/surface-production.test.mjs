import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
register('./three-vendor-loader.mjs',import.meta.url);
const T=await import('../dist/vendor/three.module.js');
import {createElevationSampler} from '../dist/elevation.js';
import {roadStrip,terrainPieces,cross,createSurfaceIndex,foundationForFootprint,partitionSurfaces,clipConvex} from '../dist/surface-geometry.js';
const {buildWorld}=await import('../dist/world.js');
const sampler=createElevationSampler({extent:50,size:3,baseElevation:0,grid:[[0,1,3],[2,8,2],[4,2,6]]});
test('terrain sampler equals rendered triangle height, including diagonal',()=>{
 const g=new T.PlaneGeometry(100,100,2,2);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,sampler.groundY(p.getX(i),p.getZ(i)));g.computeVertexNormals();const mesh=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}));mesh.updateMatrixWorld();
 for(let x=-49;x<50;x+=7)for(let z=-49;z<50;z+=9){const ray=new T.Raycaster(new T.Vector3(x,100,z),new T.Vector3(0,-1,0));const h=ray.intersectObject(mesh)[0].point.y;assert.ok(Math.abs(h-sampler.groundY(x,z))<1e-5);}
});
test('straight strip keeps exact width, upward faces, and clips without changing area',()=>{
 const s=roadStrip([[-40,0],[0,0],[40,0]],6);assert.equal(s.left[1][1]-s.right[1][1],6);
 const area=t=>Math.abs(cross(...t))/2;let sum=0;for(const t of s.triangles){assert.ok(cross(...t)<0);for(const q of terrainPieces(t,50,3))sum+=area(q);}assert.ok(Math.abs(sum-480)<1e-5);
});
test('paved surface wins over unpaved in a crossing',()=>{const t=[[0,0],[0,10],[10,0]],lookup=createSurfaceIndex([{triangle:t,offset:.035},{triangle:t,offset:.075}]);assert.equal(lookup(2,2).offset,.075);assert.equal(lookup(9,9),null);});
test('foundation extends from below minimum to above maximum',()=>{const f=foundationForFootprint(2,8);assert.ok(f.baseY>8);assert.ok(f.baseY-f.depth<2);});
const mat=()=>new T.MeshStandardMaterial({side:T.DoubleSide});
const materials={asphalt:mat(),dirt:mat(),walls:[mat()],roof:mat(),concrete:mat(),frame:mat(),window:mat(),shutter:mat()};
test('production road meshes share the support height used by actors',()=>{
 const scene=new T.Scene(),data={roads:[{id:'a',tags:{highway:'secondary',surface:'asphalt'},points:[[-45,-20],[0,-10],[45,20]]}],buildings:[]};
 const w=buildWorld(scene,data,materials,undefined,{elevationAt:sampler.groundY,extent:50,gridSize:3});scene.updateMatrixWorld(true);
 for(const mesh of scene.children.flatMap(g=>g.children).filter(m=>m.material===materials.asphalt)){const p=mesh.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);assert.ok(Math.abs(p.getY(i)-sampler.groundY(x,z)-.075)<1e-5);}}
 for(const [x,z] of [[-25,-15],[0,-10],[25,7]]){const hit=new T.Raycaster(new T.Vector3(x,100,z),new T.Vector3(0,-1,0)).intersectObjects(scene.children,true)[0];assert.ok(hit);assert.ok(Math.abs(hit.point.y-w.surfaceY(x,z))<1e-5);}
});
test('production full OSM world builds finite geometry and foundations with real data',()=>{
 const data=JSON.parse(fs.readFileSync(new URL('../dist/data/yaounde-world.json',import.meta.url)));const e=createElevationSampler(JSON.parse(fs.readFileSync(new URL('../dist/data/elevation-srtm30m.json',import.meta.url))));const scene=new T.Scene();
 const w=buildWorld(scene,data,materials,undefined,{elevationAt:e.groundY,extent:1300,gridSize:49});assert.equal(w.buildings.length,data.buildings.length);let vertices=0;
 scene.traverse(o=>{if(!o.isMesh)return;const a=o.geometry.attributes.position.array;vertices+=a.length/3;assert.ok(a.every(Number.isFinite));});assert.ok(vertices>100000);
 for(const b of w.buildings)for(const [x,z] of b.points)assert.ok(b.baseY>=e.groundY(x,z)-1e-6);
 console.log('Production geometry:',w.buildings.length,'buildings;',w.roadSegments.length,'road segments;',vertices,'vertices');
});

test('polygon partition keeps the exact union with no positive-area overlap',()=>{
 const paved=roadStrip([[-12,0],[12,0]],6).triangles.map(triangle=>({triangle,offset:.075,paved:true}));
 const dirt=roadStrip([[0,-12],[0,12]],4).triangles.map(triangle=>({triangle,offset:.035,paved:false}));
 const out=partitionSurfaces([...paved,...dirt]);
 const area=p=>Math.abs(p.reduce((a,v,i)=>a+v[0]*p[(i+1)%p.length][1]-v[1]*p[(i+1)%p.length][0],0))/2;
 assert.ok(Math.abs(out.reduce((s,e)=>s+area(e.triangle),0)-(24*6+24*4-6*4))<1e-5);
 for(let i=0;i<out.length;i++)for(let j=i+1;j<out.length;j++)assert.ok(area(clipConvex(out[i].triangle,out[j].triangle))<1e-6);
 const lookup=createSurfaceIndex(out);assert.equal(lookup(0,0).paved,true);assert.equal(lookup(0,10).paved,false);
});
test('unreliable road widths use lanes or one-way class, not an 18m cap',async()=>{
 const {roadWidth}=await import('../dist/world-math.js');
 assert.equal(roadWidth({highway:'trunk',width:'1206.58097508',oneway:'yes'}),6.8);
 assert.ok(Math.abs(roadWidth({highway:'primary',width:'1581.57926083',lanes:'2'})-6.6)<1e-8);
 assert.equal(roadWidth({highway:'secondary',width:'7.5 m'}),7.5);
});

test('mapped footprint excludes a carriageway where sources overlap',()=>{
 const scene=new T.Scene(),data={roads:[{id:'a',tags:{highway:'secondary',surface:'asphalt',width:'6'},points:[[-20,0],[20,0]]}],buildings:[{id:'1',tags:{height:'3.2'},points:[[-2,-2],[2,-2],[2,2],[-2,2],[-2,-2]]}]};
 const w=buildWorld(scene,data,materials,undefined,{elevationAt:()=>0,extent:50,gridSize:3});assert.equal(w.roadSurfaceAt(0,0),null);assert.ok(w.roadSurfaceAt(6,0));assert.equal(w.diagnostics.roadBuildingOverlapRemovedM2,16);
});

test('generated access stair landing matches the real rendered support',()=>{
 const scene=new T.Scene(),data={roads:[{id:'a',tags:{highway:'residential',surface:'asphalt',width:'4'},points:[[-30,-14],[30,-14]]}],buildings:[{id:'2',tags:{height:'3.2'},points:[[-5,-5],[5,-5],[5,5],[-5,5],[-5,-5]]}]};
 const w=buildWorld(scene,data,materials,undefined,{elevationAt:(x,z)=>z*.15,extent:50,gridSize:3});const b=w.buildings[0];assert.ok(w.diagnostics.stairTreads>0);const x=b.entry.x+b.entry.nx*.35,z=b.entry.z+b.entry.nz*.35;assert.ok(Math.abs(w.surfaceY(x,z)-b.baseY)<1e-6);scene.updateMatrixWorld(true);const hit=new T.Raycaster(new T.Vector3(x,100,z),new T.Vector3(0,-1,0)).intersectObjects(scene.children,true)[0];assert.ok(hit);assert.ok(Math.abs(hit.point.y-w.surfaceY(x,z))<1e-5);
});

test('SNI walks are on the sidewalks built from the production street data',async()=>{
 const {sniWalkStarts,isSniCarriageway}=await import('../dist/poste-sni-street.js');
 const data=JSON.parse(fs.readFileSync(new URL('../dist/data/sectors/poste-centrale/yaounde-world.json',import.meta.url)));
 const center=[168,-69];
 const near=([x,z])=>Math.hypot(x-center[0],z-center[1])<110;
 const w=buildWorld(new T.Scene(),{...data,roads:data.roads.filter(r=>r.points.some(near)),buildings:data.buildings.filter(b=>b.points.some(near))},materials);
 const canWalk=(x,z)=>{const s=w.surfaceAt(x,z);return !!s?.sidewalk&&isSniCarriageway(s.id)&&!w.roadSurfaceAt(x,z)&&!w.blocked(x,z,.38);};
 const paths=sniWalkStarts(w.roadSegments,canWalk);
 assert.ok(paths.length>=3,JSON.stringify(paths));
 for(const {a,b} of paths)for(let i=0;i<=24;i++)assert.ok(canWalk(a[0]+(b[0]-a[0])*i/24,a[1]+(b[1]-a[1])*i/24));
});

test('the partition ignores disjoint shapes in one bucket without changing the order of touches',()=>{
 const road=[[0,0],[0,8],[6,0]],blocker=[[9,9],[9,17],[16,9]],touch=[[6,0],[6,7],[13,0]];
 const input=[{id:'road',triangle:road,offset:.10},{id:'touch',triangle:touch,offset:.06}];
 assert.deepEqual(partitionSurfaces(input,[{triangle:blocker}]),input);
});
