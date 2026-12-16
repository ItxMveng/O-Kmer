import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stories,destination,resolveErrand,activeStory,trailFor} from '../dist/city-stories.js';
import {loadSectorState,storeSectorState} from '../dist/city-sectors.js';
import {sectorRoute} from '../dist/north-route.js';
import {chooseRoute} from '../dist/sector-stream.js';
const source=name=>readFileSync('dist/'+name,'utf8');
test('Départ à la Poste et aucune liste de destinations',()=>{
 for(const page of ['index.html','v2.html']){
  const html=source(page);
  assert.match(html,/id="startPlace">Poste centrale/);
  assert.doesNotMatch(html,/welcomeSector|pauseSector|northNext|pauseTravel|northRoute|welcomeTravel/);
  assert.equal(html.match(/id="play"/g).length,1);
 }
 assert.match(source('v2.js'),/requestedSector:'poste-centrale'/);
 assert.doesNotMatch(source('v2.js'),/manualTravel|switchSector|welcomeSector/);
});
for(const [i,story] of stories.entries())test(story.title+' • trajet, interaction et choix',()=>{
 const route=JSON.parse(source('data/axe-'+story.axis+'.json'));
 const id=destination(story);
 assert.ok(route.stops.some(s=>s.id===id));
 for(const share of [true,false]){
  let s={sectorId:'poste-centrale',money:0,respect:0,completed:0,cityErrand:i};
  assert.equal(resolveErrand(s,'poste-centrale',share),null);
  for(const stop of route.stops.slice(1,story.tile+1)){
   s=loadSectorState(storeSectorState(s,s.sectorId,{x:0,z:0},0),stop.id);
   assert.equal(activeStory(s),story);
   const origin=JSON.parse(source('data/sectors/'+stop.id+'/origin.json')).origin;
   const local=sectorRoute(route,stop.id,origin);
   assert.equal(trailFor(story,[local],[]),local);
   assert.equal(trailFor(story,[],[local]),local);
   if(stop.id!==id){
    const [x,z]=local.points.find(p=>p[2]>stop.m+460);
    assert.ok(chooseRoute([local],[],{x,z},story.axis).enter);
   }
  }
  assert.ok(resolveErrand(s,s.sectorId,share));
  assert.equal(s.money,share?story.reward/2:story.reward);
  assert.equal(s.respect,share?3:1);
  assert.equal(resolveErrand(s,s.sectorId,share),null);
  assert.equal(s.completed,1);
 }
});
