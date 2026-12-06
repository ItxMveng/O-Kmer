import test from 'node:test';
import assert from 'node:assert/strict';
import {planInfill,distanceToSegment,inPolygon} from '../dist/infill-layout.js';
const roads=[{a:[-100,0],b:[100,0],width:6}];
const empty={areas:[],waterways:[],trees:[]};
test('infill preserves the road corridor and labels all added footprints',()=>{
 const result=planInfill({buildings:[]},roads,empty);assert.ok(result.buildings.length>0);
 for(const b of result.buildings){assert.equal(b.reconstructed,true);assert.equal(b.tags.name,undefined);for(const [x,z] of b.points)assert.ok(distanceToSegment(x,z,roads[0].a,roads[0].b)>5);}
 assert.deepEqual(result,planInfill({buildings:[]},roads,empty));
});
test('mapped open areas remain open',()=>{
 const area={points:[[-120,-100],[120,-100],[120,100],[-120,100],[-120,-100]]};
 assert.equal(planInfill({buildings:[]},roads,{...empty,areas:[area]}).buildings.length,0);
});
test('existing footprints and water corridors are preserved',()=>{
 const existing={points:[[-120,-100],[120,-100],[120,100],[-120,100],[-120,-100]]};
 assert.equal(planInfill({buildings:[existing]},roads,empty).buildings.length,0);
 const stream={points:[[-100,15],[100,15]],tags:{waterway:'river'}};
 for(const b of planInfill({buildings:[]},roads,{...empty,waterways:[stream]}).buildings)for(const [x,z] of b.points)assert.ok(distanceToSegment(x,z,...stream.points)>10);
});
test('a mapped tree cannot be swallowed by a reconstructed footprint',()=>{
 const first=planInfill({buildings:[]},roads,empty).buildings[0];
 const tree=[(first.points[0][0]+first.points[2][0])/2,(first.points[0][1]+first.points[2][1])/2];
 const result=planInfill({buildings:[]},roads,{...empty,trees:[tree]});
 assert.ok(result.buildings.every(b=>!inPolygon(...tree,b.points)));
});
