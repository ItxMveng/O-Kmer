import {test} from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFileSync,readdirSync} from 'node:fs';
import {createElevationSampler,streetElevation} from '../dist/elevation.js';
import {createPosteElevation} from '../dist/poste-relief.js';
register('./three-vendor-loader.mjs',import.meta.url);
const {daylight}=await import('../dist/sunny-sky.js');

test('sun path is continuous at noon and retains a warm evening',()=>{
 const a=daylight(11.99),b=daylight(12.01),noon=daylight(12),late=daylight(18.5);
 assert.ok(a.sun.distanceTo(b.sun)<.01);
 assert.ok(noon.direct>late.direct&&late.warm>noon.warm);
 for(let h=0;h<24;h+=.1){
  const light=daylight(h);
  assert.ok(Math.abs(light.sun.length()-1)<1e-6&&light.sun.y>0);
  assert.ok(light.exposure>0&&light.direct>0);
 }
});
test('all neighbourhoods reduce abrupt rises without losing the underlying grade',()=>{
 for(const sector of readdirSync('dist/data/sectors',{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name)){
  const data=JSON.parse(readFileSync('dist/data/sectors/'+sector+'/elevation-srtm30m.json'));
  const central=sector==='poste-centrale';
  const src=central?createPosteElevation(data):createElevationSampler(data);
  const terrain=streetElevation(src,central);
  assert.equal(terrain.size,src.size);assert.equal(terrain.extent,src.extent);
  function range(s){
   const heights=[];
   for(let x=-600;x<=600;x+=25)for(let z=-600;z<=600;z+=25)heights.push(s.groundY(x,z));
   return Math.max(...heights)-Math.min(...heights);
  }
  assert.ok(range(terrain)>5&&range(terrain)<range(src)*.7,sector);
  if(central){
   const y=terrain.groundY;
   assert.ok(Math.abs(y(100,-100)-y(50,-100))<1);
   for(let x=-100;x<100;x+=4)for(let z=-150;z<80;z+=4)
    assert.ok(Math.hypot(y(x+1,z)-y(x,z),y(x,z+1)-y(x,z))<.045);
  }
 }
});
