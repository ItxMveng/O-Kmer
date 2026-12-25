import {gzipSync,gunzipSync} from 'node:zlib';
import fs from 'node:fs/promises';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url)),out=path.join(root,'public-build');await fs.rm(out,{recursive:true,force:true});await fs.cp(path.join(root,'dist'),out,{recursive:true});const catalogue=path.join(out,'data/expansion-assets.json');const entries=JSON.parse(await fs.readFile(catalogue,'utf8'));const allowed=entries.filter(e=>!e.privatePreview&&!e.reviewOnly&&e.license!=='pending');for(const e of entries.filter(e=>!allowed.includes(e))){if(/^assets\/expansion\/[\w.-]+\.(glb|mp3|wav|ogg)$/.test(e.file))await fs.rm(path.join(out,e.file),{force:true});}await fs.writeFile(catalogue,JSON.stringify(allowed,null,2));console.log('Public build:',allowed.length,'catalogued assets retained; check all remaining licenses before publication.');

// Remove development-only files from the public copy, never from the source repository.
async function prune(dir){for(const e of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory()){await prune(p);continue;}if(/^(osm-source\.json|import-report\.json|origin\.json)$/.test(e.name)&&p.includes(path.sep+'sectors'+path.sep)||/\.(zip|7z|rar|tmp|bak)$/i.test(e.name)){await fs.rm(p,{force:true});}}}
await prune(out);
const retained=new Set(allowed.map(e=>e.file));
const removed=[];
async function clean(dir){for(const e of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name),rel=path.relative(out,p).split(path.sep).join('/');if(e.isDirectory()){await clean(p);continue;}const legal=/license|licence|notice|copyright|attribution|credits/i.test(e.name);if(!legal&&(/\.(md|markdown|blend|fbx|obj|psd|kra|xcf|7z|zip|rar|bak|tmp)$/i.test(e.name)||(/^assets\/expansion\/[\w.-]+\.(glb|mp3|wav|ogg)$/i.test(rel)&&!retained.has(rel)))){const bytes=(await fs.stat(p)).size;await fs.rm(p);removed.push({file:rel,bytes});}}}
await clean(out);
async function inventory(dir){const result=[];for(const e of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())result.push(...await inventory(p));else result.push({file:path.relative(out,p),bytes:(await fs.stat(p)).size});}return result;}
// Pack only the three known runtime sector payloads. Keep source JSON and the
// default sector download unchanged. Compare decompressed bytes before removal.
const sectors=JSON.parse(await fs.readFile(path.join(out,'data/sectors/index.json'),'utf8')).sectors;
const packedNames=['yaounde-world.json','landscape.json','elevation-srtm30m.json'];
let rawBytes=0,packedBytes=0;
for(const s of sectors){
 if(!/^[a-z0-9][a-z0-9-]{0,59}$/.test(s.id))throw Error('Invalid sector identifier');
 for(const name of packedNames){
  const filename=path.join(out,'data/sectors',s.id,name),raw=await fs.readFile(filename);
  const packed=gzipSync(raw,{level:9});
  if(!gunzipSync(packed).equals(raw))throw Error('Sector compression mismatch: '+s.id+'/'+name);
  await fs.writeFile(filename+'.gz',packed);
  await fs.rm(filename);
  rawBytes+=raw.length;packedBytes+=packed.length;
 }
}
await fs.writeFile(path.join(out,'sector-data-mode.js'),'export const PACKED_SECTOR_DATA=true;\n');
console.log('Lossless geographic packing:',sectors.length*packedNames.length,'files;',rawBytes,'→',packedBytes,'bytes; saved',rawBytes-packedBytes,'bytes');
const files=await inventory(out),total=files.reduce((s,f)=>s+f.bytes,0);
console.log('Public build total:',(total/1024/1024).toFixed(2),'MiB;',files.length,'files');
console.log('Largest public files:',JSON.stringify(files.sort((a,b)=>b.bytes-a.bytes).slice(0,25),null,2));
console.log('Additional files removed:',JSON.stringify(removed));
for(const e of allowed)await fs.access(path.join(out,e.file));
for(const s of sectors)for(const file of packedNames)await fs.access(path.join(out,'data/sectors',s.id,file+'.gz'));
console.log('Public build: '+sectors.length+' additional geographic sectors verified.');
