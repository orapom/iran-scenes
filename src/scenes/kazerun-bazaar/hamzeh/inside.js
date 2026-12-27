// The inside of the old shrine, INFERRED: no photo of it was found. The books give a tomb room with passages (rivaqs) round it and a grave of
// 185 x 54 x 40 cm; its sisters near Kazerun are small, plainly plastered rooms with a grave under a green cloth (NOTES.md#shah-hamzeh-court). So: a
// square room under the egg of the dome, four wide arches to a low passage all round, a plain wooden rail about the covered grave, mats, oil lamps
// in niches, and what day falls in by the door and the small holes of the dome. No writing: none is known.
import { Group } from 'three';
import { Bufs } from '../geo.js';
import { mats } from '../mats.js';
import { curve } from '../vault.js';
import { radius, PLINTH, DRUM, EGGH } from './dome.js';
import { rug } from './rug.js';
export const meta = {
  id: 'kazerun-bazaar/hamzeh-inside', name: { fa: 'درون بقعهٔ قدیم شاه‌حمزه (حدسی)', en: 'Inside the old shrine of Shah Hamzeh (inferred)' }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code',
  size: { w: 8.7, d: 9, h: 12 }, sources: ['places/kazerun-bazaar/NOTES.md#shah-hamzeh-court'], budget: { tris: 14000 },
};
const CX = 1.24, CZ = -5.2, R = 2.4, TH = 0.5, X0 = -3.1, X1 = 5.6, Z0 = -0.92, Z1 = -9.9, H = 3.5, WHITE = [0.97, 0.94, 0.87], T = Math.PI * 2;
export function inside(B, roof) {
  const W = B.of('lime'), wood = B.of('wood'), lit = (x, z) => 0.24 + 0.5 * Math.exp(-Math.hypot(x, z - Z0) / 1.7), o = (x, z, y = 1) => ({ sky: lit(x, z) * (1.05 - 0.09 * y), lamp: 0.62 - 0.05 * y });
  // a wall from a to b (left to right as one faces it), its foot rubbed grey by shoulders, with an arched way through of half width hw at m
  const wall = (a, b, y1, way) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], P = (s, y) => [a[0] + d[0] * s, y, a[1] + d[1] * s], put = (s0, s1, f0, f1) => { const y = [0, 0.9, 1.6, y1]; for (let k = 0; k < 3; k++) { const lo0 = Math.max(y[k], f0), lo1 = Math.max(y[k], f1), hi = y[k + 1]; if (hi <= Math.min(lo0, lo1)) continue; const p = P((s0 + s1) / 2, 0), c = [0.8, 0.92, 1][k]; W.quad(P(s0, Math.min(lo0, hi)), P(s1, Math.min(lo1, hi)), P(s1, hi), P(s0, hi), { col: WHITE.map((v) => v * c), ...o(p[0], p[2], y[k]), uv: [[s0, lo0], [s1, lo1], [s1, hi], [s0, hi]] }); } };
    const cut = way ? [way.m - way.hw, way.m + way.hw] : [L, L], n = (l) => Math.max(1, Math.ceil(l / 1.1)); for (const [p, q] of [[0, cut[0]], [cut[1], L]]) if (q - p > 0.01) for (let i = 0, k = n(q - p); i < k; i++) put(p + (q - p) * i / k, p + (q - p) * (i + 1) / k, 0, 0);
    if (way) for (let i = 0; i < 18; i++) { const u = (k) => -Math.cos(k / 18 * Math.PI), f = (t) => way.spring + way.rise * curve(t); put(way.m + way.hw * u(i), way.m + way.hw * u(i + 1), f(u(i)), f(u(i + 1))); } };
  const A = { m: R, hw: 1.05, spring: 1.75, rise: 0.95 }, x0 = CX - R, x1 = CX + R, z0 = CZ + R, z1 = CZ - R, HI = 3.75;
  // the room's four walls, seen from within, and the same four from the passage
  wall([x0, z1], [x1, z1], HI, A); wall([x1, z1], [x1, z0], HI, A); wall([x1, z0], [x0, z0], HI, A); wall([x0, z0], [x0, z1], HI, A);
  for (const [x, z] of [[x0 - TH / 2, z0 + TH / 2], [x1 + TH / 2, z0 + TH / 2], [x0 - TH / 2, z1 - TH / 2], [x1 + TH / 2, z1 - TH / 2]]) W.box(x, 0, z, TH - 0.03, 4.1, TH - 0.03, { col: WHITE, sky: 0.2, lamp: 0.5 });   // the solid corners: no sun between two walls
  const M = { ...A, m: R + TH }, a0 = x0 - TH, a1 = x1 + TH, b0 = z0 + TH, b1 = z1 - TH; wall([a0, b0], [a1, b0], H, M); wall([a1, b0], [a1, b1], H, M); wall([a1, b1], [a0, b1], H, M); wall([a0, b1], [a0, b0], H, M);
  for (const [dx, dz] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) for (let i = 0; i < 24; i++) {   // the thickness of the arches
    const q = (k) => { if (k <= 3) return [-1, k / 3 * A.spring]; if (k >= 21) return [1, (24 - k) / 3 * A.spring]; const u = -Math.cos((k - 3) / 18 * Math.PI); return [u, A.spring + A.rise * curve(u)]; }, [u0, y0] = q(i), [u1, y1] = q(i + 1), P = (u, y, d) => [CX + dx * d + dz * u * A.hw, y, CZ + dz * d - dx * u * A.hw]; const e = o(CX + dx * R, CZ + dz * R, y0); W.quad(P(u0, y0, R), P(u1, y1, R), P(u1, y1, R + TH), P(u0, y0, R + TH), { col: WHITE.map((v) => v * 0.9), sky: e.sky * 0.8, lamp: e.lamp }); }
  // the passage: outer walls, the doorway left free in the front one; small lamp niches; a ceiling of poles under reeds
  wall([X0, Z1], [X1, Z1], H); wall([X1, Z1], [X1, Z0], H); wall([X0, Z0], [X0, Z1], H); wall([X1, Z0], [X0, Z0], H, { m: X1, hw: 0.51, spring: 2.06, rise: 0.5 });
  for (const [x, z, dx, dz] of [[-0.7, Z1, 0, 1], [3.2, Z1, 0, 1], [X1, -3.4, -1, 0], [X1, -7, -1, 0], [X0, -3.4, 1, 0], [X0, -7, 1, 0]]) {
    const P = (u, y, d = 0.006) => [x + dz * u + dx * d, y, z - dx * u + dz * d], k = 7; for (let i = 0; i < k; i++) { const u = (j) => -0.16 + 0.32 * j / k, h = (t) => 1.62 + 0.16 * curve(t / 0.16); W.quad(P(u(i), 1.3), P(u(i + 1), 1.3), P(u(i + 1), h(u(i + 1))), P(u(i), h(u(i))), { col: [0.36, 0.32, 0.26], sky: 0.08, lamp: 0.9 }); }
    const c = P(0, 0, 0.07); wood.box(c[0], 1.27, c[2], dx ? 0.16 : 0.36, 0.03, dx ? 0.36 : 0.16, { col: [0.5, 0.4, 0.3], sky: 0.15, lamp: 0.9 }); B.of('paint').lathe(c[0], 1.3, c[2], [[0.02, 0], [0.05, 0.01], [0.055, 0.035], [0.02, 0.045]], 10, { col: [0.36, 0.22, 0.12], sky: 0.2, lamp: 1 }); B.of('glow').lathe(c[0], 1.345, c[2], [[0.004, 0], [0.011, 0.014], [0.008, 0.03], [0.001, 0.05]], 6, { col: [1, 1, 1] }); }
  for (let x = X0 + 0.2, i = 0; x < X1; x += 0.42, i++) for (const [za, zb] of x > a0 - 0.05 && x < a1 + 0.05 ? [[Z0, b0], [b1, Z1]] : [[Z0, Z1]]) { const w = 0.1 + (i % 3) * 0.015, e = o(x, (za + zb) / 2, 3); wood.bar([x, H - 0.07, za], [x + 0.03 * Math.sin(i * 3), H - 0.07, zb], w, { col: [0.5, 0.4, 0.3], sky: e.sky, lamp: 0.5 }); }
  for (const [xa, xb, za, zb] of [[X0, X1, b0, Z0], [X0, X1, Z1, b1], [X0, a0, b1, b0], [a1, X1, b1, b0]]) B.of('mat').quad([xa, H, za], [xb, H, za], [xb, H, zb], [xa, H, zb], { col: [0.62, 0.52, 0.38], sky: 0.16, lamp: 0.42, uv: [[xa, za], [xb, za], [xb, zb], [xa, zb]].map((v) => v.map((k) => k * 1.2)) });
  // the turn from the square to the round, the drum and the egg from within
  const top = roof + PLINTH + DRUM, r1 = 2.12, sq = (a) => { const c = Math.cos(a), s = Math.sin(a); return R / Math.max(Math.abs(c), Math.abs(s)); };
  W.sheet(64, 34, (u, v) => { const a = u * T, k = v * 34; let y, r; if (k <= 8) { const t = k / 8; y = HI + t * 1.35; r = sq(a) + (r1 + 0.12 - sq(a)) * Math.sin(t * Math.PI / 2) ** 0.8 ; } else if (k <= 13) { const t = (k - 8) / 5; y = HI + 1.35 + t * (top - HI - 1.35); r = r1 + 0.12 * (1 - t); } else { const h = EGGH * (1 - ((34 - k) / 21) ** 1.25) * 0.94; y = top + h; r = Math.max(0.03, radius(h) - 0.34 - 0.05 * h); }
    return { p: [CX + Math.cos(a) * r, y, CZ + Math.sin(a) * r], uv: [u * 14, y], sky: 0.28 + 0.03 * (y - HI), lamp: 0.42 - 0.035 * (y - HI), col: WHITE.map((c) => c * (0.95 - 0.05 * Math.sin(a * 5 + y * 2))) }; }, { flip: false });
  for (const y of [HI, HI + 1.35, top]) { const N = 40; for (let i = 0; i < N; i++) { const P = (k) => { const a = k / N * T, r = (y === HI ? sq(a) : r1) - 0.03; return [CX + Math.cos(a) * r, y, CZ + Math.sin(a) * r]; }; W.bar(P(i), P(i + 1), 0.07, { col: WHITE.map((c) => c * 0.93), sky: 0.2, lamp: 0.42 }); } }
  for (const [h, m, s] of [[1.32, 10, 0.2], [2.05, 10, 0.7], [2.72, 10, 0.2], [3.32, 10, 0.7]]) for (let i = 0; i < m; i++) { const a = (i + s) / m * T, r = radius(h) - 0.36 - 0.05 * h, P = (e, f) => [CX + Math.sin(a) * r + Math.cos(a) * e, top + h + f, CZ + Math.cos(a) * r - Math.sin(a) * e], k = 0.06; B.of('eye').quad(P(-k, -k), P(-k, k), P(k, k), P(k, -k), {}); }
  // the floor: worn gravestones and plaster under mats, a carpet or two before the grave
  B.of('earth').quad([X0, 0.012, Z0 + 0.5], [X1, 0.012, Z0 + 0.5], [X1, 0.012, Z1], [X0, 0.012, Z1], { col: [0.9, 0.86, 0.78], sky: 0.24, lamp: 0.6 });
  for (const [xa, xb, za, zb] of [[X0 + 0.1, X1 - 0.1, b0 + 0.05, Z0 - 0.05], [X0 + 0.1, X1 - 0.1, Z1 + 0.05, b1 - 0.05], [X0 + 0.05, a0 - 0.05, b1, b0], [a1 + 0.05, X1 - 0.05, b1, b0], [x0 + 0.05, x1 - 0.05, z1 + 0.05, z0 - 0.05]]) B.of('mat').quad([xa, 0.02, zb], [xb, 0.02, zb], [xb, 0.02, za], [xa, 0.02, za], { col: [0.86, 0.74, 0.52], ...o((xa + xb) / 2, (za + zb) / 2), uv: [[xa, zb], [xb, zb], [xb, za], [xa, za]].map((v) => v.map((k) => k * 1.1)) });
  rug(B, CX, z0 - 0.62, 2.1, 0.95); grave(B, CX, CZ - 0.15);
}
// the grave under its green cloth, a rail of plain turned posts round it, a rosary and a few folded cloths left on the rail
export function grave(B, x, z) {
  const c = B.of('cloth'), w = B.of('wood'), L = 1.0, D = 0.38, h = 0.62, o = { sky: 0.2, lamp: 0.7 };
  c.sheet(48, 5, (u, v) => { const t = u * 4, k = Math.floor(t) % 4, f = (t - Math.floor(t)) * 2 - 1, [a, b] = [[f, 1], [1, -f], [-f, -1], [-1, f]][k], fold = 0.03 * v * Math.sin(u * 88 + Math.sin(u * 23) * 2), e = [0, 0.02, 0.05, 0.07, 0.1, 0.13][Math.round(v * 5)]; return { p: [x + a * (L + e + fold), h * (1 - v) + 0.03, z + b * (D + e + fold)], uv: [u * 5, v], ...o, col: v > 0.75 ? [0.42, 0.33, 0.12] : [0.05, 0.2, 0.11] }; }, { flip: true }); c.quad([x - L, h + 0.03, z + D], [x + L, h + 0.03, z + D], [x + L, h + 0.03, z - D], [x - L, h + 0.03, z - D], { col: [0.055, 0.22, 0.12], ...o, lamp: 0.8 });
  const X = L + 0.42, Z = D + 0.42, W = { col: [0.36, 0.23, 0.14], ...o }, H = 0.98; for (const y of [0.16, H]) { for (const s of [-1, 1]) { w.box(x, y - 0.03, z + s * Z, X * 2, 0.06, 0.06, { ...W, skip: '' }); w.box(x + s * X, y - 0.03, z, 0.06, 0.06, Z * 2, { ...W, skip: '' }); } }
  const post = (a, b, big) => w.lathe(a, big ? 0 : 0.16, b, big ? [[0.045, 0], [0.045, 0.2], [0.03, 0.24], [0.045, 0.5], [0.03, 0.8], [0.045, 0.9], [0.045, 1.06], [0.05, 1.1], [0.02, 1.18], [0.001, 1.2]] : [[0.012, 0], [0.018, 0.1], [0.011, 0.2], [0.02, 0.4], [0.011, 0.6], [0.018, 0.7], [0.012, 0.8]], big ? 10 : 7, W);
  for (const a of [-1, 1]) for (const b of [-1, 1]) post(x + a * X, z + b * Z, true); for (let i = 1; i < 19; i++) for (const s of [-1, 1]) post(x - X + 2 * X * i / 19, z + s * Z); for (let i = 1; i < 11; i++) for (const s of [-1, 1]) post(x + s * X, z - Z + 2 * Z * i / 11);
  for (const [u, col] of [[-0.8, [0.5, 0.08, 0.06]], [-0.2, [0.1, 0.24, 0.13]], [0.45, [0.72, 0.68, 0.58]], [0.62, [0.06, 0.06, 0.07]]]) for (let k = 0; k < 2; k++) c.sheet(3, 4, (a, v) => ({ p: [x + u + (a - 0.5) * 0.05 * (1 + v), H + 0.03 - v * (0.2 + 0.06 * k), z + Z + 0.034 + 0.012 * k + 0.008 * Math.sin(a * 6 + v * 5)], uv: [a, v], ...o }), { col, flip: true });   // strips tied for a vow
}
export function build(ctx) { const B = new Bufs(); inside(B, 4.2); return B.meshes(mats(ctx), new Group()); }
