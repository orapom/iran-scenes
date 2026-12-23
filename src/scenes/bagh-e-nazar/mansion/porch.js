// What stands before the mansion's walls and may be walked on: the stone steps of the great door, and the recess behind the arched bay at the right, with a built bench on each side and a shut
// door at its back. The print shows the arch and darkness in it; the benches and the door are inferred (D).
import { Group } from 'three';
import { shared } from '../context.js';
import { FRAME, OCHRE, frame, leaf } from './joinery.js';
import { stuff } from './plaster.js';
import { D, PORCH as P, at } from './plan.js';
import { Sheet, lineOf, pointed, wall } from './wall.js';

export const meta = {
  id: 'bagh-e-nazar/mansion-porch', name: { fa: 'پله و ایوانچهٔ کوشک', en: 'Steps and porch of the mansion' }, kind: 'building-part', place: 'bagh-e-nazar', made: 'code',
  size: { w: 2.7, d: 2.05, h: 3.5 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansion-inside-after-a-related-house'], budget: { tris: 5000 },
};
export function porch(S) {
  const M = stuff(S), W = new Sheet(), F = new Sheet(), T = new Sheet(), G = new Group(), c = 6.58, H = 3.55, k = '#dfd6c4', q = (l) => (p, n) => { const x = -p[0] - c, z = p[2] - P.d0, f = 1 / (1 + 0.55 * (z * z + 0.25 * x * x + 0.5 * Math.max(0, p[1] - 2) ** 2)), up = n[1] < -0.5 ? 0.7 : 1; return [Math.max(0.07, l * f * up * (0.6 + 0.4 * Math.max(0, -n[2]))), 0]; }, light = q(0.85);
  const w = (A, B, o = {}) => wall(W, { ...lineOf(A, B), y0: 0, y1: H, col: k, light, r: 0.012, u0: -200, ...o });
  w([P.s0, P.d1], [P.s1, P.d1], { rects: [{ t0: c - 0.45 - P.s0, t1: c + 0.45 - P.s0, y0: 0.1, y1: 2.1, d: 0.22, c: '#15100b' }], y1: 3.66 }); w([P.s0, P.d0], [P.s0, P.d1], { arches: [{ c: 1, half: pointed(0.3, 1.9, 2.25), y0: 1.4, d: 0.25 }] }); w([P.s1, P.d1], [P.s1, P.d0], { arches: [{ c: 1.05, half: pointed(0.3, 1.9, 2.25), y0: 1.4, d: 0.25 }] });
  w([P.s1, P.d0], [P.s0, P.d0], { arches: [{ c: P.s1 - c, half: pointed(0.75, 2.3, 3.52), y0: 0, d: 0, hole: true, margin: 0.2 }] });
  const N = 10, ceil = [0, 1, 2, 3, 4, 5, 6].map((i) => Array.from({ length: N + 1 }, (_, j) => { const a = j / N * Math.PI, s = (P.s0 + P.s1) / 2 - Math.cos(a) * 1.35; return { p: at(s, H - 0.35 + Math.sin(a) * 0.4, P.d0 + (P.d1 - P.d0) * i / 6), u: [i, a], c: [0.72, 0.66, 0.55] }; })); W.grid(ceil, () => true, light);
  const box = (s0, s1, y0, y1, d0, d1, col, f = light) => F.box(-s1, -s0, y0, y1, d0, d1, col, { light: f, step: 0.6 }), st = [0.40, 0.345, 0.26];
  box(P.s0, P.s1, -0.2, P.y, 0.02, P.d1, [0.56, 0.49, 0.38], q(1.0)); box(5.72, 7.44, -0.25, 0.02, -0.34, 0.1, st, () => [0.9, 0]);
  box(-0.6, 0.66, 0.06, 0.32, -0.1, 0.95, [0.50, 0.445, 0.35], (p) => [Math.max(0.16, 0.95 - 0.8 * Math.max(0, p[2])), 0]); box(-0.72, 0.78, -0.25, 0.08, -0.46, 0.2, st, () => [0.92, 0]);
  box(-0.62, 0.62, 0.02, 0.3, D - 0.95, D + 0.12, [0.50, 0.445, 0.35], (p) => [Math.max(0.16, 0.95 - 0.8 * Math.max(0, D - p[2])), 0]); box(-0.75, 0.75, -0.25, 0.06, D - 0.1, D + 0.5, st, () => [0.92, 0]);   // the back door's
  for (const [a, b] of [[P.s0, P.s0 + 0.5], [P.s1 - 0.42, P.s1]]) W.box(-b, -a, 0.1, 0.56, P.d0 + 0.05, P.d1, [0.66, 0.6, 0.49], { light, step: 0.6 });
  frame(T, 's', c - 0.45, c + 0.45, 0.12, 2.1, P.d1 + 0.02, P.d1 + 0.12, FRAME, light, 0.06, false); for (const e of [1, -1]) leaf(T, [c - e * 0.39, P.d1 + 0.08], [e, 0], [0, 1], 0.385, 0.14, 2.04, OCHRE, light, { n: 3, seed: 5 + e, ring: true });
  const f = F.mesh(M.floor, { name: 'door-steps' }); G.add(f, W.mesh(M.white, { name: 'porch' }), T.mesh(M.woodIn, { name: 'porch-door' })); G.userData.floors = [f]; return G;
}
export function build(ctx) { return porch(shared(ctx)); }
