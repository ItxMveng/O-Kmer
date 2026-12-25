import test from 'node:test';import assert from 'node:assert/strict';import {register} from 'node:module';register('./three-vendor-loader.mjs',import.meta.url);
const {obscuresRoadSign}=await import('../dist/street-life.js');
test('Poteaux hors de la ligne de vue, quelle que soit l’orientation du panneau',()=>{
 for(const angle of [0,Math.PI/2,Math.PI,4.2]){
  const signs=[{p:[4,7],angle}],u=Math.sin(angle),v=Math.cos(angle);
  const check=(d,k)=>obscuresRoadSign(signs,4+u*d+v*k,7+v*d-u*k);
  assert.ok(check(0,0));
  assert.ok(check(9,-2.5));
  assert.ok(!check(-4,0));
  assert.ok(!check(6,4));
  assert.ok(!check(30,0));
 }
 assert.ok(!obscuresRoadSign(undefined,0,0));
});
