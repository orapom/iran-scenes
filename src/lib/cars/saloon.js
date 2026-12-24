// The long saloon: the 405's younger sister, the Pars: the same cabin, painted bumpers with a broad black band, long clear lamps drawn inwards to a point, two slats in the body's
// colour between them, plate in the lid between long red lamps. After photographs from the front corners and the back (SOURCES.md, saloon-*, pars-*); 4.41 x 1.70 x 1.41 m, wheels 2.67 m apart.
import { MAT, rect, round } from './model.js';
import { arch, band, cabin, house, inside, plate, shell, wipers } from './body.js';
import { A, B, CABIN, F, HOUSE, R } from './s405.js';
import { one } from './show.js';

export const meta = {
  id: 'shared/car-saloon', name: { fa: 'سواری پارس', en: 'Long saloon' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 1.95, d: 4.41, h: 1.42 }, sources: ['src/lib/cars/SOURCES.md, rows saloon-*, pars-*'], budget: { tris: 36000 },
};
export const spec = { l: 4.41, w: 1.7, h: 1.41, wheelbase: 2.67, track: 0.73, lamp: [0.6, 0.62], tail: [0.62, 0.69] };
export function model(m) {
  const { q } = m;
  shell(m, { z: [B, F], w: 0.845, r: 0.035, sq: [6, 8], bow: [0.13, 0.07], crown: 0.03, taper: [0.085, 0.06], low: [[-2.2, 0.28], [-1.7, 0.23], [-1.2, 0.2], [1.2, 0.2], [2.2, 0.2]],
    top: [[-2.2, 0.99], [-2.05, 0.985], [-1.6, 0.955], [-0.9, 0.915], [0.6, 0.88], [1.05, 0.865], [1.6, 0.8], [2.0, 0.705], [2.2, 0.655]],
    side: [[0.19, 0.05], [0.3, 0.01], [0.5, 0], [0.62, 0.0], [0.72, 0.012], [0.97, 0.045]], front: [[0.2, 0.09], [0.29, 0.015], [0.44, 0], [0.525, 0], [0.55, 0.05], [0.67, 0.11]], rear: [[0.25, 0.09], [0.36, 0.02], [0.48, 0], [0.585, 0], [0.61, 0.04], [0.8, 0.045], [1.0, 0.05]] });
  if (q > 1) m.cut('top', rect(-1, -1.45, 0.68, 0.8), null, { face: 0.6 }); house(m, HOUSE);
  band(m, 'front', 0.445, 0.53, 1.78, MAT.black, 0.018); band(m, 'rear', 0.49, 0.585, -1.63, MAT.black, 0.018); if (q > 1) { band(m, 'front', 0.514, 0.521, 1.78, MAT.chrome, 0.002, { on: [MAT.black] }); band(m, 'rear', 0.57, 0.577, -1.63, MAT.chrome, 0.002, { on: [MAT.black] }); }
  if (q) m.cut('side', rect(-0.86, 0.475, 0.97, 0.555, 0.008), MAT.black, { inset: -0.014, on: [MAT.paint] });
  arch(m, A[0], 0.335); arch(m, A[1], 0.325);
  m.cut('front', round([[0.27, 0.565], [0.4, 0.548], [0.86, 0.555], [0.86, 0.69], [0.62, 0.692], [0.44, 0.665], [0.29, 0.605]], [0.012, 0.03, 0.01, 0.02, 0.05, 0.05, 0.02]), MAT.head, { inset: q > 1 ? 0.008 : 0, wall: MAT.gap, face: 0.05, min: 1.8 }); if (q) m.cut('front', [[0.73, 0.55], [0.87, 0.55], [0.87, 0.7], [0.75, 0.7]], MAT.lens, { face: 0.03, on: [MAT.head], min: 1.8 });
  m.cut('front', round([[-0.2, 0.555], [0.235, 0.565], [0.3, 0.635], [-0.2, 0.648]], 0.01), MAT.gap, { inset: 0.045, wall: MAT.paint2, lo: 1.7 }); if (q) for (const [y, x] of [[0.582, 0.52], [0.615, 0.58]]) m.box([0, y, 2.125 - (y - 0.55) * 0.5], [x, 0.02, 0.06], MAT.paint, { tilt: -0.45 });
  if (q) { m.cut('front', round([[-0.2, 0.3], [0.4, 0.3], [0.47, 0.35], [0.45, 0.455], [-0.2, 0.455]], [0.02, 0.05, 0.05, 0.02, 0.01]), MAT.grille, { inset: 0.03, wall: MAT.gap, face: 0.1, on: [MAT.paint, MAT.black] }); m.cut('front', round([[0.54, 0.32], [0.74, 0.33], [0.74, 0.395], [0.55, 0.385]], 0.025), MAT.lens, { inset: 0.014, wall: MAT.gap, face: 0.1 }); }
  m.cut('rear', round([[0.38, 0.625], [0.86, 0.63], [0.86, 0.775], [0.42, 0.765]], [0.02, 0.01, 0.02, 0.03]), MAT.tail, { face: 0.06, max: -1.97, inset: q > 1 ? 0.003 : 0, wall: MAT.gap });
  if (q) { m.cut('rear', round([[-0.3, 0.64], [0.31, 0.64], [0.34, 0.815], [-0.3, 0.815]], 0.02), MAT.paint2, { inset: 0.025, on: [MAT.paint], hi: -1.6 }); m.box([0, 0.822, -2.155], [0.62, 0.025, 0.03], MAT.paint); }
  m.crease([[0, 0.4], [0.4, 0.4], [0.9, 0.42]], 0.3, 0.06, 'rear');
  cabin(m, { ...CABIN, nose: [[-0.1, 0.664], [0.3, 0.652], [0.46, 0.69], [0.68, 0.712]], bonnet: [[1.05, 0.84], [1.5, 0.77], [1.95, 0.69]], lid: [[-0.1, 0.612], [0.36, 0.612], [0.4, 0.79], [0.62, 0.8], [0.68, 0.97]], lidTop: [[0.68, -1.66], [0.67, -2.15]], black: { mirror: MAT.paint }, wheels: { x: 0.806, r: R, w: 0.18, at: A } });
  m.mirror(); inside(m, { w: 0.65, rows: [-0.02, -0.86], dash: [0.66, 0.88], back: 0.95, seat: 0.5 }); plate(m, 'front', 0.4); plate(m, 'rear', 0.725);
  wipers(m, [[0.1, 0.92, 0.66, 0.93], [-0.5, 0.92, 0.04, 0.93]]); if (q > 1) m.tube([[0, 1.4, 0.2], [0, 1.5, -0.02]], 0.004, MAT.rubber, 4); return m;
}
export const build = () => one('saloon', { paint: 'white' });
