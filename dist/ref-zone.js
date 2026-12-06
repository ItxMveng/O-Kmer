// Zone de référence — Blvd OCAM / Rue Joseph Ayissi / Place d'Awae
// Périmètre : x [140, 270], z [-70, 70] — ~130m × 140m
// Intégré au jeu principal, utilise le même pipeline que buildWorld.
import * as T from 'three';
import {mergeGeometries} from './vendor/utils/BufferGeometryUtils.js';
import {
  segmentDistance,
  roadWidth,
  isPavedRoad,
  terrainFootprint,
  getBuildingFoundation,
  smoothRoadProfile,
  roadUVs,
  insidePolygon
} from './world-math.js';

// Limites de la zone de référence
export const REF_BOUNDS = {minX:140, maxX:270, minZ:-70, maxZ:70};

// Vérifie si un point est dans la zone de référence (avec marge)
export function inRefZone(x, z, margin=20) {
  return x >= REF_BOUNDS.minX - margin && x <= REF_BOUNDS.maxX + margin
      && z >= REF_BOUNDS.minZ - margin && z <= REF_BOUNDS.maxZ + margin;
}

// ─── Sous-mission A : socle géométrique ──────────────────────────────────────

/**
 * Construit la surface de terrain aplanie sous les routes de la zone.
 * Évite les déformations du terrain SRTM brut sous la chaussée.
 */
function buildRoadBed(scene, road, groundY, materials) {
  const p = road.points.filter((_, i, arr) => {
    // Garder uniquement les points dans ou proches de la zone
    const x = arr[i][0], z = arr[i][1];
    return x >= REF_BOUNDS.minX - 30 && x <= REF_BOUNDS.maxX + 30
        && z >= REF_BOUNDS.minZ - 30 && z <= REF_BOUNDS.maxZ + 30;
  });
  if (p.length < 2) return null;

  const width = roadWidth(road.tags);
  const unpaved = !isPavedRoad(road.tags);
  const smoothed = smoothRoadProfile(p, groundY, unpaved);
  const uvData = roadUVs(p, width, 6);

  const left = [], right = [];
  for (let i = 0; i < p.length; i++) {
    const before = p[Math.max(0, i-1)], after = p[Math.min(p.length-1, i+1)];
    const tx = after[0]-before[0], tz = after[1]-before[1];
    const len = Math.hypot(tx, tz) || 1;
    const nx = -tz/len, nz = tx/len;
    // Miter limité pour éviter les artefacts aux virages serrés
    const cos = Math.abs(tx/len * nx + tz/len * nz);
    const miter = Math.min(2.0, 1 / Math.max(0.6, cos + 0.6));
    const hw = (width/2) * miter;
    const y = smoothed[i];
    left.push([p[i][0] + nx*hw, y, p[i][1] + nz*hw]);
    right.push([p[i][0] - nx*hw, y, p[i][1] - nz*hw]);
  }

  const positions = [], indices = [], uv = [];
  for (let i = 0; i < p.length; i++) {
    positions.push(...left[i], ...right[i]);
    uv.push(0, uvData[i*4+1], 1, uvData[i*4+3]);
    if (i < p.length-1) {
      const b = i*2;
      indices.push(b, b+1, b+2, b+2, b+1, b+3);
    }
  }

  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mat = unpaved ? materials.dirt : materials.asphalt;
  const mesh = new T.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.renderOrder = 1; // au-dessus du terrain
  scene.add(mesh);

  // Accotement en terre (bande de 0.8m de chaque côté)
  if (!unpaved) {
    const shoulderPositions = [], shoulderUV = [], shoulderIdx = [];
    for (let i = 0; i < p.length; i++) {
      const before = p[Math.max(0, i-1)], after = p[Math.min(p.length-1, i+1)];
      const tx = after[0]-before[0], tz = after[1]-before[1];
      const len = Math.hypot(tx, tz) || 1;
      const nx = -tz/len, nz = tx/len;
      const hw = width/2;
      const y = smoothed[i];
      // Bord intérieur = bord de la route, bord extérieur = +0.8m
      for (const side of [-1, 1]) {
        shoulderPositions.push(
          p[i][0] + nx*hw*side, y, p[i][1] + nz*hw*side,
          p[i][0] + nx*(hw+0.8)*side, groundY(p[i][0] + nx*(hw+0.8)*side, p[i][1] + nz*(hw+0.8)*side), p[i][1] + nz*(hw+0.8)*side
        );
        shoulderUV.push(0, i*0.5, 1, i*0.5);
      }
    }
    // Triangulation des accotements (2 bandes, une par côté)
    for (let side = 0; side < 2; side++) {
      const base = side * 2;
      for (let i = 0; i < p.length-1; i++) {
        const b = base + i*4;
        shoulderIdx.push(b, b+1, b+4, b+4, b+1, b+5);
      }
    }
    if (shoulderIdx.length) {
      const sg = new T.BufferGeometry();
      sg.setAttribute('position', new T.Float32BufferAttribute(shoulderPositions, 3));
      sg.setAttribute('uv', new T.Float32BufferAttribute(shoulderUV, 2));
      sg.setIndex(shoulderIdx);
      sg.computeVertexNormals();
      const sm = new T.Mesh(sg, materials.dirt);
      sm.receiveShadow = true;
      scene.add(sm);
    }
  }

  return {left, right, smoothed, width, unpaved, points: p};
}

