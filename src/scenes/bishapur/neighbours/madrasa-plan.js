// The madrasa in numbers, today's state. Plan: the measured plan of 2017 on UNESCO's sheet 62 (u-map-62, its vector lines; 0.2944 m a drawing point, from the levels
// of the elevations beside it), held against the excavator's own plan and measures (srf-plan: court 11.70 m, NW iwan 6 x 3.5 m). Heights: the four elevations of that
// sheet, their zero 0.35 m under the floor; inside, the pictures from the air (u-map-62-air, u-nom-75-madrasa-air) and f099. See places/bishapur/NOTES.md#the-madrasa.
// u runs from the W corner to the N one, v from the W corner to the S one, metres; heights are over the floor.
import { frame, along, lerp, ss, cl } from './frame.js';

export const MAD = frame([391.9, -220.7], [22.7, -16.3]), FLOOR = 6.0;
const K = 0.2944, U = (x) => (x - 1791.84) * K - 0.45, V = (y) => (y - 179.35) * K - 0.45;   // the sheet's points
export const FACE = { u0: -0.45, u1: 28.3, v0: -0.5, v1: 26.2 };   // the outer faces
export const CORNERS = { w: [-0.45, -0.5], n: [28.3, -0.5], e: [28.3, 26.2], s: [-0.45, 26.2] };
// the round corner towers: middle, height over the floor
export const TOWERS = { w: [-0.28, -0.23, 0.55], n: [28.0, -0.37, 0.58], e: [28.0, 26.1, 0.95], s: [-0.25, 26.1, 0.74] }, TOWER_R = 0.95;
// the outer walls' broken tops and the ground at their feet outside, off the elevations
export const TOP = {
  sw: [[0, 0.8], [1.5, 0.82], [2.8, 0.98], [3.4, 1.24], [4.2, 1.34], [5.2, 1.24], [6, 0.94], [7.3, 0.8], [8.4, 0.96], [10, 0.8], [11.9, 0.82], [12.5, 0.62], [13, 0.62], [13.4, 0.88], [14.4, 0.92], [15, 1.14], [16.6, 1.08], [18.2, 1.08], [19, 0.86], [21, 0.78], [24.5, 0.83], [26.2, 0.76]],
  nw: [[0, 0.48], [2, 0.53], [3, 0.63], [4, 0.85], [5, 0.98], [6.5, 1.05], [7.4, 1.18], [8.4, 1.36], [9.4, 1.42], [10.4, 1.08], [11, 0.94], [12, 1.24], [13.4, 1.22], [14.4, 1.12], [16, 0.96], [17.4, 0.76], [18.4, 0.62], [20, 0.7], [21.8, 0.78], [23.2, 0.96], [24.4, 0.84], [26, 0.76], [28.3, 0.6]],
  ne: [[0, 0.72], [1.5, 0.8], [2.6, 1.15], [5, 1.2], [7, 1.24], [9, 1.14], [11.4, 1.22], [12.4, 1.58], [14, 1.6], [16, 1.63], [18.2, 1.44], [19.6, 1.53], [21, 1.36], [22, 1.02], [23, 0.84], [25, 0.95], [26.2, 0.98]],
  se: [[0, 0.74], [1.8, 0.75], [3.2, 0.7], [4.4, 0.6], [5.2, 0.98], [6.4, 1.26], [8.5, 1.36], [9.4, 1.84], [10.4, 2.4], [11.8, 2.58], [12.8, 2.53], [13.8, 2.82], [15.4, 3.1], [16, 3.21], [17.4, 3.12], [19.4, 3.03], [20.6, 2.8], [21.4, 2.12], [22.4, 1.7], [24.2, 1.46], [25.6, 1.1], [27, 0.98], [28.3, 0.95]],
};
export const FOOT = {
  sw: [[0, -1.12], [2, -1.15], [4.6, -1.08], [9, -0.98], [14, -1.12], [15.4, -0.98], [20, -0.98], [25, -0.86], [27, -0.8]],
  nw: [[0, -1.2], [1, -1.09], [6.4, -0.84], [13.5, -0.82], [21, -0.9], [28.3, -1.0]],
  ne: [[0, -1.0], [2, -0.95], [4.8, -0.84], [5.6, -0.46], [13, -0.48], [25.3, -0.49], [27, -0.6]],
  se: [[0, -0.72], [4, -0.78], [5.6, -0.64], [12, -0.63], [14.6, -0.48], [17, -0.42], [18.6, -0.48], [21, -0.53], [27, -0.62], [28.3, -0.6]],
};
// where the squared courses laid by the repairers begin over the old rubble
export const MEND = { sw: 0.02, nw: 0.02, ne: 0.42, se: 0.42 };
const seOut = (u) => along([[-0.45, 26.24], [12.6, 26.55], [15.4, 26.62], [17.2, 26.56], [21, 26.32], [28.3, 26.18]], u), IN = 25.02;
// the great door in the SE wall: sides, sill, underside of the lintel, its top; the jamb stones' far sides
export const DOOR = { u0: 15.68, u1: 16.62, sill: 0.35, head: 1.74, top: 2.2, a: 15.14, b: 17.12, out: 26.73 };

