import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('./three-vendor-loader.mjs',import.meta.url);
const {leclercPlan,LECLERC_NODE}=await import('../dist/poste-leclerc.js');
const {leclercTerracePlan,addLeclercTerrace}=await import('../dist/poste-leclerc-terrace.js');
const {Scene}=await import('three');
const world={blocked:()=>false,roadSurfaceAt:()=>false,surfaceY:(x,z)=>3+.09*x};
const monument=leclercPlan(world,[{id:LECLERC_NODE,point:[0,0]}]);
test('the planted edges and terracotta tiles leave the axial walk open',()=>{
 const p=leclercTerracePlan(world,monument);
 assert.ok(p.tiles.length>80&&p.hedges.length>15&&p.borders.length>15);
 for(let u=2;u<11;u+=.3)assert.ok(!p.blocked(...p.point(u,0)));
 assert.ok(p.hedges.every(q=>p.blocked(...p.point(q.u,q.v))));
 assert.notEqual(p.ground(8,0),p.ground(2,0));
});
test('terrace respects roads and does not render in the comparison baseline',()=>{
 const other={...world,roadSurfaceAt:x=>x>6};
 const p=leclercTerracePlan(other,monument);
 for(const t of p.tiles)for(const u of [t.a,t.b])for(const v of [t.c,t.d])assert.ok(!other.roadSurfaceAt(...p.point(u,v)));
 const scene=new Scene();addLeclercTerrace(scene,world,monument,false);assert.equal(scene.children.length,0);
 addLeclercTerrace(scene,world,monument);assert.ok(scene.children[0].children.length>6);
});
