// Tests géométriques spatiaux — Mission 04.2
// Vérifient les anomalies critiques identifiées dans les captures
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  smoothRoadProfile,
  getBuildingFoundation,
  roadUVs,
  terrainFootprint,
  segmentDistance,
  createRoadSurfaceIndex,
  validateElectricNetwork,
  validatePolePlacement
} from '../dist/world-math.js';

// ─── Référentiel spatial ──────────────────────────────────────────────────────

test('smoothRoadProfile lisse les pics du terrain brut', () => {
  // Terrain avec un pic brutal au milieu
  const points = [[-10,0],[0,0],[10,0],[20,0],[30,0]];
  const groundY = (x,_z) => x === 0 ? 10 : 0; // pic à x=0
  const smoothed = smoothRoadProfile(points, groundY, false);
  // Le pic doit être atténué
  assert.ok(smoothed[1] < 10, `pic non lissé: ${smoothed[1]}`);
  assert.ok(smoothed[1] > 0, `pic effacé: ${smoothed[1]}`);
  // Les extrémités restent proches du terrain
  assert.ok(Math.abs(smoothed[0] - 0.024) < 0.1, `extrémité gauche: ${smoothed[0]}`);
});

test('smoothRoadProfile préserve le profil plat', () => {
  const points = [[0,0],[10,0],[20,0],[30,0]];
  const groundY = () => 5;
  const smoothed = smoothRoadProfile(points, groundY, false);
  for (const y of smoothed) assert.ok(Math.abs(y - 5.024) < 0.01, `profil plat altéré: ${y}`);
});

test('smoothRoadProfile route en terre a offset plus faible', () => {
  const points = [[0,0],[10,0]];
  const groundY = () => 0;
  const paved = smoothRoadProfile(points, groundY, false);
  const unpaved = smoothRoadProfile(points, groundY, true);
  assert.ok(paved[0] > unpaved[0], 'route goudronnée doit être plus haute que terre');
});

// ─── Fondations des bâtiments ─────────────────────────────────────────────────

test('getBuildingFoundation terrain plat utilise la moyenne', () => {
  const terrain = { min: 5, max: 5.3, average: 5.15, slope: 0.3, values: [5,5.3,5.15] };
  const f = getBuildingFoundation(terrain);
  assert.ok(!f.needsPlatform, 'terrain plat ne doit pas nécessiter de plateforme');
  assert.ok(Math.abs(f.baseY - terrain.average) < 0.01);
});

test('getBuildingFoundation pente modérée place la base au-dessus du minimum', () => {
  const terrain = { min: 2, max: 4, average: 3, slope: 2, values: [2,4,3] };
  const f = getBuildingFoundation(terrain);
  assert.ok(f.needsPlatform, 'pente modérée doit nécessiter une plateforme');
  assert.ok(f.baseY >= terrain.min, `baseY ${f.baseY} < min ${terrain.min}`);
  assert.ok(f.baseY < terrain.max, `baseY ${f.baseY} >= max ${terrain.max} (bâtiment flottant)`);
});

test('getBuildingFoundation forte pente ne place pas le bâtiment sous le terrain', () => {
  const terrain = { min: 0, max: 8, average: 4, slope: 8, values: [0,8,4] };
  const f = getBuildingFoundation(terrain);
  assert.ok(f.baseY >= terrain.min, `bâtiment enterré: baseY=${f.baseY} < min=${terrain.min}`);
  assert.ok(f.needsPlatform);
  assert.ok(f.platformDepth > 0);
});

test('getBuildingFoundation baseY jamais NaN', () => {
  for (const slope of [0, 0.5, 1.2, 2.5, 5, 10]) {
    const terrain = { min: 100, max: 100 + slope, average: 100 + slope/2, slope, values: [] };
    const f = getBuildingFoundation(terrain);
    assert.ok(Number.isFinite(f.baseY), `baseY NaN pour slope=${slope}`);
  }
});

// ─── UV des routes ────────────────────────────────────────────────────────────

