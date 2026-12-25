import test from 'node:test';
import assert from 'node:assert/strict';
import {pedestrianInWay,wardrobe,vehiclePaint} from '../dist/crowd-space.js';

test('Éviter le passant visible sans enfermer le joueur au chargement',()=>{
 const p={g:{position:{x:1,z:0},visible:true}};
 assert.ok(pedestrianInWay([p],{x:0,z:0},.5,0));
 assert.ok(!pedestrianInWay([p],{x:1,z:0},.9,0));
 assert.ok(!pedestrianInWay([p],{x:0,z:0},.1,0));
 p.g.visible=false;assert.ok(!pedestrianInWay([p],{x:0,z:0},.5,0));
 p.g.visible=true;p.inTaxi=true;assert.ok(!pedestrianInWay([p],{x:0,z:0},.5,0));
});
test('Sept tenues voisines à graine identique et rotation locale',()=>{
 const style=wardrobe();
 const group=Array.from({length:7},(_,i)=>style(i,0,'man',13));
 assert.equal(new Set(group).size,7);
 assert.equal(style(150,0,'man',13),group[0]);
});
test('Carrosserie distincte, sans repeindre vitres, roues ou phares',()=>{
 const colors=new Set();
 for(const n of [1,2,4,7,8,10])colors.add(vehiclePaint('toyota_corolla_ke80','body',n));
 assert.equal(colors.size,6);
 for(const name of ['glass','chrome','headlights','velg'])assert.equal(vehiclePaint('toyota_corolla_ke80',name,1),null);
 assert.equal(vehiclePaint('taxi','body',1),null);
});
