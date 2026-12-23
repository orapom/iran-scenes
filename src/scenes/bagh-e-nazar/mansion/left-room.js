// The left room upstairs, after a related house, not documented for this one: two windows of the front, shut as in the print, one at the side standing open, the
// wind-catcher's shaft as a swelling of the wall with its mouth, niches, an alcove for the bedding. The end wall stands a little askew.
import { BAYS } from '../mansion-front.js';
import { shared } from '../context.js';
import { poles } from './ceiling.js';
import { doorway } from './doorway.js';
import { stuff } from './plaster.js';
import { DOORS, LEFT as Q, SHAFT as A, SIDE_WINDOWS, TOP, U, roomLight } from './plan.js';
import { Sheet, lineOf, pointed, round, wall } from './wall.js';

export const meta = {
  id: 'bagh-e-nazar/mansion-left-room', name: { fa: 'اتاق چپ بالا با دهانهٔ بادگیر (از روی خانهٔ هم‌خانواده)', en: 'Left room upstairs, with the wind-catcher (after a related house)' }, kind: 'building-part', place: 'bagh-e-nazar', made: 'code',
  size: { w: 2.9, d: 6.8, h: 3.4 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansion-inside-after-a-related-house'], budget: { tris: 34000 },
};
const V = BAYS.slice(0, 2), O = SIDE_WINDOWS.left[1], END = 7.6;
export const ALCOVE = { s0: -7.05, s1: -5.55, y0: U + 0.36, y1: U + 1.5, d: 0.44 };
export const light = roomLight({ s0: Q.s0, s1: Q.s1, d0: Q.d0, d1: Q.d1, y0: U, y1: TOP, base: 0.06, windows: [{ s: Q.s0, y: (O[2] + O[3]) / 2, d: (O[0] + O[1]) / 2, n: [1, 0], a: 1.0, k: 2.6 }, ...V.map((w) => ({ s: (w.s0 + w.s1) / 2, y: 5.3, d: Q.d0, n: [0, 1], a: 1.6, k: 0.35 })), { s: Q.s0 - 0.02, y: A.mouth[3] + 0.1, d: (A.d0 + A.d1) / 2, n: [0.6, 0, -0.8], a: 0.3, k: 2.2 }], lamps: [[-5.02, 5.12, 4.55, 0.8], [-7.45, 4.9, 4.25, 0.35]] });
export function leftRoom() {
  const W = new Sheet(), T = new Sheet(), C = new Sheet(), o = { y0: U - 0.02, y1: TOP + 0.06, col: '#e9e1d1', light, r: 0.014, step: 0.42 }, g = DOORS.left, band = { y0: 6.2, y1: 6.28, d: -0.04 };
  const niche = (c) => ({ c, half: round(0.36, 5.5, 5.86), y0: U + 0.85, d: 0.3, margin: 0.1 }), small = (c) => ({ c, half: round(0.22, 6.7, 6.92), y0: 6.44, d: 0.2, margin: 0.06 }), l = (d) => d - Q.d0, r = (d) => Q.d1 - d;
  wall(W, { ...o, ...lineOf([Q.s0, Q.d0], [Q.s0, END]), u0: -600, rects: [{ t0: l(A.d0), t1: l(A.d1), y0: 0, y1: 20, d: -A.out }, ...SIDE_WINDOWS.left.map(([a, b, y, Y]) => ({ t0: l(a), t1: l(b), y0: y, y1: Y, d: 0.5, hole: true, z: 2 }))], arches: [{ c: l((A.d0 + A.d1) / 2), half: pointed(A.mouth[0], A.mouth[2], A.mouth[3]), y0: A.mouth[1], d: 0.34, z: 1, margin: 0.09, col: '#a99c86' }, niche(l(4.25)), small(l(4.25)), small(l(3.35)), small(l(5.15))] });
  wall(W, { ...o, ...lineOf([Q.s1, Q.d1], [Q.s1, Q.d0]), u0: -620, rects: [{ ...band, t0: -1, t1: r(Q.d0) + 1 }, { t0: r(g.d1), t1: r(g.d0), y0: 0, y1: g.y1, d: 0.35, hole: true, z: 1 }], arches: [3.3, 4.55, 5.8].flatMap((d) => [niche(r(d)), small(r(d))]) });
  const f = (s) => Q.s1 - s, b = (s) => s - Q.s0;
  wall(W, { ...o, ...lineOf([Q.s1, Q.d0], [Q.s0, Q.d0]), u0: -660, rects: V.map((w) => ({ t0: f(w.s1), t1: f(w.s0), y0: w.y0, y1: w.y1, d: 0.5, hole: true, z: 2 })), arches: V.map((w) => ({ c: f((w.s0 + w.s1) / 2), half: round((w.s1 - w.s0) / 2 + 0.03, 6.0, 6.55), y0: 0, d: 0.496, margin: 0.04 })) });
  wall(W, { ...o, ...lineOf([Q.s0, END], [Q.s1, Q.d1]), u0: -680, rects: [{ ...band, t0: -1, t1: 20 }, { t0: b(ALCOVE.s0), t1: b(ALCOVE.s1), y0: ALCOVE.y0, y1: ALCOVE.y1, d: ALCOVE.d }], arches: [0.75, 1.5, 2.25].map(small) });
  poles(T, C, Q, light, 2); doorway(T, Q.s1 + 0.35, -1, g, light, 24); return { walls: W, wood: T, ceiling: C };
}
export function build(ctx) { const M = stuff(shared(ctx)), h = leftRoom(), g = h.walls.mesh(M.white); g.add(h.wood.mesh(M.woodIn), h.ceiling.mesh(M.mat)); return g; }
