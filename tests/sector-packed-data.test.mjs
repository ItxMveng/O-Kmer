import test from 'node:test';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import {fetchSectorJson} from '../dist/sector-data.js';
import {sectorPaths} from '../dist/city-sectors.js';
const source={name:'Émana',coords:[[1.25,2.77],[-0.001,0]],roads:[{tags:{surface:'asphalt'}}]};
const raw=Buffer.from(JSON.stringify(source));
test('local and default sector paths remain JSON; packed sectors use gzip',()=>{
 assert.equal(sectorPaths('poste-centrale').world,'data/sectors/poste-centrale/yaounde-world.json');
 assert.equal(sectorPaths('poste-centrale',{packed:true}).world,'data/sectors/poste-centrale/yaounde-world.json.gz');
 assert.equal(sectorPaths('mvog-mbi',{packed:true}).world,'data/yaounde-world.json');
});
test('native decompression preserves data exactly',async()=>{
 assert.deepEqual(await fetchSectorJson('world.json.gz','missing',async()=>new Response(gzipSync(raw))),source);
});
test('older browser fallback preserves data exactly',async()=>{
 assert.deepEqual(await fetchSectorJson('world.json.gz','missing',async()=>new Response(gzipSync(raw)),null),source);
});
test('transparent proxy decompression and editable source remain readable',async()=>{
 for(const url of ['world.json','world.json.gz'])assert.deepEqual(await fetchSectorJson(url,'missing',async()=>new Response(raw)),source);
});
test('failed and corrupt responses do not silently become empty worlds',async()=>{
 await assert.rejects(fetchSectorJson('world.json.gz','missing',async()=>new Response('',{status:404})),/missing/);
 await assert.rejects(fetchSectorJson('world.json.gz','missing',async()=>new Response(new Uint8Array([0x1f,0x8b,0]))));
});
