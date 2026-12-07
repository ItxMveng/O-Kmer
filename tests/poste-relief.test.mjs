import {register} from 'node:module';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createElevationSampler} from '../dist/elevation.js';
import {createPosteElevation,posteSlopeOffset} from '../dist/poste-relief.js';
import {posteFacade,facadeModules} from '../dist/poste-facades.js';
register('./three-vendor-loader.mjs',import.meta.url);
const {BLUE_BILLBOARD,planPosteContext}=await import('../dist/poste-context.js');
const raw=JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/elevation-srtm30m.json',import.meta.url)));
test('local terrain is refined within the roundabout and unchanged at distance',()=>{
 const old=createElevationSampler(raw),current=createPosteElevation(raw);
 const rise=t=>t.groundY(51,-73)-t.groundY(51,-108);
 assert.equal(current.size,(old.size-1)*2+1);
 assert.equal(current.extent,old.extent);
 assert.equal(current.baseElevation,old.baseElevation);
 assert.ok(rise(current)>rise(old)+.15);
 for(const [x,z] of [[-300,-102],[250,-102],[30,70],[30,-280]])assert.ok(Math.abs(current.groundY(x,z)-old.groundY(x,z))<1e-8);
 assert.equal(posteSlopeOffset(1000,1000),0);
 for(let x=-110;x<140;x+=4)for(let z=-190;z<-20;z+=4)
   assert.ok(Math.abs(posteSlopeOffset(x,z)-posteSlopeOffset(x+1,z))<.06&&Math.abs(posteSlopeOffset(x,z)-posteSlopeOffset(x,z+1))<.06);
});
test('context uses the Blue slogan and gates the stylized right-hand building to the new pass',()=>{
 assert.equal(BLUE_BILLBOARD.name+' '+BLUE_BILLBOARD.line,'UN POINT C’EST BLUE');
 assert.equal(posteFacade('192838372',true,false),null);
 assert.equal(posteFacade('192838372',true,true).kind,'right-block');
 assert.ok(facadeModules('right-block',25,20.8).filter(p=>p.material==='rightBand').length>=6);
});
test('kiosks avoid pavement, mapped obstructions and mission locations',()=>{
 const world={blocked:()=>false,roadSurfaceAt:(x,z)=>Math.abs(z+111)<1.6,surfaceAt:()=>null};
 const reserve={x:-62,z:-111},plan=planPosteContext(world,[reserve]);
 assert.ok(plan.kiosks.length>=2&&plan.trees.length>=3);
 for(const p of plan.kiosks){
  assert.ok(Math.hypot(p.x-reserve.x,p.z-reserve.z)>=4);
  for(const z of [-p.d/2,0,p.d/2])assert.equal(world.roadSurfaceAt(p.x,p.z+z),false);
 }
});
