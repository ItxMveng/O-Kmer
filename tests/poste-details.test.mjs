import {register} from 'node:module';
import {test} from 'node:test';
import assert from 'node:assert/strict';
register('./three-vendor-loader.mjs',import.meta.url);
const {detailSignalPhase,posteHorizonHeight}=await import('../dist/poste-details.js');
const {growPosteFoliage}=await import('../dist/poste-foliage.js');
const T=await import('three');

test('only unmeasured, anonymous distant roofs receive estimated heights',()=>{
 const b={id:'123456789',tags:{building:'yes'},points:[[0,0],[12,0],[12,10],[0,10]]};
 assert.ok(posteHorizonHeight(b,-305,-45)>=6);
 assert.equal(posteHorizonHeight(b,-95,-45),null);
 assert.equal(posteHorizonHeight({...b,tags:{name:'CAA'}},-305,-45),null);
 assert.equal(posteHorizonHeight({...b,tags:{height:'9'}},-305,-45),null);
 assert.equal(posteHorizonHeight({...b,tags:{building:'kiosk'}},-305,-45),null);
});
test('opposing signal groups never show green at the same time',()=>{
 const states=new Set();
 for(let t=0;t<27;t+=.25){
  const a=detailSignalPhase(t),b=detailSignalPhase(t,true);
  states.add(a);
  assert.notDeepEqual([a,b],[2,2]);
 }
 assert.deepEqual([...states].sort(),[0,1,2]);
});
test('hedges, tufts and tree canopies use coloured leaf geometry instead of balls',()=>{
 const group=new T.Group();
 growPosteFoliage(group,{groundY:()=>0},{shrubs:[{x:0,z:0,seed:1},{x:1.2,z:0,seed:2}],tufts:[{x:2,z:0,seed:3}],trees:[{x:5,z:0,size:6}]});
 const leafMeshes=group.children.filter(o=>o.geometry?.getAttribute('color'));
 assert.equal(leafMeshes.length,3);
 assert.ok(leafMeshes[0].geometry.getAttribute('position').count>1000);
 assert.ok(leafMeshes[2].geometry.getAttribute('position').count>10000);
 assert.ok(group.children.every(o=>o.geometry?.type!=='IcosahedronGeometry'));
});
