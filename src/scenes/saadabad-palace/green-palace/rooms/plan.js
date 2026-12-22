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
export const LAMP = [0, 3.72, -4.3], HALL_LAMP = [0, 4.0, 7.9];
export const BOX = { hall: [-HALL.x, HALL.x, LAND.z0, HALL.z1], mirror: [MIR.x0, MIR.x1, MIR.z0, MIR.z1] };
// [what, x, z, turn, half width, half depth]: the furniture of the mirror hall (145, 154, 157, 037), also what stops the walker
const P = Math.PI;
export const MIRROR_PIECES = [
  ['sofa', 0, -8.55, 0, 1.0, 0.42], ['low', 0, -7.35, 0, 0.7, 0.36],
  ...[-1, 1].flatMap((s) => [['chair', s * 2.15, -7.75, -s * 0.95, 0.38, 0.38], ['chair', s * 2.35, -6.35, -s * 1.3, 0.38, 0.38], ['chair', s * 2.3, -4.55, -s * 1.42, 0.38, 0.38],
    ['corner', s * 2.75, -9.93, 0, 0.55, 0.26], ['commode', s * 3.2, -2.05, -s * P / 2, 0.75, 0.3], ['tripod', s * 2.45, -7.05, 0, 0.3, 0.3]]),
  ['bust', -1.95, -9.05, 0.25, 0.35, 0.35], ['jar', 1.62, -9.0, 0, 0.25, 0.25],
];
export const MIRROR_OPEN = false;                                                                         // the mirror hall's leaves stand open once it is built