// ─── Sous-mission B : trottoirs et bordures ───────────────────────────────────

function buildSidewalk(scene, roadData, materials) {
  if (roadData.unpaved || roadData.points.length < 2) return;
  const {left, right, smoothed, width, points} = roadData;

  for (const side of [-1, 1]) {
    const edge = side === -1 ? left : right;
    const sp = [], si = [], suv = [];
    for (let i = 0; i < points.length; i++) {
      const before = points[Math.max(0, i-1)], after = points[Math.min(points.length-1, i+1)];
      const tx = after[0]-before[0], tz = after[1]-before[1];
      const len = Math.hypot(tx, tz) || 1;
      const nx = -tz/len, nz = tx/len;
      const hw = width/2;
      const y = smoothed[i] + 0.04; // trottoir légèrement surélevé
      // Bord intérieur (au bord de la route)
      sp.push(points[i][0] + nx*hw*side, y, points[i][1] + nz*hw*side);
      // Bord extérieur (+0.9m)
      sp.push(points[i][0] + nx*(hw+0.9)*side, y, points[i][1] + nz*(hw+0.9)*side);
      suv.push(0, i*0.5, 1, i*0.5);
      if (i < points.length-1) {
        const b = i*2;
        si.push(b, b+1, b+2, b+2, b+1, b+3);
      }
    }
    const sg = new T.BufferGeometry();
    sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3));
    sg.setAttribute('uv', new T.Float32BufferAttribute(suv, 2));
    sg.setIndex(si);
    sg.computeVertexNormals();
    const mesh = new T.Mesh(sg, materials.concrete);
    mesh.receiveShadow = true;
    scene.add(mesh);

    // Bordure (kerb) — petit mur vertical de 0.12m
    for (let i = 0; i < points.length-1; i++) {
      const a = [points[i][0] + (side === -1 ? left[i][0]-points[i][0] : right[i][0]-points[i][0]) + points[i][0],
                 points[i][2] || points[i][1]];
      // Simplifié : bordure comme fine boîte le long du bord de route
      const ax = edge[i][0], az = edge[i][2];
      const bx = edge[i+1][0], bz = edge[i+1][2];
      const segLen = Math.hypot(bx-ax, bz-az);
      if (segLen < 0.1) continue;
      const geo = new T.BoxGeometry(segLen, 0.12, 0.14);
      geo.rotateY(-Math.atan2(bz-az, bx-ax));
      geo.translate((ax+bx)/2, smoothed[i]+0.06, (az+bz)/2);
      const mesh2 = new T.Mesh(geo, materials.concrete);
      mesh2.castShadow = true;
      scene.add(mesh2);
    }
  }
}

// ─── Sous-mission C : bâtiments avec fondations correctes ────────────────────

