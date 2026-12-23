import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {roadStrip,createSurfaceIndex,cross} from '../dist/surface-geometry.js';
function reference(entries,cell=40){
 const grid=new Map();
 for(const e of entries){
  const xs=e.triangle.map(p=>p[0]),zs=e.triangle.map(p=>p[1]);
  for(let i=Math.floor(Math.min(...xs)/cell);i<=Math.floor(Math.max(...xs)/cell);i++)
   for(let j=Math.floor(Math.min(...zs)/cell);j<=Math.floor(Math.max(...zs)/cell);j++){
    const k=`${i},${j}`;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(e);
   }
 }
 return (x,z)=>{let best=null;for(const e of grid.get(`${Math.floor(x/cell)},${Math.floor(z/cell)}`)||[]){const t=e.triangle;if(cross(t[0],t[1],[x,z])<=1e-6&&cross(t[1],t[2],[x,z])<=1e-6&&cross(t[2],t[0],[x,z])<=1e-6&&(!best||e.offset>best.offset))best=e;}return best;};
}
for(const sector of ['poste-centrale','axe-nord-08','axe-no-12'])test('Spatial surface index exact match: '+sector,()=>{
 const d=JSON.parse(readFileSync('dist/data/sectors/'+sector+'/yaounde-world.json'));
 const entries=d.roads.flatMap((r,i)=>roadStrip(r.points,6).triangles.map(triangle=>({triangle,offset:i%3})));
 const before=reference(entries),after=createSurfaceIndex(entries);
 let seed=12345678;function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;}
 for(let i=0;i<40000;i++){const t=entries[Math.floor(rand()*entries.length)].triangle;const q=[t[0][0]+(rand()-.5)*8,t[0][1]+(rand()-.5)*8];assert.equal(after(...q),before(...q));}
 for(const e of entries)for(const p of e.triangle)assert.equal(after(...p),before(...p));
});
