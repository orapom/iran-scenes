// The monument on the island of Shohada square (com-shohada-square-of-kazerun-10): three cream slabs of unequal height round
// an open steel shaft (three are seen), each widening upwards to a slanted shoulder with a half-round opening in it, a broad ribbon
// winding up round them and over their tops to a flame-like tip. The real ribbon carries lettering; it cannot be read in the photo, so it is blank.
import { Group, ShapeUtils, Vector2 } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';

export const meta = {
  id: 'kazerun-bazaar/shohada-tower', name: { fa: 'یادمان میدان شهدا', en: 'Monument of Shohada Square' }, kind: 'building', place: 'kazerun-bazaar', made: 'code',
  size: { w: 9.6, d: 9.6, h: 20 }, sources: ['places/kazerun-bazaar/SOURCES.md'], budget: { tris: 6000 },
};
const CREAM = [1.02, 0.98, 0.86], BLUE = [0.05, 0.24, 0.42];

// angles as the photo sees them (0 right, -90 towards the viewer), turned to the view from the east pavement
const world = (t) => -0.25 - t * Math.PI / 180;
export const SIZE = 1.38;
export function tower(B, x, z, y0) {
  const W = B.of('white'), k = B.of('paint'), th = 0.4, w0 = W.p.length, k0 = k.p.length;
  // three slabs, each: outline out from the shaft (r) and up (h), a half-round opening beside its inner edge
  for (const [deg, top, wide] of [[168, 11.2, 1], [-68, 10.5, 0.92], [42, 12.4, 1]]) {
    const e0 = 0.36, S = top / 11.2, out = [[e0, 0], [1.6, 0], [1.62, 3.2], [1.8, 4.6], [2.2, 5.9], [2.75, 7.2], [3.25, 8.2], [1.62, 11.2], [e0, 11.2]].map(([r, h]) => [e0 + (r - e0) * wide, h * S]);
    const ho = Array.from({ length: 15 }, (_, i) => { const a = -Math.PI / 2 + i / 14 * Math.PI; return [e0 + 0.6 + Math.cos(a) * 1.28 * wide, (8.5 + Math.sin(a) * 1.4) * S]; }), P = [...out, ...ho], tri = ShapeUtils.triangulateShape(out.map((q) => new Vector2(...q)), [ho.map((q) => new Vector2(...q))]);
    const a = world(deg), c = Math.cos(a), s = Math.sin(a), at = (r, h, t) => [x + c * r - s * t, y0 + h, z + s * r + c * t], o = { col: CREAM, lamp: 0.5 };
    for (const e of [-1, 1]) {
      const i0 = W.count; for (const [r, h] of P) { const q = at(r, h, e * th); W.v(...q, -s * e, 0, c * e, r, h, CREAM, 1, 0.5); }
      for (const t of tri) { const [p, q, r] = t.map((n) => P[n]), up = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) > 0; W.i.push(...(up === (e < 0) ? t : [...t].reverse()).map((n) => i0 + n)); }
      const mid = [(e0 + 1.62) / 2, 8 * S], inn = ([r, h], q = 0.93) => [mid[0] + (r - mid[0]) * q, h + (h > 8 * S ? -0.14 : h < 0.1 ? 0.2 : 0)];
      for (const [L, q] of [[[...out, out[0]], 0.92], [[...ho, ho[0]], 1.06]]) for (let i = 1; i < L.length; i++) k.bar(at(...(q < 1 ? inn(L[i - 1], q) : L[i - 1]), e * (th + 0.005)), at(...(q < 1 ? inn(L[i], q) : L[i]), e * (th + 0.005)), 0.06, { col: BLUE, lamp: 0.3 });   // a blue line inside every edge
    }
    for (const L of [out, ho]) L.forEach((p, j) => { const q = L[(j + 1) % L.length], d = L === ho ? 0.75 : 1; W.quad(at(p[0], p[1], -th), at(p[0], p[1], th), at(q[0], q[1], th), at(q[0], q[1], -th), { ...o, sky: d }); W.quad(at(p[0], p[1], th), at(p[0], p[1], -th), at(q[0], q[1], -th), at(q[0], q[1], th), { ...o, sky: d }); });
  }
  // the lattice shaft between them
  const S = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + a * 0.3, z + b * 0.3]), g = { col: [0.3, 0.34, 0.37], lamp: 0.4 };
  for (let j = 0; j < 4; j++) { const a = S[j], b = S[(j + 1) % 4]; k.bar([a[0], y0, a[1]], [a[0], y0 + 12, a[1]], 0.08, g); for (let h = 0; h < 12; h += 1) k.bar([a[0], y0 + h, a[1]], [b[0], y0 + h + 1, b[1]], 0.04, g); }
  // the ribbon, a metre broad: from the front of the foot twice and a bit round, over the slabs' shoulders, its end curling up into a flame
  const KEY = [[-40, 0.1, 2.0], [-90, 0.55, 2.05], [-180, 2.5, 2.2], [-270, 3.5, 2.5], [-360, 4.9, 2.95], [-450, 6.6, 3.35], [-540, 7.55, 3.5], [-630, 9.0, 3.2], [-720, 10.9, 2.55], [-770, 11.9, 2.1], [-810, 12.35, 1.6], [-850, 12.9, 1.2], [-872, 14.1, 1.3]], N = 120;
  const key = (v) => { const t = v * (KEY.length - 1), i = Math.min(KEY.length - 2, Math.floor(t)), f = t - i, A = KEY[Math.max(0, i - 1)], P = KEY[i], Q = KEY[i + 1], D = KEY[Math.min(KEY.length - 1, i + 2)]; return [0, 1, 2].map((n) => 0.5 * (2 * P[n] + (Q[n] - A[n]) * f + (2 * A[n] - 5 * P[n] + 4 * Q[n] - D[n]) * f * f + (3 * P[n] - A[n] - 3 * Q[n] + D[n]) * f ** 3)); };
  const H = (v) => 1.05 * (v > 0.8 ? Math.max(0.015, 1 - ((v - 0.8) / 0.2) ** 1.5) : 1), at = (v, u, d) => { const [t, h, r] = key(v), a = world(t); return [x + Math.cos(a) * (r + d), y0 + h + u * H(v), z + Math.sin(a) * (r + d)]; };
  for (const [d, flip] of [[0.07, false], [-0.07, true]]) W.sheet(1, N, (u, v) => ({ p: at(v, u, d), uv: [v * 32, u], lamp: 0.55 }), { col: CREAM, flip: !flip });
  for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N; for (const u of [0, 1]) { W.quad(at(a, u, -0.07), at(b, u, -0.07), at(b, u, 0.07), at(a, u, 0.07), { col: CREAM, lamp: 0.5 }); W.quad(at(a, u, 0.07), at(b, u, 0.07), at(b, u, -0.07), at(a, u, -0.07), { col: CREAM, lamp: 0.5 }); } for (const u of [0.07, 0.93]) k.bar(at(a, u, 0.075), at(b, u, 0.075), 0.05, { col: BLUE, lamp: 0.3 }); }
  for (let i = 0; i < 9; i++) { const v = 0.12 + i * 0.09, p = at(v, 0.5, 0), a = world(key(v)[0]); k.bar([x + Math.cos(a) * 0.4, p[1], z + Math.sin(a) * 0.4], p, 0.06, g); }   // steel arms that hold it to the shaft
  // drawn above about 14 m high, then brought to its size: against its own steps, the lamp mast and the minaret in two photos (NOTES, The front on Shohada Square)
  for (const [q, i0] of [[W.p, w0], [k.p, k0]]) for (let i = i0; i < q.length; i += 3) { q[i] = x + (q[i] - x) * SIZE; q[i + 1] = y0 + (q[i + 1] - y0) * SIZE; q[i + 2] = z + (q[i + 2] - z) * SIZE; }
}
export function build(ctx) { const B = new Bufs(); tower(B, 0, 0, 0); return B.meshes(mats(ctx), new Group()); }
