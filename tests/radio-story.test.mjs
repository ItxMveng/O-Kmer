import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {begin,episode,siteFor,decide,sceneFor,motif,epilogue,reaction,tap} from '../dist/radio-story.js';
import {radioDirector} from '../dist/radio-director.js';
import {outingPhoneHint,outingPoints} from '../dist/combi-outing.js';
import {combis,rideOffers} from '../dist/neighborhood-comedy.js';
import {loadSectorState,storeSectorState} from '../dist/city-sectors.js';
const ids=new Set(JSON.parse(readFileSync(new URL('../dist/data/sectors/index.json',import.meta.url))).sectors.map(s=>s.id));
const fresh=()=>({money:2000,respect:0,completed:0,visited:[],sectorId:'poste-centrale'});
test('Les 32 parcours survivent aux sauvegardes et changements de secteur',()=>{
 const endings=new Set();
 for(let n=0;n<32;n++){
  let s=fresh();
  assert.ok(begin(s));
  assert.equal(begin(s),false);
  function go(step,i=0){
   const dest=siteFor(episode(s));
   assert.ok(ids.has(dest),dest);
   s=loadSectorState(JSON.parse(JSON.stringify(storeSectorState(s,s.sectorId,{x:1,z:2},0))),dest);
   assert.equal(episode(s).step,step);
   assert.ok(sceneFor(s).lines.every(([name,line])=>name&&line));
   assert.equal(decide(s,'elsewhere',step,i),null);
   assert.ok(decide(s,dest,step,i,motif));
   assert.equal(decide(s,dest,step,i,motif),null);
  }
  go('counter',n&1);go('driver');go('mado',(n>>1)&1);
  assert.ok(decide(s,s.sectorId,'change',0).retry);
  go('change',1);go('receipt');go('junior');
  assert.equal(decide(s,s.sectorId,'drums',0,[0,1,2,1]),null);
  go('drums');go('patrick',(n>>2)&1);go(n&4?'live':'sponsor',(n>>3)&1);go('ending',(n>>4)&1);
  assert.equal(s.completed,1);
  assert.equal(s.money,3050+(n&4?800:n&8?500:1500)+(n&16?1200:900));
  assert.equal(episode(s),null);
  assert.ok(epilogue(s.radio.choices).includes('Ma Flo'));
  assert.ok(reaction(s,'axe-se-05','Mado'));
  assert.equal(reaction(s,'poste-centrale','Mado'),null);
  s.radio.heard={Mado:true};assert.equal(reaction(s,'axe-se-05','Mado'),null);
  endings.add(s.radio.ending);
 }
 assert.equal(endings.size,4);
});
test('Les services en cours et la pause bloquent la quête',()=>{
 assert.equal(begin({active:{}}),false);assert.equal(begin({cityErrand:0}),false);
 const s=fresh();begin(s);s.radio.paused=true;
 assert.equal(decide(s,s.sectorId,'counter',0),null);
 assert.equal(episode(s),null);
 assert.ok(tap([0],1).wrong);
});
test('Les boutons mènent du prologue au final, même sans audio',()=>{
 const s=fresh(),box={dataset:{}},panel={dataset:{},querySelector:()=>box,classList:{add(){}}};
 globalThis.document={getElementById:()=>panel};
 let page;
 const director=radioDirector({stateOf:()=>s,sectorOf:()=>siteFor(episode(s)),save(){},toast(){},afterStep(){},ambience:{musicVolume:0},
  dialog(who,title,text,buttons){page={who,title,text,buttons};}});
 delete globalThis.document;
 const press=(i=0)=>page.buttons[i][1]?.();
 function finish(i=0){
  director.talk();
  while(page.buttons[0][0].startsWith('Suite'))press();
  press(i);
 }
 director.start();press(1);assert.equal(episode(s),null);
 director.journal();press();
 finish();finish();finish();finish(0);assert.match(page.text,/calcul/);press();press(1);
 finish();finish();press();
 press(1);assert.match(page.text,/décalé/);
 for(const key of motif)press(key);
 assert.equal(episode(s).step,'patrick');
 finish(1);finish();finish();assert.equal(page.title,'Toutes les voix');
 director.journal();press();assert.equal(s.completed,1);
});

test('les appels de la sortie répondent à la mission, au repas et au vrai tarif du trajet',()=>{
 for(const step of Object.keys(outingPoints)){
  const r={format:'outing',step,choices:{}};
  const hints=combis(r).map(name=>outingPhoneHint(r,name));
  assert.ok(hints.every(Boolean));
  assert.equal(new Set(hints).size,hints.length);
 }
 const r={format:'outing',step:'match',choices:{meal:'yes'}};
 const offer=money=>rideOffers('poste-centrale','axe-ne-06',money);
 assert.match(outingPhoneHint(r,'Patrick',offer(200)),/300 FCFA.*à pied/);
 assert.match(outingPhoneHint(r,'Patrick',offer(300)),/de quoi prendre le taxi/);
 assert.match(outingPhoneHint(r,'Patrick'),/repère vert/);
 assert.notEqual(outingPhoneHint(r,'Junior'),outingPhoneHint({...r,choices:{meal:'no'}},'Junior'));
 assert.equal(outingPhoneHint({...r,step:'counter'},'Junior'),null);
});

test('the new arrival unlocks the house only after the group, vocal and call, across a reload', async()=>{
 const {openingPending,advanceOpening}=await import('../dist/combi-outing.js');
 const fresh={money:200,respect:0,completed:0};
 assert.ok(begin(fresh,'outing'));
 fresh.radio.opening='notification';
 assert.equal(episode(fresh),null);
 assert.ok(openingPending(fresh.radio));
 assert.equal(advanceOpening(fresh.radio,'notification','home'),false);
 assert.ok(advanceOpening(fresh.radio,'notification','group'));
 assert.ok(advanceOpening(fresh.radio,'group','voice'));
 const reloaded=JSON.parse(JSON.stringify(fresh));
 assert.equal(decide(reloaded,'poste-centrale','shift',0),null);
 assert.ok(advanceOpening(reloaded.radio,'voice','call'));
 assert.equal(episode(reloaded),null);
 assert.ok(advanceOpening(reloaded.radio,'call','home'));
 assert.equal(episode(reloaded).step,'shift');
 assert.equal(advanceOpening(reloaded.radio,'call','home'),false);
});

test('croissants are free and the optional fictional ticket pays exactly once',()=>{
 const s={money:500,respect:0,completed:0,life:{satiety:40},radio:{format:'outing',step:'eat',opening:'home',choices:{},paused:false}};
 assert.ok(decide(s,'poste-centrale','eat',0));assert.equal(s.money,500);
 assert.ok(decide(s,'poste-centrale','ticket',0));assert.equal(s.money,350);
 assert.equal(episode(s).step,'ticket-live');
 assert.equal(decide(s,'axe-ne-06','ticket-live',0),null);
 assert.ok(decide(s,'poste-centrale','ticket-live',0));assert.equal(s.money,850);
 assert.equal(decide(s,'poste-centrale','ticket-live',0),null);
 assert.equal(siteFor(episode(s)),'axe-ne-06');
 const noTicket={money:0,respect:0,completed:0,radio:{format:'outing',step:'ticket',opening:'home',choices:{},paused:false}};
 assert.ok(decide(noTicket,'poste-centrale','ticket',0));assert.equal(noTicket.money,0);
 assert.equal(episode(noTicket).step,'match');
});
