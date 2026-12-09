import {register} from 'node:module';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
register('./three-vendor-loader.mjs',import.meta.url);
const {addPosteArt,POSTE_VIEW,CAMTEL_TOWER,islandTriangles}=await import('../dist/poste-art.js');
const T=await import('three');

test('reference is tied to a real Camtel footprint, not a second map',()=>{
 const data=JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/yaounde-world.json',import.meta.url)));
 const camtel=data.buildings.find(b=>b.id===CAMTEL_TOWER);
 assert.match(camtel?.tags?.name,/telecommunications/i);
 assert.ok(Math.hypot(POSTE_VIEW.targetX-camtel.points[0][0],POSTE_VIEW.targetZ-camtel.points[0][1])<35);
 assert.ok(POSTE_VIEW.eye>1.5&&POSTE_VIEW.eye<2);
});
test('island triangle fan and strip preserve both surfaces',()=>{
 const inner=[[0,0],[1,0],[1,1],[0,1]],outer=[[-1,-1],[2,-1],[2,2],[-1,2]];
 assert.equal(islandTriangles(inner).length,4);
 assert.equal(islandTriangles(inner,outer).length,8);
});
test('art does not place pedestrians or grass patches on known blocked coordinates',()=>{
 const scene=new T.Scene(),seen=[],world={
  roadSegments:[],roadSurfaceAt:(x,z)=>x>0,blocked:()=>false,groundY:()=>0,surfaceY:()=>0,
  drapedGeometry(triangles){seen.push(...triangles);return null;}
 };
 let animations=0;
 const art=addPosteArt(scene,world,()=>({g:new T.Mesh(new T.BoxGeometry(1,1,1)),animate(){animations++;}}));
 assert.equal(art.count,6);
 assert.ok(seen.length>0&&seen.flat().every(([x])=>x<=0));
 art.update(1);assert.equal(animations,6);
});
