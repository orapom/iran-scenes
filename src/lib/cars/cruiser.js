// The big off-road estate of Iraq and Arabia (and of the Gulf coast of Iran): the Land Cruiser 200: tall and square, a bright three-bar grille between big lamps, bulging wings, bars
// on the roof. After photographs (SOURCES.md, cruiser-*); 4.95 x 1.97 x 1.91 m, wheels 2.85 m apart.
import { MAT, disc, rect, round } from './model.js';
import { arch, cabin, house, inside, plate, shell, slat, wipers } from './body.js';
import { one } from './show.js';

export const meta = {
  id: 'shared/car-cruiser', name: { fa: 'شاسی‌بلند بزرگ', en: 'Big off-road estate' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 2.3, d: 4.95, h: 1.93 }, sources: ['src/lib/cars/SOURCES.md, rows cruiser-*'], budget: { tris: 40000 },
};
export const spec = { l: 4.95, w: 1.97, h: 1.91, wheelbase: 2.85, track: 0.83, lamp: [0.74, 0.95], tail: [0.82, 1.03], solid: 1 }, paints = { white: 74, silver: 8, black: 9, beige: 6, grey: 3 };
const F = 2.475, B = -2.475, A = [1.53, -1.32], R = 0.395;
export function model(m) {
  const { q } = m;
  shell(m, { z: [B, F], w: 0.975, r: 0.06, sq: [6, 7], bow: [0.14, 0.05], crown: 0.04, taper: [0.08, 0.05], low: [[-2.45, 0.52], [-1.9, 0.42], [-1.3, 0.38], [1.4, 0.38], [2.45, 0.42]],
    top: [[-2.47, 1.24], [-0.9, 1.24], [0.8, 1.21], [1.3, 1.19], [1.9, 1.14], [2.3, 1.07], [2.47, 1.02]],
    side: [[0.38, 0.05], [0.5, 0.01], [0.7, 0], [0.95, 0.0], [1.08, 0.015], [1.24, 0.045]], front: [[0.4, 0.08], [0.5, 0.01], [0.68, 0], [0.76, 0.03], [1.06, 0.075]], rear: [[0.45, 0.08], [0.55, 0.01], [0.72, 0], [0.78, 0.045], [1.24, 0.06]] });
  if (q > 1) m.cut('top', rect(-1, -2.2, 0.78, 0.95), null, { face: 0.6 });
  house(m, { y: [1.17, 1.84], f: [1.3, 0.62], b: [-2.42, -2.2], x: [0.92, 0.72], sq: [5.5, 6.5], r: 0.06, crown: 0.035, bow: [0.08, 0.03], arc: [0.045, 0.04] }); arch(m, A[0], 0.46, { y: 0.4, foot: 0.47, lip: 0.05, out: 0.02 }); arch(m, A[1], 0.455, { y: 0.4, foot: 0.48, lip: 0.05, out: 0.02 });
  m.cut('front', round([[0.5, 0.86], [0.97, 0.86], [0.97, 1.03], [0.52, 1.03]], [0.03, 0.01, 0.05, 0.03]), MAT.head, { inset: q > 1 ? 0.008 : 0, wall: MAT.gap, face: 0.03, min: 2.0 }); m.cut('front', round([[-0.2, 0.82], [0.44, 0.83], [0.47, 1.015], [-0.2, 1.015]], 0.02), MAT.gap, { inset: 0.03, wall: MAT.chrome, lo: 2.0 }); if (q) for (const [y, x] of [[0.865, 0.43], [0.92, 0.44], [0.975, 0.45]]) slat(m, y, x, 0.036, 0.03, MAT.chrome, 0.018);
  if (q) { m.cut('front', round([[-0.2, 0.52], [0.5, 0.52], [0.55, 0.64], [-0.2, 0.64]], 0.03), MAT.grille, { inset: 0.04, wall: MAT.gap, face: 0.1, on: [MAT.paint] }); m.cut('front', disc(0.74, 0.62, 0.055, 14), MAT.lens, { inset: 0.012, wall: MAT.gap, face: 0.05 }); }
  m.cut('rear', round([[0.52, 0.94], [1, 0.92], [1, 1.15], [0.6, 1.15]], [0.02, 0.01, 0.02, 0.03]), MAT.tail, { face: 0.02, max: -2.2, inset: q > 1 ? 0.004 : 0, wall: MAT.gap }); if (q) { m.cut('rear', [[0.5, 0.94], [0.66, 0.94], [0.68, 1.02], [0.5, 1.02]], MAT.reverse, { on: [MAT.tail] }); m.cut('rear', round([[-0.3, 0.92], [0.36, 0.92], [0.36, 1.1], [-0.3, 1.1]], 0.02), MAT.paint2, { inset: 0.02, on: [MAT.paint], hi: -2.2 }); m.box([0, 1.115, -2.445], [1.04, 0.045, 0.035], MAT.chrome); m.cut('rear', rect(0.68, 0.66, 0.9, 0.7, 0.01), MAT.tail, { face: 0.03 }); }
  if (q) m.cut('side', rect(-0.8, 0.66, 1.0, 0.73, 0.02), MAT.paint2, { inset: -0.016, on: [MAT.paint] }); m.box([0.9, 0.42, 0.1], [0.16, 0.045, 1.75], MAT.grey);
  const side = [[[1.02, 1.245], [0.06, 1.245], [0.03, 1.745], [0.53, 1.74]], [[-0.02, 1.245], [-0.99, 1.25], [-0.98, 1.74], [-0.05, 1.75]], [[-1.1, 1.255], [-2.12, 1.28], [-2.02, 1.67], [-1.94, 1.715], [-1.09, 1.735]]];
  cabin(m, { front: [[-0.9, 1.25], [0.82, 1.235], [0.66, 1.73], [-0.9, 1.745]], fr: 0.06, back: [[-0.9, 1.29], [0.74, 1.29], [0.64, 1.7], [-0.9, 1.71]], br: 0.07, bmin: -2.6, bhi: -2.0, side, sr: [[0.03, 0.02, 0.02, 0.05], [0.02, 0.02, 0.04, 0.02], [0.02, 0.06, 0.05, 0.04, 0.02]], post: [-0.03, 0.055, 1.25, 1.745], rubber: 0.018,
    doors: [[[0.6, 1.79], [1.1, 1.23], [1.16, 1.1], [1.1, 0.45]], [[0.0, 1.8], [0.02, 1.24], [0.02, 0.45]], [[-1.04, 1.79], [-1.05, 1.2], [-1.05, 1.0], [-0.88, 0.7], [-0.82, 0.45]]], sill: 0.448, bonnet: [[1.2, 1.165], [1.9, 1.115], [2.15, 1.07]], nose: [[-0.1, 1.035], [0.48, 1.035], [0.55, 1.05], [0.86, 1.06]], lid: [[-0.1, 0.79], [0.62, 0.79], [0.63, 0.92]], cowl: [[-0.1, 1.42], [0.8, 1.3]],
    handles: [[0.2, 1.11, { l: 0.18 }], [-0.86, 1.115, { l: 0.18 }]], cap: [-1.7, 1.1], mirror: [0.9, 1.33, 0.92, { w: 0.22, h: 0.2, d: 0.12 }], black: { mirror: MAT.paint, handle: MAT.chrome }, wheels: { x: 0.95, r: R, w: 0.27, style: 'alloy', at: A } });
  if (q) { m.seam('rear', [[0.63, 1.18], [0.8, 1.26], [0.68, 1.78]], 0.006, MAT.seam, { hi: -2 }); m.tube([[0.66, 1.85, 0.3], [0.67, 1.905, 0.15], [0.67, 1.91, -0.8], [0.66, 1.9, -1.75], [0.65, 1.83, -1.95]], 0.017, MAT.silver, 6); }
  m.mirror(); inside(m, { w: 0.76, floor: 0.6, rows: [0.05, -0.85, -1.6], bench: [1, 2], dash: [0.92, 1.22], back: 1.32, seat: 0.88 }); plate(m, 'front', 0.7); plate(m, 'rear', 1.005);
  wipers(m, [[0.12, 1.26, 0.76, 1.265], [-0.56, 1.26, 0.04, 1.265]]); if (q > 1) m.box([0, 1.8, -2.3], [1.1, 0.03, 0.14], MAT.paint); return m;
}
export const build = () => one('cruiser', { paint: 'white' });
