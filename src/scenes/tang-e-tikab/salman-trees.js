// Trees of Salman Park: every crown where the satellite picture shows it (salman-crowns.js), its kind after the photographs: on the lawns round clipped trees
// nearly bare at the end of winter, feathery evergreen ones between them, dark broad-leaved ones along the track and the promenade; orange-like rows and
// eucalyptus in the walled orchard; low red-leaved bushes in the two bowed beds. Which single tree is of which kind is inference.
import { CROWNS } from './salman-crowns.js';
import { LAWN_LIST, RED_BEDS, PLACE_TREE, PAVED, PLAYRING, HUTS, YARDS, AX } from './salman-plan.js';
import { groundY, near2 } from './field.js';
import { LIFT, axisAt, onAxis, AXIS_LEN, inSalman, seatH } from './salman-field.js';
import { plant } from './grove.js';
export const meta = {
  id: 'tang-e-tikab/salman-trees', name: { fa: 'درختان پارک سلمان', en: 'Trees of Salman Park' }, kind: 'tree', place: 'tang-e-tikab', made: 'code',
  size: { w: 300, d: 340, h: 11 }, sources: ['places/tang-e-tikab/NOTES.md#salman-park'], budget: { tris: 400000 },
};
export function salmanPlaces(rng) {
  const r = rng(414), T = [], put = (k, x, z, s, lift = 0) => T.push({ k, x, z, s, a: r() * 6.28, y: groundY(x, z) + lift - 0.05 });
  for (let i = 0; i < CROWNS.length; i += 3) {
    const x = CROWNS[i], z = CROWNS[i + 1], R = CROWNS[i + 2], q = r(), lawn = LAWN_LIST.some((P) => near2(P, x, z, -0.5)), red = RED_BEDS.some((P) => near2(P, x, z, 0.6)), garden = x + z * 0.93 < 184 && z > 246 && x < -108 && !near2(PAVED, x, z, 0);
    if (Math.hypot(x - PLACE_TREE[0], z - PLACE_TREE[1]) < 5 || Math.hypot(x - PLAYRING.x, z - PLAYRING.z) < PLAYRING.r + 1 || HUTS.some((h) => Math.hypot(h.x - x, h.z - z) < 4) || YARDS.some((P) => near2(P, x, z, 0.4)) || seatH(x, z) || !inSalman(x, z)) continue;
    const [, d] = onAxis(x, z); if (Math.abs(d) < AX.way + 6 && Math.abs(d) > AX.way - 1) continue;   // the promenade's rows are set below
    if (red) { put('citrus', x, z, 0.3 + 0.1 * q, -0.1); T[T.length - 1].red = true; continue; }
    if (lawn) put(R > 2.4 ? (q < 0.5 ? 'pepper' : q < 0.8 ? 'citrus' : 'euca') : q < 0.5 ? 'bare' : q < 0.72 ? 'grey' : q < 0.78 ? 'yellow' : 'citrus', x, z, Math.min(1.5, 0.5 + R * 0.3) * (0.9 + 0.2 * r()), LIFT);
    else if (garden) put(q < 0.62 ? 'citrus' : q < 0.8 ? 'grey' : q < 0.92 ? 'pepper' : 'euca', x, z, Math.min(1.8, 0.7 + R * 0.34) * (0.9 + 0.25 * r()));
    else if (!near2(PAVED, x, z, -1.2)) put(q < 0.55 ? 'citrus' : q < 0.8 ? 'grey' : 'pepper', x, z, Math.min(1.7, 0.6 + R * 0.34) * (0.9 + 0.25 * r()));
  }
  put('citrus', ...PLACE_TREE, 1.7, 0.02);
  for (const e of [-1, 1]) for (let s = 6; s < AXIS_LEN - 4; s += 6.2 + r() * 1.6) { const [x, z] = axisAt(s, e * (AX.tree + r() * 0.6)); if (inSalman(x, z)) put(r() < 0.75 ? 'citrus' : 'pepper', x, z, 1.05 + r() * 0.45, 0.1); }
  for (const P of RED_BEDS.slice(0, 2)) { const X = P.map((p) => p[0]), Z = P.map((p) => p[1]); for (let i = 0; i < 260; i++) { const x = Math.min(...X) + r() * (Math.max(...X) - Math.min(...X)), z = Math.min(...Z) + r() * (Math.max(...Z) - Math.min(...Z)); if (near2(P, x, z, -0.7) && !T.some((t) => t.red && Math.hypot(t.x - x, t.z - z) < 1.5)) { put('citrus', x, z, 0.26 + 0.12 * r(), -0.12); T[T.length - 1].red = true; } } }
  return T;
}
export const build = (ctx) => plant(ctx, salmanPlaces(ctx.rng), 300);
