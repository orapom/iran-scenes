// The right room upstairs, after a related house, not documented for this one, and plainer than the others: the window with its leaf folded back as the print has it, a shut one at the
// side and at the back, rough niches, the black plume of a coffee fire on the wall. The end wall stands a little askew.
import { BAYS } from '../mansion-front.js';
import { shared } from '../context.js';
import { poles } from './ceiling.js';
import { doorway } from './doorway.js';
import { stuff } from './plaster.js';
import { DOORS, RIGHT as Q, SIDE_WINDOWS, TOP, U, roomLight } from './plan.js';
import { Sheet, lineOf, pointed, round, wall } from './wall.js';

export const meta = {
  id: 'bagh-e-nazar/mansion-right-room', name: { fa: 'اتاق راست بالا (از روی خانهٔ هم‌خانواده)', en: 'Right room upstairs (after a related house)' }, kind: 'building-part', place: 'bagh-e-nazar', made: 'code',
  size: { w: 2.6, d: 6.8, h: 3.4 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansion-inside-after-a-related-house'], budget: { tris: 26000 },
};
const V = BAYS[7], B = SIDE_WINDOWS.back[2], END = 7.58;
export const FIRE = { s: 7.16, d: 6.6 };
export const light = roomLight({ s0: Q.s0, s1: Q.s1, d0: Q.d0, d1: Q.d1, y0: U, y1: TOP, base: 0.06, windows: [{ s: (V.s0 + V.s1) / 2, y: 5.3, d: Q.d0, n: [0, 1], a: 1.7, k: 1.9 }, { s: (B[0] + B[1]) / 2, y: 5.8, d: Q.d1, n: [0, -1], a: 0.6, k: 0.4 }], lamps: [[5.0, 5.1, 5.6, 0.75], [FIRE.s - 0.2, U + 0.25, FIRE.d, 0.35]] });
export function rightRoom() {
  const W = new Sheet(), T = new Sheet(), C = new Sheet(), o = { y0: U - 0.02, y1: TOP + 0.06, col: '#dccfb8', light, r: 0.018, step: 0.42 }, g = DOORS.right, w = SIDE_WINDOWS.right[0];
  const niche = (c) => ({ c, half: pointed(0.33, 5.42, 5.8), y0: U + 0.8, d: 0.28, margin: 0.1 });
  wall(W, { ...o, ...lineOf([Q.s0, Q.d0], [Q.s0, END]), u0: -800, rects: [{ t0: g.d0 - Q.d0, t1: g.d1 - Q.d0, y0: 0, y1: g.y1, d: 0.35, hole: true }], arches: [niche(5.6 - Q.d0), niche(6.75 - Q.d0)] });
  // u -638.9 is the fire's place on this wall: plaster.js blackens it there
  wall(W, { ...o, ...lineOf([Q.s1, Q.d1], [Q.s1, Q.d0]), u0: -638.9 - (Q.d1 - FIRE.d), rects: [{ t0: Q.d1 - w[1], t1: Q.d1 - w[0], y0: w[2], y1: w[3], d: 0.5, hole: true }], arches: [niche(Q.d1 - 2.7)] });
  const f = (s) => Q.s1 - s; wall(W, { ...o, ...lineOf([Q.s1, Q.d0], [Q.s0, Q.d0]), u0: -820, rects: [{ t0: f(V.s1), t1: f(V.s0), y0: V.y0, y1: V.y1, d: 0.5, hole: true, z: 2 }], arches: [{ c: f((V.s0 + V.s1) / 2), half: round((V.s1 - V.s0) / 2 + 0.07, 5.95, 6.55), y0: 0, d: 0.496, margin: 0.04 }] });
  wall(W, { ...o, ...lineOf([Q.s0, END], [Q.s1, Q.d1]), u0: -840, rects: [{ t0: B[0] - Q.s0, t1: B[1] - Q.s0, y0: B[2], y1: B[3], d: 0.56, hole: true }] });
  poles(T, C, Q, light, 7); doorway(T, Q.s0 - 0.35, 1, g, light, 34); return { walls: W, wood: T, ceiling: C };
}
export function build(ctx) { const M = stuff(shared(ctx)), h = rightRoom(), g = h.walls.mesh(M.caravan); g.add(h.wood.mesh(M.woodIn), h.ceiling.mesh(M.mat)); return g; }
