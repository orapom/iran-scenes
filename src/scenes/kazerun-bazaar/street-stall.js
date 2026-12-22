// The stalls before the bazaar's gates (negah-2): a trestle table heaped with herbs or fruit in crates, a big parasol of striped or plain
// cloth, cardboard boxes under and beside it, a hand cart.
import { Group } from 'three';
import { Bufs, hex } from './geo.js';
import { mats } from './mats.js';
import { rng } from '../../tex.js';
export const meta = {
  id: 'kazerun-bazaar/street-stall', name: { fa: 'بساط پیاده‌رو', en: 'Pavement stall' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 2.8, d: 2.6, h: 2.6 }, sources: ['places/kazerun-bazaar/SOURCES.md'], budget: { tris: 1500 },
};
const CLOTH = [['#d9dcd6', '#c9a9ae'], ['#e6e4da', '#7fae5a'], ['#c8cdc9', '#8fb0c4'], ['#d8cfb8', '#b0583c']].map((p) => p.map(hex)), HERB = ['#2f5a1e', '#3f6f27', '#284d1c', '#4d7d30'].map(hex), FRUIT = ['#c8641c', '#a32018', '#d0a62a', '#6f8f2c'].map(hex);
export function stall(B, x, z, yaw, seed, y0 = 0.12) {
  const r = rng(seed * 13 + 5), c = Math.cos(yaw), s = Math.sin(yaw), P = (a, y, b) => [x + a * c + b * s, y0 + y, z - a * s + b * c], k = B.of('paint'), o = { yaw, lamp: 0.5 }, bx = (m, a, y, b, w, h, d, col, t = 0) => B.of(m).box(...P(a, y, b), w, h, d, { ...o, yaw: yaw + t, col });
  bx('wood', 0, 0.72, 0, 2.3, 0.05, 1, [0.8, 0.72, 0.62]); for (const e of [-1, 1]) for (const f of [-1, 1]) k.bar(P(e * 0.95, 0, f * 0.42), P(e * 0.85, 0.72, f * 0.3), 0.05, { col: [0.2, 0.17, 0.13], lamp: 0.4 });
  const herbs = seed % 3 !== 1, C = herbs ? HERB : FRUIT;
  if (herbs) for (let i = 0; i < 46; i++) { const a = -1.05 + r() * 2.1, b = -0.42 + r() * 0.84, h = 0.12 + r() * 0.14, t = r() * 6.28, d = [Math.cos(t) * 0.17, Math.sin(t) * 0.17], col = C[i % 4]; for (const q of [0, 1.2]) { const u = [Math.cos(t + 1.57 + q) * 0.09, Math.sin(t + 1.57 + q) * 0.09], v = [P(a - d[0] - u[0], 0.77, b - d[1] - u[1]), P(a + d[0] - u[0], 0.79, b + d[1] - u[1]), P(a + d[0] + u[0], 0.77 + h, b + d[1] + u[1]), P(a - d[0] + u[0], 0.75 + h * 0.6, b - d[1] + u[1])]; k.quad(...v, { col, lamp: 0.5 }); k.quad(...v.reverse(), { col, lamp: 0.5 }); } }   // loose bunches
  else for (let i = 0; i < 4; i++) { const a = -0.84 + i * 0.56, col = C[i]; bx('paint', a, 0.77, 0, 0.5, 0.16, 0.78, [[0.03, 0.2, 0.07], [0.05, 0.12, 0.4]][i % 2]); for (let j = 0; j < 30; j++) B.of('paint').lathe(...P(a - 0.19 + (j % 5) * 0.095, 0.9 + r() * 0.05, -0.31 + Math.floor(j / 5) * 0.125), [[0.0, 0], [0.045, 0.02], [0.055, 0.055], [0.04, 0.09], [0, 0.105]], 6, { col: col.map((v) => v * (0.8 + r() * 0.4)), lamp: 0.5 }); }
  for (const [a, b, h, t] of [[-0.7, 0.05, 0.4, 0.1], [0.1, -0.1, 0.46, -0.15], [0.75, 0.1, 0.36, 0.3], [1.5, 0.2, 0.42, 0.5], [1.48, 0.2, 0.36, 0.2]].slice(0, 3 + seed % 3)) bx('paint', a, a > 1.49 ? 0 : a > 1.4 ? 0.42 : 0, b, 0.52, h, 0.4, [0.42, 0.29, 0.17], t);
  // the parasol, eight-sided, its cloth sagging between the ribs
  const [A, D] = CLOTH[seed % 4], m = [-0.1, -0.62], R = 1.65, H = 2.05, n = 8, at = (i, q) => { const t = i / n * 6.2832 + 0.4; return P(m[0] + Math.cos(t) * R * q, H + 0.55 * (1 - q ** 1.4), m[1] + Math.sin(t) * R * q); }, up = B.of('cloth');
  k.bar(P(m[0], 0, m[1]), P(m[0], H + 0.6, m[1]), 0.05, { col: [0.5, 0.5, 0.48], lamp: 0.4 });
  for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const v = [at(i, j / 4), at(i + 1, j / 4), at(i + 1, (j + 1) / 4), at(i, (j + 1) / 4)], col = (seed % 2 ? i % 2 : j % 2) ? D : A; up.quad(v[3], v[2], v[1], v[0], { col, lamp: 0.4 }); up.quad(...v, { col: col.map((q) => q * 0.7), sky: 0.5, lamp: 0.7 }); }
  for (let i = 0; i < n; i++) { const p = at(i, 1), q = at(i + 1, 1), dn = ([a, b, d]) => [a, b - 0.17, d], col = i % 2 ? D : A; up.quad(dn(p), dn(q), q, p, { col, lamp: 0.4 }); up.quad(dn(q), dn(p), p, q, { col, lamp: 0.4 }); }
  B.of('shade').quad(P(-1.7, 0.012, 1), P(1.7, 0.012, 1), P(1.7, 0.012, -1), P(-1.7, 0.012, -1), { uv: [[0, 0], [1, 0], [1, 1], [0, 1]] });
}
export function build(ctx) { const B = new Bufs(); for (let i = 0; i < 4; i++) stall(B, i * 3.6 - 5.4, 0, 0, i, 0); return B.meshes(mats(ctx), new Group()); }
