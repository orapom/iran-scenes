// The paved levels: the upper plaza (slabs with bands of cobbles, worn concrete on its north side), the paved way below the
// lawn, the cabin terraces, the lawns between, the fish-scale court and ring of the pool.
import { Group, Mesh, BufferGeometry, Float32BufferAttribute } from 'three';
import { Kit, along, lengthOf } from './kit.js';
import { stone } from './stone-material.js';
import { groundMaterial } from './land.js';
import { PLAZA, plazaY, ROAD, LAWN, LAWN_Y, TERRACE, TERRACE_Y, RED_PAD, RED_Y, COURT, courtY, POOL } from './site.js';

export const meta = {
  id: 'tang-e-tikab/plaza', name: { fa: 'میدانگاه و تراس‌ها', en: 'Plaza, terraces and court' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 144.1, d: 71.5, h: 14.3 }, sources: ['places/tang-e-tikab/NOTES.md#plan', 'places/tang-e-tikab/NOTES.md#built-things'], budget: { tris: 3000 },
};
const POLY = [[46, -17], [36, -11], [35.4, -7], [42, -5.4], [50, -7.6], [58, -10.5], [62, -14]];   // the part of bare concrete
export function strip(k, L, w, y = (q) => q[2], step = 2) {
  const n = Math.ceil(lengthOf(L) / step), T = lengthOf(L); let P = null;
  for (let i = 0; i <= n; i++) { const s = T * i / n, q = along(L, s), a = [q[0] - q[4] * w / 2, y(q), q[1] + q[3] * w / 2], b = [q[0] + q[4] * w / 2, y(q), q[1] - q[3] * w / 2]; if (P) { const u = [0, 1, 0]; k.tri(P[0], a, b, u, [P[2], 0], [s, 0], [s, w]); k.tri(P[0], b, P[1], u, [P[2], 0], [s, w], [P[2], w]); } P = [a, b, s]; }
}
function lawn(poly, y, mat) { const k = new Kit(); k.floor(poly, y); const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(k.p, 3)); g.setAttribute('normal', new Float32BufferAttribute(k.n, 3)); g.setAttribute('aRock', new Float32BufferAttribute(new Float32Array(k.p.length / 3).fill(-0.001), 1)); const m = new Mesh(g, mat); m.receiveShadow = true; return m; }
export function build(ctx) {
  const g = new Group(), k = new Kit();
  k.of(1).floor(PLAZA, plazaY, 0.6); k.of(5).color('#e9dfcb').floor(POLY, (x, z) => plazaY(x, z) + 0.012); k.color('#ffffff');
  k.of(1); strip(k, ROAD, 5.4);
  k.of(1).floor(TERRACE, TERRACE_Y, 0.8); k.of(1).floor(RED_PAD, RED_Y, 0.8); k.of(2).floor(COURT, courtY, 0.5);
  // the ring round the pool
  { const N = 56, r0 = POOL.r + 0.3, r1 = POOL.ring, Y = (x, z) => POOL.y + 0.02 * (z - POOL.z) * -1; k.of(2); for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, b = (i + 1) / N * Math.PI * 2, P = (t, r) => { const x = POOL.x + Math.cos(t) * r, z = POOL.z + Math.sin(t) * r; return [x, POOL.y, z]; }, q = [P(b, r0), P(b, r1), P(a, r1), P(a, r0)], n = [0, 1, 0], u = q.map((p) => [p[0], p[2]]); k.tri(q[0], q[2], q[1], n, u[0], u[2], u[1]); k.tri(q[0], q[3], q[2], n, u[0], u[3], u[2]); } }
  g.add(k.mesh(stone(ctx), 'plaza')); const gm = groundMaterial(ctx); g.add(lawn(LAWN, LAWN_Y, gm)); return g;
}