// every wall that stands as masonry: { q: corners seen from above, lo, top(s, t), mid: from where the squared courses go, open: which sides show, id }
export function pieces() {
  const o = [], add = (id, u0, v0, u1, v1, top, x = {}) => o.push({ id, q: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], top, open: [1, 1, 1, 1], ...x });
  const T = (L, a, b) => (s) => along(L, lerp(a, b, s)), U1 = 28.3;
  // NW, three old openings in it now walled up from outside: shallow recesses within
  const R = [[2.02, 3.25], [10.64, 11.79], [21.59, 22.65]]; let u = -0.45;
  for (const [a, b] of [...R, [U1, U1]]) { add('nw', u, -0.5, a, 0.76, T(TOP.nw, u, a), { side: 0, mid: MEND.nw, open: [1, u > 0 ? 1 : 0, 1, u > 0 ? 1 : 0] }); if (b > a) add('nw', a, -0.5, b, 0.12, T(TOP.nw, a, b), { side: 0, mid: MEND.nw, open: [1, 0, 1, 0] }); u = b; }
  add('sw', -0.45, 0.7, 0.76, 25.1, (s, t) => along(TOP.sw, lerp(0.7, 25.1, t)), { side: 3, mid: MEND.sw, open: [0, 1, 0, 1] });
  add('ne', 27.1, 0.7, U1, 25.1, (s, t) => along(TOP.ne, lerp(0.7, 25.1, t)), { side: 1, mid: MEND.ne, open: [0, 1, 0, 1] });
  const D = DOOR, MID = (u) => along([[0, 0.35], [5, 0.5], [9, 0.55], [10.6, 0.95], [12.2, 2.1], [13, 4], [17.6, 4], [18.3, 2], [19, 1.05], [21, 0.95], [21.7, 2.4], [22.2, 4]], u); o.push(se(-0.45, D.u0, [0, 1], MID));
  o.push({ ...se(D.u0, D.u1, [0, 0]), top: () => D.sill - 0.03, mid: null, cap: 0 }, { ...se(D.u0, D.u1, [0, 0]), lo: D.top - 0.02, mid: null, over: true }, se(D.u1, U1, [1, 0], MID));
  // the short buttress before the SE wall
  add('buttress', 18.6, 26.2, 20.42, 27.62, () => 0.5, { mid: null, open: [0, 1, 1, 1], rough: 1 });
  // inside: the E room's two walls that hold its earth, the stub that leans on the SE wall and falls away inwards, the cross wall of the NE rooms
  add('e-room-sw', U(1871.04), 20.95, U(1873.8), 25.1, () => 2.0, { mid: 0.4, tidy: 1 });
  add('e-room-nw', U(1874.9), V(244.88), 27.2, V(247.28), (s) => lerp(1.12, 1.0, s), { mid: null, tidy: 1, open: [1, 0, 1, 1] });
  add('stub', U(1857.12), V(253.1), U(1859.7), 25.1, (s, t) => along([[0, 0.72], [0.18, 0.95], [0.45, 1.75], [0.8, 2.2], [1, 2.35]], t), { mid: null });
  add('ne-cross', U(1876.1), V(231.2), 27.2, V(233.36), (s) => lerp(0.42, 0.75, s), { mid: null, open: [1, 0, 1, 1] });
  return o;
}
function se(u0, u1, [a, b], mid = null) { return { id: 'se', q: [[u0, IN], [u1, IN], [u1, seOut(u1)], [u0, seOut(u0)]], top: (s) => along(TOP.se, lerp(u0, u1, s)), side: 2, mid: mid && ((s) => mid(lerp(u0, u1, s))), open: [1, b, 1, a] }; }

