import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sniOutfit,sniJacketPixel} from '../dist/poste-sni-wardrobe.js';
const manifest=JSON.parse(readFileSync(new URL('../dist/data/expansion-assets.json',import.meta.url)));
test('five fictitious SNI walkers reuse distinct wardrobe choices on shipped walking models',()=>{
 const outfits=Array.from({length:5},(_,i)=>sniOutfit(i));
 assert.equal(new Set(outfits.map(p=>p.style)).size,5);
 assert.equal(new Set(outfits.map(p=>p.modelId)).size,3);
 for(const p of outfits)assert.ok(manifest.some(m=>m.id===p.modelId&&m.role===p.role&&m.proceduralWalk&&!m.reviewOnly));
 assert.equal(sniOutfit(5),null);
});
test('atlas tint selects brown cloth without touching neckline, edge skin, jeans or boots',()=>{
 assert.ok(sniJacketPixel(.51,.2,60,41,26));
 for(const p of [[.5,.47,66,47,37],[.1,.19,92,64,43],[.38,.67,82,91,104],[.38,.9,59,39,24],[.51,.2,175,124,91],[.51,.2,11,8,7]])assert.equal(sniJacketPixel(...p),false);
});
