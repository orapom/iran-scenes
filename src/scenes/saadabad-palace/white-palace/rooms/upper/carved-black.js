// The upper hall's carved Anglo-Indian furniture of black hardwood (white-palace-048, 100, 126, 170, 240): settees whose two pierced ends rise and roll outward over a low
// middle, tub armchairs, round-backed side chairs, all on red cushions and stout carved legs; the round centre table with its pierced apron on a
// pillar with crouching beasts; small tables on the same pillar; the two low tables of black lacquer and mother-of-pearl. Sizes read against the columns (+-10 %).
import { solo, shade, cabriole } from '../props/kit.js';

export const meta = {
  id: 'saadabad-palace/white-palace-carved-black', name: { fa: 'مبل‌های سیاه کنده‌کاری هندی‌انگلیسی', en: 'White Palace: carved black Anglo-Indian furniture' },
  kind: 'prop', place: 'saadabad-palace', made: 'code', size: { w: 2.2, d: 0.9, h: 1.0 },
  sources: ['places/saadabad-palace/refs/white-palace (048, 100, 126, 170, 240)'], budget: { tris: 5200 },
};
const BLACK = 0x1c1613, INK = 0x15110f, RED = 0x5a1420;
const legs = (B, a, d, h = 0.33) => { const W = B.wood; W.paint(INK); for (const x of [-1, 1]) for (const z of [-1, 1]) { cabriole(W, x * a, z * d, h, x * 0.9, z * 0.8, 0.05); W.lathe(x * a, z * d, [[0.05, h - 0.1], [0.066, h - 0.03], [0.05, h + 0.03]], 8); } };
// a tub back: th runs round the seat from the left front (-1) to the right front (1); top(th) its height, out(th) how far the top rolls outward
function tub(B, a, d, y0, top, out, n) {
  const S = B.pierced, W = B.wood, m = 7, at = (t, v) => { const q = t * 1.9, c = Math.sign(Math.sin(q)) * Math.abs(Math.sin(q)) ** 0.62, e = Math.cos(q), z = e > 0 ? -(Math.abs(e) ** 0.62) * d : Math.abs(e) ** 0.9 * d * 1.6, f = out(t) * (0.15 * v + 0.85 * v ** 2.6); return [c * (a + f), y0 + (top(t) - y0) * v - 0.05 * Math.max(0, v - 0.85) * 4 * (f > 0.12 ? 1 : 0), z - (e > 0 ? f * 0.75 * Math.abs(e) : 0)]; };
  S.paint(BLACK); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const t0 = -1 + (2 * i) / n, t1 = -1 + (2 * (i + 1)) / n, q = [at(t0, j / m), at(t1, j / m), at(t1, (j + 1) / m), at(t0, (j + 1) / m)], L = a * 3.1; S.quad(...q, [[t0 * L, q[0][1]], [t1 * L, q[1][1]], [t1 * L, q[2][1]], [t0 * L, q[3][1]]]); }
  W.paint(INK); const rim = Array.from({ length: n + 1 }, (_, i) => at(-1 + (2 * i) / n, 1)); W.tube(rim, 0.027, 6); W.tube(Array.from({ length: n + 1 }, (_, i) => at(-1 + (2 * i) / n, 0.02)), 0.028, 6); for (const t of [-1, 1]) W.tube(Array.from({ length: 6 }, (_, j) => at(t, j / 5)), 0.03, 6);
}
const seat = (B, a, d) => { const S = B.pierced; S.paint(BLACK); for (const [x0, z0, x1, z1] of [[-a, d, a, d], [a, d, a, -d], [a, -d, -a, -d], [-a, -d, -a, d]]) { const L = Math.hypot(x1 - x0, z1 - z0); S.quad([x0, 0.27, z0], [x1, 0.27, z1], [x1, 0.4, z1], [x0, 0.4, z0], [[0, 0], [L, 0], [L, 0.13], [0, 0.13]]); } B.wood.paint(INK).box(-a - 0.02, 0.385, -d - 0.02, a + 0.02, 0.415, d + 0.02); B.velvet.paint(RED).cushion(-a + 0.04, 0.41, -d + 0.05, a - 0.04, 0.5, d - 0.01, 0.05, 7); };
export function settee(B) { const a = 0.86, d = 0.32; shade(B, 1.2, 0.62, 0.95); legs(B, a - 0.06, d - 0.03); seat(B, a, d); tub(B, a, d, 0.4, (t) => 0.62 + 0.36 * Math.max(0, Math.sin((Math.abs(t) - 0.12) * 1.95)) ** 1.5 - 0.3 * Math.max(0, Math.abs(t) - 0.86) / 0.14, (t) => 0.10 + 0.2 * Math.max(0, Math.sin((Math.abs(t) - 0.1) * 2.0)) ** 1.2, 44); }
export function tubChair(B) { const a = 0.33, d = 0.31; shade(B, 0.58, 0.55, 0.9); legs(B, a - 0.03, d - 0.03); seat(B, a, d); tub(B, a, d, 0.4, (t) => 0.98 - 0.34 * Math.abs(t) ** 1.7, (t) => 0.13 + 0.05 * Math.abs(t), 26); }
export function sideChair(B) {
  const a = 0.24, d = 0.23; shade(B, 0.36, 0.36, 0.8); legs(B, a - 0.02, d - 0.02, 0.36); seat(B, a, d); const W = B.wood, S = B.pierced, cy = 0.77, R = 0.225, n = 24, z = (y) => -d - 0.02 - (y - 0.42) * 0.22; W.paint(INK); const P = (t, r) => { const y = cy + Math.sin(t) * r * 1.08; return [Math.cos(t) * r, y, z(y)]; };
  W.tube(Array.from({ length: n + 1 }, (_, i) => P((i / n) * 6.2832, R)), 0.024, 6); S.paint(BLACK); for (let i = 0; i < n; i++) { const p = P((i / n) * 6.2832, R), q = P(((i + 1) / n) * 6.2832, R), c = [0, cy, z(cy)]; S.tri(c, p, q, [0, cy], [p[0], p[1]], [q[0], q[1]]); } for (const s of [-1, 1]) W.tube([[s * 0.13, 0.4, z(0.4)], [s * 0.1, 0.5, z(0.5)], [s * 0.15, 0.6, z(0.6)]], 0.022, 6);
}
// a round top with a pierced hanging apron on a carved pillar; beasts: the four crouching figures of the big table's foot
export function pillarTable(B, r, h, { top = 0x6a4c36, beasts = false } = {}) {
  const W = B.wood, S = B.pierced, n = 48, k = r / 0.8; shade(B, r + 0.15, r + 0.15, 0.95); W.paint(INK); W.lathe(0, 0, [[r - 0.03, h - 0.05], [r, h - 0.035], [r + 0.005, h - 0.012], [r - 0.02, h], [r * 0.86, h]], n); (beasts ? B.marble : W).paint(top).lathe(0, 0, [[r * 0.86, h - 0.001], [0, h - 0.001]], n);
  S.paint(BLACK); const ap = 0.115 * Math.min(1, k + 0.35); for (let i = 0; i < n; i++) { const f = (j) => { const t = (j / n) * 6.2832, q = r - 0.025; return [Math.cos(t) * q, Math.sin(t) * q, h - 0.045 - ap * (0.78 + 0.22 * Math.cos(t * 16))]; }, A = f(i), C = f(i + 1); S.quad([A[0], A[2], A[1]], [C[0], C[2], C[1]], [C[0], h - 0.04, C[1]], [A[0], h - 0.04, A[1]], [[(i / n) * 6.2832 * r, A[2]], [((i + 1) / n) * 6.2832 * r, C[2]], [((i + 1) / n) * 6.2832 * r, h], [(i / n) * 6.2832 * r, h]]); }
  const q = 0.55 + 0.45 * k; W.lathe(0, 0, [[0.2, 0.14], [0.21, 0.18], [0.12, 0.22], [0.08, 0.27], [0.11, 0.33], [0.145, 0.4], [0.12, 0.46], [0.07, 0.49], [0.085, 0.53], [0.06, 0.58], [0.1, 0.64], [0.17, h - 0.06]].map(([a, y]) => [a * q, Math.min(h - 0.05, (y * h) / 0.78)]), 20);
  for (let i = 0; i < 4; i++) { const t = (i / 4) * 6.2832 + 0.785, c = Math.cos(t), s = Math.sin(t), P = (a, y, o = 0) => [c * a * q - s * o, y, s * a * q + c * o]; W.tube([P(0.1, 0.2), P(0.26, 0.15), P(0.4, 0.05), P(0.46, 0.035)], [0.05 * q, 0.055 * q, 0.045 * q, 0.03 * q], 8); if (beasts) { W.tube([P(0.24, 0.12), P(0.27, 0.22), P(0.33, 0.28), P(0.4, 0.33), P(0.47, 0.31)], [0.05, 0.07, 0.062, 0.05, 0.02], 8); for (const o of [-0.055, 0.055]) W.tube([P(0.36, 0.24, o), P(0.4, 0.13, o), P(0.46, 0.03, o)], [0.026, 0.02, 0.022], 6); } }
}
export const smallTable = (B) => pillarTable(B, 0.27, 0.6, { top: INK });
// the low lacquer table: w across, d deep, on bowed legs inlaid along their edges
export function pearlTable(B, w = 1.5, d = 0.75, h = 0.42) {
  const L = B.lacquer, a = w / 2, b = d / 2; shade(B, a + 0.14, b + 0.12, 0.9); L.paint(0x0d0c0b); L.box(-a, h - 0.045, -b, a, h, b); L.box(-a + 0.05, h - 0.13, -b + 0.05, a - 0.05, h - 0.045, b - 0.05); for (const x of [-1, 1]) for (const z of [-1, 1]) cabriole(L, x * (a - 0.08), z * (b - 0.08), h - 0.1, x * 1.1, z * 1.1, 0.045);
  const T = B.pearl; T.paint(0xffffff); T.quad([-a + 0.01, h + 0.0015, b - 0.01], [a - 0.01, h + 0.0015, b - 0.01], [a - 0.01, h + 0.0015, -b + 0.01], [-a + 0.01, h + 0.0015, -b + 0.01], [[0, 0], [1, 0], [1, 1], [0, 1]], [0, 1, 0]); for (const s of [-1, 1]) { T.quad([-a + 0.06, h - 0.12, s * (b - 0.048)], [a - 0.06, h - 0.12, s * (b - 0.048)], [a - 0.06, h - 0.055, s * (b - 0.048)], [-a + 0.06, h - 0.055, s * (b - 0.048)], [[0, 0], [1, 0], [1, 0.1], [0, 0.1]]); T.quad([s * (a - 0.048), h - 0.12, b - 0.06], [s * (a - 0.048), h - 0.12, -b + 0.06], [s * (a - 0.048), h - 0.055, -b + 0.06], [s * (a - 0.048), h - 0.055, b - 0.06], [[0, 0], [0.6, 0], [0.6, 0.1], [0, 0.1]]); }
}
export function build() { return solo((B) => settee(B), 1.4); }
