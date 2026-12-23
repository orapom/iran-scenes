// The narrow closet between the room of three windows and the right room, after a related house, not documented for this one: one window of the front with a leaf folded
// back as in the print, shelves of gypsum let into the long wall, a door on either side.
import { BAYS } from '../mansion-front.js';
import { shared } from '../context.js';
import { poles } from './ceiling.js';
import { stuff } from './plaster.js';
import { CLOSET as Q, DOORS, TOP, U, roomLight } from './plan.js';
import { Sheet, lineOf, wall } from './wall.js';

export const meta = {
  id: 'bagh-e-nazar/mansion-closet', name: { fa: 'صندوق‌خانهٔ کوشک (از روی خانهٔ هم‌خانواده)', en: 'Closet of the mansion (after a related house)' }, kind: 'building-part', place: 'bagh-e-nazar', made: 'code',
  size: { w: 1.5, d: 6.8, h: 3.4 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansion-inside-after-a-related-house'], budget: { tris: 22000 },
};
const V = BAYS[6];
// the shelves: three bays of three, by depth in the house and height
export const SHELVES = { bays: [[3.0, 4.25], [4.43, 5.7], [5.88, 7.1]], rows: [[4.55, 5.1], [5.22, 5.77], [5.89, 6.4]], deep: 0.27 };
export const light = roomLight({ s0: Q.s0, s1: Q.s1, d0: Q.d0, d1: Q.d1, y0: U, y1: TOP, base: 0.06, windows: [{ s: (V.s0 + V.s1) / 2, y: 5.3, d: Q.d0, n: [0, 1], a: 1.5, k: 1.5 }], lamps: [[3.95, 5.45, 4.6, 0.65]] });
export function closet() {
  const W = new Sheet(), T = new Sheet(), C = new Sheet(), o = { y0: U - 0.02, y1: TOP + 0.06, col: '#e2d8c5', light, r: 0.012, step: 0.45 }, g = DOORS.right, hole = { y0: 0, y1: g.y1, d: 0.35, hole: true };
  wall(W, { ...o, ...lineOf([Q.s0, Q.d0], [Q.s0, Q.d1]), u0: -700, rects: [{ ...hole, t0: g.d0 - Q.d0, t1: g.d1 - Q.d0 }] });
  wall(W, { ...o, ...lineOf([Q.s1, Q.d1], [Q.s1, Q.d0]), u0: -720, rects: [{ ...hole, t0: Q.d1 - g.d1, t1: Q.d1 - g.d0 }, ...SHELVES.bays.flatMap(([a, b]) => SHELVES.rows.map(([y, Y]) => ({ t0: Q.d1 - b, t1: Q.d1 - a, y0: y, y1: Y, d: SHELVES.deep })))] });
  wall(W, { ...o, ...lineOf([Q.s0, Q.d1], [Q.s1, Q.d1]), u0: -740 });
  wall(W, { ...o, ...lineOf([Q.s1, Q.d0], [Q.s0, Q.d0]), u0: -750, rects: [{ t0: Q.s1 - V.s1 - 0.02, t1: Q.s1 - V.s0 + 0.02, y0: U + 0.25, y1: V.y1 + 0.06, d: 0.496 }, { t0: Q.s1 - V.s1, t1: Q.s1 - V.s0, y0: V.y0, y1: V.y1, d: 0.5, hole: true, z: 1 }] });
  poles(T, C, Q, light, 4); return { walls: W, wood: T, ceiling: C };
}
export function build(ctx) { const M = stuff(shared(ctx)), h = closet(), g = h.walls.mesh(M.white); g.add(h.wood.mesh(M.woodIn), h.ceiling.mesh(M.mat)); return g; }
