/** Poste centrale pilot: local metre coordinates, not latitude/longitude.
 * The landmark and roadway IDs are from the checked-in OSM sector.
 * The shop, passage and courtyard are deliberately fictional.
 */
export const POSTE_PILOT = Object.freeze({
  sector: 'poste-centrale',
  postOffice: '192838410',
  roundabout: '35811035',
  vogt: '682805745'
});

const distance = (x, z, [tx, tz]) => Math.hypot(x - tx, z - tz);

export function pilotRoadside(world, target, {roadId, avoid = [], blocked = () => false, maxDistance = 35} = {}) {
  let best = null;
  let bestDistance = maxDistance;
  for (const r of world.roadSegments) {
    if (roadId && String(r.id) !== roadId) continue;
    if (r.width < 3) continue;
    const dx = r.b[0] - r.a[0], dz = r.b[1] - r.a[1], length = Math.hypot(dx, dz);
    if (length < 1) continue;
    const count = Math.ceil(length / 3);
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      for (const side of [-1, 1]) for (const verge of [1.4, 2.4, 3.4]) {
        const offset = (r.width / 2 + verge) * side;
        const x = r.a[0] + dx * t - dz / length * offset;
        const z = r.a[1] + dz * t + dx / length * offset;
        const d = distance(x, z, target);
        if (d >= bestDistance || avoid.some(p => Math.hypot(p.x - x, p.z - z) < 12)) continue;
        if (world.roadSurfaceAt(x, z) || world.blocked(x, z, .65) || blocked(x, z)) continue;
        best = {x, z, roadId: String(r.id)};
        bestDistance = d;
      }
    }
  }
  return best;
}

export function posteSpawn(world) {
  const office = world.buildings.find(b => String(b.id) === POSTE_PILOT.postOffice);
  if (!office) return null;
  const x = (office.minX + office.maxX) / 2, z = (office.minZ + office.maxZ) / 2;
  const point = pilotRoadside(world, [x - 5, z - 32], {roadId: POSTE_PILOT.roundabout});
  return point && {...point, yaw: Math.atan2(point.x - x, point.z - z)};
}

export function posteStops(world, spawn, blocked) {
  const shop = pilotRoadside(world, [-47, -58], {roadId: POSTE_PILOT.roundabout, avoid: [spawn], blocked});
  if (!shop) return null;
  const taxi = pilotRoadside(world, [44, -202], {roadId: POSTE_PILOT.vogt, avoid: [shop, spawn], blocked, maxDistance: 55});
  return taxi && {shop, taxi};
}

export const PILOT_STEPS = Object.freeze({
  shop: {name: 'Entrer dans la boutique', hint: 'Rejoins la boutique indiquée sur la carte.'},
  taxi: {name: 'Héler un taxi', hint: 'Sors de la boutique, puis suis le repère vers la montée de la Cathédrale.'}
});

export function nextPilotStep(current, action) {
  if (current === 'shop' && action === 'courtyard') return 'taxi';
  if (current === 'taxi' && action === 'hail') return 'done';
  return current;
}
