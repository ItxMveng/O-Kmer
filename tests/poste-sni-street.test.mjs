import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isSniCarriageway,sniTrafficStarts,sniWalkStarts} from '../dist/poste-sni-street.js';
import {makeLaneGraph,viableLanes} from '../dist/urban-routines.js';

const world=JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/yaounde-world.json',import.meta.url)));
test('SNI starts use both mapped one-way carriageways, with room between vehicles',()=>{
 const roads=world.roads.filter(r=>isSniCarriageway(r.id));
 assert.equal(roads.length,2);
 assert.ok(roads.every(r=>r.tags.oneway==='yes'&&r.tags['sidewalk:right:surface']==='paving_stones'));
 const lanes=makeLaneGraph(roads.flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,tags:r.tags,width:7,id:r.id}))),()=>true);
 const points=sniTrafficStarts(lanes,new Set(lanes.map(l=>l.id)),()=>true);
 assert.equal(points.length,7);
 assert.equal(new Set(points.map(p=>p.lane.road)).size,2);
 assert.ok(points.every((p,i)=>p.t>0&&p.t<p.lane.len&&points.slice(i+1).every(q=>Math.hypot(p.x-q.x,p.z-q.z)>=8)));
});
test('SNI placement rejects blocked points, dead ends and service roads',()=>{
 const lanes=[{id:0,road:'48801969',len:12,p:[160,-70],q:[172,-70],next:[]},{id:1,road:'204406544',len:12,p:[160,-58],q:[172,-58],next:[1]},{id:2,road:'1546904658',len:12,p:[160,-80],q:[172,-80],next:[2]}];
 assert.deepEqual(sniTrafficStarts(lanes,viableLanes(lanes),(_x,z)=>z!==-58),[]);
 assert.deepEqual(sniTrafficStarts(lanes,viableLanes(lanes),()=>true).map(p=>p.lane.id),[1]);
});

test('SNI walks keep to the mapped right-hand sidewalk and do not bridge a driveway gap',()=>{
 const segments=[
  {id:'48801969',tags:{sidewalk:'right'},width:7,a:[142,-73],b:[195,-73]},
  {id:'204406544',tags:{sidewalk:'no'},width:7,a:[142,-55],b:[195,-55]},
  {id:'1546904658',tags:{sidewalk:'right'},width:4,a:[142,-82],b:[195,-82]},
 ];
 const pass=(x,z)=>Math.abs(z+77.18)<.001&&(x<164||x>170);
 const paths=sniWalkStarts(segments,pass);
 assert.ok(paths.length>=3&&paths.length<=5);
 for(const {a,b} of paths){
  assert.ok(Math.hypot(b[0]-a[0],b[1]-a[1])>=5);
  for(let j=0;j<=20;j++)assert.ok(pass(a[0]+(b[0]-a[0])*j/20,a[1]+(b[1]-a[1])*j/20));
 }
 assert.deepEqual(sniWalkStarts(segments,()=>false),[]);
});

test('only the pole in front of the SNI sign moves along the same segment, with the original as fallback',async()=>{
 const {sniPoleDistances}=await import('../dist/poste-sni-street.js');
 assert.deepEqual(sniPoleDistances('48801969',192,-72.53,-1,22,32),[11,22]);
 for(const mix of [['204406544',192,-72.53,1,22,32],['48801969',192,-72.53,1,22,32],['48801969',166,-74.4,-1,22,32],['48801969',192,-72.53,-1,9,32]]){
  assert.deepEqual(sniPoleDistances(...mix),[mix[4]]);
 }
});

test('the cable styling is limited to local supports on the photographed verge',async()=>{
 const {sniWireProfile}=await import('../dist/poste-sni-street.js');
 const profiles=[[140,-79],[166,-74],[203,-73]].map(([x,z])=>sniWireProfile('48801969',x,z,-1));
 assert.ok(profiles.every(p=>p&&p.radius<.019&&p.sag<.5));
 assert.ok(profiles[0].anchorY>profiles[1].anchorY&&profiles[1].anchorY>profiles[2].anchorY);
 for(const args of [['204406544',166,-74,-1],['48801969',166,-74,1],['48801969',166,-67,-1],['48801969',228,-74,-1]])assert.equal(sniWireProfile(...args),null);
});
