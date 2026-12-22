// Where the furniture of the four rooms round the hall stands: [what, x, z, turn, half size along x, along z]; read by the rooms, which draw it, and by
// ../interior.js, which keeps the walker off it. Read from the photographs through their solved cameras (+-0.3 m for what stands by a wall or window,
// +-0.6 m for loose chairs: they are moved about between one photograph and the next).
import { GMS, LOB, GREAT as G, RECEP as R, OFFICE as O, WAIT as A, AX, DOORS } from './plan.js';
const Pi = Math.PI, E = Pi / 2, W = -Pi / 2;          // looking along +x (east), -x (west)
export const GREAT_PIECES = [
  ['hearth', 9.9, G.z1, Pi, 1.1, 0.5],
  // the group under the western lamp
  ['sofa', 6.0, -22.6, 0, 1.0, 0.45], ['low', 6.0, -20.9, 0, 0.62, 0.34], ['wing', 4.2, -21.4, E - 0.2, 0.45, 0.45], ['wing', 7.9, -21.2, W + 0.15, 0.45, 0.45], ['wing', 5.1, -19.3, Pi + 0.25, 0.45, 0.45], ['stool', 7.0, -19.5, 0.2, 0.36, 0.28], ['stool', 7.5, -20.2, 0.9, 0.36, 0.3], ['small', 6.3, -19.0, 0, 0.25, 0.2],
  // the group under the eastern lamp, the flowered sofas before the windows
  ['round', 13.2, -21.6, 0, 0.45, 0.45], ['smooth', 11.8, -22.2, E, 0.45, 0.45], ['smooth', 12.0, -20.5, E + 0.6, 0.45, 0.45], ['smooth', 13.9, -20.1, Pi + 0.3, 0.45, 0.45], ['smooth', 13.0, -23.4, 0.1, 0.45, 0.45], ['flower', 15.2, -21.4, W, 0.5, 1.08], ['flower', 11.0, -24.9, 0, 1.08, 0.5],
  // by the fire
  ['cane', 11.9, -16.9, W + 0.35, 0.45, 0.45], ['cane', 11.7, -18.2, W - 0.3, 0.45, 0.45], ['small', 11.2, -17.5, 0.3, 0.26, 0.22], ['cane', 7.7, -17.4, E - 0.2, 0.45, 0.45],
  ['grand', 15.35, -16.95, W - 0.55, 0.95, 1.15],
  // along the windows and walls
  ['vit', G.x1, -17.96, W, 0.36, 0.36], ['vit', G.x1, -24.1, W, 0.36, 0.36], ['chest', G.x1, -21.04, W, 0.42, 0.6], ['lamptable', 16.6, -22.6, 0, 0.42, 0.42], ['lamptable', 16.6, -19.5, 0, 0.42, 0.42], ['lamptable', 16.45, -26.0, 0, 0.42, 0.42],
  ['redsofa', 6.8, -26.1, 0, 0.8, 0.35], ['red', 5.25, -26.15, 0, 0.33, 0.35], ['red', 8.3, -26.15, 0, 0.33, 0.35], ['red', 9.75, -26.15, 0, 0.33, 0.35], ['red', 3.8, -26.15, 0, 0.33, 0.35], ['chest', 11.24, G.z0, 0, 0.6, 0.42],
  ['chest', 5.5, G.z1, Pi, 0.6, 0.42], ['chest', 14.0, G.z1, Pi, 0.6, 0.42], ['chest', G.x0, -19.0, E, 0.42, 0.6], ['chest', G.x0, -22.9, E, 0.42, 0.6], ['jar', 2.5, -15.35, 0, 0.27, 0.27],
];
const cz = -25.3, seat = (i) => cz - 2.22 + (i * 4.44) / 8;      // the long table's middle; its nine chairs a side
export const RECEP_PIECES = [
  ['table', AX, cz, 0, 0.75, 2.62], ...Array.from({ length: 9 }, (_, i) => [['chair', AX - 0.87, seat(i), E, 0.25, 0.25], ['chair', AX + 0.87, seat(i), W, 0.25, 0.25]]).flat(),
  ['side1', R.x0, -25.9, E, 0.68, 1.3], ['side2', R.x1, -27.25, W, 0.52, 0.72], ['side3', R.x1, -22.55, W, 0.52, 0.85], ['tusks', AX, R.z0 + 0.5, 0, 0.8, 0.45], ['vit', AX - 1.48, R.z0 + 0.12, 0, 0.32, 0.3], ['vit', AX + 1.48, R.z0 + 0.12, 0, 0.32, 0.3], ['stand', AX - 2.95, R.z0 + 0.75, 0, 0.36, 0.3], ['stand', AX + 2.95, R.z0 + 0.75, 0, 0.36, 0.3],
];
const ox = (O.x0 + O.x1) / 2;
export const OFFICE_PIECES = [
  ['desk', ox, -24.75, 0, 1.0, 0.5], ['deskchair', ox, -25.75, 0, 0.35, 0.3], ['com', O.x0, -25.5, E, 0.52, 0.66], ['com', O.x1, -25.5, W, 0.52, 0.66], ['ltable', -14.35, -24.0, 0, 0.32, 0.32],
  ['green3', -14.35, -21.6, E, 0.45, 0.95], ['green', -13.2, -24.3, 0.35, 0.4, 0.4], ['green', -13.7, -19.3, E + 0.6, 0.4, 0.4], ['gtable', -12.75, -21.7, E, 0.4, 0.62], ['stool', -12.4, -18.7, 0.2, 0.32, 0.28], ['stool', -10.4, -18.5, -0.2, 0.32, 0.28], ['ltable', -14.6, -20.1, 0, 0.32, 0.32],
  ['beige2', -8.75, -22.7, W, 0.42, 0.66], ['beige', -9.35, -24.35, -0.5, 0.4, 0.4], ['beige', -9.0, -20.75, W - 0.45, 0.4, 0.4], ['wtable', -10.05, -22.7, E, 0.32, 0.56], ['pier', O.x1, -20.08, W, 0.42, 0.6], ['book', O.x0 + 0.9, O.z1, Pi, 0.62, 0.36], ['phone', -10.0, -24.7, 0, 0.2, 0.2], ['con', ox - 1.47, O.z0, 0, 0.4, 0.3], ['con', ox + 1.47, O.z0, 0, 0.4, 0.3],
];
const chairs = [[1.35, 13.55, 0.55], [1.85, 12.7, 0.85], [2.1, 11.75, 1.15], [1.95, 10.75, 1.45]];
export const WAIT_PIECES = [
  ['settee', AX, 14.25, Pi, 0.8, 0.35], ['oval', AX, 12.35, 0, 0.86, 0.42], ...chairs.flatMap(([d, z, t]) => [['arm', AX + d, z, Pi + t, 0.34, 0.34], ['arm', AX - d, z, Pi - t, 0.34, 0.34]]),
  ['roll', A.x1 - 0.42, 10.65, W, 0.4, 0.68], ['cab', A.x1, 13.35, W, 0.5, 0.75], ['cab', A.x0, 13.35, E, 0.5, 0.75], ['shelf', AX - 3.05, A.z1 - 0.26, Pi, 0.75, 0.28], ['shelf', AX + 3.05, A.z1 - 0.26, Pi, 0.75, 0.28], ['ped', AX - 1.52, A.z1 - 0.35, 0, 0.17, 0.17], ['ped', AX + 1.52, A.z1 - 0.35, 0, 0.17, 0.17], ['green', AX - 1.5, 14.4, 0, 0.27, 0.27], ['green', AX + 1.5, 14.4, 0, 0.27, 0.27], ['black', A.x0 + 0.35, 12.0, 0, 0.18, 0.18],
];
const sh = GMS.shelf;
export const GAMES_PIECES = [
  ['billiard', -11.0, 10.8, 0, 1.12, 1.98], ['shelf', GMS.x0, (sh[0] + sh[1]) / 2, E, 0.5, (sh[1] - sh[0]) / 2], ['blackcab', GMS.x0, 8.17, E, 0.55, 0.45], ['blackcab', GMS.x0, 13.95, E, 0.55, 0.45], ['drum', -12.85, 12.95, 0, 0.2, 0.2],
  ['globe', -12.72, 9.08, 0.4, 0.24, 0.24], ['xstool', -12.05, 8.05, E, 0.28, 0.36], ['tulip', -11.35, 7.35, 0, 0.32, 0.32], ['cues', -9.3, GMS.z0, 0, 0.36, 0.62], ['chess', -8.15, 8.25, 0.06, 0.55, 0.45],
];
export const LOBBY_PIECES = [['console', LOB.x0, -15.58, E, 0.62, 0.98]];
