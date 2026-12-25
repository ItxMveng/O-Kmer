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

export function pilotRoadside(world, target, {roadId, avoid = [], blocked = () => false, maxDistance = 35, pavement = false} = {}) {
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
      for (const side of [-1, 1]) for (const verge of (pavement ? [.65,.95,1.2] : [1.4,2.4,3.4])) {
        const offset = (r.width / 2 + verge) * side;
        const x = r.a[0] + dx * t - dz / length * offset;
        const z = r.a[1] + dz * t + dx / length * offset;
        const d = distance(x, z, target);
        if (d >= bestDistance || avoid.some(p => Math.hypot(p.x - x, p.z - z) < 12)) continue;
        if (pavement && !world.surfaceAt?.(x,z)?.sidewalk) continue;
        if (world.roadSurfaceAt(x, z) || world.blocked(x, z, .65) || blocked(x, z)) continue;
        best = {x, z, roadId: String(r.id)};
        bestDistance = d;
      }
    }
  }
  return best;
}

export function posteSpawn(world,blocked) {
  const office = world.buildings.find(b => String(b.id) === POSTE_PILOT.postOffice);
  if (!office) return null;
  const x = (office.minX + office.maxX) / 2, z = (office.minZ + office.maxZ) / 2;
  const options={roadId:POSTE_PILOT.roundabout,blocked,maxDistance:70};
  const paved={...options,pavement:true,maxDistance:27};
  const front=[x-6,z-22];
  const point=world.surfaceAt?['35811035','688531012','740596758'].map(roadId=>pilotRoadside(world,front,{...paved,roadId})).filter(Boolean)
    .sort((a,b)=>distance(a.x,a.z,front)-distance(b.x,b.z,front))[0]??pilotRoadside(world,[x-5,z-51],{...options,pavement:true})??pilotRoadside(world,[x-5,z-51],options):pilotRoadside(world,[x-5,z-51],options);
  return point && {...point, yaw: Math.atan2(point.x - x, point.z - z)+(world.surfaceAt?.(point.x,point.z)?.sidewalk?-.42:0)};
}

// Arrival composition: stand on the same validated sidewalk, but look
// toward the open landscaped roundabout rather than into the nearby facade.
export function posteArrivalYaw(point,target=[-4,-85]){
 if(!point||!Number.isFinite(point.x)||!Number.isFinite(point.z))return 0;
 return Math.atan2(point.x-target[0],point.z-target[1]);
}

export function posteStops(world, spawn, blocked) {
  const shop = pilotRoadside(world, [-47, -58], {roadId: POSTE_PILOT.roundabout, avoid: [spawn], blocked});
  if (!shop) return null;
  const taxi = pilotRoadside(world, [44, -202], {roadId: POSTE_PILOT.vogt, avoid: [shop, spawn], blocked, maxDistance: 55});
  if(!taxi)return null;
  const kiosk=pilotRoadside(world,[-64,-95],{roadId:POSTE_PILOT.roundabout,avoid:[shop,spawn,taxi],blocked,maxDistance:70});
  const pickup=pilotRoadside(world,[-12,-120],{roadId:POSTE_PILOT.roundabout,avoid:[shop,spawn,taxi,...(kiosk?[kiosk]:[])],blocked,maxDistance:90});
  return {shop,taxi,kiosk,pickup};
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
