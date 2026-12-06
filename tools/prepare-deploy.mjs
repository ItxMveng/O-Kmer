import fs from 'node:fs/promises';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url)),out=path.join(root,'public-build');await fs.rm(out,{recursive:true,force:true});await fs.cp(path.join(root,'dist'),out,{recursive:true});const catalogue=path.join(out,'data/expansion-assets.json');const entries=JSON.parse(await fs.readFile(catalogue,'utf8'));const allowed=entries.filter(e=>!e.privatePreview&&e.license!=='pending');for(const e of entries.filter(e=>!allowed.includes(e))){if(/^assets\/expansion\/[\w.-]+\.(glb|mp3|wav|ogg)$/.test(e.file))await fs.rm(path.join(out,e.file),{force:true});}await fs.writeFile(catalogue,JSON.stringify(allowed,null,2));console.log('Public build:',allowed.length,'catalogued assets retained; check all remaining licenses before publication.');

// Remove development-only files from the public copy, never from the source repository.
async function prune(dir){for(const e of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory()){await prune(p);continue;}if(/^(osm-source\.json|import-report\.json|origin\.json)$/.test(e.name)&&p.includes(path.sep+'sectors'+path.sep)||/\.(zip|7z|rar|tmp|bak)$/i.test(e.name)){await fs.rm(p,{force:true});}}}
await prune(out);
const sectors=JSON.parse(await fs.readFile(path.join(out,'data/sectors/index.json'),'utf8')).sectors;
for(const s of sectors)for(const file of ['yaounde-world.json','landscape.json','elevation-srtm30m.json'])await fs.access(path.join(out,'data/sectors',s.id,file));
console.log('Public build: '+sectors.length+' additional geographic sectors verified.');
