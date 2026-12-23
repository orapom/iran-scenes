// The faces of the castle's wings towards its courts: two storeys of brick with recessed doors, round-headed niches with pale rims,
// tall windows in pairs, a string course and eaves instead of battlements; the slantwise brick paving; the low wall with column pieces
// set out on it, and benches (ref c113). Which of the courts the photograph shows is not certain: both are treated alike.
import { Group, Mesh } from 'three';
import { Geo } from './geo.js';
import { surf } from './materials.js';
import { standalone } from './env.js';
import { hash } from './tex.js';
export const meta = { id: 'apadana-of-susa/castle-court', name: { fa: 'حیاط قلعهٔ شوش', en: 'Court of the castle' }, kind: 'building-part', place: 'apadana-of-susa', made: 'code', size: { w: 28, d: 32, h: 9 }, sources: ['NOTES.md#castle'], budget: { tris: 14000 } };
/** one face along a -> b (the wall's outside is on the left of the way, as on the castle's clockwise outlines); `out`: how far it stands before the line;
 *  s0..s1: the run along it; y: the ground; g brick, dark, pale: Geos */
export function face({ g, dark, pale }, a, b, y, s0, s1, out, seed, H = 8.8) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, D = 0.42;
  pale.tint(1.12, 1.05, 0.94); const P = (s, h, o = 0) => [a[0] + ux * s + uz * (out + o), y + h, a[1] + uz * s - ux * (out + o)];
  // a quad on the face, from s to e, h0 to h1 (its outside away from the wall)
  const flat = (q, s, e, h0, h1, o = 0) => q.quad(P(e, h0, o), P(s, h0, o), P(s, h1, o), P(e, h1, o));
  const bar = (q, s, e, h0, h1, o0, o1) => { flat(q, s, e, h0, h1, o1); q.quad(P(e, h1, o1), P(s, h1, o1), P(s, h1, o0), P(e, h1, o0)); q.quad(P(s, h0, o1), P(e, h0, o1), P(e, h0, o0), P(s, h0, o0)); q.quad(P(s, h0, o1), P(s, h0, o0), P(s, h1, o0), P(s, h1, o1)); q.quad(P(e, h0, o0), P(e, h0, o1), P(e, h1, o1), P(e, h1, o0)); };
  // one storey: a wall from h0 to h1 with openings [s, w, sill, springing, kind]; an arch over it is a half circle, 0.8 as high as wide
  const storey = (h0, h1, open) => { let s = s0; for (const [c, w, lo, hi, kind] of open) { const l = c - w / 2, r = c + w / 2, N = kind === 'window' ? 1 : 12, top = (t) => (kind === 'window' ? hi : hi + Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)) * w * 0.5), back = kind === 'niche' ? 0.30 : D; flat(g, s, l, h0, h1); if (lo > h0) flat(g, l, r, h0, lo);
    for (let k = 0; k < N; k++) { const p = l + w * k / N, q = l + w * (k + 1) / N, u = top(k / N), v = top((k + 1) / N); g.quad(P(q, v), P(p, u), P(p, h1), P(q, h1)); g.quad(P(p, u), P(q, v), P(q, v, -back), P(p, u, -back)); const bk = kind === 'niche' ? g : dark; if (kind === 'niche') g.tint(0.80, 0.70, 0.62); bk.quad(P(q, lo, -back), P(p, lo, -back), P(p, u, -back), P(q, v, -back)); g.tint(1, 0.97, 0.94);
      if (N > 1) { const R = 0.13 + w * 0.05, f = (t, e) => { const A = Math.PI * (1 - t); return P(c + Math.cos(A) * (w / 2 + e), hi + Math.sin(A) * (w / 2 + e), 0.035); }; pale.quad(f((k + 1) / N, 0), f(k / N, 0), f(k / N, R), f((k + 1) / N, R)); } }
    for (const [x, d] of [[l, 1], [r, -1]]) { const q = [P(x, lo), P(x, lo, -back), P(x, hi, -back), P(x, hi)]; d > 0 ? g.quad(q[1], q[0], q[3], q[2]) : g.quad(...q); } g.quad(P(r, lo), P(l, lo), P(l, lo, -back), P(r, lo, -back));
    if (kind === 'window') { for (const x of [l + 0.05, r - 0.05]) flat(pale, x - 0.04, x + 0.04, lo, hi, -back + 0.06); for (const h of [lo + 0.04, (lo + hi) / 2, hi - 0.04]) flat(pale, l, r, h - 0.035, h + 0.035, -back + 0.06); }
    if (kind === 'door') { for (let k = 1; k < 6; k++) flat(pale, l + w * k / 6 - 0.012, l + w * k / 6 + 0.012, lo, hi + w * 0.2, -back + 0.03); }
    s = r; } flat(g, s, s1, h0, h1); };
  const low = [], high = [], n = Math.max(1, Math.round((s1 - s0) / 6.6)), st = (s1 - s0) / n;
  for (let k = 0; k < n; k++) { const m = s0 + (k + 0.5) * st, door = (k + seed) % 2 === 0; if (door) low.push([m, 2.1, 0.02, 2.0, 'door']); else for (const d of [-1.9, -0.65, 0.65, 1.9]) low.push([m + d, 0.72, 1.25, 1.95, 'niche']); if (door && st > 5.6) for (const d of [-2.3, 2.3]) low.splice(d < 0 ? low.length - 1 : low.length, 0, [m + d, 0.72, 1.25, 1.95, 'niche']); const three = (k + seed) % 3 === 1; for (const d of three ? [-1.05, 0, 1.05] : [-0.6, 0.6]) high.push([m + d, three ? 0.62 : 0.78, 5.55, 7.55, 'window']); }
  g.tint(1, 0.97, 0.94); storey(-0.5, 4.75, low); storey(5.15, H - 0.35, high);
  for (const [e, h0, h1, o] of [[0, 4.75, 4.89, 0.05], [1, 4.89, 5.01, 0.11], [2, 5.01, 5.15, 0.16]]) { g.tint(e === 1 ? 0.72 : 1.04, e === 1 ? 0.66 : 1.0, e === 1 ? 0.62 : 0.96); bar(g, s0, s1, h0, h1, -0.1, o); }   // the string course
  g.tint(0.86, 0.80, 0.74); bar(g, s0 - 0.2, s1 + 0.2, H - 0.35, H - 0.18, -0.3, 0.22); bar(g, s0 - 0.25, s1 + 0.25, H - 0.18, H, -1.6, 0.42); g.tint(1, 0.97, 0.94);   // the eaves
  for (const s of [s0, s1]) { const q = [P(s, -0.5), P(s, -0.5, -1.2), P(s, H - 0.35, -1.2), P(s, H - 0.35)]; s === s0 ? g.quad(...q) : g.quad(q[1], q[0], q[3], q[2]); }
  for (let k = 0; k < (s1 - s0) / 1.7; k++) if (hash(k, seed, 71) > 0.3) { const s = s0 + (k + 0.5) * 1.7; flat(dark, s - 0.05, s + 0.05, 3.55, 3.66, 0.004); }   // scaffold holes
  { const s = s0 + st * 0.98, o = 0.09; pale.rod(P(s, 0.55, o), P(s, 4.7, o), 0.055, 7); pale.rod(P(s, 0.55, o), P(s - 0.22, 0.38, o + 0.12), 0.055, 7); }   // the drain pipe
  return P;
}
/** the low brick wall with drums, a bell base and squared blocks on it, along a -> b */
export function lapidary({ g, stone }, a, b, y, seed) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, n = Math.round(L / 0.62); g.tint(0.80, 0.70, 0.63);
  const Q = (s, o, h) => [a[0] + ux * s - uz * o, y + h, a[1] + uz * s + ux * o], w = 0.32, box = (s, e, h0, h1, o) => { const c = [Q(s, -o, h0), Q(e, -o, h0), Q(e, o, h0), Q(s, o, h0)], d = [Q(s, -o, h1), Q(e, -o, h1), Q(e, o, h1), Q(s, o, h1)]; for (let k = 0; k < 4; k++) { const m = (k + 1) % 4; g.quad(c[m], c[k], d[k], d[m]); } g.quad(d[3], d[2], d[1], d[0]); };
  box(0, L, -0.4, 0.86, w); g.tint(1.0, 0.90, 0.80); box(-0.05, L + 0.05, 0.86, 0.96, w + 0.05); g.tint(1, 0.97, 0.94);
  for (let k = 0, s = 0.45; s < L - 0.4; k++) { const r = 0.21 + 0.10 * hash(k, seed, 72), [x, , z] = Q(s, (hash(k, seed, 74) - 0.5) * 0.08, 0), Y = y + 0.95, t = 0.88 + 0.16 * hash(k, seed, 73), kind = Math.floor(hash(k, seed, 75) * 4); stone.tint(t, t * 0.96, t * 0.88);
    if (kind === 0) stone.lathe(x, z, [[r * 0.92, Y], [r, Y + 0.03], [r, Y + 0.34], [r * 0.95, Y + 0.37], [0, Y + 0.375]], 22); else if (kind === 1) stone.lathe(x, z, [[r * 1.18, Y], [r * 1.22, Y + 0.06], [r * 1.12, Y + 0.22], [r * 0.86, Y + 0.42], [r * 0.8, Y + 0.45], [r * 0.5, Y + 0.50], [0, Y + 0.49]], 28, (q) => 1 - 0.07 * Math.abs(Math.sin(q * 7)) ** 3); else if (kind === 2) stone.taper(x - r, Y - 0.02, z - r * 0.85, x + r, Y + 0.24, z + r * 0.85, 0.035); else stone.lathe(x, z, [[r, Y], [r * 1.02, Y + 0.05], [r * 0.9, Y + 0.12], [r * 0.9, Y + 0.24], [r, Y + 0.30], [0, Y + 0.31]], 22);
    s += r * 2 + 0.22 + 0.35 * hash(k, seed, 76); }
}
const PAVED = [[[-138, 303], [-123, 309.5], [-121.5, 312.5], [-116.2, 340], [-145.2, 340]], [[-147, 345.5], [-112, 345.5], [-109, 358.5], [-104, 364.8], [-146.8, 352.6]]];   // clockwise from above
/** both courts of the castle; the outlines of the wings come from castle.js, y is the ground */
export function courts(o, { WEST, EAST, CROSS, HALL }, y) {
  for (const [A, k, s0, s1, seed] of [[EAST, 3, 2, 25.5, 1], [WEST, 1, 2, 31.5, 2], [CROSS, 0, 13.5, 36.5, 5], [CROSS, 2, 9, 40.5, 4], [HALL, 0, 1.5, 33, 3]]) face(o, A[k], A[(k + 1) % A.length], y, s0, s1, 1.12, seed);
  for (const P of PAVED) { const m = o.pave.p.length / 3; P.forEach((p) => o.pave.v(p[0], y + 0.03, p[1], 0, 1, 0)); for (let k = 1; k < P.length - 1; k++) o.pave.i.push(m, m + k + 1, m + k); }
  lapidary(o, [-129, 312], [-132, 321.5], y, 6);
}
export function build(env) {
  env = standalone(env, 'today'); const G = new Group(), o = { g: new Geo(), dark: new Geo(), pale: new Geo(), stone: new Geo(), pave: new Geo() }; face(o, [-12, 0], [12, 0], 0, 0, 24, 0, 1); lapidary(o, [-5, -7], [5, -7], 0, 6);
  for (const [k, t, c] of [['g', 'brick', 0xffffff], ['dark', 'wood', 0x6e645c], ['pale', 'plaster', 0xd9d4c8], ['stone', 'limestone', 0xf0e8da]]) { const m = new Mesh(o[k].build(), surf(env.u, { tex: t, tile: t === 'brick' ? [1.9, 0.96] : [2, 2], color: c, side: 2 })); m.castShadow = m.receiveShadow = true; G.add(m); } return G;
}
