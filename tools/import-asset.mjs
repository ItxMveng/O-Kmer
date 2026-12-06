import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const manifest=path.join(root,'dist/data/expansion-assets.json');
const [config]=process.argv.slice(2);
if(!config){console.error('Usage: node tools/import-asset.mjs asset.json');process.exit(1);}
const e=JSON.parse(await fs.readFile(config,'utf8'));
const roles=['woman','child','man','car','utility-bike','landmark','ambience','voice'];
if(!roles.includes(e.role)||!/^[\w-]+$/.test(e.id||'')||!['CC0-1.0','CC-BY-4.0','CC-BY-3.0','original-authorized'].includes(e.license)||!e.author||!e.source)throw Error('Rôle, identifiant, auteur, source et licence requis.');
if(e.role==='landmark'&&(!e.sector||!/^\d+$/.test(String(e.osmId))))throw Error('Secteur et identifiant OSM requis.');
const ext=path.extname(e.localFile||'').toLowerCase();if(!(['voice','ambience'].includes(e.role)?['.wav','.ogg','.mp3']:['.glb']).includes(ext))throw Error('Format non accepté.');
const b=await fs.readFile(path.resolve(path.dirname(config),e.localFile));if(ext==='.glb'&&(b.length<20||b.toString('ascii',0,4)!=='glTF'||b.readUInt32LE(4)!==2||b.readUInt32LE(8)!==b.length))throw Error('GLB v2 invalide.');
const {localFile,...entry}=e;entry.file=`assets/expansion/${e.id}${ext}`;
const entries=JSON.parse(await fs.readFile(manifest,'utf8'));await fs.mkdir(path.join(root,'dist/assets/expansion'),{recursive:true});await fs.writeFile(path.join(root,'dist',entry.file),b);await fs.writeFile(manifest,JSON.stringify([...entries.filter(x=>x.id!==e.id),entry],null,2)+'\n');console.log('Installé :',entry.id,'— licence déclarée par l’importateur, à vérifier.');
