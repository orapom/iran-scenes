// The carved grand piano in the hall's north-west corner (white-palace-053, 085, 093, 144, 175): a walnut case and lid cut all over in
// scrolls, on two massive baluster feet joined by a stretcher; keyboard, music fall, stool.
import { solo, shade } from './kit.js';
import { CELL } from '../relief.js';

export const meta = {
  id: 'saadabad-palace/white-palace-piano', name: { fa: 'پیانوی منبت‌کاری', en: 'White Palace: carved grand piano' },
  kind: 'prop', place: 'saadabad-palace', made: 'code', size: { w: 1.55, d: 2.35, h: 1.02 },
  sources: ['places/saadabad-palace/refs/white-palace (053, 085, 093, 144, 175)'], budget: { tris: 4000 },
};
export function piano(B) {   // origin under the middle; the keyboard looks along +z
  const K = B.carved, W = B.wood, hex = 0x7a4a26, a = 0.75, z1 = 1.1, y0 = 0.62, y1 = 0.99, [cu, cv] = CELL.carved, U = (p, q) => [cu + 0.006 + 0.238 * p, cv + 0.006 + 0.238 * q]; shade(B, 1.15, 1.6, 1);
  // the case's outline: straight along the bass side (left, -x), the curve on the right
  const O = [[-a, z1], [-a, -1.2]]; for (let i = 0; i <= 14; i++) { const t = i / 14; O.push([-a + 0.42 * Math.sin(t * 1.4) + (t > 0.35 ? ((t - 0.35) / 0.65) ** 1.7 * (2 * a - 0.42 * 0.985) : 0), -1.2 + t * 1.05 - 0.18 * Math.sin(t * Math.PI)]); } O.push([a, z1]);
  let L = 0; for (let i = 0; i < O.length; i++) { const p = O[i], q = O[(i + 1) % O.length], d = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(d / 0.42)); for (let k = 0; k < n; k++) { const P = (t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], A = P(k / n), C = P((k + 1) / n), short = d < 0.3, f0 = short ? (L % 0.42) / 0.42 : 0, f1 = short ? Math.min(1, f0 + d / 0.42) : 1; const front = i === O.length - 1; if (front) continue; K.paint(hex).quad([C[0], y0, C[1]], [A[0], y0, A[1]], [A[0], y1 - 0.03, A[1]], [C[0], y1 - 0.03, C[1]], [U(f1, 0), U(f0, 0), U(f0, 1), U(f1, 1)]); } L += d; }
  // lid: a carved top on a plain edge
  for (let i = 0; i < O.length; i++) { const p = O[i], q = O[(i + 1) % O.length], e = 1.018; W.paint(0x55311a).quad([q[0] * e, y1 - 0.03, q[1] * e], [p[0] * e, y1 - 0.03, p[1] * e], [p[0] * e, y1, p[1] * e], [q[0] * e, y1, q[1] * e]); }
  const inside = (x, z) => { let c = false; for (let i = 0, j = O.length - 1; i < O.length; j = i++) { const A = O[i], C = O[j]; if ((A[1] > z) !== (C[1] > z) && x < ((C[0] - A[0]) * (z - A[1])) / (C[1] - A[1]) + A[0]) c = !c; } return c; };
  // the flat of the lid as triangles of its outline (plain wood), with carved fields laid over it where they fit
  for (let i = 0; i < O.length; i++) { const p = O[i], q = O[(i + 1) % O.length]; W.paint(0x55311a).tri([-0.3, y1, 0.3], [p[0] * 1.018, y1, p[1] * 1.018], [q[0] * 1.018, y1, q[1] * 1.018], [0.3, 0.3], [p[0], p[1]], [q[0], q[1]], [0, 1, 0]); }
  const s = 0.235; for (let i = 0; i < 6; i++) for (let j = 0; j < 9; j++) { const x = -a + 0.05 + i * s, z = z1 - 0.07 - (j + 1) * s; if (x + s > a - 0.02 || ![[x, z], [x + s, z], [x, z + s], [x + s, z + s]].every(([u, v]) => inside(u, v))) continue; K.paint(0x55311a).quad([x, y1 + 0.004, z + s], [x + s, y1 + 0.004, z + s], [x + s, y1 + 0.004, z], [x, y1 + 0.004, z], [U(0, 0), U(1, 0), U(1, 1), U(0, 1)]); }
  // the keyboard's shelf, cheeks, fall, keys
  W.paint(hex); W.box(-a, y0, z1, a, y0 + 0.07, z1 + 0.3); for (const k of [-1, 1]) W.box(k > 0 ? a - 0.09 : -a, y0 + 0.07, z1, k > 0 ? a : -a + 0.09, y0 + 0.24, z1 + 0.29); W.box(-a + 0.09, y0 + 0.07, z1 - 0.02, a - 0.09, y1 - 0.03, z1 + 0.03); B.paint.paint(0xe9e4d2).box(-a + 0.1, y0 + 0.07, z1 + 0.08, a - 0.1, y0 + 0.1, z1 + 0.25); const n = 52, w = (2 * a - 0.2) / n; for (let i = 0; i < n; i++) { B.paint.paint(0x8f8a7c).box(-a + 0.1 + i * w - 0.0008, y0 + 0.1, z1 + 0.08, -a + 0.1 + i * w + 0.0008, y0 + 0.1008, z1 + 0.25); if (![2, 6].includes(i % 7)) B.paint.paint(0x15130f).box(-a + 0.1 + (i + 1) * w - 0.006, y0 + 0.1, z1 + 0.08, -a + 0.1 + (i + 1) * w + 0.006, y0 + 0.112, z1 + 0.18); }
  // feet: a pair of bulbs on a block at the front, one at the tail, a stretcher
  const foot = (x, z) => { W.paint(hex); W.box(x - 0.15, 0.03, z - 0.15, x + 0.15, 0.13, z + 0.15); W.lathe(x, z, [[0.09, 0.13], [0.1, 0.17], [0.07, 0.2], [0.13, 0.3], [0.14, 0.38], [0.09, 0.46], [0.07, 0.5], [0.12, 0.54], [0.13, 0.62]], 14); }; foot(-0.55, 0.85); foot(0.55, 0.85); foot(-0.4, -0.85); W.box(-0.55, 0.07, 0.8, 0.55, 0.12, 0.9); W.box(-0.52, 0.07, -0.85, -0.42, 0.12, 0.85);
  // the stool
  W.paint(0x4a2417); W.box(-0.36, 0.42, z1 + 0.5, 0.36, 0.49, z1 + 0.84); B.cloth.paint(0x3e2015).cushion(-0.35, 0.48, z1 + 0.51, 0.35, 0.53, z1 + 0.83, 0.02, 4); for (const x of [-1, 1]) for (const z of [0.54, 0.8]) W.tube([[x * 0.32, 0.43, z1 + z], [x * 0.33, 0, z1 + z]], [0.026, 0.017], 4);
}
export function build() { return solo((B) => piano(B), 1.6); }
