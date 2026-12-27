// A wall with real openings: arches, niches and windows cut into it, with their reveals, and further openings in the back of a niche.
// Everything is laid out in the wall's own measures (x along it, y up, z out of it) and put in place by `at`, so the same wall can run
// straight, crooked or round a drum.
import { Group } from 'three';
import { Bufs } from '../geo.js';
import { mats } from '../mats.js';

export const meta = {
  id: 'kazerun-bazaar/hamzeh-wall', name: { fa: 'دیوار طاق‌دار', en: 'Wall with arches' }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code',
  size: { w: 8, d: 0.5, h: 4 }, sources: ['places/kazerun-bazaar/NOTES.md#shah-hamzeh-shrine'], budget: { tris: 1500 },
};
// height of an opening's head at t = -1..1 from its middle, as a share of its rise
const HEAD = { point: (t) => Math.pow(1 - Math.abs(t), 0.58), round: (t) => Math.sqrt(Math.max(0, 1 - t * t)), flat: () => 1, lobed: (t) => { const a = Math.abs(t); return a < 0.55 ? 0.55 + 0.45 * Math.sqrt(1 - (a / 0.55) ** 2) : 0.55 * Math.sqrt(Math.max(0, 1 - ((a - 0.55) / 0.45) ** 2)); } };   // lobed: a round head standing on two shoulders
const head = (o, x) => o.spring + (o.rise || 0) * HEAD[o.kind || 'point'](Math.max(-1, Math.min(1, (x - o.x) / (o.w / 2))));
// where a head is cut into straight pieces: closer together towards its sides, where it is steep
const cuts = (o) => { const n = o.kind === 'flat' ? 1 : 18; return Array.from({ length: n + 1 }, (_, i) => { const t = i / n * 2 - 1; return o.x + Math.sign(t) * (1 - Math.pow(1 - Math.abs(t), 1.4)) * o.w / 2; }); };
// openings: { x (middle), w, foot, spring, rise, kind, depth, back: material or null (open through), col, inner: [openings of the back], sky }
export function wall(B, k, { x0, x1, z = 0, base = () => 0, top, openings = [], at = (x, y, q) => [x, y, q], step = 9, col = [1, 1, 1], sky = 1, lamp = 0.1, uv0 = 0, xs = [] }) {
  const b = B.of(k), X = new Set([x0, x1, ...xs]); for (let x = x0 + step; x < x1; x += step) X.add(x);
  for (const o of openings) for (const x of cuts(o)) X.add(x);
  const L = [...X].filter((x) => x >= x0 - 1e-6 && x <= x1 + 1e-6).sort((a, c) => a - c), S = { col, sky, lamp };
  const face = (xa, xb, ya, yb, yc, yd) => { if (yd - ya < 1e-4 && yc - yb < 1e-4) return; b.quad(at(xa, ya, z), at(xb, yb, z), at(xb, yc, z), at(xa, yd, z), { ...S, uv: [[xa + uv0, ya], [xb + uv0, yb], [xb + uv0, yc], [xa + uv0, yd]] }); };
  for (let i = 1; i < L.length; i++) {
    const a = L[i - 1], c = L[i], m = (a + c) / 2, o = openings.find((q) => Math.abs(m - q.x) < q.w / 2); if (c - a < 1e-5) continue;
    if (!o) { face(a, c, base(a), base(c), top(c), top(a)); continue; }
    if (o.foot > base(m)) face(a, c, base(a), base(c), o.foot, o.foot);
    const ha = head(o, a), hc = head(o, c), d = o.depth, dk = o.shade ?? 0.6, q = { col, lamp, sky: [sky * dk, sky * dk, sky, sky] };
    face(a, c, ha, hc, top(c), top(a)); b.quad(at(a, ha, z - d), at(c, hc, z - d), at(c, hc, z), at(a, ha, z), { ...q, uv: [[a, 0], [c, 0], [c, d], [a, d]] });
  }
  for (const o of openings) {
    const l = o.x - o.w / 2, r = o.x + o.w / 2, d = o.depth, s = o.kind === 'round' || o.kind === 'point' || !o.kind ? o.spring : head(o, l), dk = o.shade ?? 0.6, f = Math.max(o.foot, base(o.x)), n = Math.max(1, Math.ceil(d / 1.2)), J = (x, za, zb, flip) => {
      const u = [z - za, z - zb], v = (zq) => sky * (1 - (1 - dk) * (z - zq) / d), A = [at(x, f, za), at(x, f, zb), at(x, s, zb), at(x, s, za)], U = [[u[0], f], [u[1], f], [u[1], s], [u[0], s]], K = [v(za), v(zb), v(zb), v(za)];
      if (flip) { A.reverse(); U.reverse(); K.reverse(); } b.quad(...A, { col, lamp, sky: K, uv: U });
    };
    for (let i = 0; i < n; i++) { const za = z - d * i / n, zb = z - d * (i + 1) / n; J(l, za, zb, false); J(r, za, zb, true); }
    if (o.sill !== null) B.of(o.sill || k).quad(at(l, f, z), at(r, f, z), at(r, f, z - d), at(l, f, z - d), { col: o.sillCol || col, lamp, sky: [sky, sky, sky * dk, sky * dk], uv: [[l, 0], [r, 0], [r, d], [l, d]] });
    if (o.back !== null) wall(B, o.back || k, { x0: l, x1: r, z: z - d, base: () => f, top: (x) => head(o, x), openings: o.inner || [], at, step: 9, col: o.col || col, sky: sky * dk, lamp: o.lamp ?? lamp, uv0: uv0 + 3.7, xs: cuts(o) });
    if (o.grille) grille(B, o, z, at, sky * dk);
    if (o.leaf) o.leaf(B, o, z - d);
  }
}
// iron bars before a window's dark
function grille(B, o, z, at, sky) {
  const g = B.of('paint'), f = { col: [0.05, 0.05, 0.05], sky }, l = o.x - o.w / 2, zz = z - Math.min(0.08, o.depth / 2), nx = Math.max(3, Math.round(o.w / 0.13)), ny = Math.max(3, Math.round((o.spring - o.foot) / 0.13));
  for (let i = 1; i < nx; i++) { const x = l + o.w * i / nx; g.bar(at(x, o.foot, zz), at(x, head(o, x), zz), 0.014, f); }
  for (let j = 1; j < ny; j++) { const y = o.foot + (o.spring - o.foot) * j / ny; g.bar(at(l, y, zz), at(l + o.w, y, zz), 0.014, f); }
}
export function build(ctx) { const B = new Bufs(); wall(B, 'lime', { x0: -4, x1: 4, top: () => 4, openings: [{ x: 0, w: 2.8, foot: 0, spring: 2.2, rise: 1.4, depth: 0.4 }] }); return B.meshes(mats(ctx), new Group()); }
