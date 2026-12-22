// The star vault over the middle of the north iwan's chamber (Nasir al-Mulk, r33 from straight below): on a shallow sail, five
// round domed medallions in a cross; between them and the walls closed flat facets, each a tile field with its own border:
// two great kites to a corner, the kites that lock them together, the small spandrels round the domes.
import { Mesh, ShapeUtils, Vector2 } from 'three';
import { geo } from './facets.js';
import * as tileMat from './mat/facet-tile.js';

export const meta = {
  id: 'nasir-al-mulk/star-vault', name: { fa: 'طاق رسمی‌بندی با پنج گنبدک', en: 'Star vault with five medallions' }, kind: 'building-part', place: 'nasir-al-mulk',
  made: 'code', size: { w: 5.9, d: 7.3, h: 3.4 }, sources: ['SOURCES.md r33', 'NOTES.md#north-iwan'], budget: { tris: 5200 },
};
// half sizes hu (x) and hv (z), the corners at y0, the crown at y1; the middle at x = z = 0
export function build(ctx = {}, { hu = 2.95, hv = 3.65, y0 = 6.35, y1 = 9.7 } = {}) {
  const Rs = Math.hypot(hu, hv) + 0.02, k = (y1 - y0) / Rs, Y = (x, z) => y0 + k * Math.sqrt(Math.max(0, Rs * Rs - x * x - z * z)), P3 = ([x, z]) => [x, Y(x, z), z], r = 0.27 * Math.min(hu, hv) * 1.06, F = [], AT = 0.565;
  const arcOf = (c, a, b) => { let d = b - a; d = Math.atan2(Math.sin(d), Math.cos(d)); const n = Math.max(2, Math.ceil(Math.abs(d) / 0.13)); return Array.from({ length: n + 1 }, (_, i) => { const t = a + d * i / n; return [c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r]; }); };
  const dir = (c, p) => Math.atan2(p[1] - c[1], p[0] - c[0]);
  // a facet with the straight outline p (its borders) and the true outline q (with arcs of the domes' rims)
  const add = (kind, seed, p, q = p, ed = null) => { const t = ShapeUtils.triangulateShape(q.map(([a, b]) => new Vector2(a, b)), []); F.push({ kind, seed, p: p.map(P3), ed: ed && ed.map((e) => e.map(P3)), tris: t.map((i) => i.map((j) => P3(q[j]))) }); };
  const O = [0, 0]; let s = 1;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const ax of [0, 1]) {
    // ax: the dome this eighth lies beside, the one along x or along z; (a, b): along that axis, across it, as shares of the half sizes
    const m = (a, b) => (ax ? [sx * a * hu, sz * b * hv] : [sx * b * hu, sz * a * hv]), c = ax ? [sx * AT * hu, 0] : [0, sz * AT * hv];
    const A = m(1, 1), E = m(1, 0.54), D = m(1, 0.25), B = m(0.62, 0.62), f = m(0.74, 0.34), G = m(0.35, 0.35), T = m(1, 0), sd = s++;
    add('panel', sd, [A, E, B]); add('panel', sd + 20, [E, D, f, B]);
    const at = (p) => { const t = dir(c, p); return [c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r]; }, arc = (p, q) => arcOf(c, dir(c, p), dir(c, q));
    add('kite', sd + 40, [T, D, at(D), at(T)], [T, D, ...arc(D, T)], [[T, D], [D, at(D)], [T, at(T)]]);
    add('kite', sd + 60, [D, f, at(f), at(D)], [D, f, ...arc(f, D)], [[D, f], [D, at(D)], [f, at(f)]]);
    add('kite', sd + 80, [f, G, at(G), at(f)], [f, G, ...arc(G, f)], [[f, G], [f, at(f)], [G, at(G)]]);
    const N1 = [O[0] + (ax ? sx * r : 0), O[1] + (ax ? 0 : sz * r)], oc = arcOf(O, ax ? (sx > 0 ? 0 : Math.PI) : sz * Math.PI / 2, dir(O, G));   // the neck between this dome and the middle one
    const g1 = [Math.cos(dir(O, G)) * r, Math.sin(dir(O, G)) * r];
    add('kite', sd + 100, [G, at(G), N1, g1], [G, ...arc(G, O), ...oc], [[G, at(G)], [G, g1]]);
    if (ax) add('panel', sd + 120, [B, f, G, [G[0] === 0 ? 0 : sx * 0.34 * hu, sz * 0.74 * hv]]);
  }
  for (const c of [O, [AT * hu, 0], [-AT * hu, 0], [0, AT * hv], [0, -AT * hv]]) {
    const tris = [], NR = 7, NA = 32, q = (i, j) => { const e = i / NR, a = j / NA * Math.PI * 2, x = c[0] + Math.cos(a) * r * e, z = c[1] + Math.sin(a) * r * e; return [x, Y(x, z) + 0.26 * Math.sqrt(1 - e * e), z]; };
    for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { if (i) tris.push([q(i, j), q(i + 1, j), q(i + 1, j + 1)], [q(i, j), q(i + 1, j + 1), q(i, j + 1)]); else tris.push([q(0, 0), q(1, j), q(1, j + 1)]); }
    F.push({ kind: 'dome', seed: 7, R: r, p: [0, 8, 16, 24].map((j) => q(NR, j)), tris });
  }
  const mesh = new Mesh(geo(F, [0, y0 - 3, 0]), tileMat.build(ctx, 'pink', 1.15)); mesh.name = 'star-vault'; mesh.receiveShadow = true; return mesh;
}
