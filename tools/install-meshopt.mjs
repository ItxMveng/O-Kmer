import fs from 'node:fs/promises';
const url='https://raw.githubusercontent.com/zeux/meshoptimizer/v0.22/js/meshopt_decoder.module.js';
const r=await fetch(url);if(!r.ok)throw Error(`HTTP ${r.status}`);const text=await r.text();if(!text.includes('MeshoptDecoder')||!text.includes('MIT License'))throw Error('Décodeur inattendu');await fs.writeFile(new URL('../dist/vendor/meshopt_decoder.module.js',import.meta.url),text);console.log('Meshopt installé. Rechargez le jeu.');
