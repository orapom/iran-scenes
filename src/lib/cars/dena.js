// The newer big saloon: the Dena: the Samand's cabin in a bright frame, a six-sided black front with the plate in its middle, lamps cut slantwise beside it, long dark red lamps
// round the back corners, alloy wheels. After photographs from every side (SOURCES.md, dena-*); 4.56 x 1.72 x 1.46 m, wheels 2.67 m apart.
import { MAT, rect, round } from './model.js';
import { arch, band, cabin, house, inside, plate, shell, wipers } from './body.js';
import { A, CABIN, HOUSE } from './modern.js';
import { one } from './show.js';

export const meta = {
  id: 'shared/car-dena', name: { fa: 'سواری دنا', en: 'Newer big saloon' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 1.98, d: 4.56, h: 1.47 }, sources: ['src/lib/cars/SOURCES.md, rows dena-*'], budget: { tris: 38000 },
};
export const spec = { l: 4.56, w: 1.72, h: 1.46, wheelbase: 2.67, track: 0.74, lamp: [0.62, 0.68], tail: [0.64, 0.8] };
const F = 2.28, B = -2.28, R = 0.31;
export function model(m) {
  const { q } = m;
  shell(m, { z: [B, F], w: 0.86, r: 0.05, sq: [5.5, 7], bow: [0.17, 0.12], crown: 0.035, taper: [0.09, 0.075], low: [[-2.25, 0.31], [-1.7, 0.24], [-1.2, 0.2], [1.2, 0.2], [2.2, 0.2]],
    top: [[-2.28, 1.07], [-2.15, 1.085], [-1.6, 1.04], [-0.9, 0.99], [0.6, 0.96], [1.1, 0.94], [1.6, 0.9], [2.0, 0.835], [2.28, 0.765]],
    side: [[0.19, 0.05], [0.3, 0.012], [0.5, 0], [0.7, 0.0], [0.78, 0.014], [1.02, 0.05]], front: [[0.2, 0.09], [0.29, 0.02], [0.45, 0], [0.56, 0.02], [0.78, 0.09]], rear: [[0.28, 0.13], [0.38, 0.03], [0.52, 0], [0.64, 0.0], [0.69, 0.045], [0.85, 0.055], [1.05, 0.05]] });
  if (q > 1) m.cut('top', rect(-1, -1.45, 0.68, 0.8), null, { face: 0.6 }); house(m, HOUSE); band(m, 'rear', 0.1, 0.33, -1.8, MAT.black, 0);
  arch(m, A[0], 0.35); arch(m, A[1], 0.34);
  m.cut('front', round([[0.4, 0.6], [0.72, 0.6], [0.88, 0.7], [0.88, 0.79], [0.5, 0.755]], [0.01, 0.05, 0.03, 0.02, 0.015]), MAT.headDark, { inset: q > 1 ? 0.008 : 0, wall: MAT.gap, face: 0.03, min: 1.7 });
  // the black front in two storeys, framed; the plate between them
  m.cut('front', round([[-0.2, 0.52], [0.36, 0.52], [0.42, 0.6], [0.43, 0.725], [-0.2, 0.735]], [0, 0.02, 0.02, 0.03, 0]), MAT.black, { inset: 0.018, wall: MAT.gap, lo: 1.7 }); m.cut('front', round([[-0.2, 0.28], [0.52, 0.28], [0.46, 0.39], [0.36, 0.53], [-0.2, 0.53]], [0, 0.03, 0.03, 0.02, 0]), MAT.black, { inset: 0.018, wall: MAT.gap, lo: 1.7, on: [MAT.paint] });
  if (q) { m.cut('front', round([[-0.2, 0.575], [0.34, 0.575], [0.385, 0.62], [0.385, 0.71], [-0.2, 0.718]], 0.015), MAT.grille, { on: [MAT.black], inset: 0.012 }); m.cut('front', round([[-0.2, 0.3], [0.44, 0.3], [0.39, 0.4], [-0.2, 0.4]], 0.015), MAT.grille, { on: [MAT.black], inset: 0.012 }); m.cut('front', round([[0.52, 0.3], [0.8, 0.33], [0.76, 0.385], [0.5, 0.37]], 0.012), MAT.gap, { inset: 0.012, wall: MAT.gap, face: 0.1, on: [MAT.paint] }); m.cut('front', rect(0.54, 0.325, 0.68, 0.36, 0.01), MAT.lens, { on: [MAT.gap], face: 0.1 }); }
  if (q > 1) { m.seam('front', [[0, 0.268], [0.54, 0.268]], 0.016, MAT.silver, { min: 1.8 }); m.seam('front', [[0, 0.722], [0.42, 0.713]], 0.012, MAT.chrome, { on: [MAT.black, MAT.grille] }); }
  m.cut('rear', round([[0.41, 0.7], [0.6, 0.675], [0.75, 0.72], [0.9, 0.86], [0.9, 0.92], [0.48, 0.875]], [0.015, 0.05, 0.05, 0.02, 0.02, 0.03]), MAT.tail, { face: 0.02, max: -1.86, inset: q > 1 ? 0.003 : 0, wall: MAT.gap });
  if (q) { m.cut('side', [[-1.75, 0.62], [-2.14, 0.66], [-1.9, 0.87], [-1.75, 0.95]], MAT.paint, { on: [MAT.tail], face: 0.02 }); m.cut('rear', round([[0.53, 0.77], [0.69, 0.785], [0.68, 0.86], [0.52, 0.85]], 0.012), MAT.reverse, { on: [MAT.tail], face: 0.1 }); m.cut('rear', round([[-0.3, 0.69], [0.33, 0.69], [0.37, 0.86], [-0.3, 0.87]], 0.02), MAT.paint2, { inset: 0.025, on: [MAT.paint], hi: -1.7 }); m.box([0, 0.895, -2.232], [0.66, 0.026, 0.03], MAT.chrome); m.cut('rear', rect(0.5, 0.4, 0.6, 0.43, 0.01), MAT.tail, { face: 0.1 }); }
  m.crease([[-1.9, 0.86], [-1.1, 0.83], [0.3, 0.77], [1.05, 0.7]], 0.3, 0.05); m.crease([[-0.9, 0.42], [0.6, 0.33], [1.0, 0.31]], -0.25, 0.06);
  // the bright frame of the windows, the crease from lamp to lamp
  const o = CABIN.side.map((P) => [...P, P[0]]); if (q > 1) for (const P of o) m.seam('side', P, 0.05, MAT.chrome, { inset: -0.002, on: [MAT.paint], face: 0.2 });
  m.crease([[0, 0.5], [0.4, 0.5], [0.9, 0.52]], 0.3, 0.06, 'rear');
  cabin(m, { ...CABIN, rubber: 0.012, wink: null, bonnet: [[1.1, 0.915], [1.6, 0.875], [2.0, 0.812]], nose: [[-0.1, 0.752], [0.45, 0.745], [0.5, 0.768], [0.8, 0.805]], lid: [[-0.1, 0.65], [0.38, 0.65], [0.42, 0.69], [0.48, 0.855], [0.64, 1.0]], lidTop: [[0.67, -1.7], [0.64, -2.2]], black: { post: MAT.black, mirror: MAT.paint, handle: MAT.chrome }, handles: [[0.12, 0.855, { l: 0.19 }], [-0.86, 0.88, { l: 0.19 }]], wheels: { x: 0.812, r: R, w: 0.19, style: 'alloy', at: A } });
  m.mirror(); inside(m, { w: 0.66, rows: [0.0, -0.9], dash: [0.7, 0.94], back: 1.0, seat: 0.53 }); plate(m, 'front', 0.485); plate(m, 'rear', 0.785);
  wipers(m, [[0.12, 0.98, 0.67, 0.985], [-0.5, 0.98, 0.05, 0.985]]); if (q > 1) m.box([0, 1.485, -0.72], [0.035, 0.055, 0.12], MAT.black, { topd: 0.4, top: 0.4 }); return m;
}
export const build = () => one('dena', { paint: 'white' });
