// Shapes shared by all that stands in the mansion's rooms: a smooth turned outline, a cloth or mat lying on a floor, a bolster, a brass oil lamp, a round-mouthed jar, a sack, a folded quilt.
import { shared } from '../context.js';
import { stuff } from './plaster.js';
import { at } from './plan.js';
import { Sheet } from './wall.js';

export const meta = {
  id: 'bagh-e-nazar/mansion-goods', name: { fa: 'کوزه، بالش، چراغ و رختخواب', en: 'Jars, bolsters, lamps and bedding' }, kind: 'prop', place: 'bagh-e-nazar', made: 'code',
  size: { w: 1.6, d: 0.6, h: 0.9 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansion-inside-after-a-related-house'], budget: { tris: 9000 },
};
// a turned outline drawn smooth: three steps between every two of its points
export const fine = (P) => P.flatMap((p, i) => { const n = P[i + 1]; if (!n) return [p]; const a = P[i - 1] || p, b = P[i + 2] || n; return [0, 1, 2].map((k) => { const t = k / 3, f = (e) => 0.5 * (2 * p[e] + (n[e] - a[e]) * t + (2 * a[e] - 5 * p[e] + 4 * n[e] - b[e]) * t * t + (3 * p[e] - a[e] - 3 * n[e] + b[e]) * t * t * t); return [Math.max(0, f(0)), f(1)]; }); });
export const BRASS = [0.30, 0.205, 0.092], CLAY = [0.38, 0.20, 0.11], DIM = [0.05, 0.042, 0.036], WHITE = [0.80, 0.77, 0.70];
// a cloth lying on a floor: a sheet with soft waves, its texture from 0 to 1
export function lay(F, s, d, w, l, rot, y, light, one = true, col = [1, 1, 1]) { const c = Math.cos(rot), k = Math.sin(rot), n = 12, m = 18; F.grid(Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => { const a = (i / n - 0.5) * w, b = (j / m - 0.5) * l, e = Math.min(1, Math.min(i, n - i, j, m - j)); return { p: at(s + a * c - b * k, y + 0.004 + e * (0.007 + 0.004 * Math.sin(i * 1.3 + j * 0.7) * Math.sin(j * 1.1)), d + a * k + b * c), u: one ? [i / n, j / m] : [a, b], c: col }; })), () => true, light); }
export const bolster = (F, s, d, along, y, col, light) => { const n = 24, P = [[0.02, -0.33], [0.085, -0.325], [0.115, -0.29], [0.119, -0.245], [0.1195, -0.24], [0.125, -0.2], [0.128, 0], [0.125, 0.2], [0.1195, 0.24], [0.119, 0.245], [0.115, 0.29], [0.085, 0.325], [0.02, 0.33]]; F.grid(P.map(([r, t], i) => Array.from({ length: n + 1 }, (_, j) => { const a = j / n * 6.2832, q = r * (Math.sin(a) < -0.5 ? 0.93 : 1), c = Math.abs(t) > 0.242 && Math.abs(t) < 0.3 ? [0.62, 0.55, 0.42] : col; return { p: along ? at(s + Math.cos(a) * q, y + 0.118 + Math.sin(a) * q, d + t) : at(s + t, y + 0.118 + Math.sin(a) * q, d - Math.cos(a) * q), u: [a * 0.12, t], c }; })), () => true, light); };
// an oil lamp of brass on a turned foot, open; the flame's place goes into H
export const lampAt = (B, H, [s, y, d], light) => {
  B.lathe(-s, d, fine([[0, 0], [0.05, 0], [0.056, 0.006], [0.046, 0.014], [0.02, 0.026], [0.014, 0.045], [0.02, 0.056], [0.043, 0.075], [0.052, 0.098], [0.043, 0.122], [0.024, 0.133], [0.027, 0.14], [0.027, 0.15], [0.012, 0.153], [0, 0.153]]), BRASS, 32, { y, light });
  for (const e of [0, 1]) B.lathe(-s - 0.036 + e * 0.004, d, fine([[0, 0], [0.007, 0.002], [0.009, 0.007], [0.006, 0.012], [0, 0.013]]), BRASS, 12, { y: y + 0.139, light });
  H.push(-s, y + 0.19, d); };
