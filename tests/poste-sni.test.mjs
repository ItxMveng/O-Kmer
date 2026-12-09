import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {register} from 'node:module';
register('./three-vendor-loader.mjs',import.meta.url);
const {SNI_ID,sniPlan,sniPanelPlan,sniCamera}=await import('../dist/poste-sni.js');
const {insidePolygon,roadWidth,segmentDistance}=await import('../dist/world.js');
const data=JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/yaounde-world.json',import.meta.url)));
const b=data.buildings.find(o=>o.id===SNI_ID);

test('the SNI upper floors are inset and retain the mapped full podium footprint',()=>{
 const s=sniPlan(b);
 assert.equal(b.tags['building:levels'],'17');
 assert.strictEqual(s.base,b.points);
 assert.ok(s.podium<10&&s.height>49&&s.crest>1.5);
 for(let i=1;i<s.tower.length;i++){
  const a=s.tower[i-1],e=s.tower[i];
  for(let n=0;n<10;n++)assert.equal(insidePolygon(a[0]+(e[0]-a[0])*n/10,a[1]+(e[1]-a[1])*n/10,b.points),true);
 }
 assert.equal(sniPlan({...b,id:'198990014'}),null);
 assert.equal(sniPlan({...b,points:[]}),null);
});
test('the two tall façades and the podium use different window rhythms',()=>{
 const broad=sniPanelPlan(29.3,45.5),returnSide=sniPanelPlan(18.86,45.5),podium=sniPanelPlan(54,7.7,true);
 assert.equal(broad.n,16);
 assert.equal(returnSide.n,10);
 assert.equal(broad.rows,15);
 assert.equal(podium.rows,2);
 assert.ok(podium.top<7.7&&podium.bottom>0);
 assert.equal(sniPanelPlan(1.7,7.7,true),null);
});
test('the SNI inspection camera stands on the sidewalk side, in front of the mapped shaft',()=>{
 const roadSegments=data.roads.flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,id:r.id,width:roadWidth(r.tags)})));
 const world={buildings:data.buildings,roadSegments,blocked:(x,z)=>data.buildings.some(b=>insidePolygon(x,z,b.points)),roadSurfaceAt:(x,z)=>roadSegments.some(r=>segmentDistance(x,z,r.a,r.b)<r.width/2)};
 const p=sniCamera(world);
 assert.ok(p&&p.x<100);
 assert.equal(world.blocked(p.x,p.z),false);
 assert.equal(world.roadSurfaceAt(p.x,p.z),false);
 assert.equal(sniCamera({...world,buildings:[]}),null);
});

test('the revised shaft has a broad street-facing window wall and a short return, while the mapped base and height are unchanged',()=>{
 const old=sniPlan(b,{refined:false}),next=sniPlan(b);
 const span=(p,a,c)=>Math.hypot(p[a][0]-p[c][0],p[a][1]-p[c][1]);
 assert.strictEqual(next.base,old.base);
 assert.equal(next.podium,old.podium);
 assert.equal(next.height,old.height);
 assert.equal(next.crest,old.crest);
 assert.ok(span(next.tower,0,3)>span(old.tower,0,3)*1.5);
 assert.ok(span(next.tower,3,2)<span(old.tower,3,2)*.55);
 assert.ok(sniPanelPlan(span(next.tower,0,3),next.height-next.podium).n>=15);
});

test('the tower finish reduces glare and fin bulk without restyling the plinth or moving the glass plane',async()=>{
 const {sniTowerFinish}=await import('../dist/poste-sni.js');
 const old=sniTowerFinish(false,false),now=sniTowerFinish(false,true);
 assert.equal(old.darkGlass,false);
 assert.equal(now.darkGlass,true);
 assert.ok(now.width<old.width&&now.depth<old.depth);
 assert.ok(Math.abs((now.standOff-now.depth/2)-(old.standOff-old.depth/2))<.002);
 assert.deepEqual(sniTowerFinish(true,true),sniTowerFinish(true,false));
});
