// The rooms, halls and passages of the castle and the openings between them, read from the measured plan (plan.js: the
// drawing's pixels, 7.0 to the metre). Rooms: [id, x0, y0, x1, y1, vault axis ('x' runs along x), floor, options].
//   spring: where the vault starts over the floor, rise: its height, ribs: transverse arches, arc: a line of pillars
//   down the middle (their middles along the axis) that carries two parallel vaults.
// Openings (OPEN): dir: the way one walks through ('x' or 'y'), from plane a to plane b, c: middle across, w: metres,
//   h: height, s: sill over the floor (a window), k: 'door' | 'win' | 'arch'.
import { H } from './plan.js';
export const F1 = 0.12, F2 = H.floor;
export const NAMES = {
  c1n: ['تالار شمالی حیاط نخست', 'North hall of the first court'], well: ['اتاق چاه', 'Well room'], t7: ['اتاق برج هفتم', 'Room of tower 7'],
  hn: ['تالار غربی، بخش شمالی', 'West hall, north part'], hs1: ['تالار غربی، دهانهٔ یکم', 'West hall, bay 1'], hs2: ['تالار غربی، دهانهٔ دوم', 'West hall, bay 2'], hs3: ['تالار غربی، دهانهٔ سوم', 'West hall, bay 3'], hs4: ['تالار غربی، دهانهٔ چهارم', 'West hall, bay 4'], hs5: ['تالار غربی، دهانهٔ پنجم', 'West hall, bay 5'], hs6: ['اتاق جنوبی تالار غربی', 'South room of the west hall'],
  n1: ['کفش‌کن شمالی یکم', 'North anteroom 1'], n2: ['اتاق شمالی یکم', 'North room 1'], n3: ['کفش‌کن شمالی دوم', 'North anteroom 2'], n4: ['شاه‌نشین شمالی', 'North royal room (shahneshin)'], n5: ['کفش‌کن شمالی سوم', 'North anteroom 3'], n6: ['اتاق شمالی دوم', 'North room 2'], n7: ['کفش‌کن شمالی چهارم', 'North anteroom 4'],
  ne1: ['تالار شمال شرقی', 'North-east hall'], ne2: ['اتاق شمال شرقی', 'North-east room'], t5: ['اتاق برج پنجم', 'Room of tower 5'],
  e1: ['تالار شرقی یکم', 'East hall 1'], e2: ['کفش‌کن شرقی یکم', 'East anteroom 1'], e3: ['تالار شرقی دوم', 'East hall 2'], e4: ['کفش‌کن شرقی دوم', 'East anteroom 2'], e5: ['تالار شرقی سوم', 'East hall 3'],
  se: ['تالار جنوب شرقی', 'South-east hall'], s1: ['اتاق جنوبی یکم', 'South room 1'], s2: ['کفش‌کن جنوبی یکم', 'South anteroom 1'], s3: ['شاه‌نشین جنوبی', 'South royal room (shahneshin)'], s4: ['کفش‌کن جنوبی دوم', 'South anteroom 2'], s5: ['اتاق جنوبی دوم', 'South room 2'], s6: ['کفش‌کن جنوبی سوم', 'South anteroom 3'], t3: ['اتاق برج سوم', 'Room of tower 3'],
  sa: ['اتاق جنوبی حیاط نخست، یکم', 'South room of the first court 1'], sb: ['اتاق جنوبی حیاط نخست، دوم', 'South room of the first court 2'], sc: ['اتاق جنوبی حیاط نخست، سوم', 'South room of the first court 3'], t2: ['تالار برج دوم', 'Hall of tower 2'],
};
const N = { spring: 2.2, rise: 1.2, ribs: 1 }, HALL = { spring: 2.25, rise: 1.2, ribs: 1 }, C1 = { spring: 2.45, rise: 1.45, ribs: 1 };
export const ROOMS = [
  ['c1n', 150, 81, 262.5, 141, 'x', F1, { ...C1, arc: { at: 114, posts: [169, 198, 227], w: 5.5 } }],
  ['well', 267, 81, 307.5, 142.5, 'y', F1, { spring: 4.85, rise: 1.0, ribs: 1 }],
  ['t7', 227, 42, 262, 61, 'x', F1, { spring: 2.1, rise: 1.0 }],
  ['hn', 315, 102.5, 377.5, 232, 'y', F2, { ...HALL, arc: { at: 348, posts: [142.5, 172, 201], w: 6.5 } }],
  ['hs1', 319, 240, 377, 267.5, 'x', F2, HALL], ['hs2', 319, 275, 377, 289, 'x', F2, HALL], ['hs3', 319, 297.5, 377, 325, 'x', F2, HALL], ['hs4', 319, 332.5, 377, 346, 'x', F2, HALL], ['hs5', 319, 355, 377, 382.5, 'x', F2, HALL],
  ['hs6', 317.5, 391, 376, 420, 'x', F2, HALL],
  ['n1', 385, 118, 397, 231, 'y', F2, N], ['n2', 403, 118, 432, 231, 'y', F2, N], ['n3', 438, 130, 452, 231, 'y', F2, N], ['n4', 458, 157, 508, 231, 'y', F2, { ...N, rise: 1.25 }], ['n5', 515, 145, 528, 231, 'y', F2, N], ['n6', 535, 147, 562, 231, 'y', F2, N], ['n7', 568, 173, 583, 231, 'y', F2, N],
  ['ne1', 592, 190, 645, 233, 'x', F2, { ...N, arc: { at: 211, posts: [618], w: 5 } }], ['ne2', 652, 200, 675, 233, 'y', F2, N], ['t5', 682, 217, 722, 247, 'x', F2, N],
  ['e1', 591, 240, 674, 268, 'x', F2, N], ['e2', 591, 276, 690, 289, 'x', F2, N], ['e3', 591, 298, 674, 325, 'x', F2, N], ['e4', 591, 333, 687, 346, 'x', F2, N], ['e5', 591, 354, 671, 383, 'x', F2, N],
  ['se', 588, 391, 707, 433, 'x', F2, { ...N, arc: { at: 412, posts: [613, 643, 672], w: 5 } }],
  ['s1', 405, 391, 432, 477, 'y', F2, N], ['s2', 439, 391, 452, 477, 'y', F2, N], ['s3', 458, 391, 508, 473, 'y', F2, { ...N, arc: { at: 483, posts: [420, 447], w: 5 } }], ['s4', 514, 391, 528, 465, 'y', F2, N], ['s5', 536, 391, 561, 465, 'y', F2, N], ['s6', 569, 391, 581, 452, 'y', F2, N], ['t3', 472, 480, 495, 525, 'y', F2, N],
  ['sa', 190, 391, 215, 421, 'y', F1, C1], ['sb', 222, 391, 248, 421, 'y', F1, C1], ['sc', 255, 391, 280, 421, 'y', F1, C1], ['t2', 190, 426, 262, 470, 'x', F1, C1],
];
const door = (dir, a, b, c, f, w = 1.42, h = 2.2) => ({ dir, a, b, c, f, w, h, rise: 0.42, k: 'door' });
const win = (dir, a, b, c, f, w = 1.2, h = 2.1, s = 0.35, rise = null) => ({ dir, a, b, c, f, w, h: h - s, s, rise: rise ?? w * 0.42, k: 'win' });
export const FACE = { w1: 311, n1: 150, s1: 387, n2: 236, s2: 386, w2: 381, e2: 586.5 };   // the facades' planes round the courts
export const OPEN = [
  // the first court: the north hall, the well room and its portal (13), the south rooms
  door('y', 141, FACE.n1, 161, F1, 1.6, 2.3), win('y', 141, FACE.n1, 193, F1, 1.3, 2.35, 0.7), win('y', 141, FACE.n1, 218, F1, 1.3, 2.35, 0.7), door('y', 141, FACE.n1, 244.5, F1, 1.6, 2.3),
  { dir: 'y', a: 142.5, b: FACE.n1, c: 299.5, f: F1, w: 2.05, h: 3.63, rise: 0.95, k: 'door' }, door('x', 262.5, 267, 98, F1), door('y', 61, 81, 239, F1, 1.3, 2.1),
  win('y', FACE.s1, 391, 203.5, F1, 1.4, 2.35, 0.7), win('y', FACE.s1, 391, 235, F1, 1.4, 2.35, 0.7), door('y', FACE.s1, 391, 267, F1, 1.5, 2.3), door('x', 215, 222, 406, F1), door('x', 248, 255, 406, F1), door('y', 421, 426, 235, F1, 2.2, 2.35), door('x', 280, 290, 409, F1),
  // the west hall: from the well room's stair, its nine windows to the first court, between its bays, to the second court
  door('x', 307.5, 315, 108, F2, 1.42, 2.3),
  ...[[164, 1.25], [192, 0.95], [218, 1.25], [254, 1.25], [282, 0.95], [311, 1.25], [340, 0.95], [368.5, 1.25]].map(([c, w]) => win('x', FACE.w1, c < 235 ? 315 : 319, c, F2, w, w > 1 ? 2.2 : 1.75, w > 1 ? 0.15 : 0.55)),
  door('y', 232, 240, 326, F2, 1.5, 2.2), ...[[267.5, 275], [289, 297.5], [325, 332.5], [346, 355]].map(([a, b]) => ({ dir: 'y', a, b, c: 346.75, f: F2, w: 3.07, h: 2.25, rise: 0.95, k: 'arch' })),
  door('x', 377, FACE.w2, 282, F2, 1.5, 2.25), door('x', 377, FACE.w2, 339.5, F2, 1.5, 2.25), ...[247, 261, 304, 318, 361.5, 375.5].map((c) => win('x', 377, FACE.w2, c, F2, 1.45, 2.3, 0.3)),
  door('x', 376, 383, 403, F2, 1.42, 2.3),
  // the north side of the second court
  door('x', 377.5, 385, 217.7, F2), door('x', 397, 403, 140.7, F2), door('x', 397, 403, 172.7, F2), door('x', 432, 438, 172.7, F2), door('x', 432, 438, 140.7, F2), door('x', 452, 458, 172.7, F2), door('x', 508, 515, 172.7, F2), door('x', 528, 535, 195.7, F2), door('x', 562, 568, 195.7, F2), door('x', 583, 592, 220, F2),
  ...[391, 445, 521.5, 575.5].map((c) => door('y', 231, FACE.n2, c, F2, 1.35, 2.25)), ...[410.5, 424.5, 470, 483, 496, 542, 555].map((c) => win('y', 231, FACE.n2, c, F2, 1.45, 2.3, 0.3)),
  door('y', 233, 240, 603, F2), door('x', 645, 652, 218, F2), door('x', 675, 682, 225, F2, 1.3, 2.1),
  // the east side
  ...[[268, 276], [289, 298], [325, 333], [346, 354]].flatMap(([a, b]) => [door('y', a, b, 599.5, F2), door('y', a, b, 630, F2)]),
  door('x', FACE.e2, 591, 282.5, F2, 1.35, 2.25), door('x', FACE.e2, 591, 339.5, F2, 1.35, 2.25), ...[247, 261, 304.5, 318.5, 361.5, 375.5].map((c) => win('x', FACE.e2, 591, c, F2, 1.45, 2.3, 0.3)),
  door('y', 383, 391, 598, F2),
  // the south side
  ...[445.5, 521, 575].map((c) => door('y', FACE.s2, 391, c, F2, 1.35, 2.25)), ...[411.5, 425.5, 470, 483, 496, 542, 555].map((c) => win('y', FACE.s2, 391, c, F2, 1.45, 2.3, 0.3)),
  door('x', 432, 439, 404, F2), door('x', 432, 439, 457, F2), door('x', 452, 458, 405, F2), door('x', 508, 514, 405, F2), door('x', 528, 536, 455, F2), door('x', 561, 569, 404, F2), door('x', 581, 588, 422, F2), door('y', 473, 480, 476.6, F2, 1.15, 2.15),
];
