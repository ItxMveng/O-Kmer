import test from 'node:test';
import assert from 'node:assert/strict';
import {begin,episode,sceneFor,decide,siteFor,motif,epilogue} from '../dist/radio-story.js';
import {combis,combiHint,rideOffers,rideArrival} from '../dist/neighborhood-comedy.js';

test('new comedy has two playable routes, a local opening, practical choices and a distinct ending',()=>{
 for(const alternate of [false,true]){
  const state={money:2000,respect:0,completed:0};
  assert.ok(begin(state,'comedy'));
  assert.equal(episode(state).title,'L’enceinte de Ma Flo');
  assert.match(sceneFor(state).lines[0][1],/enceinte/);
  const routes=new Set();
  for(let turn=0;turn<15&&episode(state);turn++){
   const e=episode(state),sector=siteFor(e);
   routes.add(sector);
   assert.ok(sceneFor(state).lines.every(row=>typeof row[1]==='string'));
   assert.equal(decide(state,'axe-est-02',e.step,0,motif),null);
   if(e.step==='change'){
    assert.match(decide(state,sector,e.step,0).retry,/1 400/);
    assert.equal(episode(state).step,'change');
   }
   if(e.step==='drums')assert.equal(decide(state,sector,e.step,0,[0,0]),null);
   const answer=e.step==='change'?1:(alternate&&['counter','mado','patrick','sponsor','live','ending'].includes(e.step)?1:0);
   assert.ok(decide(state,sector,e.step,answer,motif));
  }
  assert.equal(state.completed,1);
  assert.equal(state.radio.step,'done');
  assert.ok(routes.has(alternate?'axe-so-09':'axe-ouest-05'));
  assert.ok(routes.size>=5);
  assert.match(epilogue(state.radio.choices,state.radio.format),/Jo/);
  assert.equal(decide(state,'poste-centrale','ending',0),null);
 }
});
test('old saves keep the cassette quest; combis unlock only with story progress',()=>{
 const state={radio:{step:'counter',choices:{},paused:false}};
 assert.equal(episode(state).title,'La bande froissée');
 assert.deepEqual(combis(state.radio),['Ma Flo']);
 assert.equal(combiHint(state.radio,'Junior'),null);
 state.radio.step='drums';
 assert.match(combiHint(state.radio,'Junior'),/Boum/);
});
test('transport quotes keep walking free and never offer same-sector transport',()=>{
 assert.deepEqual(rideOffers('poste-centrale','poste-centrale',2000),[]);
 const [taxi,moto]=rideOffers('poste-centrale','axe-se-05',300);
 assert.deepEqual([taxi.price,taxi.affordable,moto.price,moto.affordable],[300,true,450,false]);
 assert.ok(moto.minutes<taxi.minutes);
 assert.deepEqual(rideOffers('axe-se-05','axe-no-04',0).map(o=>o.affordable),[false,false]);
});
test('paid rides require a validated drop-off, facing the target',()=>{
 assert.equal(rideArrival({x:15,z:0},()=>false),null);
 const p=rideArrival({x:15,z:0},(x,z)=>x===25&&z===0);
 assert.deepEqual(p,{x:25,z:0,yaw:Math.PI/2});
});
