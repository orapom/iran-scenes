// The small saloon seen most in Iran, the Pride: a short, narrow, upright body with grey plastic bumpers, a thin strip along the doors and an extra little window behind
// the back door. After photographs from three sides (SOURCES.md, small-*, pride-*); 3.94 x 1.61 x 1.46 m, wheels 2.35 m apart.
import { MAT, rect, round } from './model.js';
import { arch, cabin, house, inside, mudflap, pane, plate, shell, wipers } from './body.js';
import { one } from './show.js';

export const meta = {
  id: 'shared/car-small', name: { fa: 'سواری پراید', en: 'Small saloon' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 1.85, d: 3.94, h: 1.46 }, sources: ['src/lib/cars/SOURCES.md, rows small-*, pride-*'], budget: { tris: 32000 },
};
export const spec = { l: 3.94, w: 1.61, h: 1.46, wheelbase: 2.35, track: 0.7, lamp: [0.58, 0.66], share: 26 };
export const F = 1.97, B = -1.97, A = [1.25, -1.1], R = 0.275;
// The nose and the front doors: the little pickup (pickup151.js) has the same.
export const SHELL = { w: 0.795, r: 0.04, sq: [6.5, 9], bow: [0.1, 0.04], crown: 0.03, taper: [0.08, 0.055],
  side: [[0.2, 0.05], [0.33, 0.012], [0.5, 0.0], [0.62, 0.004], [0.8, 0.018], [0.98, 0.045]], front: [[0.2, 0.08], [0.3, 0.02], [0.52, 0.02], [0.56, 0.06], [0.74, 0.1]] };