// the low walls: stumps under their coat of lime. x0, y0, x1, y1 on the sheet, height; r: rubble without its coat
const L = (x0, y0, x1, y1, h, kind = 'l') => { const a = U(x0), b = V(y0), c = U(x1), d = V(y1); return c - a >= d - b ? [a, (b + d) / 2, c, (b + d) / 2, d - b, h, kind] : [(a + c) / 2, b, (a + c) / 2, d, c - a, h, kind]; };
export const LOW = [
  // the small rooms and the iwan of the SW side
  L(1795.9, 209.1, 1811.04, 211.2, 0.2), L(1808.88, 209.4, 1811.1, 213.3, 0.2), L(1795.9, 211, 1799.6, 218.2, 0.16, 'r'), L(1795.9, 218, 1811.2, 219.9, 0.22), L(1808.8, 216.1, 1811.2, 219.8, 0.22),
  L(1795.9, 231.5, 1811.2, 233.7, 0.26), L(1808.9, 231.6, 1811.2, 234.5, 0.24), L(1808.8, 238, 1811.3, 240.9, 0.2), L(1800.2, 239.4, 1809.2, 241.2, 0.2), L(1795.9, 239.4, 1800.3, 250, 0.3, 'r'),
  // the rooms along the SE side
  L(1804.1, 244.88, 1816.3, 247.28, 0.28), L(1808.76, 247, 1811.28, 265.9, 0.28), L(1819.95, 244.9, 1825.4, 247.5, 0.22), L(1822.8, 247, 1825.35, 265.9, 0.24), L(1837.2, 244.88, 1842.72, 247.28, 0.24), L(1837.3, 247, 1839.6, 265.9, 0.2), L(1839.6, 262.9, 1846.4, 265.9, 0.34, 'r'),
  L(1846.56, 244.88, 1867.2, 247.28, 0.24), L(1870.8, 244.7, 1874.9, 247.3, 0.3),
  // the rooms and the iwan along the NW side
  L(1808.88, 183.6, 1811.04, 205.4, 0.26), L(1811, 202.9, 1816.7, 205.4, 0.24), L(1819.9, 202.7, 1822.9, 205.3, 0.3), L(1822.8, 183.6, 1825.35, 205.3, 0.3), L(1837.44, 183.4, 1839.96, 205, 0.32), L(1839.9, 202.6, 1843, 205, 0.3), L(1846.4, 202.6, 1851.9, 205.05, 0.34), L(1851.84, 183.4, 1854.24, 205, 0.32),
  L(1854, 195, 1856.4, 197.4, 0.4, 'r'), L(1860.96, 183.4, 1863.36, 197.6, 0.3), L(1859.04, 194.96, 1861, 197.4, 0.34, 'r'),
  // the N corner
  L(1873.7, 183.4, 1876.2, 188.9, 0.3), L(1873.3, 191.8, 1876, 197.5, 0.28), L(1875.8, 194.7, 1878.96, 197.4, 0.26), L(1881.6, 197.1, 1885.6, 200.1, 0.5, 'r'), L(1882.6, 186, 1885.5, 194.6, 0.42, 'r'),
  // the two rooms between the courts
  L(1851.84, 208.9, 1854.2, 219.5, 0.3), L(1853.8, 217.28, 1867, 219.4, 0.28), L(1864.5, 217.3, 1866.95, 241.1, 0.32), L(1851.84, 230.8, 1864.6, 233.1, 0.26), L(1851.84, 230.8, 1854, 240.8, 0.28),
  // the NE rooms
  L(1873.95, 217.28, 1876.1, 237.9, 0.3), L(1873.95, 217.28, 1878.96, 219.68, 0.3), L(1882.08, 217.28, 1885.5, 219.68, 0.42, 'r'), L(1874.16, 240.6, 1876.3, 245, 0.32),
];
// the lump of old masonry left on the wall between the courts, higher towards the NE (u-nom-275-madrasa, f099): its corners, its height at either end
export const LUMP = { q: [[U(1854), V(213.7)], [U(1859), V(213.7)], [U(1859), V(217.4)], [U(1854), V(217.4)]], h: [0.35, 0.78] };
// the round stone bases: u, v, plinth's side (0.6 on both plans; f099's solved camera gives 0.56 for the best kept and 0.5 to 0.6 for the rest), turn, how worn, seed. Six round the court as the excavator counts, one lying aslant by its E corner, one left of the small court's two
export const BASES = [[9.28, 17.14, 0.6, 0.06, 0.4, 3], [13.05, 17.2, 0.63, 0.02, 0.12, 5], [15.38, 17.15, 0.58, -0.2, 1, 7], [7.1, 13.28, 0.56, 0.1, 0.6, 11], [9.19, 8.78, 0.6, 0.0, 0.5, 13], [13.23, 8.81, 0.6, 0.05, 0.45, 17], [15.41, 13.11, 0.6, 0.12, 0.65, 19], [19.59, 7.81, 0.52, -0.35, 0.7, 23]];
export const WELL = [11.2, 12.88], HOLE = [22.0, 16.7], LID = [22.5, 17.45], PAVED = { u0: 19.9, u1: 25.2, v0: 6.1, v1: 9.75 };
// the stair up to the E room, the rows of stones along the edges of iwans and court
export const STAIR = { u0: U(1870.9), u1: U(1874.95), v0: V(247.3), v1: 20.95, tops: [0.28, 0.5, 0.72] };
export const ROWS = [[5.35, 12.0, 5.35, 14.9], [17.3, 11.9, 17.3, 14.7], [7.3, 16.95, 15.1, 17.0], [7.35, 9.1, 7.35, 11.9], [15.1, 9.1, 15.1, 12.4]];
// the foot of the minaret by the E corner: a drum half in the NE wall, with a slot from outside
export const MINARET = { u: 27.05, v: 22.97, r: 1.24, top: 2.07, sill: 0.8, slot: 0.3, core: 0.34 };
// outside the SW wall: a grown-over heap of stones, and the line of an older wall (u-nom-75-madrasa-air, laid flat with its solved camera)
export const HEAP = [-3.0, 11.8, 2.3, 0.55], OLD_LINE = [[-7.1, 8.4, -6.8, 15.6], [-6.7, 17.4, -6.2, 22.2]];
export const BOARD = [7.9, 22.9];

