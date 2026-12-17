import test from 'node:test';
import assert from 'node:assert/strict';
import {begin,episode,sceneFor,decide,siteFor,motif,epilogue} from '../dist/radio-story.js';
import {gasHandoff} from '../dist/combi-outing.js';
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

test('wedding follows the same bag and microphone from start to finish on both routes',async()=>{
 const {weddingObjective,weddingItem}=await import('../dist/wedding-story.js');
 for(const route of [0,1]){
  const state={money:2000,respect:0,completed:0};
  assert.ok(begin(state,'wedding'));
  assert.match(sceneFor(state).lines[0][1],/micro/);
  const items=[];
  for(let turn=0;turn<14&&episode(state);turn++){
   const e=episode(state);assert.ok(weddingObjective(e.step));
   items.push(weddingItem(e.step));
   if(e.step==='change'){
    assert.match(decide(state,siteFor(e),e.step,1).retry,/dans la main/);
    assert.equal(state.radio.step,'change');
   }
   if(e.step==='patrick')assert.match(sceneFor(state).lines[0][1],/câble/);
   assert.ok(decide(state,siteFor(e),e.step,e.step==='patrick'?route:0,motif));
  }
  assert.ok(items.includes('Sac de foot, ruban rouge'));
  assert.ok(items.includes('Micro, sans le long câble'));
  assert.equal(items.at(-1),'Micro et câble');
  assert.equal(state.completed,1);
  assert.equal(state.radio.ending,'Le mariage peut commencer');
 }
});

test('walking for Tante Flo keeps the gas envelope separate and pays only after delivery',()=>{
 for(const mode of [0,1]){
  let state={money:200,respect:0,completed:0,life:{satiety:63}};
  assert.ok(begin(state,'outing'));
  assert.deepEqual(combis(state.radio).slice(0,2),['Junior','Patrick']);
  const answer=(i=0)=>{const e=episode(state);return decide(state,siteFor(e),e.step,i);};
  assert.ok(answer(mode));assert.equal(state.radio.step,'delivery');
  assert.equal(state.money,200);
  assert.ok(answer());assert.equal(state.money,200);
  assert.equal(state.radio.step,'gas-pickup');
  assert.equal(answer(),null);
  assert.equal(gasHandoff(state,'poste-centrale','dropoff'),null);
  assert.equal(gasHandoff(state,'axe-ne-06','pickup'),null);
  state.radio.paused=true;assert.equal(gasHandoff(state,'poste-centrale','pickup'),null);state.radio.paused=false;
  state=JSON.parse(JSON.stringify(state));
  assert.ok(gasHandoff(state,'poste-centrale','pickup'));
  assert.equal(state.radio.step,'gas-return');assert.equal(state.money,200);
  assert.equal(gasHandoff(state,'poste-centrale','pickup'),null);
  state=JSON.parse(JSON.stringify(state));
  assert.equal(answer(),null);
  assert.deepEqual(gasHandoff(state,'poste-centrale','dropoff'),{pay:mode===0?300:0});
  assert.equal(state.money,mode===0?500:200);
  state=JSON.parse(JSON.stringify(state));
  assert.equal(gasHandoff(state,'poste-centrale','dropoff'),null);
  if(mode===0){
   assert.ok(answer());assert.equal(state.money,150);assert.equal(state.life.satiety,95);
   assert.ok(answer(1));assert.equal(state.money,0);assert.equal(state.radio.choices.card,'draw');
  }else{
   assert.equal(sceneFor(state).options.length,1);
   assert.ok(answer());assert.equal(state.money,200);
   assert.ok(answer(2));assert.equal(state.money,200);
  }
  assert.equal(episode(state).step,'match');assert.equal(siteFor(episode(state)),'axe-ne-06');
  assert.ok(answer());assert.equal(episode(state).title,'Chez Ma Flo');
 }
});
test('broke players can skip purchases, walk to friends and end in free exploration',()=>{
 const state={money:0,respect:0,completed:0};
 assert.ok(begin(state,'outing'));
 assert.ok(decide(state,'poste-centrale','shift',1));
 assert.ok(decide(state,'poste-centrale','delivery',0));
 assert.ok(gasHandoff(state,'poste-centrale','pickup'));
 assert.ok(gasHandoff(state,'poste-centrale','dropoff'));
 assert.ok(decide(state,'poste-centrale','eat',0));
 assert.ok(decide(state,'poste-centrale','ticket',0));
 assert.ok(decide(state,'axe-ne-06','match',1));
 assert.equal(state.money,0);
 assert.equal(state.radio.ending,'Au stade avec les combis');
 assert.match(epilogue(state.radio.choices,'outing'),/arachides/);
});

test('an existing save already holding the gas can still finish at the drop-off',()=>{
 const state={money:200,respect:0,radio:{format:'outing',step:'gas-return',choices:{gas:'bottle',gasTransport:'walk'},paused:false}};
 assert.deepEqual(gasHandoff(state,'poste-centrale','dropoff'),{pay:300});
 assert.equal(state.money,500);
 assert.equal(state.radio.step,'eat');
});
