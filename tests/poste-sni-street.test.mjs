import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isSniCarriageway,sniTrafficStarts} from '../dist/poste-sni-street.js';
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