export const TOPF = [[0.6, 0.9], [1.0, 0.885], [1.4, 0.84], [1.7, 0.785], [1.97, 0.72]];
export function nose(m) {
  const { q } = m;
  m.planes([[0, 1, 0, -0.235], [0, -1, 0, 0.535], [0, 0, 1, -1.58]], MAT.bumper, { inset: -0.026, on: [MAT.paint], tag: 2 }); if (q > 1) m.planes([[0, 1, 0, -0.455], [0, -1, 0, 0.461], [0, 0, 1, -1.58]], MAT.gap, { inset: 0.004, on: [MAT.bumper] });
  if (q) { m.cut('front', round([[-1, 0.275], [0.42, 0.275], [0.5, 0.33], [-1, 0.33]], 0.015), MAT.gap, { inset: 0.02, on: [MAT.bumper] }); m.cut('side', [[-2, 0.1], [2, 0.1], [2, 0.235], [-2, 0.235]], MAT.black, { on: [MAT.paint] }); }
  m.cut('front', round([[0.35, 0.585], [0.86, 0.575], [0.86, 0.71], [0.76, 0.745], [0.36, 0.735]], [0.04, 0.02, 0.05, 0.06, 0.05]), MAT.headOne, { inset: q > 1 ? 0.007 : 0, wall: MAT.gap, face: 0.06, min: 1.68 });
  m.cut('front', round([[-0.3, 0.588], [0.23, 0.588], [0.3, 0.705], [-0.3, 0.705]], 0.025), MAT.gap, { inset: 0.03, wall: MAT.paint2, lo: 1.4 }); if (q) for (const [y, x] of [[0.615, 0.5], [0.646, 0.54], [0.677, 0.575]]) m.box([0, y, 1.9 - (y - 0.6) * 0.3], [x, 0.012, 0.03], MAT.paint, { tilt: -0.3 });
}
export function model(m) {
  const { q } = m;
  shell(m, { ...SHELL, z: [B, F], low: [[-1.95, 0.32], [-1.5, 0.25], [-1.1, 0.2], [1.2, 0.2], [1.95, 0.22]], top: [[-1.97, 0.965], [-1.85, 0.975], [-1.3, 0.96], [-0.9, 0.93], ...TOPF], rear: [[0.25, 0.08], [0.35, 0.02], [0.56, 0.02], [0.6, 0.06], [0.95, 0.075]] });
  if (q > 1) m.cut('top', rect(-1, -1.28, 0.64, 0.78), null, { face: 0.6 });
  house(m, { y: [0.865, 1.425], f: [1.1, 0.35], b: [-1.5, -0.84], x: [0.75, 0.6], sq: [6, 7], r: 0.04, crown: 0.028, bow: [0.07, 0.04], arc: [0.03, 0.02] });
  m.planes([[0, 1, 0, -0.235], [0, -1, 0, 0.555], [0, 0, -1, -1.52]], MAT.bumper, { inset: -0.028, on: [MAT.paint], tag: 2 }); if (q > 1) m.planes([[0, 1, 0, -0.44], [0, -1, 0, 0.446], [0, 0, -1, -1.5]], MAT.gap, { inset: 0.004, on: [MAT.bumper] });
  if (q) m.cut('side', rect(-0.76, 0.495, 0.86, 0.54, 0.01), MAT.bumper, { inset: -0.01, on: [MAT.paint] });
  arch(m, A[0], 0.325); arch(m, A[1], 0.32); nose(m);
  // the back: broad lamps, the plate between them under a dark strip
  m.cut('rear', round([[0.4, 0.645], [0.85, 0.645], [0.85, 0.85], [0.43, 0.85]], 0.02), MAT.tail, { face: 0.06, max: -1.8, inset: q > 1 ? 0.004 : 0, wall: MAT.gap }); if (q) { m.cut('rear', rect(0.45, 0.665, 0.72, 0.705, 0.01), MAT.reverse, { on: [MAT.tail] }); m.cut('rear', round([[-0.5, 0.6], [0.35, 0.6], [0.37, 0.855], [-0.5, 0.855]], 0.02), MAT.paint2, { inset: 0.016, on: [MAT.paint], hi: -1.4 }); m.cut('rear', rect(-0.5, 0.79, 0.33, 0.83, 0.015), MAT.bumper, { inset: -0.016, on: [MAT.paint, MAT.paint2], hi: -1.4 }); }
  pane(m, 'side', round([[-0.93, 0.945], [-1.17, 0.95], [-0.89, 1.33], [-0.84, 1.345]], [0.02, 0.04, 0.03, 0.01]), { rubber: 0.02 });
  cabin(m, { front: [[-0.9, 0.945], [0.67, 0.93], [0.55, 1.375], [-0.9, 1.385]], fr: 0.04, back: [[-0.9, 1.0], [0.62, 1.0], [0.545, 1.365], [-0.9, 1.375]], br: 0.05, bmin: -1.6,
    side: [[[0.74, 0.925], [-0.045, 0.94], [-0.07, 1.36], [0.27, 1.355]], [[-0.13, 0.94], [-0.84, 0.95], [-0.75, 1.355], [-0.15, 1.36]]], sr: [[0.03, 0.02, 0.02, 0.05], 0.02], bar: -0.61, post: [-0.118, -0.066, 0.95, 1.36], rubber: 0.012, black: { post: MAT.rubber },
    doors: [[[0.33, 1.4], [0.84, 0.92], [0.88, 0.82], [0.86, 0.26]], [[-0.092, 1.4], [-0.09, 0.26]], [[-0.8, 1.4], [-0.89, 0.95], [-0.9, 0.62], [-0.74, 0.42], [-0.73, 0.26]]], sill: 0.262, bonnet: [[0.9, 0.865], [1.4, 0.815], [1.75, 0.75]], nose: [[-0.1, 0.742], [0.34, 0.75], [0.7, 0.768]], lid: [[-0.1, 0.572], [0.38, 0.572], [0.4, 0.93]], lidTop: [[0.4, -1.92], [0.61, -1.8], [0.62, -1.48]], cowl: [[-0.1, 1.06], [0.68, 1.0]],
    handles: [[0.05, 0.835], [-0.7, 0.85]], cap: [-1.36, 0.8], wink: [1.02, 0.675], mirror: [0.735, 0.985, 0.62, { w: 0.18 }], wheels: { x: 0.765, r: R, w: 0.165, at: A } });
  mudflap(m, 0.765, A[1] - 0.33, R); mudflap(m, 0.77, A[0] - 0.34, R);
  m.mirror(); inside(m, { w: 0.62, rows: [0.02, -0.66], dash: [0.62, 0.89], back: 0.98, seat: 0.53 }); plate(m, 'front', 0.44); plate(m, 'rear', 0.705);
  wipers(m, [[0.1, 0.955, 0.6, 0.965], [-0.45, 0.955, 0.05, 0.965]]); if (q > 1) m.tube([[0.05, 1.45, 0.25], [0.05, 1.62, 0.02]], 0.004, MAT.rubber, 4); return m;
}
export const build = () => one('small', { paint: 'silver' });
