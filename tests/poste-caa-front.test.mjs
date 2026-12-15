import {register} from 'node:module';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
register('./three-vendor-loader.mjs',import.meta.url);
const {caaFrontPlan,caaPhotoCamera,caaCornerRibbon}=await import('../dist/poste-caa-front.js');
const dataset=JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/yaounde-world.json',import.meta.url)));
test('the CAA outlook is framed below the roof and anchored to the mapped east corner',()=>{
 const b=dataset.buildings.find(o=>o.id==='756539874');
 const p=caaFrontPlan([{...b,baseY:4.7,h:34.5}]);
 assert.ok(p.x<-156.53&&p.x>-160&&Math.abs(p.z+158.78)<1);
 assert.equal(p.y,4.7);
 assert.ok(p.bandBottom+p.bandHeight<p.crownTop&&p.crownTop<p.h);
 assert.equal(caaFrontPlan(dataset.buildings.filter(o=>o!==b)),null);
});
test('the CAA viewpoint stays outside traffic and obstructions, or returns no frame',()=>{
 const b=dataset.buildings.find(o=>o.id==='756539874'),p=caaFrontPlan([{...b,baseY:0,h:34.5}]);
 const world={blocked:(x,z)=>z>-160,roadSurfaceAt:x=>x<-79};
 const c=caaPhotoCamera(world,p);
 assert.ok(c&&!world.blocked(c.x,c.z)&&!world.roadSurfaceAt(c.x,c.z));
 assert.equal(caaPhotoCamera({...world,blocked:()=>true},p),null);
});

test('the street version frames the blue glazing with a wider stone cornice',async()=>{
 const {facadeModules}=await import('../dist/poste-facades.js');
 const original=facadeModules('caa',32,34.5),street=facadeModules('caa',32,34.5,{caaStreet:true});
 const cap=a=>a.find(p=>p.material==='caaStone'&&p.w>30);
 assert.ok(cap(street).h>2*cap(original).h);
 assert.ok(street.filter(p=>p.material==='caaGlass').every(p=>Math.abs(p.y+p.h/2-(34.5-3.05))<1e-8));
});

test('the CAA corner glazing uses a regular rhythm on the existing bands',()=>{
 const r=caaCornerRibbon();
 assert.equal(r.faces.length,8);
 assert.ok(r.y-r.height/2>=3.44-1e-8&&r.y+r.height/2<=4.08+1e-8);
 assert.ok(r.faces.every(f=>f.cells.length===4&&f.cells.every(t=>Math.abs(t)+.112<.5)));
 assert.ok(r.faces.every((f,i)=>i===0||Math.abs(f.angle-r.faces[i-1].angle-Math.PI/4)<1e-8));
});

test('the CAA lookout distinguishes slim glass joints from the pale corner posts',async()=>{
 const {caaLookoutGrid}=await import('../dist/poste-caa-front.js');
 const after=caaLookoutGrid(3.24),before=caaLookoutGrid(3.24,false);
 assert.equal(after.rows.length,3);
 assert.ok(after.rows.every(r=>r>0&&r<1));
 assert.equal(after.verticals.length,7);
 assert.ok(after.verticals.every(x=>Math.abs(x)<.5));
 assert.ok(after.postWidth>0);
 assert.deepEqual(before.rows,[]);
 assert.equal(before.postWidth,0);
 assert.equal(caaLookoutGrid(.2),null);
});
