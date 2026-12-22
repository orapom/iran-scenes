// The Green Palace's windows (green-palace-004, 012, 097, 118, 141, 162, 169): white curtains behind cream wrought-iron grilles of uprights and scrolls, in carved surrounds of three kinds: beside the
// portal tall brackets with balls and a white marble relief over the window; on the wings a small pediment; on the sides a crest of scrolls. In the dado barred basement windows,
// on the garden side the great arched window with its fan of tracery and the iron door under it.
import { whole } from '../slices.js';
import { materials } from './stone.js';
import { placed, WIN, BAY_WIN, WING_WIN, SIDE_WIN, LOW, SIDE_LOW, GARDEN_LOW, GREAT, ZS } from './plan.js';
import { FACE, bayFaces, shift, soups, meshes, meshSteps, arc, band, spiral, ball } from './kit.js';

export const meta = {
  id: 'saadabad-palace/green-palace-window', name: { fa: 'پنجره‌های کاخ سبز', en: 'Green Palace: windows' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 3.0, d: 0.6, h: 5.8 },
  sources: ['places/saadabad-palace/refs/green-palace (004, 012, 097, 118, 141, 162, 169)'], budget: { tris: 120000 },
};
// uprights and rows of scrolls between v0 and the line f(u)
export function grille(S, at, w, v0, f, d, { rows = 4, n = Math.round(w / 0.2), r = 0.014 } = {}) {
  const q = w / n, line = (u, a, b) => band(S, at, [[u, a], [u, b]], r, d - 0.01, d); for (let i = 0; i <= n; i++) { const u = -w / 2 + i * q; line(Math.min(w / 2 - 0.01, Math.max(-w / 2 + 0.01, u)), v0, f(u)); }
  band(S, at, Array.from({ length: 11 }, (_, i) => { const u = -w / 2 + (w * i) / 10; return [u, f(u) - 0.015]; }), 0.035, d - 0.01, d + 0.005);
  const h = f(w / 2) - v0; for (let k = 0; k <= rows; k++) { const v = v0 + 0.03 + ((h - 0.06) * k) / rows; band(S, at, [[-w / 2, v], [w / 2, v]], 0.018, d - 0.01, d + 0.004); if (k === rows) break; const s = k % 2; for (let i = 0; i < n; i++) { const u = -w / 2 + (i + 0.5) * q; band(S, at, [...spiral(u, v + 0.10, q * 0.36, s ? 0 : 3.1416, 0.9, s ? 1 : -1, 8).reverse(), [u + (s ? 0.34 : -0.34) * q, v + 0.2], [u, v + (h / rows) * 0.5], [u - (s ? 0.34 : -0.34) * q, v + h / rows - 0.2], ...spiral(u, v + h / rows - 0.10, q * 0.36, s ? 3.1416 : 0, 0.9, s ? 1 : -1, 8)], 0.012, d, d + 0.003); } }
}
export const glazing = (B, at, w, v0, f, d, frame = 0.06) => { const n = 8; for (let i = 0; i < n; i++) { const a = -w / 2 + (w * i) / n, b = a + w / n; B.glass.quad(at(a, v0, d), at(b, v0, d), at(b, f(b), d), at(a, f(a), d), [[a, v0], [b, v0], [b, f(b)], [a, f(a)]]); } B.bars.slab(at, -0.045, 0.045, v0, f(0), d, d + 0.05); for (const s of [-1, 1]) B.bars.slab(at, Math.min(s * w / 2, s * (w / 2 - frame)), Math.max(s * w / 2, s * (w / 2 - frame)), v0, f(w / 2), d, d + 0.05); B.bars.slab(at, -w / 2, w / 2, v0, v0 + 0.08, d, d + 0.05); };
const pane = (B, at, W, v0, f, rows) => { glazing(B, at, W.w, v0, f, -0.32); grille(B.bars, at, W.w - 0.02, v0, f, -0.03, { rows }); };
// carved mouldings round the opening, common to all three kinds
function frame(B, at, w, f) { const S = B.trim, a = w / 2 + 0.06; band(S, at, [[-a, WIN.sill], [-a, f(w / 2)], ...Array.from({ length: 9 }, (_, i) => { const u = -w / 2 + (w * i) / 8; return [u, f(u) + 0.06]; }), [a, f(w / 2)], [a, WIN.sill]], 0.12, 0, 0.05); S.slab(at, -a - 0.32, a + 0.32, WIN.sill - 0.13, WIN.sill, 0, 0.15); S.slab(at, -a - 0.26, a + 0.26, WIN.sill - 0.2, WIN.sill - 0.13, 0, 0.09); }
const plainFrame = (B, at, w, f) => { const S = B.trim, a = w / 2 + 0.05; band(S, at, [[-a, WIN.sill], [-a, f(w / 2)], ...Array.from({ length: 9 }, (_, i) => { const u = -w / 2 + (w * i) / 8; return [u, f(u) + 0.05]; }), [a, f(w / 2)], [a, WIN.sill]], 0.1, 0, 0.05); S.slab(at, -a - 0.05, a + 0.05, WIN.sill - 0.13, WIN.sill, 0, 0.12); };
const scroll = (S, at, u, v, r, s, d) => band(S, at, [...spiral(u, v, r, s > 0 ? 3.1416 : 0, 1.35, s > 0 ? -1 : 1, 16, 0.12)], r * 0.36, 0, d);
function tall(B, at, f) {   // beside the portal: brackets like slender piers, balls on them, the relief's frame over the window
  const S = B.warm, T = B.trim; for (const s of [-1, 1]) { const c = shift(at, s * 1.33);
    for (const [r, v0, v1, d] of [[0.13, 2.95, 3.12, 0.3], [0.21, 3.12, 3.42, 0.36], [0.17, 3.42, 3.55, 0.3], [0.13, 3.55, 5.55, 0.2], [0.15, 5.0, 5.05, 0.23], [0.16, 5.55, 5.66, 0.25], [0.2, 5.66, 6.05, 0.32], [0.25, 6.05, 6.16, 0.4], [0.21, 6.16, 6.27, 0.34]]) S.slab(c, -r, r, v0, v1, 0, d);
    S.slab(c, -0.055, 0.055, 3.66, 4.95, 0.2, 0.225); for (let i = 0; i < 5; i++) ball(S, c, 0, 5.12 + i * 0.09, 0.2, 0.065 - i * 0.004, 8);
    // the console: a turned drop under a carved block
    for (const [r, v, d] of [[0.19, 2.84, 0.17], [0.2, 2.7, 0.19], [0.16, 2.56, 0.16], [0.1, 2.44, 0.12], [0.045, 2.36, 0.1]]) ball(S, c, 0, v, d, r, 12); ball(S, c, 0, 6.27 + 0.2, 0.17, 0.21); for (const k of [-1, 1]) scroll(S, c, k * 0.09, 5.86, 0.075, k, 0.35); }
  T.slab(at, -1.13, 1.13, 6.07, 6.16, 0, 0.22); T.slab(at, -1.08, 1.08, 5.98, 6.07, 0, 0.12); for (const s of [-1, 1]) { band(T, at, [[s * 1.0, 6.2], [s * 0.82, 6.4], [s * 0.66, 6.32], ...spiral(s * 0.56, 6.36, 0.14, s > 0 ? 0 : 3.1416, 1.1, s > 0 ? 1 : -1, 12, 0.15)], 0.07, 0, 0.16); scroll(T, at, s * 0.98, 6.62, 0.15, -s, 0.1); band(T, at, [[s * 0.86, 6.56], [s * 0.78, 6.85], [s * 0.72, 7.2]], 0.05, 0, 0.07); }
  // the relief's frame (the relief itself: reliefs.js)
  for (const s of [-1, 1]) { const c = shift(at, s * 0.67); T.slab(c, -0.09, 0.09, 6.5, 7.72, 0, 0.12); T.slab(c, -0.13, 0.13, 7.6, 7.72, 0, 0.17); T.slab(c, -0.12, 0.12, 7.72, 7.98, 0, 0.14); T.slab(c, -0.06, 0.06, 7.78, 7.92, 0.14, 0.17); T.slab(c, -0.15, 0.15, 7.98, 8.04, 0, 0.18); }
  T.slab(at, -0.6, 0.6, 7.64, 7.8, 0, 0.1); T.slab(at, -0.6, 0.6, 7.9, 7.98, 0, 0.16); T.slab(at, -0.6, 0.6, 6.42, 6.54, 0, 0.14); for (const s of [-1, 1]) { scroll(T, at, s * 0.17, 8.12, 0.12, s, 0.1); scroll(T, at, s * 0.4, 8.07, 0.09, -s, 0.08); } ball(T, at, 0, 8.24, 0.05, 0.07, 10);
}
function gabled(B, at) { const T = B.trim; for (const s of [-1, 1]) { const c = shift(at, s * 1.12); T.slab(c, -0.12, 0.12, WIN.sill, 5.72, 0, 0.07); T.slab(c, -0.15, 0.15, 5.45, 5.95, 0, 0.16); scroll(T, c, 0, 5.62, 0.1, s, 0.2); scroll(T, c, 0, 2.62, 0.12, -s, 0.12); } T.slab(at, -1.3, 1.3, 6.0, 6.08, 0, 0.2); T.slab(at, -1.24, 1.24, 5.94, 6.0, 0, 0.12);
  band(T, at, [[-1.24, 6.1], [-0.95, 6.16], [-0.5, 6.5], [0, 6.78], [0.5, 6.5], [0.95, 6.16], [1.24, 6.1]], 0.09, 0, 0.2); for (const s of [-1, 1]) { scroll(T, at, s * 0.3, 6.27, 0.15, s, 0.12); scroll(T, at, s * 0.66, 6.2, 0.09, -s, 0.1); } ball(T, at, 0, 6.42, 0.06, 0.12, 10); }
