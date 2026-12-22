// The dressed wall of the rooms, one course over the other (hi12, hi13): onyx slabs, a round moulding, paler onyx, the navy band, a stepped white cornice.
// `wall` lays it between two points of the plan with openings left out; `gap` dresses the jambs and soffit of an opening.
import { box } from '../front-geo.js';
import { quads } from './geo.js';
import { Y } from './rooms.js';

export const meta = { id: 'bayn-al-haramayn/inside-faces', name: { fa: 'ازاره و کتیبهٔ دیوارها', en: 'Dressed walls of the rooms' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', sources: ['refs hi10, hi12, hi13'], budget: { tris: 0 } };

// an upright strip from plan point a to b, heights y0 (out by o0) to y1 (out by o1), its face on the left of a -> b; u0: where the drawing starts
export function strip(a, b, y0, y1, o0 = 0, o1 = o0, u0 = 0, v0 = 0) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l], at = (p, y, o) => [p[0] + n[0] * o, y, p[1] + n[1] * o], P = [at(a, y0, o0), at(b, y0, o0), at(b, y1, o1), at(a, y1, o1)], h = Math.hypot(y1 - y0, o1 - o0), U = [[u0, v0], [u0 + l, v0], [u0 + l, v0 + h], [u0, v0 + h]];
  const X = [0, 2, 1, 0, 3, 2]; return quads(X.flatMap((k) => P[k]), X.flatMap((k) => U[k]));
}
// put(geometry, material); open: [[from, to]] along a -> b, cut up to Y.open; o: { verse: [material, from, to], plain: no band }
export function wall(put, M, a, b, open = [], o = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (t) => [a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L], cut = [...open].sort((p, q) => p[0] - q[0]), runs = []; let t = 0; for (const [p, q] of cut) { if (p > t + 0.01) runs.push([t, p]); t = Math.max(t, q); } if (t < L - 0.01) runs.push([t, L]);
  for (const [p, q] of runs) { const c = at(p), d = at(q); put(strip(c, d, 0, Y.mould, 0, 0, p), M.on1); put(strip(c, d, 0, 0.16, 0.05, 0.05, p), M.on1); put(strip(c, d, 0.16, 0.2, 0.05, 0, p), M.pale); put(strip(c, d, Y.mould - 0.05, Y.mould + 0.03, 0, 0.07, p), M.pale); put(strip(c, d, Y.mould + 0.03, Y.mould + 0.1, 0.07, 0, p), M.pale); put(strip(c, d, Y.mould, Y.open, 0, 0, p), M.on2); }
  put(strip(a, b, Y.open, Y.b0, 0.0), M.on2); const V = o.verse; if (V) { const [m, p, q] = V, g = strip(at(p), at(q), Y.b0, Y.b1, 0), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, 1 - u.getX(i) / (q - p), u.getY(i))      /* a -> b runs to the left for one who faces the wall */; put(g, m); if (p > 0.05) put(strip(a, at(p), Y.b0, Y.b1, 0), M.band); if (q < L - 0.05) put(strip(at(q), b, Y.b0, Y.b1, 0, 0, q), M.band); } else put(strip(a, b, Y.b0, Y.b1, 0), M.band);
  put(strip(a, b, Y.b1, Y.spring + 0.02, 0), M.pale);      // flush behind the cornice: no gap at a corner
  for (const [p, q, r, s] of [[Y.b1, Y.b1 + 0.12, 0.02, 0.16], [Y.b1 + 0.12, Y.b1 + 0.26, 0.16, 0.16], [Y.b1 + 0.26, Y.b1 + 0.38, 0.16, 0.26], [Y.b1 + 0.38, Y.spring, 0.26, 0.24]]) put(strip(a, b, p, q, r, s), M.pale); put(strip(a, b, Y.spring, Y.spring + 0.001, 0.24, 0), M.pale);
}
// an opening through a wall that runs along v (or along u): jambs and soffit, a threshold of onyx in the floor
export function gap(put, M, [u0, u1, v0, v1], alongV = true, h = Y.open) {
  const J = alongV ? [[[u1, v0], [u0, v0]], [[u0, v1], [u1, v1]]] : [[[u0, v0], [u0, v1]], [[u1, v1], [u1, v0]]]; for (const [a, b] of J) { put(strip(a, b, 0, Y.mould), M.on1); put(strip(a, b, Y.mould - 0.05, Y.mould + 0.03, 0, 0.05), M.pale); put(strip(a, b, Y.mould + 0.03, h, 0), M.on2); }
  put(flat([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], h, false), M.on2); put(flat([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], 0.006, true), M.on1);
}
// a level convex polygon at height y, seen from above (up) or below
export function flat(p, y, up) { const P = [], U = []; let s = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; }); const q = (s > 0) === up ? [...p].reverse() : p; for (let i = 1; i + 1 < q.length; i++) for (const c of [q[0], q[i], q[i + 1]]) { P.push(c[0], y, c[1]); U.push(c[0], c[1]); } return quads(P, U); }
export { box };
