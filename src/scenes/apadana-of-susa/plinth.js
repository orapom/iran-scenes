// The hall's column bases as they survive: a sawn limestone block, weathered at its foot, one side or corner broken away, on a
// broken slab wider than itself (refs c030, c032). Each one different.
import { Group, Mesh } from 'three';
import { Geo } from './geo.js';
import { hash } from './tex.js';
import { fbm2 } from './land.js';
import { surf } from './materials.js';
import { standalone } from './env.js';
export const meta = { id: 'apadana-of-susa/plinth', name: { fa: 'پایه‌ستون شکسته', en: 'Broken column base' }, kind: 'building-part', place: 'apadana-of-susa', made: 'code', size: { w: 3, d: 3, h: 1.6 }, sources: ['NOTES.md#today'], budget: { tris: 3000 } };
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, fb = (x, z, s) => fbm2(x + 50, z + 50, s);
/** a block round (cx, cz), its foot at y; bite 0..1: how much of its top has broken off; rough: how ragged its sides are */
export function plinth(g, cx, y, cz, w, h, d, seed, { bite = 0.4, rough = 0.12, turn = 0 } = {}) {
  const r = (k) => hash(k, seed, 88), M = 72, S = Math.max(3, Math.round(h / 0.16)), K = 9, c = Math.cos(turn), s = Math.sin(turn), t = g.t, V = [], a = r(1) * 6.28, dx = Math.cos(a), dz = Math.sin(a), far = Math.abs(dx) * w / 2 + Math.abs(dz) * d / 2, at = far * (1 - bite * 1.5), step = h * (0.35 + 0.3 * r(2));
  const drop = (x, z) => { const q = x * dx + z * dz + (fb(x * 1.1, z * 1.1, seed) - 0.5) * 1.9 + (fb(x * 3.1, z * 3.1, seed + 3) - 0.5) * 0.5; return bite ? step * smooth(at, at + 0.16, q) + h * 0.34 * smooth(at + 0.3, far + 0.2, q) : 0; };
  const edge = Array.from({ length: M }, (_, k) => { const u = k / M * 4, f = Math.floor(u), v = (u - f) * 2 - 1; return f === 0 ? [v, -1] : f === 1 ? [1, v] : f === 2 ? [-v, 1] : [-1, -v]; });
  const side = (k, v) => { const [p, q] = edge[k], x = p * w / 2, z = q * d / 2, along = k * 0.33, torn = bite * 2.2 * smooth(0.2, 0.9, (x * dx + z * dz) / far), worn = rough * (1.6 * (1 - v) ** 2 + 0.35) * (fb(along, v * 3 * h, seed + 5) - 0.42) * 2 + torn * 0.55 * Math.max(0, fb(along * 0.8, v * 2.2, seed + 17) - 0.22) * (0.5 + v) + 0.05 * Math.max(0, fb(along * 2, v * 7, seed + 9) - 0.6) * 4 + (Math.abs(p * q) > 0.86 ? 0.06 + 0.10 * r(20 + (p > 0 ? 1 : 0) + (q > 0 ? 2 : 0)) : 0), e = 1 - worn / (w / 2); return [x * e, z * e]; };
  const put = (x, yy, z) => { V.push([cx + x * c + z * s, y + yy, cz - x * s + z * c]); };
  for (let j = 0; j <= S; j++) for (let k = 0; k < M; k++) { const v = j / S, [x, z] = side(k, v), top = h - drop(x, z); put(x, top * v - (j === S ? 0.03 : 0), z); }
  for (let j = 0; j < K; j++) for (let k = 0; k < M; k++) { const e = j === 0 ? 0.975 : 1 - j / K, [x, z] = side(k, 1), X = x * e, Z = z * e, b = drop(X, Z); put(X, h - b + (fb(X * 1.6, Z * 1.6, seed + 13) - 0.5) * (0.05 + (b > 0.05 ? 0.42 : 0.03)) * (j ? 1 : 0.5), Z); }
  put(0, h - drop(0, 0), 0); const R = S + 1 + K, N = V.map(() => [0, 0, 0]), F = [], tri = (i, j, k) => { const A = V[i], B = V[j], C = V[k], u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; F.push([i, j, k]); for (const q of [i, j, k]) for (let m = 0; m < 3; m++) N[q][m] += n[m]; };
  for (let j = 0; j < R - 1; j++) for (let k = 0; k < M; k++) { const p = j * M + k, q = j * M + (k + 1) % M; tri(p, p + M, q); tri(q, p + M, q + M); } for (let k = 0; k < M; k++) tri((R - 1) * M + k, R * M, (R - 1) * M + (k + 1) % M);
  const b0 = g.p.length / 3; V.forEach((p, k) => { const n = N[k], l = Math.hypot(...n) || 1, row = Math.floor(k / M), v = row <= S ? row / S : 1, m = (0.90 + 0.10 * smooth(0, 0.35, v)) * (0.94 + 0.12 * fb(p[0] * 2, p[2] * 2 + p[1] * 3, seed)); g.tint(t[0] * m, t[1] * m, t[2] * m); g.v(...p, n[0] / l, n[1] / l, n[2] / l); }); for (const f of F) g.i.push(b0 + f[0], b0 + f[1], b0 + f[2]); g.t = t;
}
export function build(env) { env = standalone(env, 'today'); const g = new Geo(), G = new Group(); for (let k = 0; k < 4; k++) { plinth(g, k * 4, -0.1, 0, 3, 0.45, 3, k + 4, { bite: 0.15, rough: 0.3 }); plinth(g, k * 4, 0.3, 0, 2.35, 1.1, 2.3, k + 40, { bite: 0.2 + 0.2 * k }); } G.add(new Mesh(g.build(), surf(env.u, { tex: 'limestone', tile: [2.2, 2.2], tri: true }))); return G; }
