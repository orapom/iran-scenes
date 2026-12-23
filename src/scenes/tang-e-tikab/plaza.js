// The paved levels: the upper plaza (slabs with bands of cobbles, worn concrete on its north side), the paved way below the
// lawn, the cabin terraces, the lawns between, the fish-scale court and ring of the pool.
import { Group, Mesh, BufferGeometry, Float32BufferAttribute, ShapeUtils, Vector2 } from 'three';
import { Kit, along, lengthOf } from './kit.js';
import { stone } from './stone-material.js';
import { groundMaterial } from './land.js';
import { PLAZA, plazaY, ROAD, LAWN, LAWN_Y, TERRACE, TERRACE_Y, RED_PAD, RED_Y, COURT, courtY, POOL, STEPS, CUT_W } from './site.js';

export const meta = {
  id: 'tang-e-tikab/plaza', name: { fa: 'میدانگاه و تراس‌ها', en: 'Plaza, terraces and court' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 144.1, d: 71.5, h: 14.3 }, sources: ['places/tang-e-tikab/NOTES.md#plan', 'places/tang-e-tikab/NOTES.md#built-things'], budget: { tris: 3000 },
};
const POLY = [[46, -17], [36, -11], [35.4, -7], [42, -5.4], [50, -7.6], [58, -10.5], [62, -14]];   // the part of bare concrete
export function strip(k, L, w, y = (q) => q[2], step = 2) {
  const n = Math.ceil(lengthOf(L) / step), T = lengthOf(L); let P = null;
  for (let i = 0; i <= n; i++) { const s = T * i / n, q = along(L, s), a = [q[0] - q[4] * w / 2, y(q), q[1] + q[3] * w / 2], b = [q[0] + q[4] * w / 2, y(q), q[1] - q[3] * w / 2]; if (P) { const u = [0, 1, 0]; k.tri(P[0], a, b, u, [P[2], 0], [s, 0], [s, w]); k.tri(P[0], b, P[1], u, [P[2], 0], [s, w], [P[2], w]); } P = [a, b, s]; }
}
// a level floor left open where the wide steps go through it: each triangle clipped by the steps' own rectangle; its edge hangs down `skirt`
function floorCut(k, poly, y, skirt = 0) {
  const { a, b } = STEPS, l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, S = ([x, z]) => (x - a[0]) * dx + (z - a[1]) * dz, D = ([x, z]) => (z - a[1]) * dx - (x - a[0]) * dz;
  const sides = [(p) => D(p) - CUT_W, (p) => -D(p) - CUT_W, (p) => -0.35 - S(p), (p) => S(p) - l + 0.02];   // > 0: outside the steps on that side
  const clip = (P, f) => { const o = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], u = f(p), v = f(q); if (u >= 0) o.push(p); if ((u >= 0) !== (v >= 0)) { const t = u / (u - v); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }); return o; };
  const n = [0, 1, 0], put = (P) => { for (let i = 1; i < P.length - 1; i++) k.tri([P[0][0], y, P[0][1]], [P[i][0], y, P[i][1]], [P[i + 1][0], y, P[i + 1][1]], n, P[0], P[i], P[i + 1]); };
  for (const F of ShapeUtils.triangulateShape(poly.map((p) => new Vector2(...p)), [])) { let rest = F.map((i) => poly[i]); for (const f of sides) { const out = clip(rest, f); if (out.length > 2) put(out); rest = clip(rest, (p) => -f(p)); if (rest.length < 3) break; } }
  if (skirt) poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), N = Math.ceil(L / 0.3); for (let j = 0; j < N; j++) { const A = [p[0] + (q[0] - p[0]) * j / N, p[1] + (q[1] - p[1]) * j / N], B = [p[0] + (q[0] - p[0]) * (j + 1) / N, p[1] + (q[1] - p[1]) * (j + 1) / N], m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; if (Math.abs(D(m)) < CUT_W && S(m) > -0.4 && S(m) < l) continue; const u0 = L * j / N, u1 = L * (j + 1) / N; k.quad([A[0], y - skirt, A[1]], [B[0], y - skirt, B[1]], [B[0], y, B[1]], [A[0], y, A[1]], [u0, 0], [u1, skirt]); k.quad([B[0], y - skirt, B[1]], [A[0], y - skirt, A[1]], [A[0], y, A[1]], [B[0], y, B[1]], [u0, 0], [u1, skirt]); } });
}
function lawn(poly, y, mat) { const k = new Kit(); floorCut(k, poly, y); const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(k.p, 3)); g.setAttribute('normal', new Float32BufferAttribute(k.n, 3)); g.setAttribute('aRock', new Float32BufferAttribute(new Float32Array(k.p.length / 3).fill(-0.001), 1)); const m = new Mesh(g, mat); m.receiveShadow = true; return m; }
export function build(ctx) {
  const g = new Group(), k = new Kit();
  k.of(1).floor(PLAZA, plazaY, 0.6); k.of(5).color('#e9dfcb').floor(POLY, (x, z) => plazaY(x, z) + 0.012); k.color('#ffffff');
  k.of(1); strip(k, ROAD, 5.4);
  k.of(1); floorCut(k, TERRACE, TERRACE_Y, 0.8); floorCut(k, RED_PAD, RED_Y, 0.8); k.of(2).floor(COURT, courtY, 0.5);
  // the ring round the pool
  { const N = 56, r0 = POOL.r + 0.3, r1 = POOL.ring, Y = (x, z) => POOL.y + 0.02 * (z - POOL.z) * -1; k.of(2); for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, b = (i + 1) / N * Math.PI * 2, P = (t, r) => { const x = POOL.x + Math.cos(t) * r, z = POOL.z + Math.sin(t) * r; return [x, POOL.y, z]; }, q = [P(b, r0), P(b, r1), P(a, r1), P(a, r0)], n = [0, 1, 0], u = q.map((p) => [p[0], p[2]]); k.tri(q[0], q[2], q[1], n, u[0], u[2], u[1]); k.tri(q[0], q[3], q[2], n, u[0], u[3], u[2]); } }
  g.add(k.mesh(stone(ctx), 'plaza')); const gm = groundMaterial(ctx); g.add(lawn(LAWN, LAWN_Y, gm)); return g;
}
