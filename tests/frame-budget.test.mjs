import test from 'node:test';
import assert from 'node:assert/strict';
import {firstDownloads,frameReport,pixelBudget} from '../dist/frame-budget.js';
test('Préchargement partagé, sans retenir une carte modifiée',async()=>{
 let count=0;
 const jobs=firstDownloads(async()=>({n:++count}));
 jobs.warm({world:'a'});jobs.warm({world:'a'});
 assert.equal(count,1);
 assert.equal((await jobs.take('a')).n,1);
 assert.equal((await jobs.take('a')).n,2);
});
test('Réseau lent, économie des données et reprise en cas de panne',async()=>{
 let count=0;
 const jobs=firstDownloads(async()=>{if(!count++)throw Error();return 5;});
 for(const c of [{saveData:true},{effectiveType:'slow-2g'},{effectiveType:'3g'}])jobs.warm({world:'a'},c);
 assert.equal(count,0);
 jobs.warm({world:'a'});
 assert.equal(await jobs.take('a'),5);
 assert.equal(count,2);
});
test('Temps par image, inclure les blocages et exclure les pauses',()=>{
 const sample=frameReport();
 sample(0,true);sample(5000,false);sample(8000,true);
 for(let i=1;i<=90;i++)assert.equal(sample(8000+20*i,true),undefined);
 for(let i=1;i<10;i++)sample(9800+320*i,true);
 assert.deepEqual(sample(13000,true),{fps:20,median:20,p95:320,stalls:10});
});
test('Plafonds adaptés aux écrans mobiles sans réduire les vues de contrôle',()=>{
 for(const mode of ['minimum','fluid'])assert.ok(pixelBudget(mode,true)<pixelBudget(mode,false));
 for(const mode of ['photo','high','medium','low'])assert.equal(pixelBudget(mode,true),Infinity);
});
