// One of the state dining hall's three chandeliers (white-palace-114, 124, 162, 177): 108 candles, as the museum's panel counts them, in seven rings that
// narrow upward to a cone, long flat drops under every ring, a skirt of drops below the widest, a gilt cup and a ball of cut crystal at the foot, over
// the cone a fountain of eight gilt plumes round a glass, a long chain. The size: 2.1 m across, from its width in 036, 162 and 177 (D: +-0.15).
import { solo } from '../props/kit.js';

export const meta = {
  id: 'saadabad-palace/white-palace-great-lustre', name: { fa: 'لوستر ۱۰۸ شاخهٔ سفره‌خانه', en: 'White Palace: chandelier of 108 candles' },
  kind: 'prop', place: 'saadabad-palace', made: 'code', size: { w: 2.1, d: 2.1, h: 3.2 },
  sources: ['places/saadabad-palace/refs/white-palace (114, 124, 162, 177)'], budget: { tris: 42000 },
};
const TAU = 6.28318, GOLD = 0xe0b55c, P = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r];
export const RINGS = [[24, 0.98, 0], [22, 0.86, 0.27], [20, 0.72, 0.53], [16, 0.57, 0.78], [12, 0.43, 1.02], [8, 0.29, 1.25], [6, 0.17, 1.47]];     // candles, radius, height: 108 in all
function plate(S, [x, y, z], l, r, a) { const c = Math.cos(a) * r, s = Math.sin(a) * r, A = [x, y, z], L = [x - c, y - l * 0.66, z - s], R = [x + c, y - l * 0.66, z + s], D = [x, y - l, z], n = [-Math.sin(a), 0.2, Math.cos(a)]; S.tri(A, L, R, [0, 0], [1, 0], [0, 1], n); S.tri(L, D, R, [0, 0], [1, 0], [0, 1], n); }
export function greatLustre(B, ceil) {   // at the origin: the lowest ring's pans; `ceil` metres to the ceiling
  const g = B.gilt, S = B.crystal, wax = B.paint; g.paint(GOLD); S.paint(0xffffff); wax.paint(0xf1ead6);
  RINGS.forEach(([n, r, y], k) => { for (let i = 0; i < n; i++) { const a = ((i + (k % 2) * 0.5) / n) * TAU, p = P(a, r, y), dip = 0.3 * r + 0.05;
    g.tube([P(a, 0.05, y - dip * 0.85), P(a, r * 0.35, y - dip * 1.12), P(a, r * 0.7, y - dip * 0.92), P(a, r * 0.93, y - dip * 0.42), P(a, r, y - 0.02)], 0.0062, 4);
    g.lathe(p[0], p[2], [[0.006, y - 0.03], [0.04, y - 0.006], [0.043, y + 0.004], [0.015, y + 0.008], [0.015, y + 0.03]], 6); wax.lathe(p[0], p[2], [[0.012, y + 0.02], [0.0115, y + 0.13]], 5); B.flame.lathe(p[0], p[2], [[0.006, y + 0.13], [0.0155, y + 0.155], [0.0, y + 0.215]], 5);
    for (const [f, l, w, o, d] of [[1, 0.14, 0.026, 0, 0.035], [0.9, 0.14, 0.026, 0.3, dip * 0.4], [0.84, 0.16, 0.028, -0.35, dip * 0.72], [0.72, 0.15, 0.027, 0.15, dip * 0.9], [0.62, 0.15, 0.027, -0.3, dip * 1.0], [0.48, 0.14, 0.026, 0.3, dip * 0.95], [1.02, 0.12, 0.022, 0.5, 0.0], [0.78, 0.13, 0.024, 0.5, -0.05], [0.55, 0.13, 0.024, 0.5, -0.09]]) plate(S, P(a + (o / n) * TAU, r * f, y - d), l, w, a + i * 1.7 + f * 9);
    for (let e = 1; e < 6; e++) { const t = e / 6, q = P(a + (t / n) * TAU, r * 0.99, y - 0.01 - 0.06 * Math.sin(t * 3.14)); S.lathe(q[0], q[2], [[0, q[1] - 0.009], [0.009, q[1]], [0, q[1] + 0.009]], 4); } } });
  // the skirt: three rounds of long drops under the widest ring, closing towards the cup
  for (const [n, r, y, l, w] of [[44, 0.9, -0.12, 0.2, 0.03], [36, 0.7, -0.24, 0.2, 0.03], [26, 0.48, -0.32, 0.19, 0.028], [16, 0.26, -0.37, 0.16, 0.024]]) { g.lathe(0, 0, [[r - 0.006, y], [r + 0.006, y], [r, y + 0.012], [r - 0.006, y]], 32); for (let i = 0; i < n; i++) plate(S, P((i / n) * TAU, r, y), l * (0.85 + 0.3 * (i % 2)), w, (i / n) * TAU + 1.57 + (i % 3) * 0.4); }
  g.lathe(0, 0, [[0, -0.5], [0.04, -0.49], [0.13, -0.43], [0.16, -0.36], [0.14, -0.33], [0.03, -0.3], [0.025, 0.3], [0.05, 0.4], [0.022, 0.5], [0.022, 1.2], [0.045, 1.3], [0.02, 1.4], [0.018, 1.75], [0.05, 1.8], [0.02, 1.86], [0.014, 2.1]], 14);
  S.lathe(0, 0, Array.from({ length: 9 }, (_, i) => { const t = (i / 8) * 3.1416; return [Math.sin(t) * 0.095, -0.63 - Math.cos(t) * 0.095]; }), 12); g.lathe(0, 0, [[0.02, -0.545], [0.03, -0.52], [0.012, -0.49]], 8);
  // the fountain: plumes curling over with drops at their tips, a glass bowl on top
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; g.paint(GOLD).tube([P(a, 0.04, 1.62), P(a, 0.09, 1.85), P(a, 0.16, 1.99), P(a, 0.25, 2.0), P(a, 0.3, 1.9), P(a, 0.28, 1.84)], [0.013, 0.012, 0.011, 0.01, 0.008, 0.005], 5); for (const [r, y, l] of [[0.3, 1.89, 0.14], [0.22, 1.98, 0.12], [0.12, 1.9, 0.12]]) plate(S, P(a, r, y), l, 0.02, a + r * 9); for (let e = 1; e < 9; e++) { const t = e / 9, q = P(a, 0.28 - 0.14 * t, 1.84 - 0.36 * t - 0.05 * Math.sin(t * 3.14)); S.lathe(q[0], q[2], [[0, q[1] - 0.01], [0.01, q[1]], [0, q[1] + 0.01]], 4); } }
  S.lathe(0, 0, [[0.03, 2.03], [0.06, 2.06], [0.1, 2.16], [0.13, 2.23], [0.125, 2.23], [0.09, 2.15]], 14);
  // the chain and the canopy
  const y0 = 2.1, y1 = ceil - 0.14, m = Math.max(2, Math.round((y1 - y0) / 0.07)); for (let i = 0; i < m; i++) { const y = y0 + ((i + 0.5) * (y1 - y0)) / m, h = (y1 - y0) / m * 0.62, u = i % 2 ? [0.016, 0] : [0, 0.016]; g.tube([[0, y - h, 0], [u[0], y, u[1]], [0, y + h, 0], [-u[0], y, -u[1]], [0, y - h, 0]], 0.0045, 3); }
  g.lathe(0, 0, [[0.012, ceil - 0.15], [0.04, ceil - 0.11], [0.09, ceil - 0.03], [0.1, ceil]], 14);
}
export function build() { return solo((B) => greatLustre(B, 3.4), 1.4); }
