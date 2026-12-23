// What stands along the bazaar's front on Shohada Square: bus shelters of bent steel, one orange, one grey, concrete power
// poles with crossarms, insulators and transformers, their cables, a town bus (com-shohada-square-of-kazerun-1, -2). Bills and
// adverts on the real ones are left as plain paper. Their places along the pavement are after the photos, not surveyed.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { COLS } from './car.js';
import { park } from './fleet.js';
import { mats } from './mats.js';
import { draw as moto } from './motorbike.js';
import { LANES } from './layout.js';

export const meta = {
  id: 'kazerun-bazaar/square-street', name: { fa: 'ایستگاه، تیر برق و اتوبوس میدان', en: 'Shelters, power poles and bus of the square' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 60, d: 50, h: 11 }, sources: ['places/kazerun-bazaar/SOURCES.md'], budget: { tris: 16000 },
};
export const streetPosts = [];
// the pavement line of the bazaar's front, two stretches [from, to] with the way out to the square
const E1 = { a: [-60, -98], b: [-84, -73] }, E2 = { a: [-84, -73], b: [-116, -38] };
for (const e of [E1, E2]) { const L = Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]); e.d = [(e.b[0] - e.a[0]) / L, (e.b[1] - e.a[1]) / L]; e.n = [-e.d[1], e.d[0]]; if (e.n[0] * (-142 - e.a[0]) + e.n[1] * (-78 - e.a[1]) < 0) e.n = [e.d[1], -e.d[0]]; e.L = L; }
const on = (e, t, out) => [e.a[0] + e.d[0] * e.L * t + e.n[0] * out, e.a[1] + e.d[1] * e.L * t + e.n[1] * out], turn = (e) => Math.atan2(e.n[0], e.n[1]);
export const STREET_TREES = [[...on(E1, 0.62, 3.6), 'broad', 0.85], [...on(E2, 0.3, 3.4), 'broad', 0.95], [...on(E2, 0.52, 3.4), 'broad', 0.8], [...on(E1, 0.06, 3.6), 'broad', 0.75]];