function buildRefBuilding(scene, b, groundY, materials, roadSegments) {
  const p = b.points;
  const xs = p.map(a => a[0]), zs = p.map(a => a[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minZ = Math.min(...zs), maxZ = Math.max(...zs);
  const cx = (minX+maxX)/2, cz = (minZ+maxZ)/2;

  const terrain = terrainFootprint(groundY, p);
  const foundation = getBuildingFoundation(terrain);
  const baseY = foundation.baseY;

  const h = Math.min(28, Math.max(2.8,
    parseFloat(b.tags.height) ||
    parseFloat(b.tags['building:levels'])*3.1 ||
    3.2 + (b.tags.shop || b.tags.amenity ? 3.1 : 0)
  ));

  // Plateforme de terrassement si nécessaire
  if (foundation.needsPlatform) {
    const shape = new T.Shape(p.map(([x, z]) => new T.Vector2(x, -z)));
    const depth = Math.max(0.15, foundation.platformDepth);
    const platGeo = new T.ExtrudeGeometry(shape, {depth, bevelEnabled: false});
    platGeo.rotateX(Math.PI/2);
    platGeo.translate(0, baseY, 0);
    const platMesh = new T.Mesh(platGeo, materials.concrete);
    platMesh.receiveShadow = true;
    scene.add(platMesh);

    // Murs de soutènement sur les côtés exposés
    if (terrain.slope > 1.5) {
      for (let i = 0; i < p.length-1; i++) {
        const a = p[i], end = p[i+1];
        const ya = groundY(a[0], a[1]), yb = groundY(end[0], end[1]);
        const wallH = Math.max(0, baseY - Math.min(ya, yb));
        if (wallH > 0.2) {
          const len = Math.hypot(end[0]-a[0], end[1]-a[1]);
          if (len < 0.1) continue;
          const geo = new T.PlaneGeometry(len, wallH);
          const uvAttr = geo.attributes.uv;
          for (let j = 0; j < uvAttr.count; j++)
            uvAttr.setXY(j, uvAttr.getX(j)*len/3, uvAttr.getY(j)*wallH/3);
          geo.rotateY(-Math.atan2(end[1]-a[1], end[0]-a[0]));
          geo.translate((a[0]+end[0])/2, Math.min(ya,yb)+wallH/2, (a[1]+end[1])/2);
          const mesh = new T.Mesh(geo, materials.concrete);
          mesh.castShadow = true;
          scene.add(mesh);
        }
      }
    }
  }

  // Murs
  const wallMat = materials.walls[Number(b.id) % materials.walls.length];
  for (let i = 0; i < p.length-1; i++) {
    const a = p[i], end = p[i+1];
    const len = Math.hypot(end[0]-a[0], end[1]-a[1]);
    if (len < 0.1) continue;
    const geo = new T.PlaneGeometry(len, h);
    const uvAttr = geo.attributes.uv;
    for (let j = 0; j < uvAttr.count; j++)
      uvAttr.setXY(j, uvAttr.getX(j)*len/3, uvAttr.getY(j)*h/3);
    geo.rotateY(-Math.atan2(end[1]-a[1], end[0]-a[0]));
    geo.translate((a[0]+end[0])/2, baseY+h/2, (a[1]+end[1])/2);
    const mesh = new T.Mesh(geo, wallMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
  }

  // Toit
  const shape = new T.Shape(p.map(([x, z]) => new T.Vector2(x, -z)));
  const roofGeo = new T.ShapeGeometry(shape);
  roofGeo.rotateX(-Math.PI/2);
  roofGeo.translate(0, baseY+h+0.1, 0);
  const roofMesh = new T.Mesh(roofGeo, materials.roof);
  roofMesh.castShadow = true;
  scene.add(roofMesh);

  // Escaliers d'accès si pente > 0.9m
  if (terrain.slope > 0.9 && roadSegments) {
    const nearRoad = roadSegments.reduce((best, r) => {
      const d = segmentDistance(cx, cz, r.a, r.b);
      return d < (best?.dist ?? Infinity) ? {r, dist: d} : best;
    }, null)?.r;

    if (nearRoad) {
      // Trouver la façade la plus proche de la route
      let bestFacade = null, bestDist = Infinity;
      for (let i = 0; i < p.length-1; i++) {
        const a = p[i], end = p[i+1];
        const mx = (a[0]+end[0])/2, mz = (a[1]+end[1])/2;
        const d = segmentDistance(mx, mz, nearRoad.a, nearRoad.b);
        if (d < bestDist) { bestDist = d; bestFacade = {a, end, mx, mz, i}; }
      }
      if (bestFacade && bestDist < nearRoad.width/2 + 8) {
        const {mx, mz} = bestFacade;
        const roadY = groundY(mx, mz);
        const rise = Math.max(0, roadY - baseY);
        if (rise > 0.3 && rise < 3.0) {
          const count = Math.max(2, Math.min(8, Math.ceil(rise / 0.22)));
          const stepH = rise / count;
          const dx = bestFacade.end[0]-bestFacade.a[0], dz = bestFacade.end[1]-bestFacade.a[1];
          const len = Math.hypot(dx, dz) || 1;
          const nx = -dz/len, nz = dx/len;
          // Orienter les marches vers la route
          const toRoad = segmentDistance(mx+nx, mz+nz, nearRoad.a, nearRoad.b) <
                         segmentDistance(mx-nx, mz-nz, nearRoad.a, nearRoad.b) ? 1 : -1;
          for (let s = 0; s < count; s++) {
            const dist = 0.2 + s*0.32;
            const sx = mx + nx*toRoad*dist, sz = mz + nz*toRoad*dist;
            const geo = new T.BoxGeometry(Math.min(2.4, len*0.6), stepH*(s+1), 0.32);
            geo.translate(sx, roadY - stepH*(s+0.5), sz);
            const mesh = new T.Mesh(geo, materials.concrete);
            mesh.castShadow = true;
            scene.add(mesh);
          }
        }
      }
    }
  }

  return {cx, cz, baseY, h, terrain};
}

// ─── Sous-mission D : réseau électrique de la zone ───────────────────────────

function buildRefElectric(scene, roadData, groundY, materials) {
  if (roadData.unpaved || roadData.points.length < 2) return [];
  const {points, smoothed, width} = roadData;
  const dark = new T.MeshStandardMaterial({color:'#262a25', roughness:1});
  const concrete = materials.concrete;
  const poles = [];

  const before = points[0], after = points[1];
  const tx = after[0]-before[0], tz = after[1]-before[1];
  const len0 = Math.hypot(tx, tz) || 1;
  const nx0 = -tz/len0, nz0 = tx/len0;
  const poleOffset = width/2 + 1.8;

  let prev = null;
  for (let d = 4; d < points.length; d += 3) {
    const i = Math.min(d, points.length-1);
    const bef = points[Math.max(0, i-1)], aft = points[Math.min(points.length-1, i+1)];
    const tdx = aft[0]-bef[0], tdz = aft[1]-bef[1];
    const tlen = Math.hypot(tdx, tdz) || 1;
    const nx = -tdz/tlen, nz = tdx/tlen;

    const x = points[i][0] + nx*poleOffset;
    const z = points[i][1] + nz*poleOffset;
    if (Math.abs(x) > 640 || Math.abs(z) > 640) continue;

    const gy = groundY(x, z);

    // Poteau
    const poleGeo = new T.CylinderGeometry(0.09, 0.16, 7.4, 9);
    poleGeo.translate(x, gy+3.7, z);
    const poleMesh = new T.Mesh(poleGeo, concrete);
    poleMesh.castShadow = true;
    scene.add(poleMesh);

    // Traverse
    const crossGeo = new T.BoxGeometry(1.7, 0.1, 0.12);
    crossGeo.translate(x, gy+6.9, z);
    scene.add(new T.Mesh(crossGeo, new T.MeshStandardMaterial({color:'#423e38', roughness:1})));

    const anchorY = gy + 7.05;
    const node = {x, z, gy, anchorY};
    poles.push(node);

    // Câble vers le poteau précédent
    if (prev) {
      for (const q of [-0.55, 0, 0.55]) {
        const pts3d = [];
        for (let j = 0; j <= 12; j++) {
          const t = j/12;
          pts3d.push(new T.Vector3(
            prev.x + (node.x-prev.x)*t + nx*q,
            prev.anchorY + (node.anchorY-prev.anchorY)*t - Math.sin(t*Math.PI)*0.55,
            prev.z + (node.z-prev.z)*t + nz*q
          ));
        }
        const curve = new T.CatmullRomCurve3(pts3d);
        const cableGeo = new T.TubeGeometry(curve, 12, 0.025, 5, false);
        const cable = new T.Mesh(cableGeo, dark);
        cable.castShadow = false;
        scene.add(cable);
      }
    }
    prev = node;
  }
  return poles;
}

// ─── Mode debug / diagnostic ──────────────────────────────────────────────────

export function buildRefZoneDebug(scene, refObjects) {
  const group = new T.Group();
  group.name = 'ref-zone-debug';
  group.visible = false;

  // Bounding box de la zone
  const zoneBox = new T.Box3(
    new T.Vector3(REF_BOUNDS.minX, -10, REF_BOUNDS.minZ),
    new T.Vector3(REF_BOUNDS.maxX, 50, REF_BOUNDS.maxZ)
  );
  group.add(new T.Box3Helper(zoneBox, 0x00ffff));

  // Bounding boxes des bâtiments
  for (const b of refObjects.buildings || []) {
    const box = new T.Box3(
      new T.Vector3(b.minX ?? b.cx-5, b.baseY, b.minZ ?? b.cz-5),
      new T.Vector3(b.maxX ?? b.cx+5, b.baseY+b.h, b.maxZ ?? b.cz+5)
    );
    group.add(new T.Box3Helper(box, 0xffaa00));
  }

  // Marqueurs de poteaux
  for (const pole of refObjects.poles || []) {
    const geo = new T.SphereGeometry(0.3, 6, 4);
    geo.translate(pole.x, pole.anchorY, pole.z);
    group.add(new T.Mesh(geo, new T.MeshBasicMaterial({color: 0xff0000})));
  }

  scene.add(group);
  return group;
}

// ─── Point d'entrée principal ─────────────────────────────────────────────────

export function buildRefZone(scene, data, groundY, materials) {
  const refRoads = data.roads.filter(r =>
    r.points.some(p => inRefZone(p[0], p[1], 10))
  );
  const refBuildings = data.buildings.filter(b => {
    const xs = b.points.map(p => p[0]), zs = b.points.map(p => p[1]);
    const cx = (Math.min(...xs)+Math.max(...xs))/2;
    const cz = (Math.min(...zs)+Math.max(...zs))/2;
    return inRefZone(cx, cz, 5);
  });

  // Construire les segments de route pour les escaliers
  const roadSegments = refRoads.flatMap(r =>
    r.points.slice(1).map((b, i) => ({
      a: r.points[i], b,
      width: roadWidth(r.tags),
      unpaved: !isPavedRoad(r.tags),
      name: r.tags.name || r.tags.highway
    }))
  );

  // A : routes
  const roadDatas = [];
  for (const road of refRoads) {
    const rd = buildRoadBed(scene, road, groundY, materials);
    if (rd) {
      roadDatas.push(rd);
      buildSidewalk(scene, rd, materials);
    }
  }

  // B : bâtiments
  const builtBuildings = [];
  for (const b of refBuildings) {
    const result = buildRefBuilding(scene, b, groundY, materials, roadSegments);
    if (result) builtBuildings.push(result);
  }

  // C : réseau électrique sur les routes principales
  const allPoles = [];
  for (const road of refRoads) {
    if (['trunk','secondary','tertiary','residential'].includes(road.tags.highway)) {
      const rd = roadDatas.find(r => r.points === road.points.filter((_, i, arr) =>
        inRefZone(arr[i][0], arr[i][1], 10)
      ));
      // Utiliser les données de route filtrées
      const filteredPts = road.points.filter(p => inRefZone(p[0], p[1], 30));
      if (filteredPts.length >= 2) {
        const fakeRd = {
          points: filteredPts,
          smoothed: smoothRoadProfile(filteredPts, groundY, false),
          width: roadWidth(road.tags),
          unpaved: false
        };
        const poles = buildRefElectric(scene, fakeRd, groundY, materials);
        allPoles.push(...poles);
      }
    }
  }

  // Marqueur de spawn dans la zone (anneau doré)
  const spawnX = 192, spawnZ = 0;
  const spawnY = groundY(spawnX, spawnZ);
  const ring = new T.Mesh(
    new T.TorusGeometry(1.2, 0.04, 8, 40),
    new T.MeshBasicMaterial({color: '#9fe4c3'})
  );
  ring.rotation.x = -Math.PI/2;
  ring.position.set(spawnX, spawnY + 0.08, spawnZ);
  ring.name = 'ref-zone-spawn';
  scene.add(ring);

  return {
    roads: roadDatas,
    buildings: builtBuildings,
    poles: allPoles,
    spawnPoint: {x: spawnX, z: spawnZ},
    roadSegments
  };
}