// a jar of fired clay, k its size, its shoulder scored with two rings
export const jar = (C, s, d, k, y, light, col = CLAY) => C.lathe(-s, d, fine([[0, 0], [0.13, 0], [0.2, 0.12], [0.27, 0.34], [0.275, 0.5], [0.236, 0.64], [0.222, 0.66], [0.218, 0.685], [0.196, 0.7], [0.14, 0.78], [0.135, 0.83], [0.165, 0.86], [0.16, 0.88], [0.125, 0.86], [0.11, 0.7]].map(([r, h]) => [r * k, h * k])), col, 40, { y, light });
// something soft and full, w by l by h, turned by rot: a sack, a saddle bag, a folded quilt. Its outline is a rectangle with corners of radius `round` (0..1 of the half width); its sides bulge, its top is puffed
// and a little creased; band: a second colour in stripes across its length
const SIDE = [[0, 0], [0.8, 0], [0.93, 0.05], [0.985, 0.18], [1, 0.4], [0.995, 0.62], [0.96, 0.82], [0.88, 0.94], [0.74, 1], [0.5, 1.03], [0.25, 1.04], [0, 1.04]];
export function soft(F, s, d, w, l, h, y, rot, col, light, { round: q = 0.5, seed = 1, band = null } = {}) {
  const c = Math.cos(rot), k = Math.sin(rot), r = Math.min(w, l) / 2 * q, O = [], a = w / 2 - r, b = l / 2 - r, seg = (n, f) => { for (let i = 0; i < n; i++) O.push(f(i / n)); }, bow = (sx, sz, t0) => seg(6, (t) => { const e = t0 + t * Math.PI / 2; return [sx * a + Math.cos(e) * r, sz * b + Math.sin(e) * r]; });
  bow(1, 1, 0); seg(6, (t) => [a - 2 * a * t, l / 2]); bow(-1, 1, Math.PI / 2); seg(8, (t) => [-w / 2, b - 2 * b * t]); bow(-1, -1, Math.PI); seg(6, (t) => [-a + 2 * a * t, -l / 2]); bow(1, -1, Math.PI * 1.5); seg(8, (t) => [w / 2, -b + 2 * b * t]); O.push(O[0]);
  F.grid(O.map(([x, z], i) => SIDE.map(([m, v], j) => { const e = i % (O.length - 1), f = m * (1 + 0.022 * Math.sin(e * 0.52 + seed * 5) * Math.sin(v * 7 + seed)), X = x * f, Z = z * f, dent = v > 0.9 ? 0.05 * h * Math.sin(X / w * 9 + seed * 2) * Math.sin(Z / l * 8 + seed) * (1 - (2 * m - 1) ** 2) : 0; return { p: at(s + X * c - Z * k, y + v * h + dent, d + X * k + Z * c), u: [e * 0.05, v * h + (1 - m) * w], c: band && (((Z / l + 0.5) * 6) % 1) < 0.34 ? band : col }; })), () => true, light); return F;
}
// a thin round bar from a to b (s, y, d), its radius from r to R
export function rod(F, a, b, r, R, col, light, n = 10) { const v = b.map((q, i) => q - a[i]), l = Math.hypot(...v), t = v.map((q) => q / l), p = Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], x = [t[1] * p[2] - t[2] * p[1], t[2] * p[0] - t[0] * p[2], t[0] * p[1] - t[1] * p[0]], m = Math.hypot(...x), X = x.map((q) => q / m), Y = [t[1] * X[2] - t[2] * X[1], t[2] * X[0] - t[0] * X[2], t[0] * X[1] - t[1] * X[0]]; F.grid([[a, 0.001], [a, r], [b, R], [b, 0.001]].map(([o, q]) => Array.from({ length: n + 1 }, (_, j) => { const h = j / n * 6.28319, e = [0, 1, 2].map((i) => o[i] + (Math.cos(h) * X[i] + Math.sin(h) * Y[i]) * q); return { p: at(...e), u: [h * q, o[2]], c: col }; })), () => true, light); }
// a palm basket sewn of coils
export const basket = (F, s, d, r, h, y, light) => F.lathe(-s, d, Array.from({ length: 19 }, (_, i) => { const t = i / 18; return [(r * (0.78 + 0.3 * Math.sin(t * 2.2))) + (i % 2 ? 0.007 : 0), h * t]; }).concat([[r * 0.9, h * 0.97], [r * 0.72, 0.03], [0, 0.03]]), [0.36, 0.25, 0.14], 36, { y, light });
export function build(ctx) { const M = stuff(shared(ctx)), B = new Sheet(), C = new Sheet(), l = () => [0.7, 0.3]; lampAt(B, [], [0.6, 0, 0], l); jar(C, 0, 0, 1, 0, l); soft(C, -0.7, 0, 0.7, 0.5, 0.3, 0, 0.2, [0.3, 0.1, 0.07], l); bolster(C, -0.7, 0.6, false, 0, [0.05, 0.07, 0.13], l); const g = C.mesh(M.cloth); g.add(B.mesh(M.metal)); return g; }
