// The monument on the island of Shohada square (com-shohada-square-of-kazerun-10): straight cream slabs standing in a ring round
// an open steel shaft, each widening upwards to a slanted shoulder with a round bite out of its inner edge, a broad ribbon
// winding up round them to a flame-like tip. The real ribbon carries lettering; it cannot be read in the photo, so it is blank.
import { Group, ShapeUtils, Vector2 } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';

export const meta = {
  id: 'kazerun-bazaar/shohada-tower', name: { fa: 'یادمان میدان شهدا', en: 'Monument of Shohada Square' }, kind: 'building', place: 'kazerun-bazaar', made: 'code',
  size: { w: 5.6, d: 5.6, h: 14 }, sources: ['places/kazerun-bazaar/SOURCES.md'], budget: { tris: 6000 },
};
const CREAM = [1.02, 0.98, 0.86], BLUE = [0.05, 0.24, 0.42];

export function tower(B, x, z, y0) {
  const W = B.of('white'), k = B.of('paint'), th = 0.3;
  // one slab, out from the shaft (r) and up (h)
  const out = [[0.5, 0], [1.15, 0], [1.2, 4.6], [2.5, 8.1], [2.35, 9.3], [1.0, 10.9], [0.5, 10.9]], bite = Array.from({ length: 13 }, (_, i) => { const a = Math.PI / 2 - i / 12 * Math.PI; return [0.5 + Math.cos(a) * 1.05, 8.3 + Math.sin(a) * 1.25]; });
  const P = [...out, ...bite], tri = ShapeUtils.triangulateShape(P.map((q) => new Vector2(...q)), []);
  for (let i = 0; i < 4; i++) {
    const a = 0.5 + i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), at = (r, h, t) => [x + c * r - s * t, y0 + h, z + s * r + c * t], o = { col: CREAM, lamp: 0.5 };
    for (const e of [-1, 1]) {
      const i0 = W.count; for (const [r, h] of P) { const q = at(r, h, e * th); W.v(...q, -s * e, 0, c * e, r, h, CREAM, 1, 0.5); }
      for (const t of tri) { const [p, q, r] = t.map((n) => P[n]), up = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) > 0; W.i.push(...(up === (e < 0) ? t : [...t].reverse()).map((n) => i0 + n)); }
      for (const [p, q] of [[[0.85, 0.6], [0.85, 5.0]], [[0.85, 5.0], [1.95, 7.9]], [[1.95, 7.9], [1.9, 9.0]]]) k.bar(at(...p, e * (th + 0.005)), at(...q, e * (th + 0.005)), 0.07, { col: BLUE, lamp: 0.3 });   // the blue lines
    }
    P.forEach((p, j) => { const q = P[(j + 1) % P.length]; W.quad(at(p[0], p[1], -th), at(p[0], p[1], th), at(q[0], q[1], th), at(q[0], q[1], -th), o); W.quad(at(p[0], p[1], th), at(p[0], p[1], -th), at(q[0], q[1], -th), at(q[0], q[1], th), o); });
  }
  // the lattice shaft between them
  const S = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + a * 0.3, z + b * 0.3]), g = { col: [0.3, 0.34, 0.37], lamp: 0.4 };
  for (let j = 0; j < 4; j++) { const a = S[j], b = S[(j + 1) % 4]; k.bar([a[0], y0, a[1]], [a[0], y0 + 12, a[1]], 0.08, g); for (let h = 0; h < 12; h += 1) k.bar([a[0], y0 + h, a[1]], [b[0], y0 + h + 1, b[1]], 0.04, g); }
  // the ribbon: from the foot, once and three quarters round, its end a flame
  const N = 72, turn = 1.75 * Math.PI * 2, R = (v) => 1.75 + 1.0 * Math.sin(Math.min(1, v * 1.25) * Math.PI) ** 1.5 - 0.5 * Math.max(0, v - 0.8) * 5 * 0.9, Y = (v) => 0.3 + 11.2 * v + (v > 0.86 ? ((v - 0.86) / 0.14) ** 2 * 1.5 : 0), H = (v) => 1.05 * Math.min(1, 0.4 + v * 5) * (v > 0.82 ? Math.max(0.02, 1 - ((v - 0.82) / 0.18) ** 1.6) : 1);
  for (const [d, flip] of [[0.1, false], [0, true]]) W.sheet(1, N, (u, v) => { const a = 2.2 - v * turn, r = R(v) + d, y = y0 + Y(v) + u * H(v); return { p: [x + Math.cos(a) * r, y, z + Math.sin(a) * r], uv: [v * 24, y], lamp: 0.55 }; }, { col: CREAM, flip });
  for (let i = 0; i < N; i++) { const q = (n, u) => { const v = n / N, a = 2.2 - v * turn, r = R(v) + 0.11; return [x + Math.cos(a) * r, y0 + Y(v) + u * H(v), z + Math.sin(a) * r]; }; for (const u of [0.02, 0.98]) k.bar(q(i, u), q(i + 1, u), 0.055, { col: BLUE, lamp: 0.3 }); }
}
export function build(ctx) { const B = new Bufs(); tower(B, 0, 0, 0); return B.meshes(mats(ctx), new Group()); }
