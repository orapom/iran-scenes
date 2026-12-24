// The rounded saloon: the Samand, on the 405's floor but taller and softer: low clear lamps, two small slatted openings under a V in the bonnet, thin black strips, red and white
// lamps either side of the plate. Also Tehran's yellow taxi (taxi-modern.js). After photographs from the corners and the back (SOURCES.md, modern-*, samand-*); 4.50 x 1.72 x 1.46 m, wheels 2.67 m apart.
import { MAT, rect, round } from './model.js';
import { arch, band, cabin, house, inside, plate, shell, wipers } from './body.js';
import { one } from './show.js';

export const meta = {
  id: 'shared/car-modern', name: { fa: 'سواری سمند', en: 'Rounded saloon' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 1.98, d: 4.5, h: 1.47 }, sources: ['src/lib/cars/SOURCES.md, rows modern-*, samand-*'], budget: { tris: 36000 },
};
export const spec = { l: 4.5, w: 1.72, h: 1.46, wheelbase: 2.67, track: 0.74, lamp: [0.58, 0.63], tail: [0.62, 0.76] };
export const F = 2.25, B = -2.25, A = [1.41, -1.26], R = 0.3;
// the cabin the Samand shares with its successor (dena.js)
export const HOUSE = { y: [0.92, 1.43], f: [1.2, 0.3], b: [-1.86, -1.0], x: [0.79, 0.6], sq: [5, 5], r: 0.055, crown: 0.03, bow: [0.08, 0.06], arc: [0.035, 0.05] };
export const CABIN = {
  front: [[-0.9, 0.975], [0.71, 0.96], [0.55, 1.35], [-0.9, 1.365]], fr: 0.06, back: [[-0.9, 1.07], [0.65, 1.07], [0.54, 1.335], [-0.9, 1.355]], br: 0.06, bmin: -1.96,
  side: [[[0.87, 0.965], [-0.03, 0.97], [-0.07, 1.375], [0.12, 1.37], [0.27, 1.33]], [[-0.1, 0.97], [-1.1, 0.99], [-1.12, 1.03], [-0.88, 1.29], [-0.7, 1.35], [-0.14, 1.375]]], sr: [[0.03, 0.02, 0.02, 0.05, 0.08], [0.02, 0.03, 0.04, 0.07, 0.08, 0.02]], bar: -0.82, post: [-0.13, -0.04, 0.98, 1.37],
  doors: [[[0.34, 1.4], [1.0, 0.96], [1.04, 0.86], [1.0, 0.27]], [[-0.085, 1.42], [-0.06, 0.96], [-0.06, 0.27]], [[-0.84, 1.39], [-1.18, 1.04], [-1.16, 0.8], [-0.9, 0.47], [-0.84, 0.27]]], sill: 0.268, cowl: [[-0.1, 1.18], [0.72, 1.1]],
  handles: [[0.12, 0.855], [-0.86, 0.875]], cap: [-1.6, 0.87], wink: [1.14, 0.72], mirror: [0.77, 1.035, 0.77, { w: 0.18, h: 0.12 }],
};
export function model(m, aerial = true) {
  const { q } = m;
  shell(m, { z: [B, F], w: 0.855, r: 0.06, sq: [5.5, 7], bow: [0.17, 0.1], crown: 0.035, taper: [0.09, 0.07], low: [[-2.2, 0.27], [-1.7, 0.22], [-1.2, 0.19], [1.2, 0.19], [2.2, 0.2]],
    top: [[-2.25, 1.045], [-2.1, 1.05], [-1.5, 1.025], [-0.9, 0.985], [0.6, 0.955], [1.1, 0.93], [1.6, 0.86], [2.0, 0.765], [2.25, 0.695]],
    side: [[0.19, 0.06], [0.3, 0.015], [0.5, 0], [0.66, 0.0], [0.78, 0.014], [1.02, 0.055]], front: [[0.2, 0.09], [0.29, 0.02], [0.45, 0], [0.54, 0.008], [0.57, 0.05], [0.72, 0.11]], rear: [[0.24, 0.1], [0.34, 0.025], [0.5, 0], [0.6, 0.0], [0.64, 0.05], [0.85, 0.05], [1.02, 0.07]] });
  if (q > 1) m.cut('top', rect(-1, -1.45, 0.68, 0.8), null, { face: 0.6 }); house(m, HOUSE);
  band(m, 'front', 0.485, 0.53, 1.8, MAT.black, 0.012, { box: null }); band(m, 'rear', 0.545, 0.595, -1.66, MAT.black, 0.014); band(m, 'rear', 0.1, 0.33, -1.66, MAT.black, 0); if (q) m.cut('front', rect(-0.4, 0.475, 0.24, 0.54), MAT.paint, { on: [MAT.black], inset: 0 });
  if (q) m.cut('side', rect(-0.86, 0.5, 0.98, 0.55, 0.01), MAT.black, { inset: -0.012, on: [MAT.paint] });
  arch(m, A[0], 0.34); arch(m, A[1], 0.33);
  // lamps, the two openings, the V of the bonnet, the intake
  m.cut('front', round([[0.33, 0.58], [0.86, 0.58], [0.87, 0.725], [0.6, 0.72], [0.34, 0.69]], [0.02, 0.01, 0.03, 0.05, 0.02]), MAT.head, { inset: q > 1 ? 0.007 : 0, wall: MAT.gap, face: 0.04, min: 1.78 }); if (q) m.cut('front', [[0.3, 0.57], [0.375, 0.57], [0.36, 0.72], [0.3, 0.72]], MAT.amber, { on: [MAT.head], face: 0.05, min: 1.78 });
  m.cut('front', round([[0.09, 0.615], [0.29, 0.6], [0.31, 0.68], [0.05, 0.685]], 0.012), MAT.gap, { inset: 0.03, wall: MAT.paint2, lo: 1.7 }); if (q > 1) for (let i = 0; i < 8; i++) m.box([0.09 + i * 0.026, 0.645, 2.115], [0.008, 0.066, 0.02], MAT.paint, { tilt: -0.4 });
  if (q > 1) m.seam('front', [[0.33, 0.7], [0.3, 0.585], [0.13, 0.6], [0, 0.565]], 0.007, MAT.seam, { min: 1.75 });
  if (q) { m.cut('front', round([[-0.2, 0.27], [0.38, 0.27], [0.4, 0.38], [-0.2, 0.38]], 0.02), MAT.grille, { inset: 0.03, wall: MAT.gap, face: 0.1, on: [MAT.paint] }); m.cut('front', round([[0.5, 0.3], [0.76, 0.32], [0.76, 0.385], [0.5, 0.375]], 0.012), MAT.gap, { inset: 0.012, wall: MAT.gap, face: 0.1, on: [MAT.paint] }); }
  m.cut('rear', round([[0.31, 0.695], [0.87, 0.685], [0.87, 0.75], [0.78, 0.845], [0.31, 0.845]], [0.01, 0.01, 0.03, 0.05, 0.02]), MAT.tail, { face: 0.05, max: -1.95, inset: q > 1 ? 0.003 : 0, wall: MAT.gap });
  if (q) { m.cut('rear', [[0.54, 0.6], [0.9, 0.6], [0.9, 0.735], [0.54, 0.765]], MAT.reverse, { on: [MAT.tail], face: 0.05 }); m.seam('rear', [[0.525, 0.69], [0.525, 0.85]], 0.012, MAT.paint2, { on: [MAT.tail] }); m.cut('rear', round([[-0.3, 0.69], [0.295, 0.69], [0.295, 0.85], [-0.3, 0.85]], 0.012), MAT.paint2, { inset: 0.022, on: [MAT.paint], hi: -1.7 }); m.box([0, 0.865, -2.195], [0.62, 0.02, 0.03], MAT.paint); }
  m.crease([[-1.75, 0.8], [-1.1, 0.79], [1.0, 0.76], [1.9, 0.7]], 0.22, 0.05); m.crease([[0, 0.42], [0.4, 0.42], [0.9, 0.44]], 0.3, 0.06, 'rear'); cabin(m, { ...CABIN, bonnet: [[1.1, 0.905], [1.6, 0.83], [1.95, 0.75]], nose: [[0.33, 0.7], [0.6, 0.728], [0.78, 0.735]], lid: [[-0.1, 0.645], [0.52, 0.645], [0.52, 0.69]], lidTop: [[0.67, -1.68], [0.65, -2.2]], wheels: { x: 0.81, r: R, w: 0.185, style: 'cap', at: A } });
  if (q) m.seam('rear', [[0.52, 0.85], [0.64, 0.99]], 0.006, MAT.seam, { hi: -1.7 });
  m.mirror(); inside(m, { w: 0.66, rows: [0.0, -0.9], dash: [0.7, 0.94], back: 1.0, seat: 0.53 }); plate(m, 'front', 0.41); plate(m, 'rear', 0.77);
  wipers(m, [[0.12, 0.98, 0.67, 0.985], [-0.5, 0.98, 0.05, 0.985]]); if (q > 1 && aerial) m.tube([[0, 1.455, 0.24], [0, 1.58, 0.0]], 0.004, MAT.rubber, 4); return m;
}
export const build = () => one('modern', { paint: 'silver' });