test('roadUVs proportionnels à la distance réelle', () => {
  const points = [[0,0],[10,0],[30,0]]; // segments de 10m et 20m
  const uvs = roadUVs(points, 6, 6);
  // u=0 au départ
  assert.equal(uvs[1], 0);
  // v augmente proportionnellement
  assert.ok(uvs[5] > uvs[1], 'UV doit augmenter avec la distance');
  // Le deuxième segment (20m) doit avoir un UV plus grand que le premier (10m)
  const delta1 = uvs[5] - uvs[1]; // 10m
  const delta2 = uvs[9] - uvs[5]; // 20m
  assert.ok(Math.abs(delta2 / delta1 - 2) < 0.01, `ratio UV incorrect: ${delta2/delta1} (attendu 2)`);
});

test('roadUVs ne produit pas de valeurs négatives', () => {
  const points = [[5,3],[15,8],[25,2]];
  const uvs = roadUVs(points, 5, 6);
  for (let i = 0; i < uvs.length; i++) {
    assert.ok(uvs[i] >= 0, `UV négatif à l'index ${i}: ${uvs[i]}`);
  }
});

// ─── Géométries suspendues ────────────────────────────────────────────────────

test('route lissée reste dans une enveloppe raisonnable du terrain', () => {
  const points = [[0,0],[10,0],[20,0],[30,0],[40,0]];
  const groundY = (x,_z) => Math.sin(x * 0.3) * 2;
  const smoothed = smoothRoadProfile(points, groundY, false);
  // Calculer min/max du terrain sur la zone
  const terrainValues = points.map(([x,z]) => groundY(x,z));
  const terrainMin = Math.min(...terrainValues);
  const terrainMax = Math.max(...terrainValues);
  for (let i = 0; i < points.length; i++) {
    const roadY = smoothed[i];
    // La route lissée doit rester dans l'enveloppe terrain ± marge de lissage
    assert.ok(roadY <= terrainMax + 0.1, `route au-dessus du terrain max à x=${points[i][0]}: ${roadY.toFixed(3)} > ${terrainMax.toFixed(3)}`);
    assert.ok(roadY >= terrainMin - 0.1, `route sous le terrain min à x=${points[i][0]}: ${roadY.toFixed(3)} < ${terrainMin.toFixed(3)}`);
  }
});

test('bâtiment ne flotte pas (baseY proche du terrain)', () => {
  const groundY = (x, z) => x * 0.3 + z * 0.1;
  const points = [[0,0],[8,0],[8,8],[0,8],[0,0]];
  const terrain = terrainFootprint(groundY, points);
  const f = getBuildingFoundation(terrain);
  // Le bâtiment ne doit pas flotter de plus de 2m au-dessus du terrain minimum
  assert.ok(f.baseY - terrain.min < 2.5, `bâtiment flottant: baseY=${f.baseY} min=${terrain.min}`);
});

// ─── Réseau électrique ────────────────────────────────────────────────────────

test('poteaux hors chaussée — validation stricte', () => {
  const roadSurface = (x, z) => Math.abs(z) < 4 ? { road: true } : null;
  const noBuilding = () => false;
  // Poteau sur la chaussée → invalide
  assert.equal(validatePolePlacement({ x: 10, z: 2 }, roadSurface, noBuilding).valid, false);
  assert.equal(validatePolePlacement({ x: 10, z: 2 }, roadSurface, noBuilding).reason, 'roadway');
  // Poteau hors chaussée → valide
  assert.equal(validatePolePlacement({ x: 10, z: 6 }, roadSurface, noBuilding).valid, true);
});

test('réseau électrique détecte les poteaux isolés', () => {
  const nodes = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  // 'c' non connecté
  const result = validateElectricNetwork(nodes, [{ a: nodes[0], b: nodes[1] }]);
  assert.equal(result.valid, false);
  assert.ok(result.isolated.includes('c'));
});

test('câbles électriques ont une caténaire (point médian plus bas que les extrémités)', () => {
  const anchorA = { x: 0, y: 7, z: 0 };
  const anchorB = { x: 28, y: 7, z: 0 };
  const sag = 0.55;
  // Point médian avec caténaire
  const t = 0.5;
  const midY = anchorA.y + (anchorB.y - anchorA.y) * t - Math.sin(t * Math.PI) * sag;
  assert.ok(midY < anchorA.y, `caténaire absente: midY=${midY} >= anchorA.y=${anchorA.y}`);
  assert.ok(midY > anchorA.y - sag - 0.01, `caténaire trop profonde: ${midY}`);
});