export const inMad = (u, v, m = 0) => u > FACE.u0 + 0.6 + m && u < FACE.u1 - 0.6 - m && v > FACE.v0 + 0.6 + m && v < FACE.v1 - 0.6 - m;
// the floor's own levels, without its unevenness: the E room's earth and that under its stair's stones, the raised floors before the great door and in the SW iwan
export function floorAt(u, v) {
  if (u > 22.9 && u < 24.25 && v > 19.4 && v < 21) return lerp(0.12, 0.82, (u - 22.9) / 1.35); if (u > 24.2 && v > 19.2) return 0.92; if (u > 15.3 && u < 23.2 && v > 19.4) return 0.2 * ss(15.3, 16.1, u); if (u < 5.3 && v > 11.6 && v < 15.3) return 0.2; return 0;
}
// the level of the ground outside at the walls' feet, nearest side first
export function footAt(u, v) {
  const a = cl(u, FACE.u0, FACE.u1), b = cl(v, FACE.v0, FACE.v1), W = [[Math.max(0, FACE.u0 - u), FOOT.sw, b], [Math.max(0, u - FACE.u1), FOOT.ne, b], [Math.max(0, FACE.v0 - v), FOOT.nw, a], [Math.max(0, v - FACE.v1), FOOT.se, a]]; let s = 0, n = 0;
  for (const [d, L, p] of W) if (d > 0) { s += along(L, p) * d; n += d; } return n ? s / n : -0.8;
}
export const outside = (u, v) => Math.hypot(Math.max(FACE.u0 - u, u - FACE.u1, 0), Math.max(FACE.v0 - v, v - FACE.v1, 0));
// the land under and round it, for site.js: the rough heights brought down to the measured feet (today only; in 270 it did not stand)
export function madrasaLand(x, z, h, whole) { if (whole || x < 365 || x > 456 || z < -264 || z > -172) return h; const [u, v] = MAD.to(x, z), d = outside(u, v); return d > 15 ? h : lerp(FLOOR + footAt(u, v) + 0.12, h, ss(4, 15, d)); }
