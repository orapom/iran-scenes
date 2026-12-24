// The tall plain saloon: the L90: a high short boot, big upright windows, grey bumpers' tops, lamps cut straight under the bonnet's edge, tall red and amber lamps on the back
// corners, plate in the bumper. After photographs from the corners (SOURCES.md, l90-*); 4.25 x 1.74 x 1.53 m, wheels 2.63 m apart.
import { MAT, rect, round } from './model.js';
import { arch, band, cabin, house, inside, plate, shell, wipers } from './body.js';
import { one } from './show.js';

export const meta = {
  id: 'shared/car-l90', name: { fa: 'سواری ال ۹۰', en: 'Tall plain saloon' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 2.0, d: 4.25, h: 1.54 }, sources: ['src/lib/cars/SOURCES.md, rows l90-*'], budget: { tris: 36000 },
};
export const spec = { l: 4.25, w: 1.74, h: 1.53, wheelbase: 2.63, track: 0.74, lamp: [0.62, 0.72], tail: [0.76, 0.85] };
const F = 2.125, B = -2.125, A = [1.34, -1.29], R = 0.305;
export function model(m) {
  const { q } = m;
  shell(m, { z: [B, F], w: 0.862, r: 0.05, sq: [5.5, 7.5], bow: [0.15, 0.07], crown: 0.035, taper: [0.08, 0.07], low: [[-2.1, 0.3], [-1.6, 0.24], [-1.1, 0.22], [1.15, 0.22], [2.1, 0.22]],
    top: [[-2.12, 1.05], [-2.0, 1.085], [-1.6, 1.075], [-0.9, 1.03], [0.6, 0.99], [1.05, 0.965], [1.5, 0.905], [1.9, 0.83], [2.12, 0.775]],
    side: [[0.2, 0.05], [0.32, 0.01], [0.5, 0], [0.72, 0.0], [0.85, 0.012], [1.08, 0.045]], front: [[0.2, 0.09], [0.32, 0.01], [0.5, 0], [0.58, 0.01], [0.64, 0.06], [0.8, 0.1]], rear: [[0.25, 0.1], [0.36, 0.015], [0.52, 0], [0.64, 0.0], [0.67, 0.045], [0.85, 0.045], [1.08, 0.055]] });
  if (q > 1) m.cut('top', rect(-1, -1.5, 0.68, 0.76), null, { face: 0.6 });
  house(m, { y: [0.96, 1.49], f: [1.16, 0.38], b: [-1.8, -1.0], x: [0.8, 0.63], sq: [5.5, 5.5], r: 0.055, crown: 0.03, bow: [0.08, 0.06], arc: [0.045, 0.05] });
  // grey tops of the bumpers, reaching round to the wheels; strip on the doors
  band(m, 'front', 0.47, 0.625, 1.62, MAT.black, 0.008); band(m, 'rear', 0.5, 0.655, -1.6, MAT.black, 0.008); if (q) m.cut('side', rect(-0.9, 0.5, 0.95, 0.575, 0.01), MAT.black, { inset: -0.012, on: [MAT.paint] });
  arch(m, A[0], 0.35); arch(m, A[1], 0.345);
  m.cut('front', round([[0.4, 0.65], [0.84, 0.645], [0.86, 0.8], [0.72, 0.825], [0.4, 0.765]], [0.01, 0.02, 0.05, 0.06, 0.01]), MAT.headOne, { inset: q > 1 ? 0.006 : 0, wall: MAT.gap, face: 0.03, min: 1.66 }); if (q) m.cut('front', [[0.76, 0.64], [0.9, 0.64], [0.9, 0.83], [0.76, 0.83]], MAT.amber, { on: [MAT.headOne], face: 0.02, min: 1.66 });
  m.cut('front', round([[-0.2, 0.64], [0.37, 0.645], [0.385, 0.755], [-0.2, 0.768]], 0.01), MAT.grille, { inset: 0.022, wall: MAT.gap, lo: 1.6 }); if (q > 1) for (const y of [0.665, 0.697, 0.729]) m.box([0, y, 2.035], [0.7, 0.012, 0.02], MAT.black, { tilt: -0.3 });
  if (q) { m.cut('front', round([[-0.2, 0.3], [0.38, 0.3], [0.44, 0.41], [-0.2, 0.41]], 0.02), MAT.grille, { inset: 0.03, wall: MAT.gap, face: 0.1, on: [MAT.paint] }); m.cut('front', rect(0.56, 0.31, 0.67, 0.41, 0.045), MAT.lens, { inset: 0.01, wall: MAT.gap, face: 0.05 }); }
  // the tall lamps at the back
  m.cut('rear', round([[0.57, 0.67], [0.9, 0.67], [0.9, 1.02], [0.68, 1.02]], [0.01, 0.01, 0.02, 0.04]), MAT.tail, { face: 0.02, max: -1.83, inset: q > 1 ? 0.003 : 0, wall: MAT.gap }); if (q) { m.cut('rear', [[0.5, 0.76], [0.9, 0.76], [0.9, 0.83], [0.5, 0.83]], MAT.amber, { on: [MAT.tail], face: 0.02 }); m.cut('rear', [[0.5, 0.715], [0.9, 0.715], [0.9, 0.76], [0.5, 0.76]], MAT.reverse, { on: [MAT.tail], face: 0.02 }); }
  if (q) m.cut('rear', round([[-0.2, 0.36], [0.3, 0.36], [0.3, 0.5], [-0.2, 0.5]], 0.02), MAT.paint2, { inset: 0.02, on: [MAT.paint], hi: -1.6 });
  m.crease([[0, 0.4], [0.4, 0.4], [0.9, 0.42]], 0.3, 0.06, 'rear'); cabin(m, { front: [[-0.9, 1.025], [0.73, 1.01], [0.585, 1.42], [-0.9, 1.435]], fr: 0.05, back: [[-0.9, 1.11], [0.68, 1.11], [0.575, 1.42], [-0.9, 1.435]], br: 0.05, bmin: -1.92, cowl: [[-0.1, 1.15], [0.72, 1.07]],
    side: [[[0.84, 1.0], [-0.03, 1.0], [-0.055, 1.42], [0.22, 1.415], [0.33, 1.37]], [[-0.11, 1.0], [-0.93, 1.03], [-0.98, 1.09], [-0.86, 1.38], [-0.7, 1.42], [-0.13, 1.425]]], sr: [[0.03, 0.02, 0.02, 0.05, 0.05], [0.02, 0.05, 0.05, 0.06, 0.05, 0.02]],
    doors: [[[-0.08, 1.455], [0.24, 1.45], [0.38, 1.4], [0.94, 0.98], [0.96, 0.88], [0.93, 0.29]], [[-0.08, 1.455], [-0.07, 1.0], [-0.07, 0.29]], [[-0.09, 1.46], [-0.72, 1.455], [-0.9, 1.41], [-1.05, 1.1], [-1.04, 0.85], [-0.9, 0.56], [-0.82, 0.29]]], sill: 0.288, bonnet: [[1.05, 0.93], [1.5, 0.875], [1.85, 0.815]], nose: [[-0.1, 0.785], [0.4, 0.785], [0.72, 0.84]], lid: [[-0.1, 0.665], [0.555, 0.665], [0.665, 1.02], [0.68, 1.06]], lidTop: [[0.68, -1.75], [0.67, -2.1]],
    handles: [[0.08, 0.88, { l: 0.12, h: 0.045 }], [-0.85, 0.895, { l: 0.12, h: 0.045 }]], cap: [-1.58, 0.92], wink: [1.05, 0.79], mirror: [0.79, 1.08, 0.72, { w: 0.18, h: 0.13, d: 0.09 }], wheels: { x: 0.815, r: R, w: 0.185, at: A } });
  m.mirror(); inside(m, { w: 0.66, rows: [-0.02, -0.82], dash: [0.68, 1.0], back: 1.06, seat: 0.58 }); plate(m, 'front', 0.46); plate(m, 'rear', 0.43);
  wipers(m, [[0.1, 1.035, 0.68, 1.04], [-0.52, 1.035, 0.04, 1.04]]); if (q > 1) m.tube([[0, 1.515, 0.24], [0, 1.64, 0.02]], 0.004, MAT.rubber, 4); return m;
}
export const build = () => one('l90', { paint: 'silver' });