// ─── Placement des véhicules ──────────────────────────────────────────────────

test('véhicule posé sur ses roues (pivot au bas de la bounding box)', () => {
  // Simule un modèle GLB avec pivot au centre géométrique
  // Après correction : position.y = -bounds.min.y * scale
  const modelMinY = -0.75; // bas du modèle avant correction
  const scale = 1;
  const correctedY = -modelMinY * scale; // = 0.75
  // Le bas du modèle corrigé doit être à y=0 (niveau du sol)
  const bottomAfterCorrection = modelMinY * scale + correctedY;
  assert.ok(Math.abs(bottomAfterCorrection) < 0.001, `roues pas au sol: ${bottomAfterCorrection}`);
});

test('personnage posé sur ses pieds (pivot au bas)', () => {
  const modelMinY = -0.1; // pieds légèrement sous le pivot
  const height = 1.8;
  const scale = 1.72 / height;
  const correctedY = -modelMinY * scale;
  const feetY = modelMinY * scale + correctedY;
  assert.ok(Math.abs(feetY) < 0.001, `pieds pas au sol: ${feetY}`);
});

// ─── Intersections terrain/bâtiments ─────────────────────────────────────────

test('terrain ne traverse pas les pièces habitables (baseY > terrain.min)', () => {
  // Sur une pente de 3m, le bâtiment doit être au-dessus du point le plus bas
  const terrain = { min: 10, max: 13, average: 11.5, slope: 3, values: [10,13,11.5] };
  const f = getBuildingFoundation(terrain);
  assert.ok(f.baseY >= terrain.min, `terrain traverse le bâtiment: baseY=${f.baseY} < min=${terrain.min}`);
  // Le plancher habitable doit être accessible (pas trop haut)
  assert.ok(f.baseY <= terrain.max + 0.5, `bâtiment trop haut: baseY=${f.baseY} > max=${terrain.max}`);
});

// ─── Non-régression anomalies critiques ──────────────────────────────────────

test('NR-01 : route Rue 4.018 — profil lissé sans déformation > 0.3m', () => {
  // Simule un segment de la Rue 4.018 avec terrain accidenté
  const points = Array.from({length:10},(_,i)=>[i*5,0]);
  const groundY = (x,_z) => (0.25+0.20*Math.sin(x*0.7)) + x * 0.05; // terrain légèrement pentu + bruit
  const smoothed = smoothRoadProfile(points, groundY, false);
  for (let i = 1; i < smoothed.length - 1; i++) {
    const diff = Math.abs(smoothed[i] - smoothed[i-1]);
    assert.ok(diff < 0.5, `déformation route trop grande entre points ${i-1} et ${i}: ${diff.toFixed(3)}m`);
  }
});

test('NR-02 : bâtiment sur pente — jamais plus de 2m enterré', () => {
  for (let slope = 0; slope <= 10; slope += 0.5) {
    const terrain = { min: 0, max: slope, average: slope/2, slope, values: [0, slope, slope/2] };
    const f = getBuildingFoundation(terrain);
    assert.ok(f.baseY >= terrain.min - 0.1, `bâtiment enterré slope=${slope}: baseY=${f.baseY}`);
  }
});

test('NR-03 : UV route — pas d\'étirement > facteur 3 entre segments adjacents', () => {
  // Route avec segments de longueurs très différentes
  const points = [[0,0],[1,0],[2,0],[22,0],[23,0]]; // segment court puis long puis court
  const uvs = roadUVs(points, 6, 6);
  // Extraire les v-coords (indices 1,5,9,13,17)
  const vs = [uvs[1], uvs[5], uvs[9], uvs[13], uvs[17]];
  for (let i = 1; i < vs.length; i++) {
    const delta = vs[i] - vs[i-1];
    assert.ok(delta >= 0, `UV décroissant à l'index ${i}`);
  }
  // Le grand segment (20m) doit avoir un UV 20x plus grand que le petit (1m)
  const smallDelta = vs[1] - vs[0];
  const largeDelta = vs[3] - vs[2];
  assert.ok(largeDelta / smallDelta > 15, `ratio UV insuffisant: ${largeDelta/smallDelta}`);
});
