// The fires that light the harem as built by night: small bronze baskets on wooden arms in the walls. Evidence: in the one whole wall of an apartment (cut in the rock, room 4) round
// sockets 13 cm wide and 20 cm deep stand midway between the niches 2.30 m above the floor; the excavators thought of brackets for torches (no lamp was ever found here). In the other rooms and
// the corridors the same bracket at the same height is an analogy (A). Two in each columned room, one in a side room, one every 9 m of a corridor.
import { CylinderGeometry, Mesh, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { H_ROOMS } from './treasury-plan.js';
import { foot, isApart, wallSpot } from './harem-plan.js';
import { SB } from './tachara-geo.js';
import { toSite } from './frame.js';
import { ground, lit, casts, hook } from './treasury-stone.js';
import { gateGroundMaterial } from './gate-ground.js';
import { fires } from './fire.js';
import { siteGlow } from './complete-light.js';

const UP = 2.3, SKIP = (r) => r[2] === 297 || r[0] === 148.41;   // stairs, the open yard
// the places: [{ x, z, nx, nz, y (the floor), b: its room's rect with the niches' depth }]
export function torchPlaces() {
  const O = [], put = (r, wall, want) => { const s = wallSpot(r, wall, want); if (s) O.push({ ...s, y: foot(r), b: [r[0] - 0.75, r[1] + 0.75, r[2] - 0.75, r[3] + 0.75] }); };
  for (const r of H_ROOMS) { if (SKIP(r)) continue; const X = r[1] - r[0], Z = r[3] - r[2], long = Math.max(X, Z), thin = Math.min(X, Z);
    if (isApart(r)) { put(r, 'w', 0.62); put(r, 'e', 0.38); } else if (long > 11 && thin < 4) { const n = Math.round(long / 9), u = X > Z; for (let i = 0; i < n; i++) put(r, u ? (i & 1 ? 'n' : 's') : i & 1 ? 'w' : 'e', (i + 0.5) / n); }
    // the great hall: two more on the wall across from the door, so that whoever comes in sees a fire
    else if (long > 12) { put(r, 'w', 0.5); put(r, 'e', 0.5); put(r, 's', 0.27); put(r, 's', 0.73); } else if (X * Z > 9) put(r, X > Z ? 's' : 'w', 0.5); }
  return O;
}
export function haremTorches(g, places = torchPlaces()) {
  const wood = new SB(), met = [], fl = [], lamps = [];
  for (const { x, z, nx, nz, y, b } of places) {
    const h = y + UP, tx = x + nx * 0.42, tz = z + nz * 0.42;
    wood.at((s, v, d) => [x + nx * d - nz * s, h + v, z + nz * d + nx * s]); wood.box(-0.045, 0.045, -0.045, 0.045, -0.1, 0.46, { id: 0.4 }); wood.at((s, v, d) => [s, v, d]);
    met.push(new CylinderGeometry(0.105, 0.05, 0.17, 12, 1, true).translate(tx, h + 0.16, tz), new CylinderGeometry(0.11, 0.11, 0.018, 12).translate(tx, h + 0.225, tz), new CylinderGeometry(0.03, 0.03, 0.07, 6).translate(tx, h + 0.06, tz), new CylinderGeometry(0.085, 0.085, 0.02, 14).rotateX(Math.PI / 2).rotateY(Math.atan2(nx, nz)).translate(x + nx * 0.012, h, z + nz * 0.012));
    fl.push({ x: tx, y: h + 0.2, z: tz }); lamps.push({ p: toSite(tx + nx * 0.1, h + 0.42, tz + nz * 0.1, new Vector3()), pw: 7, b });
  }
  const ni = (q) => (q.index ? q.toNonIndexed() : q), T = (geo, m, n) => { const o = new Mesh(geo, m); o.name = n; o.userData.noCollide = true; hook(o); g.add(o); return o; };
  T(wood.build(), ground('door', { color: 0xc8b8a8 }), 'harem-torch-arms'); T(mergeGeometries(met.map(ni)), lit(gateGroundMaterial('bronze', { metalness: 0.7 }), { roof: true }, 'complete'), 'harem-torches');
  g.add(fires(fl, { w: 0.34, h: 0.52 })); return { lamps, glow: siteGlow(lamps.map((l) => l.p), 1.5) };
}
export const meta = {
  id: 'persepolis-site/harem-torches', name: { fa: 'مشعل دیواری حرم‌سرا', en: 'The harem\'s wall torches' }, kind: 'prop', place: 'persepolis-site', made: 'code',
  size: { w: 0.2, d: 0.55, h: 0.8 }, sources: ['src/scenes/persepolis-site/PLAN.md#the-harem-again-23-december-2026'], budget: { tris: 20000 },
};
export async function build() { const { Group } = await import('three'), g = new Group(); haremTorches(g, [{ x: 0, z: 0, nx: 0, nz: 1, y: 0, b: null }]); return g; }
