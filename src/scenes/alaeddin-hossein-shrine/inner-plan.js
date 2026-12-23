// The measured plan of the inside (PLAN.md "Inside" has the sources and grades). The frame of plan.js: metres, the
// origin under the dome's centre, +z towards the front. No measured plan was found; the rooms were worked out from the
// photos' own perspective (int2015-1, int2015-2, bl12, bl03, bl04, ls27, ls29) and the outline of OpenStreetMap.
export const FLOOR = 0.03;
// the tomb chamber: a square under the dome with a shallow arm on each side; the zarih stands in the north arm
export const TOMB = { h: 3.85, arm: 2.0, n: -8.4, s: 5.5, e: 8.1, t: 0.6, dado: 1.15, corn: [3.55, 4.02], spring: 5.0, apex: 8.0, frame: 8.6, frieze: [10.8, 12.3], drum: 14.75, top: 17.4,
  low: { x: 2.93, w: 1.62, spring: 2.0, apex: 3.36 }, side: { w: 3.0, spring: 2.0, apex: 3.42 } };
export const ROOMS = { x0: 2.6, x1: 8.9, near: 4.45, nz: -8.4, dado: 1.15, spring: 3.6, apex: 4.9 };   // the two rooms behind, beside the zarih
export const ZARIH = { z: -5.45, w: 3.5, d: 2.7, base: 0.42 };
// the tiled porticos along the east and west sides, from the front porch to the south hall
export const ALLEY = { x0: 9.3, x1: 13.0, z0: 7.8, z1: -8.5, spring: 3.3, apex: 5.5, door: { x: 11.15, w: 1.9, spring: 2.5, apex: 3.6 } };
// the south hall: 11 by 5 bays of mirror vaults that hang from the roof (no columns: the capitals end in the air). The middle aisle is broader: bx its bays, bs the ten others;
// xs: the lines of capitals
export const SOUTH = { bx: 5.3, bs: 4.31, xs: Array.from({ length: 12 }, (_, i) => (i < 6 ? -2.65 - (5 - i) * 4.31 : 2.65 + (i - 6) * 4.31)), bz: 4.7, nx: 11, nz: 5, x: 24.2, z0: -9.2, z1: -32.7, dado: 1.9, cap: [6.0, 7.0], spring: 7.0, apex: 9.35, top: 10.75 };
