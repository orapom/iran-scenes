// The Green Palace's lower floor: its solved plan, in the building's frame but with y = 0 at the lower floor, LOW metres under the main floor (../plan.js: y = 0 there).
// How it was measured (places/saadabad-palace/NOTES.md#green-palace-lower-floor). Where the rooms lie follows from the walk-through film (green-palace-221 to 224 and the stills round them): from the
// south-west low door a stair runs towards the garden; at its foot the left-hand door opens on a lobby under the landing; right of the lobby lies the hall with the white columns, whose one window is the
// garden bay's; straight on the red dining hall, its two windows on the entrance front; from its near corner a red stair climbs to a second low door, opposite the first. The red hall was solved from
// green-palace-152, 215 and two stills (0.7-1.1 px rms, scale: the two windows' spacing outside); the columned hall was read off three stills and green-palace-211, scaled by the red hall's height.
import { HALL, LOW_DOOR } from '../plan.js';
export const LOW = -3.43, UP = HALL.y - LOW;                                                     // the lower floor under the main one; the entrance hall's floor above it
export const STEP = { n: 10, t: 0.28, rise: (HALL.y - LOW) / 10 };
export const DOORZ = LOW_DOOR.c, DW = LOW_DOOR.w, DH = LOW_DOOR.h;                                // the two low doors in the entrance hall
// the flame-stitch stair (113, 153, 221): the landing behind the door, ten risers towards the garden, the corridor with a door on each side
export const FL = { x0: 2.62, x1: 4.72, z1: 10.18, top: 8.72, foot: 8.72 - 9 * 0.28, c0: 2.9, c1: 4.46, z0: 2.75, arch: 8.16, ceil: 2.62, high: 3.52 };
export const LOB_DOOR = { c: 3.85, w: 1.24, h: 2.36, tall: 2.84 };                                            // from the corridor into the lobby, and from the lobby into the red hall, in one line
// the lobby and the columned hall
export const LB = { x: 2.6, z0: 0.35, z1: 5.95, ledge: 1.66, led: 0.92, arch: 2.2, vault: 3.36, spring: 2.78 };
export const CH = { x: 2.85, z0: -10.1, z1: -2.35, corn: 2.97, ceil: 3.1, cx: 1.62, cz: [-2.1, 0.1], r: 0.115, dado: 0.86, mir: 2.12, lamp: [0, 2.12, -5.0] };
export const CH_WIN = { in: 1.05, out: 1.28, sill: 0.98, top: 2.72 }, CH_DOOR = { c: -9.5, w: 0.86, h: 2.5 };   // the window between its two flat pillars; the two shut doors of the guest bedrooms
// the red dining hall, its red stair and the window beside it
export const RD = { x0: -14.76, x1: -3.3, z0: 3.07, z1: 8.21, corn: 3.0, ceil: 3.13, beam: [-9.3, -9.9], lamp: [-9.2, 2.1, 5.6] };
export const RD_WIN = { c: [-9.1, -12.68], w: 1.94, top: 2.83, sill: 0.85 }, RD_END = { c: 5.67, w: 1.48, in: 1.26, top: 2.75, itop: 2.62, sill: 0.85, breast: [4.53, 6.8], deep: 0.55 }, RD_TAP = [-12.6, -8.05];
export const RS = { x1: -2.62, foot: -2.62 - 9 * 0.28, x0: -6.95, z1: 10.18, zb: 11.7, bx: [-6.2, -3.35], win: -4.61, gap: [-6.85, -5.5] };
export const LOW_WIN = { v0: 0.18 - 2.08 - LOW, v1: 1.4 - 2.08 - LOW, w: 1.46 };                  // the basement windows of the outside, on this floor's scale: 1.53 to 2.75
export const LOWER_OPEN = true;
const P = Math.PI, Q = P / 2;
// [what, x, z, turn, half width, half depth]: also what stops the walker. The columned hall as in the film (32:32-32:42), the red hall as in green-palace-152
export const CH_PIECES = [
  ['sofa', 0, -8.72, 0, 0.72, 0.36], ['low', 0, -7.72, 0, 0.5, 0.27], ...[-1, 1].flatMap((s) => [['arm', s * 1.28, -7.95, -s * 1.25, 0.3, 0.3], ['arm', s * 1.24, -6.55, -s * 1.45, 0.3, 0.3], ['urn', s * 1.42, -9.6, 0, 0.24, 0.24], ['torchere', s * 2.3, -9.72, 0, 0.22, 0.22]]),
  ['bookcase', 2.52, -5.95, -Q, 0.95, 0.31], ['bronzeTable', 2.55, -8.35, -Q, 0.34, 0.26], ['side', 2.5, -7.4, -Q, 0.27, 0.29], ['side', 2.5, -3.95, -Q, 0.42, 0.29],
  ['hearth', -2.62, -5.6, Q, 0.82, 0.23], ['case', -2.55, -7.55, Q, 0.52, 0.24], ['case', -2.55, -3.75, Q, 0.46, 0.24],
];
const SEATS = 11, T0 = -13.1, T1 = -5.35, ST = (T1 - T0 - 0.75) / (SEATS - 1);
export const TABLE = { z: 5.62, half: 0.58, x0: T0, x1: T1, seats: SEATS, step: ST, first: T0 + 0.375 };
export const RD_PIECES = [
  ['commode', -14.46, 7.4, Q, 0.57, 0.28], ['commode', -14.46, 3.9, Q, 0.57, 0.28], ['secretaire', -10.88, 7.9, P, 0.62, 0.27], ['settee', -12.72, 7.86, P, 0.55, 0.3], ['settee', -12.5, 3.4, 0, 0.55, 0.3],
  ['halfround', -11.1, 3.33, 0, 0.55, 0.26], ['urnTable', -7.55, 7.93, P, 0.6, 0.26], ['settee', -5.9, 3.4, 0, 0.55, 0.3],
];
