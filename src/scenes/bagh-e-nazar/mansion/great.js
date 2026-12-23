// The room of three windows over the hall, after a related house, not documented for this one: white gypsum, the three windows of the front in deep round-headed recesses, round-headed
// niches along the walls, a moulding, small niches over it, a hearth, a ceiling of poles under palm mats, a two-leaved door with a half-round gypsum lattice.
import { BAYS } from '../mansion-front.js';
import { shared } from '../context.js';
import { FRAME, OCHRE, frame, leaf } from './joinery.js';
import { stuff } from './plaster.js';
import { DOORS, GREAT as Q, SIDE_WINDOWS, STAIR, TOP, U, at, roomLight } from './plan.js';
import { Sheet, lineOf, pointed, round, wall } from './wall.js';

export const meta = {
  id: 'bagh-e-nazar/mansion-great-room', name: { fa: 'اتاق سه‌پنجرهٔ کوشک (از روی خانهٔ هم‌خانواده)', en: 'Room of three windows (after a related house)' }, kind: 'building-part', place: 'bagh-e-nazar', made: 'code',
  size: { w: 4, d: 6.8, h: 3.4 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansion-inside-after-a-related-house'], budget: { tris: 42000 },
};
const MID = BAYS.slice(3, 6), B = SIDE_WINDOWS.back[1];
export const light = roomLight({ s0: Q.s0, s1: Q.s1, d0: Q.d0, d1: Q.d1, y0: U, y1: TOP, base: 0.05, windows: [...MID.map((w) => ({ s: (w.s0 + w.s1) / 2, y: (w.y0 + w.y1) / 2, d: Q.d0, n: [0, 1], a: 1.6, k: 0.5 })), { s: (B[0] + B[1]) / 2, y: (B[2] + B[3]) / 2, d: Q.d1, n: [0, -1], a: 0.75, k: 3.4 }], lamps: [[1.85, 5.35, 4.3, 0.8], [-0.4, 4.35, 3.6, 0.7], [-0.75, 4.2, 7.7, 0.5]] });
export function great() {
  const W = new Sheet(), T = new Sheet(), C = new Sheet(), L = Q.d1 - Q.d0, o = { y0: U - 0.02, y1: TOP + 0.06, col: '#ece5d7', light, r: 0.012, step: 0.42 }, g = DOORS.great, mid = (g.d0 + g.d1) / 2 - Q.d0, band = { t0: -1, t1: 20, y0: 6.2, y1: 6.29, d: -0.045 }, band2 = { t0: -1, t1: 20, y0: 6.225, y1: 6.265, d: -0.07 };
  const niche = (c) => ({ c, half: round(0.4, 5.55, 5.95), y0: U + 0.85, d: 0.3, margin: 0.1 }), small = (c) => ({ c, half: round(0.24, 6.7, 6.94), y0: 6.44, d: 0.22, margin: 0.06 }), door = { c: mid, half: round((g.d1 - g.d0) / 2, g.y1, g.y1 + 0.42), y0: 0, d: 0.35, hole: true, margin: 0.12, z: 2 };
  wall(W, { ...o, ...lineOf([Q.s0, Q.d0], [Q.s0, Q.d1]), u0: -500, rects: [{ ...band, t0: mid + 0.62 }, { ...band2, t0: mid + 0.62 }], arches: [door, ...[2.95, 4.25, 5.55].map(niche), ...[2.95, 4.25, 5.55].map(small)] });
  wall(W, { ...o, ...lineOf([Q.s1, Q.d1], [Q.s1, Q.d0]), u0: -520, rects: [band, band2], arches: [1.25, 2.55, 3.85, 5.15].flatMap((v) => [niche(v), small(v)]) });
  // the front: three recesses down to the floor, the window in each; the back: a hearth with a pointed mouth and a mantel, the small high window
  const f = (s) => Q.s1 - s; wall(W, { ...o, ...lineOf([Q.s1, Q.d0], [Q.s0, Q.d0]), u0: -540, step: 0.5, rects: MID.map((w) => ({ t0: f(w.s1), t1: f(w.s0), y0: w.y0, y1: w.y1, d: 0.5, hole: true, z: 2 })), arches: MID.map((w) => ({ c: f((w.s0 + w.s1) / 2), half: round((w.s1 - w.s0) / 2 + 0.07, 5.95, 6.55), y0: 0, d: 0.496, margin: 0.04 })) });
  const b = (s) => s - Q.s0; wall(W, { ...o, ...lineOf([Q.s0, Q.d1], [Q.s1, Q.d1]), u0: -560, rects: [{ t0: b(-1.32), t1: b(-0.18), y0: 0, y1: 5.32, d: -0.09 }, { t0: b(-1.4), t1: b(-0.1), y0: 5.32, y1: 5.4, d: -0.16 }, { t0: b(B[0]), t1: b(B[1]), y0: B[2], y1: B[3], d: 0.5, hole: true }, { ...band, t1: b(B[0]) - 0.12 }, { ...band, t0: b(B[1]) + 0.1 }], arches: [{ c: b(-0.75), half: pointed(0.33, 4.55, 4.95), y0: 0, d: 0.42, col: '#2b221a', z: 1, margin: 0.12 }] });
  // the ceiling: poles a hand apart, palm mats laid on them
  for (let d = Q.d0 + 0.12, i = 0; d < Q.d1; d += 0.27 + 0.03 * Math.sin(i * 2.3), i++) { const r = 0.055 + 0.008 * Math.sin(i * 1.7), n = 7, P = [0, 0.25, 0.5, 0.75, 1].map((t) => Array.from({ length: n + 1 }, (_, j) => { const a = -j / n * 6.2832, s = Q.s0 - 0.05 + 4.1 * t; return { p: at(s, TOP + 0.03 + Math.sin(a) * r + 0.012 * Math.sin(t * 5 + i), d + Math.cos(a) * r + 0.015 * Math.sin(t * 3 + i * 2)), u: [a * 0.05 + i, s], c: [0.17, 0.115, 0.066] }; })); T.grid(P, () => true, light); }
  const m = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((j) => ({ p: at(Q.s0 - 0.05 + 4.1 * i / 8, TOP + 0.085, Q.d1 + 0.05 - (L + 0.1) * j / 12), u: [4.1 * i / 8, L * j / 12], c: [0.40, 0.305, 0.175] }))); C.grid(m, () => true, light); const e = [0, 1, 2].map((i) => [0, 1, 2, 3, 4, 5, 6].map((j) => ({ p: at(STAIR.s0 - 0.05 + 1.6 * i / 2, TOP - 0.01, STAIR.d1 + 0.05 - (L + 0.1) * j / 6), u: [1.6 * i / 2, L * j / 6], c: [0.36, 0.275, 0.16] }))); C.grid(e, () => true, () => [0.3, 0.12]);
  // the door: a frame in the middle of the wall, two leaves thrown back into the room, over them the half-round lattice of gypsum
  const x = Q.s0 - 0.35; frame(T, 'd', g.d0, g.d1, U, g.y1 + 0.05, x - 0.05, x + 0.05, FRAME, light, 0.055, false); const lf = (hd, dir, seed) => leaf(T, [x + 0.05, hd], [0.985, dir * 0.17], [dir * 0.17, -0.985].map((v) => v * (dir > 0 ? -1 : 1)), 0.4, U + 0.02, g.y1 - 0.01, OCHRE, light, { n: 3, seed, ring: true }); lf(g.d0 + 0.05, -0.2, 11); lf(g.d1 - 0.05, 0.2, 12);
  const cx = (g.d0 + g.d1) / 2, cy = g.y1 + 0.05, bar = (a0, r0, a1, r1, w) => { const p = [cx + Math.cos(a0) * r0, cy + Math.sin(a0) * r0 * 0.88], q = [cx + Math.cos(a1) * r1, cy + Math.sin(a1) * r1 * 0.88], l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; W.box(0, l, -w / 2, w / 2, -0.02, 0.02, [0.82, 0.77, 0.68], { light, T: ([X, Y, Z]) => [-(x + Z), p[1] + u[1] * X + u[0] * Y, p[0] + u[0] * X - u[1] * Y] }); };
  for (let i = 0; i <= 8; i++) bar(i * Math.PI / 8, 0.13, i * Math.PI / 8, 0.43, 0.018); for (const r of [0.13, 0.28, 0.43]) for (let i = 0; i < 16; i++) bar(i * Math.PI / 16, r, (i + 1) * Math.PI / 16, r, r > 0.4 ? 0.035 : 0.022); for (let i = 0; i < 8; i++) { bar(i * Math.PI / 8, 0.28, (i + 0.5) * Math.PI / 8, 0.42, 0.014); bar((i + 0.5) * Math.PI / 8, 0.42, (i + 1) * Math.PI / 8, 0.28, 0.014); }
  return { walls: W, wood: T, ceiling: C };
}
export function build(ctx) { const M = stuff(shared(ctx)), h = great(), g = h.walls.mesh(M.white); g.add(h.wood.mesh(M.wood), h.ceiling.mesh(M.mat)); return g; }
