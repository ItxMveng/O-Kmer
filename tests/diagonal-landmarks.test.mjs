import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFileSync} from 'node:fs';
import {discardStage} from '../dist/sector-stream.js';
register('./three-vendor-loader.mjs',import.meta.url);
const T=await import('three');
const {buildWorld}=await import('../dist/world.js');
const {boulevardPalms}=await import('../dist/diagonal-landmarks.js');
const data=id=>JSON.parse(readFileSync('dist/data/sectors/axe-'+id+'/yaounde-world.json'));

for(const [axis,id,h,stops] of [['no','37757299',18],['se','192866062',8.4],['so','207197253',7.6,['05']],['so','971965944',8.8,['11','12']]]){
 test('Géométrie et collisions du bâtiment '+id+' dans les secteurs concernés',()=>{
  for(const stop of stops||['05','06']){
   const scene=new T.Group(),b=data(axis+'-'+stop).buildings.find(b=>b.id===id);
   const world=buildWorld(scene,{buildings:[b],roads:[]},{concrete:new T.MeshStandardMaterial()});
   assert.equal(world.buildings[0].h,h);
   assert.ok(world.buildings[0].visualStatus);
   if(id==='971965944'){
    const {x,z,nx,nz}=world.buildings[0].shopDoor;
    assert.ok(Number.isFinite(x+z)&&nz<0&&Math.abs(Math.hypot(nx,nz)-1)<1e-6);
   }
   const box=new T.Box3().setFromObject(scene);
   assert.ok(Number.isFinite(box.max.y)&&box.max.y>=h);
   const [x,z]=b.points[0];
   assert.ok(world.blocked(x,z,.5));
  }
 });
}
test('Palmiers sur le boulevard, hors chaussée et trottoir',()=>{
 const scene=new T.Group(),{roads}=data('no-05');
 const world={blocked:()=>false,groundY:()=>0,surfaceAt:()=>null,roadSurfaceAt:x=>x>0};
 const palms=boulevardPalms(scene,world,roads);
 assert.ok(palms.length>0&&palms.length<=48);
 for(const p of palms)assert.ok(p.x<=0&&world.blocked(p.x,p.z));
});
test('Libération unique des ressources sans toucher aux textures communes',async()=>{
 const live=new T.Group(),old=new T.Group(),texture=new T.Texture();
 const mat=new T.MeshStandardMaterial({map:texture}),shared=new T.MeshStandardMaterial({map:texture});
 const geo=new T.BoxGeometry(),unused=new T.BoxGeometry();
 live.add(new T.Mesh(geo,shared));
 old.add(new T.Mesh(geo,[mat,shared]),new T.Mesh(unused,mat));
 const disposed=[];
 for(const item of [mat,shared,texture,geo,unused])item.addEventListener('dispose',()=>disposed.push(item));
 await discardStage(old,live);
 assert.equal(disposed.length,2);
 assert.ok(disposed.includes(mat)&&disposed.includes(unused));
});
test('Stationnement le long du marché en dehors des voies',async()=>{
 const {streetDetails}=await import('../dist/diagonal-landmarks.js');
 const {roadWidth,segmentDistance,insidePolygon}=await import('../dist/world.js');
 const d=data('se-05'),market=d.buildings.find(b=>b.id==='192866062');
 const roads=d.roads.flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,id:r.id,w:roadWidth(r.tags)})));
 const neighbors=d.buildings.filter(b=>b.points.some(([x,z])=>Math.hypot(x-240,z+100)<140));
 const world={roadSegments:roads.map(r=>({...r,width:r.w})),buildings:[{...market,visualStatus:'ekounou-market'}],
  blocked:(x,z,r)=>neighbors.some(b=>insidePolygon(x,z,b.points)||b.points.slice(1).some((q,i)=>segmentDistance(x,z,b.points[i],q)<r)),
  surfaceAt:()=>null,
  roadSurfaceAt:(x,z)=>roads.some(r=>segmentDistance(x,z,r.a,r.b)<r.w/2+1.6)};
 streetDetails(world);
 assert.ok(world.marketParking.length>=3,JSON.stringify(world.marketParking));
 for(const p of world.marketParking)assert.ok(p.taxi&&!world.roadSurfaceAt(p.x,p.z));
});
