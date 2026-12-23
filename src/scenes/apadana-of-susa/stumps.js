// Today's walls: the palace's plan marked out in low stumps, the mud brick capped and faced with straw mud plaster.
import { Mesh, Group } from 'three';
import { Geo } from './geo.js';
import { WALLS } from './plan.js';
import { hash } from './tex.js';
import { fbm2, above } from './land.js';
import { surf } from './materials.js';
import { standalone } from './env.js';
export const meta = { id: 'apadana-of-susa/wall-stumps', name: { fa: 'پی دیوارهای کاخ', en: 'Wall stumps of the palace' }, kind: 'building-part', place: 'apadana-of-susa', made: 'code', size: { w: 243, d: 224, h: 1.3 }, sources: ['NOTES.md#residence'], budget: { tris: 60000 } };
// how high each group stands now, metres: [lowest, highest]
const HI = { hall: [0.45, 0.75], tower: [0.05, 0.16], south: [0.10, 0.3], link: [0.12, 0.4], res: [0.75, 1.15], king: [0.7, 1.1], east: [0.6, 1.0], store: [0.6, 0.95], ec: [0.8, 1.35], sh: [0.7, 1.2], gate: [0.8, 1.5], prop: [0.5, 0.9] };
/** a stump: plastered faces a little battered, a rounded shoulder, a top that rises and sags */
export function stump(g, w, y0, h, seed, yt = y0) {
  const nx = Math.max(1, Math.round((w.x1 - w.x0) / 1.6)), nz = Math.max(1, Math.round((w.z1 - w.z0) / 1.6)), b = 0.07, r = 0.09, b0 = g.p.length / 3;
  const top = (x, z) => yt(x, z) + h * (0.86 + 0.3 * fbm2(x * 0.16, z * 0.16, 61)) + 0.05 * (fbm2(x * 0.9, z * 0.9, 62) - 0.5);
  const X = Array.from({ length: nx + 1 }, (_, i) => w.x0 + (w.x1 - w.x0) * i / nx), Z = Array.from({ length: nz + 1 }, (_, i) => w.z0 + (w.z1 - w.z0) * i / nz), k = 0.94 + 0.12 * hash(seed, 1, 3); g.tint(k, k * 0.99, k * 0.97);
  // rings round the outline: foot, under the shoulder, over the shoulder
  const ring = []; for (let i = 0; i < nx; i++) ring.push([X[i], w.z0, 0, -1, i === 0 ? -1 : 0]); for (let j = 0; j < nz; j++) ring.push([w.x1, Z[j], 1, 0, 0, j === 0 ? -1 : 0]); for (let i = nx; i > 0; i--) ring.push([X[i], w.z1, 0, 1, i === nx ? 1 : 0]); for (let j = nz; j > 0; j--) ring.push([w.x0, Z[j], -1, 0, 0, j === nz ? 1 : 0]);
  const R = ring.length, rows = []; for (const [ins, dy, ny] of [[0, null, 0.05], [b, -r, 0.12], [b + r * 0.35, -r * 0.35, 0.7], [b + r, 0, 1]]) { const row = []; for (const [x, z, a, c, ex = 0, ez = 0] of ring) { const px = x === w.x0 ? x + ins : x === w.x1 ? x - ins : x, pz = z === w.z0 ? z + ins : z === w.z1 ? z - ins : z, t = top(x, z), y = dy === null ? y0(x, z) - 0.35 : t + dy; let n0 = a + ex, n2 = c + ez; const l = Math.hypot(n0, n2) || 1, q = Math.sqrt(1 - ny * ny); n0 = n0 / l * q; n2 = n2 / l * q; row.push(g.v(px, y, pz, n0, ny, n2)); } rows.push(row); }
  for (let q = 0; q < 3; q++) for (let s = 0; s < R; s++) { const a = rows[q][s], c = rows[q][(s + 1) % R], d = rows[q + 1][s], e = rows[q + 1][(s + 1) % R]; g.i.push(a, d, c, c, d, e); }
  const base = g.p.length / 3; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = X[i], z = Z[j]; g.v(i === 0 ? x + b + r : i === nx ? x - b - r : x, top(x, z), j === 0 ? z + b + r : j === nz ? z - b - r : z, (fbm2(x, z, 5) - 0.5) * 0.12, 1, (fbm2(z, x, 6) - 0.5) * 0.12); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = base + j * (nx + 1) + i, c = a + nx + 1; g.i.push(a, c, a + 1, a + 1, c, c + 1); }
}
// round the hall the ground shows only thin lines and trodden bands, not the full thick walls: read off the satellite view
// [x0, z0, x1, z1, height]
const cells = []; for (let k = 0; k < 8; k++) cells.push([-7.2, 43.4 + k * 2.7, -5, 43.9 + k * 2.7, 0.4], [-4.4, 44.6 + k * 2.7, -2.6, 45.1 + k * 2.7, 0.35], [-1.8, 43.4 + k * 2.7, 0.6, 43.9 + k * 2.7, 0.35], [1.2, 44.6 + k * 2.7, 3.4, 45.1 + k * 2.7, 0.4]);
export const SEEN = [[-51, -34.6, -2.5, -33.6, 0.35], [2.5, -34.6, 28, -33.6, 0.45], [38, -34.6, 49, -33.8, 0.3], [-29, -30, -3, -26.4, 0.16], [3, -30, 27.6, -26.4, 0.16],
  [27.6, -26.4, 28.6, -1.8, 0.5], [33.2, -33, 34.2, -1.8, 0.5], [28.6, -2.6, 33.2, -1.8, 0.4], [27.6, 2, 28.6, 28.4, 0.5], [33.2, 2, 34.2, 28.4, 0.42], [28.6, 2, 33.2, 2.8, 0.45],
  [-35.6, -33, -34.6, -3, 0.45], [-29, -26, -26.6, -1.8, 0.24], [-29, 1.8, -26.6, 28.4, 0.24], [-35.4, 3.2, -34.6, 8, 0.3], [-35, 2.4, -29, 3.2, 0.3],
  [-50, 28.4, -9.5, 29.6, 0.5], [-6.5, 28.4, 6.5, 29.6, 0.5], [10, 28.4, 48, 29.6, 0.5], [-26, 24.4, -7, 27.6, 0.16], [8, 24.4, 27, 27.6, 0.16], [-29.6, 31, -28.8, 43, 0.3],
  [-8.2, 42, -7.2, 64, 0.55], [3.4, 42, 4.4, 64, 0.55], [-2.6, 42, -1.8, 64, 0.5], [-5, 42, -4.4, 64, 0.45], [0.6, 42, 1.2, 64, 0.45], [-7.2, 63.4, 3.4, 64, 0.45], ...cells,
  [-55.5, 64, -49.8, 84, 0.35], [40, 59.6, 41, 66, 0.5], [53.5, 58.6, 55.4, 66, 0.5], [41, 59.6, 52, 60.6, 0.4]];
