// Where each piece of furniture stands in the entrance hall: read by furnish.js, which draws them, and by ../interior.js, which keeps
// the walker off them. From white-palace-014, 058, 085, 092, 094, 144 and 253 through their solved cameras (the middle group +-0.2 m, the
// corners +-0.4 m).
import { H } from './plan.js';
import { ZC } from '../plan.js';

const Pi = Math.PI, W = Pi / 2, E = -Pi / 2;      // turned to look east (+x), west (-x)
// [what, x, z, turn]: solid pieces, also read by ../interior.js for the walker (half sizes in metres)
export const PIECES = [
  ['sofa', H.x0 + 1.55, ZC, W, 0.4, 0.86], ['table', H.x0 + 3.65, ZC, W, 0.32, 0.68],
  ...[[4.1, 1.95, 0.25], [6.7, 2.05, 0.1], [4.1, -1.95, -0.25], [6.7, -2.05, -0.1]].map(([x, u, t]) => ['chair', H.x0 + x, ZC + u, (u > 0 ? Pi : 0) + t, 0.38, 0.38]),
  ...[[2.6, 1.8], [5.35, 2.1], [2.6, -1.8], [5.35, -2.1]].map(([x, u]) => ['side', H.x0 + x, ZC + u, 0, 0.3, 0.3]), ['tulip', H.x0 + 5.6, ZC + 2.95, 0, 0.26, 0.26],
  ['vase', H.x0 + 0.3, ZC + 1.7, 0, 0.2, 0.2], ['vase', H.x0 + 0.3, ZC - 1.7, 0, 0.2, 0.2], ['palm', H.x0 + 5.45, ZC - 4.1, 0, 0.42, 0.42],
  // south-west corner: the yellow sofas
  ['knole3', H.x0 + 0.72, H.z1 - 2.35, W, 0.48, 1.05], ['knole3', H.x0 + 2.4, H.z1 - 0.72, Pi, 1.05, 0.48], ['stand1', H.x0 + 0.42, H.z1 - 0.42, 0.8, 0.2, 0.2], ['round2', H.x0 + 1.95, H.z1 - 2.0, 0, 0.42, 0.42], ['wing', H.x0 + 2.9, H.z1 - 2.95, Pi + 0.9 + W, 0.45, 0.45],
  // north-west: the piano
  ['piano', H.x0 + 2.05, H.z0 + 1.95, -0.75 + W, 1.05, 1.05], ['stand2', H.x0 + 0.4, H.z0 + 0.4, 0.8, 0.2, 0.2],
  // north-east: the carved set in tapestry
  ['tapsofa', H.x1 - 2.3, H.z0 + 0.8, 0, 0.95, 0.42], ['tapchair', H.x1 - 0.95, H.z0 + 2.15, E, 0.4, 0.4], ['tapchair', H.x1 - 3.4, H.z0 + 2.4, W + 0.5, 0.4, 0.4], ['stand3', H.x1 - 0.42, H.z0 + 0.42, -0.8, 0.2, 0.2], ['round1', H.x1 - 2.1, H.z0 + 2.0, 0, 0.45, 0.45],
  // south-east: pale sofas, a winged pair
  ['pale3', H.x1 - 2.4, H.z1 - 0.72, Pi, 1.05, 0.48], ['pale3', H.x1 - 0.72, H.z1 - 2.35, E, 0.48, 1.05], ['stand2', H.x1 - 0.42, H.z1 - 0.42, -2.4, 0.2, 0.2], ['round2', H.x1 - 1.95, H.z1 - 2.0, 0, 0.42, 0.42], ['wing', H.x1 - 3.5, H.z1 - 2.7, W + 0.35, 0.45, 0.45], ['wing', H.x1 - 3.0, H.z1 - 3.35, W + 0.7, 0.45, 0.45],
  ['cab1', H.x1 - 0.02, ZC - 3.05, E, 0.22, 0.68], ['cab2', H.x1 - 0.02, ZC + 3.05, E, 0.22, 0.68],
];
