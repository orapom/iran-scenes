// One leaf of the thin wrought-iron gates before the great iwan and the inner bays (bl09, c2017-1): flat posts, a round-backed top rail, a row of rings
// under it, a row of pointed drops with small curls between them, two rows of paired scrolls, broad arcs springing from the foot rail, and curls standing over the top.
import { CylinderGeometry, TorusGeometry } from 'three';
import { box, quads } from './kit.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/gate-leaf', name: { fa: 'لنگهٔ در فرفورژهٔ ایوان', en: "A leaf of the iwan's wrought-iron gate" },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 2.3, d: 0.06, h: 1.75 },
  sources: ['reference photos bl09, c2017-1 (SOURCES.md)'], budget: { tris: 17000 },
};
export function leaf(bag, mat, x0, x1, h, z, gold = null) {
  const Q = [], m = (x0 + x1) / 2, w = (x1 - x0) / 2, top = (x) => h * 0.78 + h * 0.13 * (1 - Math.pow((x - m) / w, 2));
  // a rod as two crossed strips, so that it keeps its thickness from every side
  const rod = (P, r = 0.0055) => { for (let i = 0; i < P.length - 1; i++) { const [a, b] = P[i], [c, d] = P[i + 1], l = Math.hypot(c - a, d - b) || 1, x = -(d - b) / l * r, y = (c - a) / l * r; Q.push([[a - x, b - y, z], [c - x, d - y, z], [c + x, d + y, z], [a + x, b + y, z], [0, 0, 1], [[0, 0], [0, 1], [1, 1], [1, 0]]]); Q.push([[a, b, z - r], [c, d, z - r], [c, d, z + r], [a, b, z + r], [x / r, y / r, 0], [[0, 0], [0, 1], [1, 1], [1, 0]]]); } };
  const curl = (x, y, r, a, dir, turns = 1.25, n = 22) => { const P = []; for (let i = 0; i <= n; i++) { const t = i / n, k = a + dir * t * turns * Math.PI * 2, q = r * (1 - 0.74 * t); P.push([x + Math.cos(k) * q, y + Math.sin(k) * q]); } rod(P); };
  const inside = (P) => P.map(([x, y]) => [Math.min(x1, Math.max(x0, x)), y]);
  for (const x of [x0, x1]) bag.add(mat, box(x - 0.03, x + 0.03, 0.03, h * 0.86, z - 0.02, z + 0.02)); bag.add(mat, box(x0, x1, 0.07, 0.11, z - 0.012, z + 0.012));
  { const T = []; for (let i = 0; i <= 22; i++) { const x = x0 + (x1 - x0) * i / 22; T.push([x, top(x)]); } for (const e of [-0.008, 0.008]) rod(T.map(([x, y]) => [x, y + e]), 0.011); }
  const n = Math.max(5, Math.round((x1 - x0) / 0.165)), s = (x1 - x0) / n, r = s * 0.44, y1 = top(m) - 0.13;
  for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * s, y = top(x) - r - 0.012, C = []; for (let k = 0; k <= 24; k++) C.push([x + Math.cos(k * Math.PI / 12) * r, y + Math.sin(k * Math.PI / 12) * r]); void C; bag.add(mat, new TorusGeometry(r, 0.0085, 8, 32).translate(x, y, z));
    if (gold) { for (const q of [-0.011, 0, 0.011]) bag.add(gold, new CylinderGeometry(0.0165, 0.0165, 0.0095, 12).rotateZ(Math.PI / 2).translate(x + q, y - r - 0.004, z)); if (i < n - 1) for (const q of [-0.011, 0, 0.011]) bag.add(gold, new CylinderGeometry(0.018, 0.018, 0.0095, 12).translate(x + s / 2, y + q, z)); }   // gilt clasps hold ring to ring and ring to drop (bl11)
    // the drop under each ring, a small curl on both its shoulders
    const y0 = y - r - 0.29, D = []; for (let k = 0; k <= 14; k++) { const t = k / 14 * 2 - 1, u = 1 - Math.abs(t); D.push([x + Math.sign(t) * r * 0.92 * Math.sin(Math.PI * Math.pow(u, 0.72)) , y - r - 0.012 - 0.27 * u]); } rod(D); if (i < n - 1) for (const e of [-1, 1]) curl(x + s / 2 + e * 0.022, y - r - 0.055, 0.024, e > 0 ? Math.PI : 0, e, 1.1, 14); void y0; }
  // paired scrolls in two rows, half a step apart, and the arcs of the foot
  const yb = 0.13, ym = y1 - 0.47, c = Math.max(3, Math.round((x1 - x0) / 0.46)), dx = (x1 - x0) / c, hh = Math.max(0.2, (ym - yb) / 2);
  for (let q = 0; q < 2; q++) for (let i = 0; i <= c - 1 + q; i++) { const x = x0 + (i + (q ? 0 : 0.5)) * dx, y = yb + hh * (q ? 1.02 : 0.02); for (const e of [-1, 1]) { if (x + e * dx * 0.4 < x0 || x + e * dx * 0.4 > x1) continue; const P = []; for (let k = 0; k <= 8; k++) { const t = k / 8; P.push([x + e * dx * 0.42 * Math.sin(t * 1.9), y + hh * 0.86 * t]); } rod(inside(P)); const [ex, ey] = P[8]; curl(ex - e * 0.05, ey - 0.012, 0.052, e > 0 ? 0 : Math.PI, e, 1.35); curl(x + e * dx * 0.17, y + hh * 0.2, 0.045, e > 0 ? Math.PI : 0, -e, 1.2, 16); curl(x + e * dx * 0.13, y + hh * 0.62, 0.034, e > 0 ? Math.PI : 0, e, 1.1, 14); } }
  // the crest: a pair of high loops in the middle with a point between them, smaller ones toward the posts
  for (const e of [-1, 1]) for (const [f, q] of [[0.12, 0.085], [0.36, 0.07], [0.6, 0.055], [0.82, 0.045]]) { const x = m + e * w * f; curl(x, top(x) + q * 0.95, q, e > 0 ? Math.PI * 1.35 : -Math.PI * 0.35, -e, 1.45, 24); curl(x + e * q * 1.5, top(x + e * q * 1.5) + q * 0.45, q * 0.5, e > 0 ? Math.PI : 0, -e, 1.1, 14); } rod([[m, top(m)], [m, top(m) + 0.2]], 0.008);
  bag.add(mat, quads(Q));
}