const HID = { hall: 1, south: 1, link: 1, tower: 1, prop: 1 };
/** the outlines of everything that stands, for the weeds at its foot */
export const FEET = [...WALLS.filter((w) => !w.door && !HID[w.g]).map((w) => [w.x0, w.z0, w.x1, w.z1]), ...SEEN];
export function build(env) {
  env = standalone(env, 'today');
  const G = new Group(), mat = surf(env.u, { tex: 'kahgel', tile: [1.7, 1.7], tex2: 'brick', tile2: [2.7, 1.36], face: 0.40, stain: 0.5, far: true, bump: 1.4, color: 0xe0e0ee }), sets = {}; G.name = 'stumps';
  WALLS.forEach((w, k) => { if (w.door || HID[w.g]) return; const [a, b] = HI[w.g], g = sets[w.g] || (sets[w.g] = new Geo()); stump(g, w, env.ground, a + (b - a) * hash(k, 7, 5), k, above); });
  SEEN.forEach(([x0, z0, x1, z1, h], k) => stump(sets.hall || (sets.hall = new Geo()), { x0, x1, z0, z1 }, env.ground, h * (0.85 + 0.3 * hash(k, 3, 5)), k + 900));
  // plastered steps up to the residence's north-western corner (ref c062; the corner is judged from the photo)
  for (let k = 0; k < 5; k++) stump(sets.res, { x0: -108.4 + k * 0.46, x1: -105.4, z0: 82.2, z1: 84.6 }, env.ground, 0.2 * (k + 1), 950 + k);
  for (const id in sets) { const m = new Mesh(sets[id].build(), mat); m.castShadow = m.receiveShadow = true; m.name = 'stumps-' + id; G.add(m); }
  G.userData.material = mat; return G;
}
