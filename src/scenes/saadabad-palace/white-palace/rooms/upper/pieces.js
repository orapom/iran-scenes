// Where the furniture of the first floor's rooms stands: [what, x, z, turn, half size along x, along z]; read by the rooms, which draw it, and by ../../interior.js, which keeps
// the walker off it. The upper hall from 170 and 126 through the solved cameras (+-0.3 m by the walls, +-0.5 m on the carpet).
import { UP as R, AX, FAM as F, CER as C, DIN as D, RST as Q, QBR as N } from '../plan.js';
import { ZC } from '../../plan.js';
const Pi = Math.PI, E = Pi / 2, W = -Pi / 2, both = (f) => [-1, 1].flatMap((k) => f(k));       // k = +1: the south side
export const HALL_PIECES = [
  ['centre', AX, ZC, 0, 0.78, 0.78], ...both((k) => [
    ['settee', AX + 0.7, ZC + k * 2.75, k > 0 ? Pi : 0, 1.05, 0.45], ['tub', AX - 1.75, ZC + k * 2.5, (k > 0 ? Pi : 0) + k * 0.75, 0.42, 0.42], ['pearl', AX + 3.05, ZC + k * 1.6, 0, 0.75, 0.4],
    ['small', AX - 4.55, ZC + k * 1.7, 0, 0.27, 0.27], ['side', AX - 5.1, ZC + k * 2.55, E, 0.28, 0.28],
    ['sec', R.x0, ZC + k * 4.66, E, 0.42, 0.36]]),
  ['elephant', R.x0, ZC, E, 0.46, 0.72], ...both((k) => [['case', AX + k * 2.62, R.z1, Pi, 0.67, 0.38], ['case', AX + k * 2.62, R.z0, 0, 0.67, 0.38], ['case', R.x1, ZC + k * 2.62, W, 0.38, 0.67]]),
];
// the family's hall, from 086, 089 and 172 (which differ in small things: the sofas, tables and chairs as in 172, the bookcase as in 086)
export const FAMILY_PIECES = [
  ['hearth', F.x1, F.hearth, W, 0.42, 1.36], ['sofa', -0.2, 9.5, W, 0.5, 1.12], ['sofa', -5.0, 9.4, E, 0.5, 1.12], ['low', -1.4, 9.35, E, 0.36, 0.64], ['low', -3.75, 9.25, E, 0.36, 0.64], ['arm', -0.95, 12.0, Pi + 0.55, 0.45, 0.45], ['arm', -4.25, 12.05, Pi - 0.55, 0.45, 0.45],
  ['slip', -1.2, 6.75, -0.75, 0.34, 0.42], ['slip', -3.8, 6.7, 0.75, 0.34, 0.42], ['chess', AX + 0.1, 5.9, 0, 0.42, 0.42], ['table', AX, 13.5, 0, 0.5, 0.5], ['vit', AX, F.z1 - 0.42, Pi, 0.68, 0.45], ['screen0', -0.15, 14.2, Pi - 0.2, 0.62, 0.22], ['screen1', -5.0, 14.2, Pi + 0.2, 0.62, 0.22],
  ['side', -0.3, 7.95, 0, 0.32, 0.32], ['side', -4.9, 7.85, 0, 0.32, 0.32], ['books', F.x0, 7.1, E, 0.56, 1.2], ['roll', F.x0 + 0.35, 9.3, E, 0.42, 0.7], ['roll', F.x1 - 0.35, 12.7, W, 0.42, 0.7], ['desk', F.x1, 6.3, W, 0.5, 0.7], ['chair', F.x1 - 0.95, 6.3, E, 0.3, 0.3],
];
// the ceremonies hall, from 018, 125 and 127: two russet groups by the inner walls, two in tapestry before the windows, rows of pale chairs along the west wall
export const CEREMONY_PIECES = [
  ['centre', 12.4, ZC, E, 0.42, 0.75], ...both((k) => [
    ['rsofa', 10.55, ZC + k * 6.0, k > 0 ? Pi : 0, 1.0, 0.45], ['rchair', 12.0, ZC + k * 4.7, W + k * 0.25, 0.42, 0.42], ['rchair', 8.95, ZC + k * 4.4, E - k * 0.3, 0.42, 0.42], ['rtable', 10.5, ZC + k * 4.75, 0, 0.55, 0.32],
    ['chest', 9.7, k > 0 ? C.z1 : C.z0, k > 0 ? Pi : 0, 0.75, 0.55], ['lamptable', C.doorC - 2.2, ZC + k * 7.85, 0, 0.3, 0.3], ['lamptable', C.doorC + 2.2, ZC + k * 7.85, 0, 0.3, 0.3], ['case', 17.7, k > 0 ? C.z1 : C.z0, k > 0 ? Pi : 0, 0.68, 0.45],
    ['osofa', 18.9, ZC + k * 4.7, W, 0.42, 0.8], ['otable', 17.4, ZC + k * 4.7, 0, 0.36, 0.62], ...[[-1.25, 0.15], [1.25, Pi - 0.15]].map(([d, t]) => ['ochair', 17.45, ZC + k * 4.7 + d, t, 0.32, 0.32]), ['ochair', 16.1, ZC + k * 5.2, E, 0.32, 0.32], ['ochair', 16.1, ZC + k * 4.2, E, 0.32, 0.32],
    ['vit', C.x1, ZC + k * 2.55, W, 0.38, 0.32], ['corner', C.x1, ZC + k * 7.4, W, 0.5, 0.62], ...[2.75, 3.4, 4.05, 4.7, 5.35, 6.0, 6.65].map((d) => ['pale', C.x0 + 0.36, ZC + k * d, E, 0.3, 0.3])]),
];
// the state dining hall, from 124, 162 and the walk-through (which agree): three laid tables on the axis, cloth ones on the bare parquet at both ends, consoles and showcases by
// turns between the north windows, chairs in rows under them and beside the marble shelf (its three have arms, 225), sofas before the east windows. The tables' half sizes take in their chairs.
const pier = (i) => (D.winN[i] + D.winN[i + 1]) / 2, NZ = D.z0 + 0.52;
export const DINING_PIECES = [
  ['red', 0.7, D.axis, 0, 1.45, 1.45], ['green', 6.0, D.axis, 0, 1.45, 1.45], ['storm', 11.0, D.axis, 0, 1.45, 1.45],
  ['china', -4.4, -18.2, 0, 1.3, 1.3], ['china', -4.75, -21.6, 0, 1.3, 1.3], ['silver', -3.95, -24.75, 0, 0.98, 0.98], ['cloth', 14.7, -23.9, 0, 0.98, 0.98], ['cloth', 14.7, -18.1, 0, 0.98, 0.98],
  ...[0, 1, 2, 3, 4, 5].map((i) => [i % 2 ? 'case' : 'console', pier(i), D.z0, 0, i % 2 ? 0.52 : 0.76, 0.46]), ['secretaire', pier(6), D.z0, 0, 0.46, 0.5],
  ...[0, 1, 2, 3, 4, 5].flatMap((i) => [-0.56, 0, 0.56].map((d) => ['chair', D.winN[i] + d, NZ + 0.1, 0, 0.27, 0.3])),
  ['shelf', D.x0, D.axis, E, 0.55, 1.52], ...[-17.95, -17.35, -16.75].map((z) => ['armchair', D.x0 + 0.45, z, E, 0.3, 0.3]), ...[-23.2, -23.8].map((z) => ['armchair', D.x0 + 0.45, z, E, 0.3, 0.3]),
  ['ledge', 1.2, D.z1, Pi, 0.9, 0.46], ['ledge', 9.2, D.z1, Pi, 0.9, 0.46], ['sofa', 6.3, D.z1 - 0.55, Pi, 1.12, 0.46], ['low', 6.3, D.z1 - 1.6, 0, 0.5, 0.27], ['sofa', D.x1 - 0.95, -22.58, W, 0.46, 1.12], ['sofa', D.x1 - 0.95, -19.5, W, 0.46, 1.12],
];
// the resting room, from 156, 164, 087 and 173 (which agree but for the ship model and the smaller chairs)
export const RESTING_PIECES = [
  ['bed', Q.x0, Q.bed, E, 0.62, 1.16], ['bedside', Q.x0 + 0.36, Q.bed - 1.6, 0, 0.27, 0.27], ['bedside', Q.x0 + 0.36, Q.bed + 1.62, 0, 0.27, 0.27], ['ebony', Q.x1, 8.55, W, 0.56, 0.98], ['tiger', -10.35, 10.7, 1.15, 0, 0],
  ['desk', -10.05, 13.75, 0, 0.66, 0.36], ['redchair', -10.05, 14.4, Pi, 0.3, 0.3], ['glass', -10.2, 8.05, 0, 0.62, 0.42], ['gilt', -9.1, 7.75, W + 0.5, 0.36, 0.36], ['gilt', -11.35, 7.75, E - 0.35, 0.36, 0.36],
  ['wing', -12.35, 7.95, 1.0, 0.42, 0.42], ['wing', -11.75, 13.55, 2.2, 0.42, 0.42], ['cup', -11.0, 13.0, 0, 0.27, 0.27], ['rider', Q.wins[0], Q.z1 - 0.62, Pi, 0.48, 0.26], ['writing', Q.x1, 13.75, W, 0.36, 0.5],
  ['light', Q.x0 + 0.38, Q.z1 - 0.42, 0, 0.24, 0.24], ['light', Q.x1 - 0.38, Q.z1 - 0.42, 0, 0.24, 0.24], ['shelves', -11.75, Q.z0, 0, 0.48, 0.42], ['horse', -12.8, Q.z0, 0, 0.42, 0.36], ['gilt', -10.55, Q.z0 + 0.5, 0, 0.36, 0.36],
];
// the queen's bedroom, from 151 and 174 (the sitting group and the skirted table as in 174; 072-074 show them moved about)
export const QUEEN_PIECES = [
  ['bed', N.x0, N.bed, E, 2.16, 1.0], ['night', N.x0, -19.85, E, 0.4, 0.3], ['night', N.x0, -22.4, E, 0.4, 0.3], ['teal', N.x0, -18.5, E, 0.52, 0.76], ['teal', N.x0, -24.2, E, 0.52, 0.76],
  ['sec', -12.78, N.z0, 0, 0.55, 0.42], ['bar', -9.83, N.z0, 0, 0.55, 0.42], ['skirt', -11.3, N.z0 + 0.95, Pi, 0.68, 0.42], ['pale', -11.3, N.z0 + 1.85, Pi, 0.32, 0.32], ['tall', N.x1, -24.45, W, 0.48, 0.5],
  ['case', N.x1, -22.9, W, 0.42, 0.62], ['recline', -9.0, -24.2, -0.9, 0.44, 0.44], ['sofa', N.x1 - 0.75, -20.5, W, 0.5, 1.05], ['low', -9.35, -20.6, E, 0.35, 0.6], ['arm', -9.3, -21.95, 0.2, 0.36, 0.36], ['arm', -9.3, -19.2, Pi - 0.35, 0.36, 0.36],
  ['desk', -13.0, -18.0, 0.0, 1.0, 0.5], ['cane', -13.0, -17.2, Pi, 0.34, 0.34], ['shelf', N.x1, -18.1, W, 0.36, 0.5],
];
