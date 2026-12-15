import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  DEFAULT_ROAD_WIDTHS,
  createBuildingCollider,
  createRoadIndex,
  roadWidth,
  segmentDistance,
  segmentBlocker,
  memoizeGroundTest,
  isPavedRoad,
  terrainFootprint,
  estimateBuildingEntrance
  ,
  createRoadSurfaceIndex,
  validateElectricNetwork,
  validatePolePlacement
} from '../dist/world-math.js';

test('roadWidth handles trunk, trunk_link, primary_link and custom config', () => {
  assert.equal(roadWidth({ highway: 'trunk' }), 14);
  assert.equal(roadWidth({ highway: 'trunk_link' }), 9);
  assert.equal(roadWidth({ highway: 'primary' }), 12);
  assert.equal(roadWidth({ highway: 'primary_link' }), 8);
  assert.equal(roadWidth({ highway: 'residential' }), 5);
  // Le plancher Math.max(2, ...) garantit une largeur minimale praticable de 2 m
  assert.equal(roadWidth({ highway: 'footway' }), 2);
  assert.equal(roadWidth({ highway: 'residential', width: '7.5' }), 7.5);
  assert.equal(roadWidth({ highway: 'trunk' }, { ...DEFAULT_ROAD_WIDTHS, trunk: 16 }), 16);
});

test('createBuildingCollider detects buildings across 160m spatial cell boundaries', () => {
  const size = 160;
  // Bâtiment situé entièrement dans la cellule (1, 0) : x de 160.2 à 168.2
  const b = {
    minX: 160.2,
    maxX: 168.2,
    minZ: 10,
    maxZ: 18,
    points: [[160.2, 10], [168.2, 10], [168.2, 18], [160.2, 18], [160.2, 10]]
  };
  const colliders = new Map([['1,0', [b]]]);
  const blocked = createBuildingCollider(colliders, size, 650);

  // Joueur en x = 159.95 (cellule 0,0) avec r = 0.35 : distance au mur = 0.25 < 0.35 -> DOIT bloquer
  assert.equal(blocked(159.95, 14, 0.35), true);
  // Véhicule en x = 158.5 (cellule 0,0) avec r = 2.4 : distance au mur = 1.7 < 2.4 -> DOIT bloquer
  assert.equal(blocked(158.5, 14, 2.4), true);
  // Joueur loin du mur (distance = 1.2 > 0.35) -> libre
  assert.equal(blocked(159.0, 14, 0.35), false);
  // Intérieur du bâtiment -> bloqué
  assert.equal(blocked(164, 14, 0.35), true);
  // Limites extérieures ±650m -> bloqué
  assert.equal(blocked(651, 0, 0.35), true);
  assert.equal(blocked(0, -651, 0.35), true);
});

test('createBuildingCollider blocks near building corners without clipping', () => {
  const b = {
    minX: 10,
    maxX: 20,
    minZ: 10,
    maxZ: 20,
    points: [[10, 10], [20, 10], [20, 20], [10, 20], [10, 10]]
  };
  const blocked = createBuildingCollider(new Map([['0,0', [b]]]), 160, 650);
  // Coin (10,10) : point à distance ~0.28 < 0.35 -> bloqué ; point à distance ~0.71 > 0.35 -> libre
  assert.equal(blocked(9.8, 9.8, 0.35), true);
  assert.equal(blocked(9.5, 9.5, 0.35), false);
});

test('createRoadIndex matches exact nearest road segment on yaounde-world.json', () => {
  const worldData = JSON.parse(fs.readFileSync(new URL('../dist/data/yaounde-world.json', import.meta.url), 'utf8'));
  const segments = worldData.roads.flatMap(r =>
    r.points.slice(1).map((b, i) => ({ a: r.points[i], b, width: roadWidth(r.tags), id: r.id }))
  );
  const nearest = createRoadIndex(segments, 80);

  const probes = [[-300, 250], [0, 0], [93, 48], [-576, 501], [159.9, 160.1], [-450, -320]];
  for (const [x, z] of probes) {
    const fast = nearest(x, z);
    let exactDist = Infinity;
    for (const s of segments) {
      const d = segmentDistance(x, z, s.a, s.b);
      if (d < exactDist) exactDist = d;
    }
    const fastDist = segmentDistance(x, z, fast.a, fast.b);
    assert.ok(Math.abs(fastDist - exactDist) < 1e-9, `Mismatch at (${x},${z}): ${fastDist} vs ${exactDist}`);
  }
});

