import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {facadeModules,posteFacade,POSTE_BUILDINGS} from '../dist/poste-facades.js';

const world=JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/yaounde-world.json',import.meta.url)));
test('the CAA and Camtel profiles stay attached to their mapped footprints only',()=>{
 const byId=id=>world.buildings.find(b=>b.id===id);
 assert.match(byId(POSTE_BUILDINGS.camtel).tags.name,/telecommunications/i);
 assert.match(byId(POSTE_BUILDINGS.caa).tags.name,/amortissement/i);
 assert.ok(byId(POSTE_BUILDINGS.frontage));
 assert.equal(posteFacade('192838410'),null);
 assert.equal(posteFacade(POSTE_BUILDINGS.camtel,false),null);
 assert.ok(posteFacade(POSTE_BUILDINGS.camtel).height>posteFacade(POSTE_BUILDINGS.caa).height);
});
test('Camtel has a repeated grid, CAA has tall glass strips and the low front has fins',()=>{
 const caa=facadeModules('caa',32,34.5);
 const camtel=facadeModules('camtel',32,43.4);
 const front=facadeModules('frontage',32,13.6);
 assert.ok(caa.filter(m=>m.material==='caaGlass').every(m=>m.h>25&&m.w<3));
 assert.ok(caa.some(m=>m.material==='caaGlassTint'));
 assert.ok(camtel.filter(m=>m.material==='camtelGlass').length>90);
 assert.ok(front.some(m=>m.material==='frontageFrame'&&m.w<.2));
 assert.deepEqual(facadeModules('caa',1.8,34.5),[]);
 for(const [modules,h] of [[caa,34.5],[camtel,43.4],[front,13.6]])
  assert.ok(modules.every(m=>m.w>0&&m.h>0&&m.y-m.h/2>=-1e-8&&m.y+m.h/2<=h+1e-8));
});