function crested(B, at) { const T = B.warm; for (const s of [-1, 1]) { const c = shift(at, s * 1.12); T.slab(c, -0.13, 0.13, WIN.sill, 5.5, 0, 0.08); T.slab(c, -0.08, 0.08, 3.1, 5.3, 0.08, 0.1); T.slab(c, -0.17, 0.17, 5.5, 5.64, 0, 0.17); T.slab(c, -0.14, 0.14, 5.64, 6.0, 0, 0.12); scroll(T, c, 0, 5.3, 0.1, s, 0.17); scroll(T, c, 0, 2.6, 0.13, -s, 0.12); for (let k = 0; k < 4; k++) ball(T, c, 0, 3.5 + k * 0.42, 0.09, 0.05, 8); }
  T.slab(at, -1.36, 1.36, 6.08, 6.2, 0, 0.22); T.slab(at, -1.26, 1.26, 6.0, 6.08, 0, 0.13); for (const s of [-1, 1]) for (const [u, v, r, k] of [[0.22, 6.42, 0.17, 1], [0.54, 6.36, 0.13, -1], [0.8, 6.32, 0.1, 1]]) scroll(T, at, s * u, v, r, s * k, 0.13); ball(T, at, 0, 6.5, 0.06, 0.11, 10); }
function great(B, at) {   // the garden bay's window: two transoms, a fan of round-headed lights over them
  const a = GREAT.w / 2 - 0.02, H = GREAT.top - GREAT.spring, d = -0.3, top = (u) => GREAT.spring + H * Math.sqrt(Math.max(0, 1 - (u / a) ** 2)), S = B.bars; for (let i = 0; i < 20; i++) { const p = -a + (2 * a * i) / 20, q = p + (2 * a) / 20; B.glass.quad(at(p, GREAT.sill, d), at(q, GREAT.sill, d), at(q, top(q), d), at(p, top(p), d), [[p, GREAT.sill], [q, GREAT.sill], [q, top(q)], [p, top(p)]]); }
  const F = (u0, u1, v0, v1, e = 0.09) => S.slab(at, u0, u1, v0, v1, d, d + e); for (const u of [-a, -a * 0.52, a * 0.52, a]) F(Math.max(-a, u - 0.05), Math.min(a, u + 0.05), GREAT.sill, u && Math.abs(u) < a ? GREAT.spring : GREAT.spring); for (const v of [GREAT.sill, GREAT.transom, GREAT.spring]) F(-a, a, v - 0.045, v + 0.045); F(-0.03, 0.03, GREAT.sill, GREAT.transom);
  const E = (c, w, h, k = 12) => Array.from({ length: k + 1 }, (_, i) => { const t = Math.PI * (1 - i / k); return [c + Math.cos(t) * w, GREAT.spring + Math.sin(t) * h]; }); band(S, at, E(0, a, H, 24), 0.1, d, d + 0.09); band(S, at, E(0, a * 0.5, H * 0.96, 16), 0.05, d, d + 0.07); for (const s of [-1, 1]) { band(S, at, E(s * a * 0.52, a * 0.44, H * 0.72, 12), 0.05, d, d + 0.07); band(S, at, E(s * a * 0.22, a * 0.27, H * 0.74, 12), 0.045, d, d + 0.06); band(S, at, spiral(s * a * 0.55, GREAT.spring + 0.32, 0.22, s > 0 ? 3.14 : 0, 0.8, -s, 10), 0.03, d, d + 0.05); }
  grille(S, at, 2 * a - 0.04, GREAT.sill + 0.02, () => GREAT.transom, -0.05, { rows: 4, n: 18 }); grille(S, at, 2 * a - 0.04, GREAT.transom + 0.04, () => GREAT.spring - 0.04, -0.05, { rows: 1, n: 18 });
  const T = B.trim, R = Array.from({ length: 25 }, (_, i) => { const t = Math.PI * (1 - i / 24); return [Math.cos(t) * (a + 0.12), GREAT.spring + Math.sin(t) * (H + 0.12)]; }); band(T, at, R, 0.2, 0, 0.07); band(T, at, R.map(([u, v]) => [u * 1.08, v + 0.1]), 0.07, 0, 0.12); for (const s of [-1, 1]) T.slab(at, Math.min(s * (a + 0.02), s * (a + 0.24)), Math.max(s * (a + 0.02), s * (a + 0.24)), GREAT.sill, GREAT.spring, 0, 0.07); T.slab(at, -a - 0.35, a + 0.35, GREAT.sill - 0.15, GREAT.sill, 0, 0.16);
  T.slab(at, -0.16, 0.16, GREAT.top - 0.02, GREAT.top + 0.36, 0, 0.2); for (const s of [-1, 1]) scroll(T, at, s * 0.27, GREAT.top + 0.2, 0.14, s, 0.14);
}
export function* steps() {
  const M = materials(), g = placed('green-palace-windows'), B = soups(), f = arc(WIN.w, WIN.edge, WIN.top), fl = arc(LOW.w, LOW.edge, LOW.top), W = WIN;
  for (const c of [BAY_WIN, -BAY_WIN]) { yield; const at = shift(FACE.bay, c); yield; pane(B, at, W, W.sill, f, 4); yield; frame(B, at, W.w, f); yield; tall(B, at, f); }
  for (const c of WING_WIN.flatMap((x) => [x, -x])) { yield; const at = shift(FACE.wing, c); yield; pane(B, at, W, W.sill, f, 4); yield; frame(B, at, W.w, f); yield; gabled(B, at); }
  for (const f of bayFaces()) { yield; const g = arc(f.w, f.top - 0.12, f.top); pane(B, f.at, { w: f.w }, W.sill, g, 4); yield; plainFrame(B, f.at, f.w, g); }
  for (const z of SIDE_WIN) for (const at of [shift(FACE.sideR, -z)]) { yield; yield; pane(B, at, W, W.sill, f, 4); yield; frame(B, at, W.w, f); yield; crested(B, at); }
  for (const [at, dy] of [...[BAY_WIN, -BAY_WIN].map((c) => [shift(FACE.bay, c), 0]), ...WING_WIN.flatMap((x) => [x, -x]).map((c) => [shift(FACE.wing, c), 0]), ...SIDE_LOW.flatMap((z) => (z > ZS ? [[shift(FACE.sideR, -z), 0]] : [[shift(FACE.logR, -z), 0], [shift(FACE.logL, z), 0]])), ...GARDEN_LOW.flatMap((x) => [x, -x]).map((c) => [shift(FACE.garden, c), -0.35])]) { yield; yield; pane(B, at, LOW, LOW.v0 + dy, fl, 2); yield; band(B.dado, at, Array.from({ length: 9 }, (_, i) => { const u = -0.78 + (1.56 * i) / 8; return [u, fl(u * 0.93) + 0.1]; }), 0.1, 0, 0.035); }
  yield; great(B, FACE.gbay); const fd = arc(2.4, 1.3, 1.5); yield; glazing(B, FACE.gbay, 2.4, -0.55, fd, -0.3); yield; grille(B.bars, FACE.gbay, 2.36, -0.5, fd, -0.03, { rows: 3, n: 12 });
  g.add(...(yield* meshSteps(B, M, 'gp-window'))); return g;
}
export function build() { return whole(steps()); }
