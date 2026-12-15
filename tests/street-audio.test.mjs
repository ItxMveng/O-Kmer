import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {barLoop,streetMix,streetSources} from '../dist/street-audio.js';
import {Ambience} from '../dist/ambience.js';

const origin={x:0,z:0};
test('bar music follows mapped venues and the direction of the camera',()=>{
 const data=JSON.parse(readFileSync('dist/data/sectors/poste-centrale/yaounde-world.json'));
 const sites=streetSources(data.places,[],[],[]);
 const venue=sites.find(p=>p.type==='bar');
 assert.ok(venue);
 assert.equal(streetMix(origin,0,800,sites).bar,undefined);
 const listen=(distance,yaw=0,minute=900)=>streetMix({x:venue.x-distance,z:venue.z},yaw,minute,[venue]).bar;
 assert.ok(listen(3).pan>0&&listen(3,Math.PI).pan<0);
 assert.ok(listen(3).level>listen(30).level);
 assert.equal(listen(43),undefined);
 assert.equal(listen(1,0,420),undefined);
 assert.ok(listen(1,0,60));
});
test('vendors and cooking obey their simulated hours',()=>{
 const sites=streetSources([],[],[{type:'grill',x:3,z:1}],[{name:'Beignets',x:5,z:0}]);
 assert.equal(streetMix(origin,0,480,sites).vendor.source.type,'breakfast');
 assert.equal(streetMix(origin,0,480,sites).grill,undefined);
 assert.ok(streetMix(origin,0,840,sites).grill);
 assert.equal(streetMix(origin,0,1410,sites).vendor,undefined);
});
test('stationary vehicles stay silent, moving sources switch sides',()=>{
 const bike={g:{position:{x:-7,z:0},userData:{bike:true}},speed:0};
 const mix=()=>streetMix(origin,0,800,[],[bike]);
 assert.equal(mix().bike,undefined);
 bike.speed=5;
 assert.ok(mix().bike.pan<0);
 bike.g.position.x=8;
 assert.ok(mix().bike.pan>0);
});
test('instrumental loop is deterministic, audible and below clipping',()=>{
 const data=barLoop();
 assert.equal(data.length,196000);
 assert.deepEqual(data,barLoop());
 const peak=data.reduce((a,b)=>Math.max(a,Math.abs(b)),0);
 assert.ok(peak>.25&&peak<1);
});
test('a vendor yields to dialogue and does not repeat on every frame',()=>{
 const a=new Ambience(),calls=[];
 a.speak=(text,ambient)=>calls.push([text,ambient]);
 const v={source:{calls:['A','B']}};
 a.vendorCall(10,v);a.vendorCall(11,v);
 assert.deepEqual(calls,[['A',true]]);
 a.voice={paused:false};
 a.vendorCall(80,v);
 assert.equal(calls.length,1);
 a.voice.paused=true;a.vendorCall(81,v);
 assert.equal(calls[1][0],'B');
});

test('engine pitch rises on approach and falls after passing',()=>{
 const car={g:{position:{x:-12,z:0},userData:{},rotation:{y:0}},speed:8};
 const pitch=()=>streetMix(origin,0,800,[],[car]).car.pitch;
 assert.ok(pitch()>1);
 car.g.position.x=0;car.g.position.z=3;
 assert.equal(pitch(),1);
 car.g.position.x=12;
 assert.ok(pitch()<1);
});
