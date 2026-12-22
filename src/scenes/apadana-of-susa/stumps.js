// Today's walls: the palace's plan marked out in low stumps, the mud brick capped and faced with straw mud plaster.
import { Mesh, Group } from 'three';
import { Geo } from './geo.js';
import { WALLS } from './plan.js';
import { hash } from './tex.js';
import { fbm2 } from './land.js';
import { surf } from './materials.js';
import { standalone } from './env.js';
export const meta = { id: 'apadana-of-susa/wall-stumps', name: { fa: 'پی دیوارهای کاخ', en: 'Wall stumps of the palace' }, kind: 'building-part', place: 'apadana-of-susa', made: 'code', size: { w: 243, d: 224, h: 1.3 }, sources: ['NOTES.md#residence'], budget: { tris: 60000 } };
// how high each group stands now, metres: [lowest, highest]
const HI = { hall: [0.45, 0.75], tower: [0.05, 0.16], south: [0.10, 0.3], link: [0.12, 0.4], res: [0.75, 1.15], king: [0.7, 1.1], east: [0.6, 1.0], store: [0.6, 0.95], ec: [0.8, 1.35], sh: [0.7, 1.2], gate: [0.8, 1.5], prop: [0.5, 0.9] };
/** a stump: plastered faces a little battered, a rounded shoulder, a top that rises and sags */
export function stump(g, w, y0, h, seed) {
  const nx = Math.max(1, Math.round((w.x1 - w.x0) / 1.6)), nz = Math.max(1, Math.round((w.z1 - w.z0) / 1.6)), b = 0.07, r = 0.09, b0 = g.p.length / 3;
  const top = (x, z) => y0(x, z) + h * (0.86 + 0.3 * fbm2(x * 0.16, z * 0.16, 61)) + 0.05 * (fbm2(x * 0.9, z * 0.9, 62) - 0.5);
  const X = Array.from({ length: nx + 1 }, (_, i) => w.x0 + (w.x1 - w.x0) * i / nx), Z = Array.from({ length: nz + 1 }, (_, i) => w.z0 + (w.z1 - w.z0) * i / nz), k = 0.94 + 0.12 * hash(seed, 1, 3); g.tint(k, k * 0.99, k * 0.97);
  // rings round the outline: foot, under the shoulder, over the shoulder
  const ring = []; for (let i = 0; i < nx; i++) ring.push([X[i], w.z0, 0, -1, i === 0 ? -1 : 0]); for (let j = 0; j < nz; j++) ring.push([w.x1, Z[j], 1, 0, 0, j === 0 ? -1 : 0]); for (let i = nx; i > 0; i--) ring.push([X[i], w.z1, 0, 1, i === nx ? 1 : 0]); for (let j = nz; j > 0; j--) ring.push([w.x0, Z[j], -1, 0, 0, j === nz ? 1 : 0]);
  const R = ring.length, rows = []; for (const [ins, dy, ny] of [[0, null, 0.05], [b, -r, 0.12], [b + r * 0.35, -r * 0.35, 0.7], [b + r, 0, 1]]) { const row = []; for (const [x, z, a, c, ex = 0, ez = 0] of ring) { const px = x === w.x0 ? x + ins : x === w.x1 ? x - ins : x, pz = z === w.z0 ? z + ins : z === w.z1 ? z - ins : z, t = top(x, z), y = dy === null ? y0(x, z) - 0.35 : t + dy; let n0 = a + ex, n2 = c + ez; const l = Math.hypot(n0, n2) || 1, q = Math.sqrt(1 - ny * ny); n0 = n0 / l * q; n2 = n2 / l * q; row.push(g.v(px, y, pz, n0, ny, n2)); } rows.push(row); }
  for (let q = 0; q < 3; q++) for (let s = 0; s < R; s++) { const a = rows[q][s], c = rows[q][(s + 1) % R], d = rows[q + 1][s], e = rows[q + 1][(s + 1) % R]; g.i.push(a, d, c, c, d, e); }
  const base = g.p.length / 3; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = X[i], z = Z[j]; g.v(i === 0 ? x + b + r : i === nx ? x - b - r : x, top(x, z), j === 0 ? z + b + r : j === nz ? z - b - r : z, (fbm2(x, z, 5) - 0.5) * 0.12, 1, (fbm2(z, x, 6) - 0.5) * 0.12); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = base + j * (nx + 1) + i, c = a + nx + 1; g.i.push(a, c, a + 1, a + 1, c, c + 1); }
}
export function build(env) {
  env = standalone(env, 'today');
  const G = new Group(), mat = surf(env.u, { tex: 'kahgel', tile: [1.7, 1.7], stain: 0.3, far: true, bump: 1.1 }), sets = {}; G.name = 'stumps';
  WALLS.forEach((w, k) => { if (w.door) return; const [a, b] = HI[w.g], g = sets[w.g] || (sets[w.g] = new Geo()); stump(g, w, env.ground, a + (b - a) * hash(k, 7, 5), k); });
  for (const id in sets) { const m = new Mesh(sets[id].build(), mat); m.castShadow = m.receiveShadow = true; m.name = 'stumps-' + id; G.add(m); }
  G.userData.material = mat; return G;
}
