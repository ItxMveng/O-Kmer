import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sectorRoute} from '../dist/north-route.js';
import {reproject,crossing,available,assemble,chooseRoute} from '../dist/sector-stream.js';

const read=name=>JSON.parse(readFileSync('dist/data/'+name+'.json'));
const catalog=read('sectors/index').sectors;
const origin=id=>catalog.find(c=>c.id===id).origin;
function at(route,m){
 const i=route.points.findIndex(p=>p[2]>=m);
 const [x,z,a]=route.points[i-1],[u,v,b]=route.points[i],t=(m-a)/(b-a);
 return {x:x+t*(u-x),z:z+t*(v-z)};
}
for(const axis of ['nord','sud','est','ouest','so','ne','no','se'])test('Raccords aller-retour '+axis,()=>{
 const route=read('axe-'+axis);
 for(let i=1;i<route.stops.length;i++)for(const dir of [1,-1]){
  const a=route.stops[dir===1?i-1:i],b=route.stops[dir===1?i:i-1];
  const r=sectorRoute(route,a.id,origin(a.id)),s=sectorRoute(route,b.id,origin(b.id));
  const mid=(a.m+b.m)/2;
  assert.equal(crossing([r],at(r,mid))?.enter,false);
  const p=at(r,mid+dir*65),choice=crossing([r],p);
  assert.equal(choice?.id,b.id);
  assert.ok(choice.enter);
  const q=reproject(p,origin(a.id),origin(b.id));
  assert.ok(Math.max(Math.abs(q.x),Math.abs(q.z))<600);
  assert.ok(!crossing([s],q)?.enter);
  const back=reproject(q,origin(b.id),origin(a.id));
  assert.ok(Math.hypot(back.x-p.x,back.z-p.z)<1e-6);
 }
});
test('Embranchement OCAM vers Kondengui',()=>{
 const id='axe-sud-01',o=origin(id),route=sectorRoute(read('axe-sud'),id,o);
 const branch=sectorRoute(read('axe-est'),'poste-centrale',o);
 assert.equal(chooseRoute([route],[branch],at(branch,800))?.id,'axe-est-01');
});
test('Contrôle aussi les angles du véhicule',()=>{
 const stage={world:{blocked:x=>x>.7},residents:{blocked:()=>false},streetLife:{blocked:()=>false}};
 assert.ok(available(stage,{x:0,z:0},false,0));
 assert.ok(!available(stage,{x:0,z:0},true,0));
 assert.ok(!available(stage,{x:660,z:0},false,0));
});
test('Assemblage isolé et voyage sans navigation',async()=>{
 function* steps(){yield;yield;return 5;}
 assert.equal(await assemble(steps(),true),5);
 assert.doesNotMatch(readFileSync('dist/v2.js','utf8'),/location\.(?:reload\(|href\s*=)/);
});
for(const [trunk,axis] of [['nord','no'],['sud','se']])test('Bifurcation dans le deuxième secteur vers '+axis,()=>{
 const id='axe-'+trunk+'-02',o=origin(id),route=sectorRoute(read('axe-'+trunk),id,o);
 const other=read('axe-'+axis),branch=sectorRoute(other,'poste-centrale',o);
 branch.points=sectorRoute(other,other.stops[2].id,o).points;
 branch.stops=other.stops;
 const next=chooseRoute([route],[branch],at(branch,1950));
 assert.equal(next?.id,other.stops[2].id);
 assert.ok(next.enter);
});