export function shelter(B, x, z, yaw, col, hw = 4.2) {   // open to the front (+z of its own frame), 2 hw long: a bent tube frame, a back wall with bills, a bench
  const c = Math.cos(yaw), s = Math.sin(yaw), P = (a, y, b) => [x + a * c + b * s, y, z - a * s + b * c], k = B.of('paint'), o = { col, lamp: 0.45 }, dark = { col: [0.12, 0.12, 0.12], lamp: 0.3, sky: 0.5 };
  const prof = [[-hw, 0], [-hw + 0.1, 0.9], [-hw + 0.45, 1.75], [-hw + 1.05, 2.3], [-hw + 1.8, 2.5], [hw - 1.8, 2.5], [hw - 1.05, 2.3], [hw - 0.45, 1.75], [hw - 0.1, 0.9], [hw, 0]];
  for (const d of [0.75, -0.55]) for (let i = 1; i < prof.length; i++) k.bar(P(prof[i - 1][0], prof[i - 1][1], d), P(prof[i][0], prof[i][1], d), 0.17, o);
  for (let i = 1; i < prof.length; i++) { const [a, b] = [prof[i - 1], prof[i]], q = [P(a[0], a[1] + 0.05, 0.75), P(b[0], b[1] + 0.05, 0.75), P(b[0], b[1] + 0.05, -0.55), P(a[0], a[1] + 0.05, -0.55)]; if (i < 2 || i > prof.length - 2) continue; B.of('sheet').quad(...q, { col: [0.75, 0.74, 0.72], lamp: 0.2 }); B.of('sheet').quad(...[...q].reverse(), { col: [0.5, 0.5, 0.5], sky: 0.4, lamp: 0.5 }); }
  const gap = hw > 5 ? 2.1 : 0, ends = gap ? [[-hw + 1.1, -gap], [gap, hw - 1.1]] : [[-hw + 1.1, hw - 1.1]];   // the long one stands before the gate: its wall is taken to be open in the middle (INFERRED, the photo has cars in front)
  for (const [a, b] of ends) { const q = P((a + b) / 2, 0, -0.5); B.of('white').box(q[0], 0.25, q[2], b - a, 1.75, 0.06, { yaw, col: [0.55, 0.53, 0.48], sky: 0.6, lamp: 0.5 }); }
  for (let i = 0; i < 26 * hw / 4.2; i++) { const u = (-2.9 + (i * 0.618 % 1) * 5.7) * hw / 4.2; if (Math.abs(u) < gap + 0.25) continue; const y = 0.55 + (i * 0.37 % 1) * 1.05, q = P(u, 0, -0.455 + (i % 3) * 0.003), h = 0.2 + (i % 4) * 0.06; k.box(q[0], y, q[2], h * 0.72, h, 0.006, { yaw, col: [[0.75, 0.74, 0.7], [0.62, 0.6, 0.5], [0.5, 0.56, 0.6], [0.66, 0.5, 0.42]][i % 4], sky: 0.6, lamp: 0.5 }); }
  for (const [a, b] of gap ? ends.map(([a, b]) => [a + 0.2, b - 0.2]) : [[-2.3, 2.3]]) { const s0 = P((a + b) / 2, 0, -0.18); B.of('metal').box(s0[0], 0.43, s0[2], b - a, 0.05, 0.42, { yaw, col: [0.55, 0.55, 0.55], sky: 0.6, lamp: 0.4 }); } for (const u of gap ? [-4.4, -2.7, 2.7, 4.4] : [-2, 0, 2]) { const q = P(u, 0, -0.18); k.box(q[0], 0, q[2], 0.06, 0.43, 0.36, { yaw, ...dark }); }
  for (const u of [-hw, hw]) { const q = P(u, 0, 0.75); streetPosts.push([q[0], q[2], 0.25]); } for (let u = -hw + 1; u < hw - 0.5; u += 1) { if (Math.abs(u) < gap) continue; const q = P(u, 0, -0.3); streetPosts.push([q[0], q[2], 0.45]); }
}
export function pole(B, x, z, yaw, kind) {   // concrete, square, tapering, 10.5 m
  const k = B.of('paint'), c = Math.cos(yaw), s = Math.sin(yaw), P = (a, y, b = 0) => [x + a * c + b * s, y, z - a * s + b * c], CON = { col: [0.52, 0.49, 0.43], lamp: 0.3 }, ST = { col: [0.1, 0.09, 0.08], lamp: 0.2 }, n = 5;
  for (let i = 0; i < n; i++) { const w = 0.34 - i * 0.032; k.box(x, i * 2.1, z, w, 2.1, w * 0.85, { yaw, ...CON }); } streetPosts.push([x, z, 0.3]);
  for (const y of [10.1, ...(kind ? [8.3] : [])]) { k.bar(P(-1.1, y, 0.16), P(1.1, y, 0.16), 0.09, ST); k.bar(P(-0.7, y, 0.16), P(0, y - 0.55, 0.16), 0.05, ST); k.bar(P(0.7, y, 0.16), P(0, y - 0.55, 0.16), 0.05, ST); for (const a of [-1, 0, 1]) { const q = P(a, 0, 0.16); k.lathe(q[0], y + 0.05, q[2], [[0.03, 0], [0.075, 0.06], [0.04, 0.09], [0.075, 0.14], [0.04, 0.17], [0.06, 0.22], [0.01, 0.27]], 8, { col: [0.12, 0.05, 0.03] }); } }
  if (kind) { const t = P(0.8, 0, 0); k.box(t[0], 5.6, t[2], 1.25, 1.1, 0.75, { yaw, col: [0.36, 0.4, 0.4], lamp: 0.3 }); for (let i = 0; i < 9; i++) { const f = P(0.24 + i * 0.14, 0, 0.42); k.box(f[0], 5.7, f[2], 0.02, 0.85, 0.12, { yaw, col: [0.3, 0.34, 0.34], lamp: 0.3 }); } for (const a of [-0.4, 0, 0.4]) { const q = P(a + 0.8, 0, 0); k.lathe(q[0], 6.7, q[2], [[0.05, 0], [0.09, 0.08], [0.05, 0.13], [0.08, 0.2], [0.02, 0.32]], 8, { col: [0.13, 0.06, 0.04] }); let p = [q[0], 7, q[2]]; const e = P(a * 2.4, 8.35, 0.16); for (let j = 1; j <= 6; j++) { const v = j / 6, m = [q[0] + (e[0] - q[0]) * v, 7 + (e[1] - 7) * v - 0.22 * Math.sin(v * Math.PI), q[2] + (e[2] - q[2]) * v]; k.bar(p, m, 0.02, ST); p = m; } } for (const b of [-0.22, 0.22]) k.bar(P(-0.25, 5.52, b), P(1.85, 5.52, b), 0.13, ST); for (let i = 0; i < 4; i++) { const w = 0.34 - i * 0.032, q = P(1.6, 0, 0); k.box(q[0], i * 2.1, q[2], w, 2.1, w * 0.85, { yaw, ...CON }); } const q = P(1.6, 0, 0); streetPosts.push([q[0], q[2], 0.3]); }   // the transformer sits on two channels between a pair of poles
  else { k.bar(P(0, 7.2, 0.1), P(0, 7.9, 1.7), 0.06, ST); const q = P(0, 0, 1.95); k.box(q[0], 7.85, q[2], 0.24, 0.12, 0.55, { yaw, col: [0.4, 0.4, 0.4] }); B.of('glow').box(q[0], 7.82, q[2], 0.18, 0.03, 0.42, { yaw, col: [1, 0.8, 0.5], skip: '' }); }
  return [-1, 0, 1].map((a) => P(a, 10.36, 0.16));
}
export function bus(B, x, z, yaw) {   // a yellow-green town bus, 11.4 m, doors on its right; +z of its own frame is the front
  const c = Math.cos(yaw), s = Math.sin(yaw), P = (a, y, b) => [x + a * c + b * s, y, z - a * s + b * c], k = B.of('body'), G = { col: [0.46, 0.57, 0.07], lamp: 0.2 }, D = { col: [0.035, 0.045, 0.05], lamp: 0.15 }, bx = (a, y, b, w, h, d, o) => { const q = P(a, 0, b); k.box(q[0], y, q[2], w, h, d, { yaw, ...o }); };
  const g = B.of('glass'), GL = { col: [0.085, 0.095, 0.1], lamp: 0.03, sky: 0.8 }, RB = { col: [0.03, 0.03, 0.032], lamp: 0.2 }, LOW = { col: [0.3, 0.31, 0.3], lamp: 0.2 };
  // the body: straight sides with rounded corners and a rounded roof edge, in rings from the skirt to the roof
  const RING = [[1.17, 0.3], [1.22, 0.36], [1.221, 0.44], [1.22, 1.28], [1.2, 1.3], [1.19, 1.34], [1.17, 2.33], [1.215, 2.38], [1.2, 2.66], [1.1, 2.8], [0.8, 2.87], [0, 2.89]], ends = (h, b, t) => { const q = 0.32, W = h, L = 5.7 - (1.22 - h) * 0.7; const S = Math.round(t * 16) % 16, C = [[W, L - q], [W, L - q], [W - q * 0.3, L - q * 0.3], [W - q, L], [-(W - q), L], [-(W - q * 0.3), L - q * 0.3], [-W, L - q], [-W, -(L - q)], [-(W - q * 0.3), -(L - q * 0.3)], [-(W - q), -L], [W - q, -L], [W - q * 0.3, -(L - q * 0.3)], [W, -(L - q)], [W, -(L - q)], [W, 0], [W, 0]]; return C[S]; };
  k.sheet(16, RING.length - 1, (u, v) => { const [h, y] = RING[Math.round(v * (RING.length - 1))], m = Math.max(0.33, h), [a, b] = ends(m, 0, u), f = h < 0.33 ? 0 : 1; return { p: P(a * f, y, b * (h < 0.33 ? 0.96 : 1)), uv: [u, v], lamp: 0.2, col: y > 1.31 && y < 2.36 ? [0.05, 0.055, 0.05] : y < 0.4 ? LOW.col : G.col }; }, { col: G.col, flip: true });
  bx(0, 0.28, 0, 2.2, 0.08, 10.8, RB); for (const e of [-1, 1]) bx(e * 1.222, 0.78, 0, 0.02, 0.07, 10.5, LOW); { const q = (e, f) => { const v = P(e * 1.5, 0, f * 6.1); return [v[0], 0.014, v[2]]; }; B.of('slab').quad(q(-1, 1), q(1, 1), q(1, -1), q(-1, -1), { uv: [[0, 0], [1, 0], [1, 1], [0, 1]] }); }
  const gbx = (a, y, b, w, h, d) => { const q = P(a, 0, b); g.box(q[0], y, q[2], w, h, d, { yaw, ...GL }); };
  for (const e of [-1, 1]) { for (let i = 0; i < 7; i++) { const b = -4.55 + i * 1.5; if (e < 0 && (i === 3 || i === 6)) continue; gbx(e * 1.19, 1.4, b, 0.03, 0.62, 1.34); gbx(e * 1.19, 2.06, b, 0.03, 0.24, 1.34); bx(e * 1.195, 2.02, b, 0.035, 0.04, 1.34, RB); bx(e * 1.198, 1.36, b + 0.75, 0.045, 0.98, 0.1, G); }
    for (const b of [-3.3, 3.2]) { const n = 12, w = (t, q, a) => P(e * a, 0.5 + Math.sin(t) * q, b + Math.cos(t) * q); for (let i = 0; i < n; i++) { const t0 = i / n * Math.PI, t1 = (i + 1) / n * Math.PI, v = [w(t0, 0.02, 1.226), w(t0, 0.62, 1.226), w(t1, 0.62, 1.226), w(t1, 0.02, 1.226)]; if (e > 0) v.reverse(); k.quad(...v, RB); } } }
  for (const e of [-1, 1]) { for (const b of [-3.3, 3.2]) { for (const [r, t, col] of [[0.5, 0.3, [0.025, 0.025, 0.025]], [0.27, 0.32, [0.35, 0.35, 0.34]]]) { const n = 18; for (let i = 0; i < n; i++) { const a0 = i / n * 6.283, a1 = (i + 1) / n * 6.283, w = (a, q) => P(e * (0.95 + t), 0.5 + Math.sin(a) * q, b + Math.cos(a) * q), v = [w(a0, 0), w(a0, r), w(a1, r), w(a1, 0)]; if (e > 0) v.reverse(); k.quad(...v, { col, lamp: 0.2 }); const u = [P(e * (0.95 + t), 0.5 + Math.sin(a0) * r, b + Math.cos(a0) * r), P(e * 0.9, 0.5 + Math.sin(a0) * r, b + Math.cos(a0) * r), P(e * 0.9, 0.5 + Math.sin(a1) * r, b + Math.cos(a1) * r), P(e * (0.95 + t), 0.5 + Math.sin(a1) * r, b + Math.cos(a1) * r)]; if (e < 0) u.reverse(); k.quad(...u, { col, lamp: 0.2 }); } } } }
  for (const b of [4.45, -0.05]) { bx(-1.21, 0.4, b, 0.05, 1.93, 1.3, RB); for (const d of [-0.31, 0.31]) { gbx(-1.225, 0.62, b + d, 0.05, 1.62, 0.5); for (const f of [-0.29, 0.29]) bx(-1.23, 0.42, b + d + f, 0.05, 1.9, 0.05, LOW); } }   // two folding doors, glazed nearly to the step
  gbx(0, 1.22, 5.66, 1.95, 1.12, 0.08); bx(0, 1.22, 5.69, 0.04, 1.12, 0.05, RB); bx(0, 2.4, 5.69, 1.7, 0.27, 0.05, RB); gbx(0, 1.42, -5.66, 1.8, 0.88, 0.08); bx(0, 0.36, 5.7, 2.2, 0.3, 0.14, LOW); bx(0, 0.36, -5.7, 2.2, 0.3, 0.14, LOW); bx(0, 0.72, -5.69, 1.3, 0.5, 0.05, { col: [0.2, 0.25, 0.04], lamp: 0.2 });
  for (const a of [-0.82, 0.82]) { bx(a, 0.8, 5.69, 0.36, 0.2, 0.06, { col: [0.75, 0.76, 0.73], lamp: 0.6 }); bx(a * 1.02, 0.85, -5.69, 0.24, 0.4, 0.06, { col: [0.42, 0.02, 0.02], lamp: 0.5 }); const m = P(a * 1.62, 0, 5.75); k.bar(P(a * 1.35, 2.42, 5.55), [m[0], 2.3, m[2]], 0.03, RB); bx(a * 1.62, 1.92, 5.75, 0.2, 0.38, 0.07, RB); }
  for (const b of [-4.5, -2.2, 0, 2.2, 4.5]) { const q = P(0, 0, b); streetPosts.push([q[0], q[2], 1.35]); }
}
// the raised pavement along the front, a stone kerb, squares of earth round the trees
function pavement(B) {
  const D = 6.8, Y = 0.12, w = B.of('walk'), p = B.of('paint'), O = { col: [1.02, 0.94, 0.84], lamp: 0.35 };
  const up = (q, o) => { const s = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]); if (s > 0) q.reverse(); w.quad(...q.map(([x, z]) => [x, Y, z]), { ...o, uv: q }); };
  for (const e of [E1, E2]) for (let i = 0; i < 12; i++) { const a = i / 12, b = (i + 1) / 12; for (const [c, d] of [[0, D / 2], [D / 2, D]]) up([on(e, a, c), on(e, b, c), on(e, b, d), on(e, a, d)], O); const u = on(e, a, D), v = on(e, b, D); p.bar([u[0], 0.045, u[1]], [v[0], 0.045, v[1]], 0.17, { col: [0.5, 0.48, 0.44], lamp: 0.3 }); }
  const c = E1.b, u = on(E1, 1, D), v = on(E2, 0, D); if ((u[0] - c[0]) * E2.d[0] + (u[1] - c[1]) * E2.d[1] < 0) { up([c, u, v, v], O); p.bar([u[0], 0.045, u[1]], [v[0], 0.045, v[1]], 0.17, { col: [0.5, 0.48, 0.44], lamp: 0.3 }); }
  for (const [x, z] of STREET_TREES) B.of('earth').quad([x - 0.65, Y + 0.012, z + 0.65], [x + 0.65, Y + 0.012, z + 0.65], [x + 0.65, Y + 0.012, z - 0.65], [x - 0.65, Y + 0.012, z - 0.65], { col: [0.8, 0.75, 0.7], lamp: 0.3 });
}
export function squareStreet(B) {
  streetPosts.length = 0; pavement(B); const S = (e, t, col) => { const p = on(e, t, 5.2); shelter(B, p[0], p[1], turn(e), col); }; // the long orange one stands before the main gate, the grey one to its right (com-shohada-square-of-kazerun-1)
  { const m = LANES.find((l) => l.id === 'main-1').path.at(0, 0), E = [E1, E2].map((e) => [Math.abs((m[0] - e.a[0]) * e.n[0] + (m[1] - e.a[1]) * e.n[1]) + Math.max(0, -((m[0] - e.a[0]) * e.d[0] + (m[1] - e.a[1]) * e.d[1]), (m[0] - e.a[0]) * e.d[0] + (m[1] - e.a[1]) * e.d[1] - e.L), e]).sort((a, b) => a[0] - b[0])[0][1], t = ((m[0] - E.a[0]) * E.d[0] + (m[1] - E.a[1]) * E.d[1]) / E.L, p = on(E, t - 0.8 / E.L, 5.2); shelter(B, p[0], p[1], turn(E), [0.5, 0.17, 0.05], 6); const u = t + 12.4 / E.L < 0.95 ? t + 12.4 / E.L : t - 12.4 / E.L; S(E, u, [0.5, 0.52, 0.53]); }
  const W = [[E1, 0.52, 1], [E2, 0.12, 0], [E2, 0.42, 1], [E2, 0.78, 0]].map(([e, t, kind]) => { const p = on(e, t, 4.4); return pole(B, p[0], p[1], turn(e) + (kind ? 0 : 0), kind); });
  for (let i = 1; i < W.length; i++) for (let a = 0; a < 3; a++) { const p = W[i - 1][a], q = W[i][a], n = 10; let o = p; for (let j = 1; j <= n; j++) { const t = j / n, m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - 0.45 * Math.sin(t * Math.PI), p[2] + (q[2] - p[2]) * t]; B.of('paint').bar(o, m, 0.022, { col: [0.04, 0.04, 0.04] }); o = m; } }
  for (const [e, t, out, i] of [[E1, 0.12, 8, 1], [E1, 0.27, 8.1, 0], [E1, 0.43, 7.9, 1], [E1, 0.6, 8, 3], [E1, 0.78, 8.1, 1], [E2, 0.06, 8, 0], [E2, 0.2, 8.1, 1], [E2, 0.34, 8, 6], [E1, 0.36, 11.2, 1], [E2, 0.12, 11.4, 5], [E1, 0.08, 11.3, 0], [E1, 0.9, 11.2, 2], [E2, 0.32, 11.3, 1], [E2, 0.9, 8, 1]]) { const q = on(e, t, out); park(q[0], q[1], Math.atan2(-e.d[0], -e.d[1]), COLS[i]); }   // the queue of taxis
  for (const [e, t, out, a] of [[E1, 0.2, 6.2, 0.3], [E1, 0.52, 6.1, -0.2], [E1, 0.55, 6.25, -0.35], [E2, 0.27, 6.2, 0.2], [E2, 0.45, 6.1, 0.1]]) { const q = on(e, t, out); moto(B, q[0], q[1], turn(e) + a, { col: [[0.3, 0.02, 0.02], [0.02, 0.02, 0.025], [0.03, 0.12, 0.3]][Math.round(t * 20) % 3] }); streetPosts.push([q[0], q[1], 0.45]); }   // motorcycles at the kerb
  const p = on(E2, 0.62, 9.5); bus(B, p[0], p[1], Math.atan2(-E2.d[0], -E2.d[1]));
}
export function build(ctx) { const B = new Bufs(); shelter(B, -7, 0, 0, [0.5, 0.17, 0.05]); pole(B, 0, 0, 0, 1); bus(B, 5, 0, 0); return B.meshes(mats(ctx), new Group()); }