test('paved surface classification excludes earth and footways',()=>{
  assert.equal(isPavedRoad({surface:'asphalt',highway:'residential'}),true);
  assert.equal(isPavedRoad({surface:'concrete',highway:'service'}),true);
  assert.equal(isPavedRoad({surface:'ground',highway:'residential'}),false);
  assert.equal(isPavedRoad({surface:'asphalt',highway:'footway'}),false);
});

test('terrainFootprint reports slope and local bounds',()=>{
  const footprint=[[0,0],[10,0],[10,10],[0,10],[0,0]];
  const result=terrainFootprint((x,z)=>700+x*.1+z*.2,footprint);
  assert.equal(result.min,700);
  assert.ok(result.max>=703);
  assert.ok(result.slope>0);
  assert.ok(result.average>700);
});

test('building entrance faces nearest road and reports ground level',()=>{
  const entrance=estimateBuildingEntrance([[0,0],[10,0],[10,10],[0,10],[0,0]],(x,z)=>700+x*.01,( {a:[0,15],b:[10,15],width:5} ));
  assert.ok(entrance);
  assert.equal(entrance.facingRoad,true);
  assert.ok(Number.isFinite(entrance.groundY));
});

test('road surface index distinguishes roadway from lateral placement',()=>{
  const index=createRoadSurfaceIndex([{a:[0,0],b:[100,0],width:10}],()=>700);
  assert.ok(index(50,2));
  assert.equal(index(50,8),null);
});

test('road surface index preserves separate parallel roads',()=>{
  const index=createRoadSurfaceIndex([
   {a:[0,0],b:[100,0],width:6},
   {a:[0,20],b:[100,20],width:6}
  ],()=>700);
  assert.ok(index(50,2));
  assert.ok(index(50,20));
  assert.equal(index(50,10),null);
});

test('electric network rejects invalid connections and duplicate pairs',()=>{
  const nodes=[{id:'a'},{id:'b'},{id:'c'}];
  assert.equal(validateElectricNetwork(nodes,[{a:nodes[0],b:nodes[1]},{a:nodes[1],b:nodes[2]}]).valid,true);
  const invalid=validateElectricNetwork(nodes,[{a:nodes[0],b:nodes[1]},{a:nodes[1],b:nodes[0]}]);
  assert.equal(invalid.valid,false);
});

test('pole placement rejects roads and buildings',()=>{
  assert.equal(validatePolePlacement({x:10,z:10},()=>({road:true}),()=>false).reason,'roadway');
  assert.equal(validatePolePlacement({x:10,z:10},()=>null,()=>true).reason,'building');
  assert.equal(validatePolePlacement({x:10,z:10},()=>null,()=>false).valid,true);
});

test('indexed proximity preserves original segment identity on ties and finds adjacent cells',()=>{
 const first={id:'first',a:[-11,4],b:[7,4]},second={id:'second',a:[-11,-4],b:[7,-4]};
 // The converging ways share an endpoint; the same in-cell road wins the tie.
 const t1={id:'join-a',a:[2,2],b:[5,5]},t2={id:'join-b',a:[2,2],b:[9,7]};
 const sameCell=createRoadIndex([t1,t2],10);
 assert.equal(sameCell(2,2),t1);
 const across=createRoadIndex([first,second],10);
 assert.equal(across(3,3.8),first);
 assert.equal(across(3,-3.8),second);
 assert.equal(across(700,-700),second);
 assert.equal(across(NaN,1),null);
 assert.equal(createRoadIndex([])(0,0),null);
});

test('static segment broad-phase preserves exact distance checks and thresholds',()=>{
 const segments=[{a:[0,0],b:[2,0]},{a:[6,-8],b:[3,-2]},{a:[-5,4],b:[-5,4]}];
 const blocked=segmentBlocker(segments,.25);
 for(const r of [0,.35,1.5,20]){
  for(let ix=-80;ix<=80;ix++)for(let iz=-70;iz<=70;iz++){
   const x=ix/5,z=iz/7;
   assert.equal(blocked(x,z,r),segments.some(({a,b})=>segmentDistance(x,z,a,b)<r+.25));
  }
 }
 assert.equal(blocked(1,.25,0),false);
 assert.equal(blocked(1,.25-Number.EPSILON,0),true);
 assert.equal(segmentBlocker([],1)(0,0),false);
});
test('static support queries reuse both accepted and rejected exact points',()=>{
 let calls=0;
 const memo=memoizeGroundTest(([x,z])=>{calls++;return x>z;});
 assert.equal(memo([2,1]),true);assert.equal(memo([2,1]),true);
 assert.equal(memo([2,2]),false);assert.equal(memo([2,2]),false);
 assert.equal(memo([2+Number.EPSILON*2,2]),true);
 assert.equal(calls,3);
});
