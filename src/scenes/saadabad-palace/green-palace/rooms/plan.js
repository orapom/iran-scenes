// The Green Palace's rooms: their solved plan, in the building's frame (../plan.js) but with y = 0 at the main floor, F metres above the paving.
// How it was measured (places/saadabad-palace/NOTES.md#green-palace-rooms): eleven photographs solved together (green-palace-099, 111, 119, 130, 158,
// 182 for the entrance hall, 121, 145, 150, 154, 194 for the mirror hall), 1-4 px rms; the scale comes from the lattice over the door, whose size is
// known from outside, and the main floor from the loggias' (the same level). Lengths along the axis are +-0.35 m, widths and heights +-0.1 m.
import { F as FLOOR } from './level.js';
export const F = FLOOR;
export const HALL = { x: 2.08, y: -1.75, z0: 5.1, z1: 11.3, corn: 4.64, ceil: 5.69, in: 0.6 };             // the entrance hall's well: half width, floor, columns' line, front wall
export const ST = { n: 10, nose: 5.32, t: 0.33, rise: 0.175, carpet: [0.46, 1.53], edge: 1.66, rail: 1.86 };  // ten risers (099) up to the columns
export const COL = { x: 1.8, pair: 0.13, r: 0.108, h: 2.42 };
export const LAND = { z0: 2.15, z1: 4.75, ceil: 3.95 };                                                   // the landing behind the columns; its ceiling is not seen in any photo (D)
export const DOOR = { w: 1.46, h: 2.92, z0: 1.55, z1: 2.15 };                                             // from the landing into the mirror hall
export const LOW_DOOR = { c: 9.48, w: 1.4, h: 1.72 };                                                     // beside the stair's foot, south-west: to the lower floor (113)
export const LAND_DOOR = { c: 3.3, w: 1.35, h: 2.9 };                                                     // at both ends of the landing (195, 199): closed until the rooms behind them are built
export const MIR = { x0: -3.5, x1: 3.5, z0: -10.2, z1: 1.55, corn: 4.62, spring: 4.9, crown: 6.72, mid: -4.3, groin: 3.6 };
export const SIDE_DOORS = { a: -0.4, b: -8.28, w: 1.3, h: 2.95 };
export const NICHE = { half: 1.95, spring: 3.7, crown: 5.15, deep: 1.0 };                                 // the great window's recess, behind its curtains
export const HEARTH_Z = -4.3;
export const LAMP = [0, 4.0, -4.3], HALL_LAMP = [0, 4.0, 7.9];
export const BOX = { hall: [-HALL.x, HALL.x, LAND.z0, HALL.z1], mirror: [MIR.x0, MIR.x1, MIR.z0, MIR.z1] };
// [what, x, z, turn, half width, half depth]: the furniture of the mirror hall (145, 154, 157, 037), also what stops the walker
const P = Math.PI;
export const MIRROR_PIECES = [
  ['sofa', 0, -8.55, 0, 1.0, 0.42], ['low', 0, -7.35, 0, 0.7, 0.36],
  ...[-1, 1].flatMap((s) => [['chair', s * 2.15, -7.75, -s * 0.95, 0.38, 0.38], ['chair', s * 2.35, -6.35, -s * 1.3, 0.38, 0.38], ['chair', s * 2.3, -4.55, -s * 1.42, 0.38, 0.38],
    ['corner', s * 2.75, -9.93, 0, 0.55, 0.26], ['commode', s * 3.2, -2.05, -s * P / 2, 0.75, 0.3], ['tripod', s * 2.45, -7.05, 0, 0.3, 0.3]]),
  ['bust', -1.95, -9.05, 0.25, 0.35, 0.35], ['jar', 1.62, -9.0, 0, 0.25, 0.25],
];
export const MIRROR_OPEN = true;                                                                          // the mirror hall's leaves stand open once it is built
// The reception room, in the south-west front corner. Solved in pass 8 from six more photographs (green-palace-104, 106, 159, 197, 199, white-palace-030): 2.4-5.6 px rms on 800-1600 px. Its five windows
// were left free and came out within 0.1 m of where the outside puts them (../plan.js WING_WIN, BAY_WIN, SIDE_WIN), the door to the landing where the entrance hall has it.
export const REC = { x0: 2.95, x1: 15.06, z0: 2.16, z1: 9.16, corn: 5.1, cove: 5.52, ceil: 6.15, in: 0.98, dado: 0.98 };
export const REC_WIN = { side: [3.84, 7.62], front: [4.61, 9.1, 12.68], half: 1.0, sill: 0.81, top: 3.75, pel: 1.2, head: 4.19, tail: 2.69 };
export const REC_DOORS = { inner: [5.5, 12.82], w: 1.5, h: 2.95 };                                        // in the inner wall: shut, the rooms behind them are not built
export const REC_LAMP = [9.0, 4.15, 5.66];
export const RECEPTION_OPEN = true;
export const REC_PIECES = [
  ['redTable', 9.5, 5.62, 0, 0.64, 0.36], ['whiteTable', 11.0, 5.42, 0, 0.6, 0.34], ['sofa', 11.4, 3.65, 0, 0.95, 0.42], ['sofa', 10.75, 7.5, P, 0.95, 0.42], ['settee', 8.9, 3.5, 0, 0.78, 0.4],
  ['arm', 9.15, 7.75, P, 0.34, 0.36], ['arm', 8.15, 7.7, P, 0.34, 0.36], ['blue', 12.95, 4.75, -P / 2, 0.36, 0.36], ['blue', 12.8, 6.45, -P / 2 - 0.12, 0.36, 0.36], ['drum', 10.2, 3.7, 0, 0.25, 0.25], ['drum', 9.72, 7.85, 0, 0.25, 0.25], ['drum', 12.72, 3.4, 0, 0.25, 0.25],
  ['vitrine', 14.8, 5.73, -P / 2, 0.6, 0.24], ['desk', 14.45, 2.95, -P / 2, 0.68, 0.5], ['piano', 13.55, 7.75, -P / 2 - 0.35, 0.8, 1.0], ['blackVase', 10.2, 2.43, 0, 0.7, 0.3], ['blackClock', 10.9, 8.9, P, 0.7, 0.3], ['portrait', 6.9, 9.04, P, 0.97, 0.12],
];
// The khatam room, south-west of the mirror hall. Solved in pass 9b from four photographs (green-palace-051, 096, 100, 160; 3.8-10.7 px rms on 720-2197 px), its garden and entrance walls held between the
// loggia's back wall (../plan.js LOG.z) and the reception room. Seen from inside: the garden window's wall at z0, the two side windows at x1, the mirror hall's door at x0, fireplace and door at z1.
export const KH = { x0: 4.32, x1: 9.44, z0: -5.65, z1: 1.82, dado: 0.93, corn: 4.4, ceil: 5.72, in: 0.62, pel: 0.93, head: 3.87, tail: 2.51, p0: 0.98, p1: 4.28, lamp: [6.88, 3.2, -1.92] };
export const KH_WIN = { garden: 6.89, side: [-3.64, -0.6], half: 0.68, top: 3.5 }, KH_NICHE = 8.27, KH_DOOR = { c: 5.17, w: 1.2, h: 2.95 }, KH_HEARTH = 6.62;
export const KH_PANELS = { garden: [[4.54, 5.92], [7.91, 9.32]], side: [[-5.44, -4.75], [-2.69, -1.62], [0.41, 1.64]], hall: [[-2.47, -1.5], [-4.59, -2.69], [-5.52, -4.75]], hearth: [5.98, 7.36] };
// The mirror bedroom, in the north-east front corner, and the small dark-papered room between it and the landing. Solved in pass 9 from the all-round panorama green-palace-031 (its four corners alone give
// the plan; 1.7 px rms on 1960) with 047, 053, 065, 166, 167: its two front windows are the outside's at x -9.1 and -12.68; it is as deep as the reception room. The bed stands before a bay of three lights in
// the north-east side, which no photo shows from outside (../plan.js BAY_NE). The small room: the door between them, and green-palace-200 (heading and angle of view known).
export const BD = { x0: -15.07, x1: -7.6, z0: 2.22, z1: 9.12, dado: 1.09, corn: 5.53, ceil: 6.55, in: 0.62, axis: 5.67, lamp: [-11.33, 3.35, 5.67] };
export const BD_WIN = { c: [-9.1, -12.68], w: 2.1, sill: 0.81, spring: 3.72, top: 4.12, deep: 0.92, gw: 1.86, gtop: 3.62, gspring: 3.45 };
export const BD_NICHE = { z0: 4.16, z1: 7.18, spring: 4.72, top: 5.34, mid: 1.57, crown: 3.85, shoulder: 3.62, side: 0.72, x: [-15.07, -15.55, -16.42] };   // its jambs, arch; the middle window; where jambs end and where the middle light stands
export const BD_DOOR = { c: 5.74, w: 1.35, h: 2.66 }, BD_SHUT = { c: -12.54, w: 1.62, h: 3.16 }, BD_HEARTH = -10.55;                                       // the way in; the big white door beside the fireplace, shut; the fireplace
export const SM = { x0: -7.3, x1: -2.95, z0: 2.16, z1: 6.79, dado: 0.93, paper: 4.87, corn: 5.0, ceil: 5.6, lamp: [-5.1, 3.55, 4.4] }, BATH = { c: -4.43, w: 0.92, h: 2.5, step: 0.18 };
export const BEDROOM_OPEN = true;
// The dining room, the khatam room's twin on the other side of the mirror hall: green-palace-192 looks down it to the garden window (its walls, dado, cornice and panels fall on the khatam room's measures), 134 shows
// the opposite end with its two built-in cabinets (scaled by the room's width). Its door is the mirror hall's north-east front one.
export const DN = { x0: -9.44, x1: -4.32, z0: -5.65, z1: 1.82, dado: 1.02, corn: 4.3, ceil: 5.4, in: 0.62, pel: 0.95, head: 4.02, p0: 1.05, p1: 3.95, lamp: [-6.88, 2.95, -2.3] };
export const DN_WIN = { garden: -6.89, side: [-4.05, -1.05], half: 0.68, top: 3.5 }, DN_CAB = 1.4;
export const DN_PIECES = [['table', -6.88, -1.62, 0, 0.6, 1.07], ...[-1, 1].flatMap((s) => [-2.05, -1.2].map((z) => ['chair', -6.88 + s * 0.86, z, -s * Math.PI / 2, 0.25, 0.28])), ['chair', -6.88, -3.1, 0, 0.25, 0.28], ['chair', -6.88, -0.12, Math.PI, 0.25, 0.28], ['console', -8.6, -5.4, 0, 0.58, 0.28], ['console', -5.18, -5.4, 0, 0.58, 0.28], ['bust', -4.62, -3.5, -Math.PI / 2, 0.42, 0.24]];
export const DINING_OPEN = true;
const Q = Math.PI / 2;
export const BD_PIECES = [
  ['bed', -13.72, 5.67, Q, 0.84, 1.12], ['night', -14.72, 6.86, Q, 0.23, 0.2], ['night', -14.72, 4.48, Q, 0.23, 0.2], ['commode', -14.72, 8.12, Q, 0.88, 0.32], ['gueridon', -14.62, 3.05, 0, 0.26, 0.26],
  ['cabinet', -10.93, 8.78, Math.PI, 0.68, 0.32], ['oval', -12.0, 8.5, Math.PI + 0.12, 0.31, 0.32], ['oval', -9.85, 8.5, Math.PI - 0.1, 0.31, 0.32], ['writing', -8.45, 8.62, Math.PI + 0.35, 0.52, 0.3],
  ['oval', -10.05, 3.35, 0.3, 0.31, 0.32], ['twotier', -9.3, 3.0, 0, 0.25, 0.25], ['settee', -8.42, 3.3, -0.62, 0.86, 0.4], ['oval', -8.05, 4.5, -Q, 0.31, 0.32], ['red', -9.25, 4.75, 0.35, 0.62, 0.42],
];
export const SM_PIECES = [['breakfront', -5.45, 2.44, 0, 1.0, 0.26], ['vitrine', -3.22, 5.6, -Q, 0.64, 0.22], ['blackchair', -3.95, 2.52, -0.35, 0.33, 0.33]];
export const KHATAM_OPEN = true;                                                                         // its door to the mirror hall stands open
// [what, x, z, turn, half width, half depth]: arranged as in 051; the low table as in 100, the shaped table by the fireplace as in 100
export const KH_PIECES = [
  ['desk', 6.68, -3.72, 0, 0.78, 0.46], ['fan', 6.62, -4.6, 0, 0.26, 0.26], ['trestle', 4.92, -3.35, P / 2 + 0.04, 0.75, 0.3], ['low', 5.75, -2.02, 0.05, 0.54, 0.33], ['oct', 6.9, -1.68, 0.2, 0.36, 0.36], ['arm', 7.68, -1.62, -1.0, 0.3, 0.3],
  ['phono', 8.42, -4.3, -0.25, 0.34, 0.25], ['stand', 8.28, -5.2, 0.12, 0.28, 0.28], ['corner', 4.86, -5.12, 0.785, 0.46, 0.24], ['corner', 9.0, -5.2, -0.785, 0.46, 0.24], ['cabinet', 9.17, -2.14, -P / 2, 0.54, 0.24], ['vase', 9.12, 1.02, 0, 0.22, 0.22], ['big', 6.75, 0.62, 0, 0.74, 0.47], ['clockTable', 4.72, -1.95, P / 2, 0.34, 0.25],
];
