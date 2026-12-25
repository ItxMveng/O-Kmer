import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {register} from 'node:module';
import {POSTE_PILOT, posteSpawn, posteArrivalYaw, posteStops, nextPilotStep} from '../dist/poste-pilot.js';

register('./three-vendor-loader.mjs', import.meta.url);
const {createPosteInterior} = await import('../dist/poste-interior.js');
const {roadWidth, segmentDistance} = await import('../dist/world.js');

test('pilot points are on the mapped roadside and the spawn faces the actual POI', () => {
  const d=JSON.parse(readFileSync(new URL('../dist/data/sectors/poste-centrale/yaounde-world.json',import.meta.url)));
  const roadSegments=d.roads.flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,id:r.id,width:roadWidth(r.tags)})));
  const buildings=d.buildings.map(b=>({...b,minX:Math.min(...b.points.map(p=>p[0])),maxX:Math.max(...b.points.map(p=>p[0])),minZ:Math.min(...b.points.map(p=>p[1])),maxZ:Math.max(...b.points.map(p=>p[1]))}));
  const world={
   buildings,roadSegments,
   blocked:(x,z,r)=>buildings.some(b=>x>b.minX-r&&x<b.maxX+r&&z>b.minZ-r&&z<b.maxZ+r),
   roadSurfaceAt:(x,z)=>roadSegments.some(r=>segmentDistance(x,z,r.a,r.b)<r.width/2)
  };
  const spawn=posteSpawn(world), stops=posteStops(world,spawn);
  assert.ok(spawn && stops);
  assert.equal(spawn.roadId,POSTE_PILOT.roundabout);
  assert.equal(stops.shop.roadId,POSTE_PILOT.roundabout);
  assert.equal(stops.taxi.roadId,POSTE_PILOT.vogt);
  const office=buildings.find(b=>b.id===POSTE_PILOT.postOffice);
  assert.ok((-Math.sin(spawn.yaw))*((office.minX+office.maxX)/2-spawn.x)+(-Math.cos(spawn.yaw))*((office.minZ+office.maxZ)/2-spawn.z)>0);
  for(const p of [spawn,stops.shop,stops.taxi]) {
   assert.equal(world.roadSurfaceAt(p.x,p.z),false);
   assert.equal(world.blocked(p.x,p.z,.65),false);
  }
  assert.equal(posteStops(world,spawn,()=>true),null);
});

test('the shop, passage and open courtyard are traversable without clipping the walls', () => {
 const room=createPosteInterior();
 try {
  assert.equal(room.blocked(0,-3),true);
  assert.equal(room.blocked(-2.15,.65),true);
  assert.equal(room.blocked(1.7,-3.3),false);
  assert.equal(room.blocked(1.7,-6.5),false);
  const queue=[[0,3.8]],seen=new Set(),visited=[];
  while(queue.length){
   const [x,z]=queue.pop(), key=`${Math.round(x*10)},${Math.round(z*10)}`;
   if(seen.has(key)||room.blocked(x,z))continue;
   seen.add(key);visited.push([x,z]);
   for(const [dx,dz] of [[.2,0],[-.2,0],[0,.2],[0,-.2]])queue.push([x+dx,z+dz]);
  }
  for(const s of room.stations)assert.ok(visited.some(([x,z])=>Math.hypot(x-s.x,z-s.z)<.4),s.name);
 } finally {room.dispose();}
});

test('taxi encounter is unlocked by reaching the courtyard, never by skipping ahead', () => {
 assert.equal(nextPilotStep('shop','hail'),'shop');
 assert.equal(nextPilotStep('shop','courtyard'),'taxi');
 assert.equal(nextPilotStep('taxi','courtyard'),'taxi');
 assert.equal(nextPilotStep('taxi','hail'),'done');
 assert.equal(nextPilotStep('done','hail'),'done');
});

test('the gas drop-off lies on a walkable path after entering Ma Flo’s shop',()=>{
 const room=createPosteInterior(true),{x,z}=room.stations.find(s=>s.id==='gas-dropoff');
 for(let i=0;i<=24;i++){
  const t=i/24;
  room.position.set(x*t,0,3.8+(z-3.8)*t);
  assert.equal(room.blocked(room.position.x,room.position.z),false);
 }
 assert.equal(room.nearest()?.id,'gas-dropoff');
 room.finishGasDropoff();
 assert.equal(room.stations.some(s=>s.id==='gas-dropoff'),false);
 room.dispose();
});

test('arrival camera looks toward the landscaped island from the same spawn',()=>{const p={x:-6.22,z:-25.63};const yaw=posteArrivalYaw(p);assert.ok(-Math.sin(yaw)*(-4-p.x)-Math.cos(yaw)*(-85-p.z)>0);});
