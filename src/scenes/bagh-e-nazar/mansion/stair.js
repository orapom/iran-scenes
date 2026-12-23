// The stair of the mansion and the small landing over it, with a window to the front, after a related house, not documented: steep, narrow, fifteen steps of brick with worn noses, whitewashed walls, light from a
// small window at the back.
import { BAYS } from '../mansion-front.js';
import { shared } from '../context.js';
import { stuff } from './plaster.js';
import { DOORS, G, SIDE_WINDOWS, STAIR as Q, STEPS, TOP, U, at, roomLight } from './plan.js';
import { Sheet, lineOf, pointed, round, wall } from './wall.js';

export const meta = {
  id: 'bagh-e-nazar/mansion-stair', name: { fa: 'پلکان کوشک (از روی خانهٔ هم‌خانواده)', en: 'Stairs of the mansion (after a related house)' }, kind: 'building-part', place: 'bagh-e-nazar', made: 'code',
  size: { w: 1.5, d: 6.8, h: 7.1 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansion-inside-after-a-related-house'], budget: { tris: 14000 },
};
const B = SIDE_WINDOWS.back[0], V = BAYS[2];
export const light = roomLight({ s0: Q.s0, s1: Q.s1, d0: Q.d0, d1: Q.d1, y0: -3, y1: TOP, base: 0.085, windows: [{ s: (B[0] + B[1]) / 2, y: (B[2] + B[3]) / 2, d: Q.d1, n: [0, -1], a: 0.63, k: 2.4 }, { s: Q.s1, y: 1.3, d: 7.15, n: [-1, 0], a: 1, k: 0.4 }, { s: -3.2, y: 5.3, d: Q.d0, n: [0, 1], a: 0.9, k: 0.3 }], lamps: [[-4.0, 2.7, 5.2, 0.6], [-4.0, 5.55, 2.8, 0.6]] });
export function stair() {
  const W = new Sheet(), F = new Sheet(), o = { y0: G - 0.05, y1: TOP + 0.12, col: '#e6dcc9', light, r: 0.012, step: 0.45 }, g = DOORS.great, h = DOORS.hall, mid = (g.d0 + g.d1) / 2;
  wall(W, { ...o, ...lineOf([Q.s0, Q.d0], [Q.s0, Q.d1]), u0: -400, rects: [{ t0: DOORS.left.d0 - Q.d0, t1: DOORS.left.d1 - Q.d0, y0: U, y1: DOORS.left.y1, d: 0.35, hole: true }], arches: [{ c: 5.2 - Q.d0, half: pointed(0.2, 2.95, 3.15), y0: 2.6, d: 0.2 }, { c: 2.8 - Q.d0, half: pointed(0.2, 5.92, 6.15), y0: 5.4, d: 0.22 }] });
  wall(W, { ...o, ...lineOf([Q.s1, Q.d1], [Q.s1, Q.d0]), u0: -420, rects: [{ t0: Q.d1 - h.d1, t1: Q.d1 - h.d0, y0: 0, y1: h.y1, d: 0.35, hole: true }], arches: [{ c: Q.d1 - mid, half: round((g.d1 - g.d0) / 2, g.y1, g.y1 + 0.42), y0: U, d: 0.35, hole: true, margin: 0.12 }] });
  wall(W, { ...o, ...lineOf([Q.s0, Q.d1], [Q.s1, Q.d1]), u0: -440, rects: [{ t0: B[0] - Q.s0, t1: B[1] - Q.s0, y0: B[2], y1: B[3], d: 0.5, hole: true }] });
  wall(W, { ...o, y0: U - 0.02, ...lineOf([Q.s1, Q.d0], [Q.s0, Q.d0]), u0: -450, rects: [{ t0: 0.03, t1: Q.s1 - V.s0 + 0.02, y0: U + 0.25, y1: V.y1 + 0.06, d: 0.5 }, { t0: 0.04, t1: Q.s1 - V.s0, y0: V.y0, y1: V.y1, d: 0.5, hole: true, z: 1 }] });
  // the steps: brick on edge, plastered, their noses worn down in the middle; the floor below and the landing above
  const run = (STEPS.foot - STEPS.head) / (STEPS.n - 1), S = [1, 0.88, 0.7, 0.5, 0.3, 0.12, 0], c = [0.50, 0.42, 0.31], X = (t) => Q.s0 + (Q.s1 - Q.s0) * t;
  const prof = [[STEPS.foot, G]]; for (let i = 1; i <= STEPS.n; i++) { const d = STEPS.foot - run * (i - 1), y = G + STEPS.rise * i; prof.push([d, y - STEPS.rise + 0.001], [d + 0.02, y - 0.03], [d + 0.012, y - 0.006], [d - 0.012, y]); if (i < STEPS.n) prof.push([d - run + 0.004, y]); } prof.push([STEPS.head - 0.35, U]);
  F.grid(S.map((t) => prof.map(([d, y], j) => ({ p: at(X(t), y - (j % 5 === 3 || j % 5 === 2 ? 0.014 * Math.sin(Math.PI * t) ** 2 : 0), d), u: [X(t), d - y], c }))), () => true, light);
  // a rope along the wall for the hand, sagging between iron staples (such steep stairs in old houses of the town have one; here D)
  const R = new Sheet(), line = (d) => G + (STEPS.foot - d) / (STEPS.foot - STEPS.head) * (U - G) + 0.88, P = 24, from = STEPS.foot + 0.1, to = STEPS.head - 0.2, pt = (i) => { const t = i / P, d = from + (to - from) * t; return [Q.s0 + 0.055, line(d) - 0.045 * Math.sin(Math.PI * ((t * 4) % 1)), d]; };
  R.grid(Array.from({ length: P + 1 }, (_, i) => Array.from({ length: 7 }, (_, j) => { const [s0, y, d] = pt(i), a = j / 6 * 6.2832; return { p: at(s0 + Math.cos(a) * 0.014, y + Math.sin(a) * 0.014, d), u: [i, j], c: i % 2 ? [0.42, 0.33, 0.2] : [0.36, 0.28, 0.17] }; })), () => true, light);
  for (let i = 0; i <= 4; i++) { const [s0, y, d] = pt(i * P / 4); R.box(-s0 - 0.02, -Q.s0, y - 0.02, y + 0.022, d - 0.012, d + 0.012, [0.05, 0.045, 0.04], { light }); }
  // on the landing a wooden peg in the wall (D)
  for (const d of [1.12]) R.box(-Q.s0 - 0.13, -Q.s0 + 0.02, 5.72, 5.75, d - 0.014, d + 0.014, [0.2, 0.13, 0.075], { light });
  return { walls: W, steps: F, rope: R };
}
// the flat floors of a room, cut fine enough to carry the light
export function slab(F, s0, s1, d0, d1, y, col, light, step = 0.4) { const a = Math.max(1, Math.round((s1 - s0) / step)), b = Math.max(1, Math.round((d1 - d0) / step)); F.grid(Array.from({ length: a + 1 }, (_, i) => Array.from({ length: b + 1 }, (_, j) => ({ p: at(s0 + (s1 - s0) * i / a, y, d0 + (d1 - d0) * j / b), u: [i * step, j * step], c: col }))), () => true, light); }
export function build(ctx) { const M = stuff(shared(ctx)), s = stair(), g = s.walls.mesh(M.white); g.add(s.steps.mesh(M.floor)); return g; }
