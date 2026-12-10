import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('./three-vendor-loader.mjs',import.meta.url);
const {leclercPlan,LECLERC_NODE}=await import('../dist/poste-leclerc.js');
const {planLeclercLawn,addLeclercLawn}=await import('../dist/poste-leclerc-lawn.js');
const {Scene}=await import('three');
const world={blocked:()=>false,roadSurfaceAt:()=>false,surfaceY:(x,z)=>3+.09*x};
const monument=leclercPlan(world,[{id:LECLERC_NODE,point:[0,0]}]);
test('garden beds leave all of the central walk unpainted and show a larger south lawn',()=>{
 const p=planLeclercLawn(world,monument);
 const area=side=>p.triangles.filter(t=>t.side===side).reduce((sum,{points:[a,b,c]})=>sum+Math.abs((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))/2,0);
 assert.ok(area(0)>area(1));
 assert.ok(p.triangles.every(t=>t.points.every(([u,v])=>Math.abs(v)>3.4)));
 assert.ok(!p.contains(9,0)&&p.contains(6,7)&&p.contains(6,-6));
});
test('lawn avoids road surfaces and uses the existing slope without a collision',()=>{
 const other={...world,roadSurfaceAt:x=>x>6};
 const p=planLeclercLawn(other,monument);
 assert.ok(p.triangles.length<planLeclercLawn(world,monument).triangles.length);
 assert.ok(p.triangles.every(t=>t.points.every(q=>!other.roadSurfaceAt(...monument.point(...q)))));
 const scene=new Scene();addLeclercLawn(scene,world,monument,false);assert.equal(scene.children.length,0);
 addLeclercLawn(scene,world,monument);assert.equal(scene.children.length,1);
});
