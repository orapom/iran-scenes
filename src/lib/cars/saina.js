// The Tiba's successor: the Saina: the same doors, a longer nose with lamps drawn to the sides, a six-sided net grille, a wide low intake with fog lamps in dark corners, bright red
// lamps on the back. After photographs from the corners (SOURCES.md, saina-*); 4.22 x 1.66 x 1.48 m, wheels 2.41 m apart.
import { MAT, rect, round } from './model.js';
import { arch, cabin, house, inside, plate, shell, slat, wipers } from './body.js';
import { DOORS, FRONT, HOUSE } from './tiba.js';
import { one } from './show.js';

export const meta = {
  id: 'shared/car-saina', name: { fa: 'سواری ساینا', en: 'Small newer saloon' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 1.9, d: 4.22, h: 1.49 }, sources: ['src/lib/cars/SOURCES.md, rows saina-*'], budget: { tris: 36000 },
};
export const spec = { l: 4.215, w: 1.66, h: 1.48, wheelbase: 2.415, track: 0.71, lamp: [0.58, 0.72], tail: [0.62, 0.79] };
const F = 2.12, B = -2.095, A = [1.25, -1.16], R = 0.29;
// the nose the Saina shares with the Quick
export function nose(m, dark = MAT.black) {
  const { q } = m;
  m.cut('front', round([[0.34, 0.655], [0.5, 0.625], [0.7, 0.68], [0.8, 0.77], [0.76, 0.815], [0.5, 0.775], [0.36, 0.72]], [0.02, 0.03, 0.05, 0.03, 0.02, 0.05, 0.02]), MAT.headDark, { inset: q > 1 ? 0.005 : 0, wall: MAT.gap, face: 0.02, min: 1.46 });
  if (q) m.cut('side', [[1.3, 0.6], [1.76, 0.6], [1.56, 0.84], [1.3, 0.9]], MAT.paint, { on: [MAT.headDark], face: 0.02 });
  m.cut('front', round([[-0.33, 0.745], [-0.27, 0.61], [-0.12, 0.575], [0.12, 0.575], [0.27, 0.61], [0.33, 0.745]], [0.02, 0.03, 0.04, 0.04, 0.03, 0.02]), MAT.grille, { inset: 0.025, wall: MAT.gap, lo: 1.6 }); if (q > 1) { m.seam('front', [[0, 0.569], [0.13, 0.57], [0.28, 0.605], [0.34, 0.75]], 0.01, MAT.chrome, { lo: 1.6 }); slat(m, 0.655, 0.28, 0.014, 0.015, MAT.silver, 0.008); }
  if (q) { m.cut('front', round([[-0.2, 0.275], [0.42, 0.29], [0.4, 0.375], [-0.2, 0.395]], [0, 0.03, 0.02, 0]), MAT.grille, { inset: 0.03, wall: MAT.gap, face: 0.1, on: [MAT.paint] }); m.cut('front', round([[0.46, 0.3], [0.68, 0.315], [0.77, 0.37], [0.72, 0.42], [0.5, 0.4]], 0.025), dark, { inset: 0.014, wall: MAT.gap, face: 0.02, on: [MAT.paint] }); m.cut('front', rect(0.54, 0.33, 0.66, 0.38, 0.025), MAT.lens, { on: [dark], face: 0.02 }); }
}
export function model(m) {
  const { q } = m;
  shell(m, { z: [B, F], w: 0.828, r: 0.065, sq: [4.8, 6.5], bow: [0.19, 0.1], crown: 0.045, taper: [0.1, 0.075], low: [[-2.1, 0.28], [-1.5, 0.22], [-1, 0.2], [1.1, 0.2], [2, 0.2]],
    top: [[-2.1, 0.975], [-1.95, 1.02], [-1.45, 1.01], [-0.9, 0.975], [0.5, 0.96], [0.95, 0.95], [1.3, 0.905], [1.6, 0.845], [1.9, 0.76], [2.12, 0.68]],
    side: [[0.2, 0.05], [0.32, 0.012], [0.5, 0], [0.7, 0.004], [0.85, 0.02], [1.0, 0.05]], front: [[0.2, 0.08], [0.3, 0.01], [0.42, 0], [0.58, 0.025], [0.74, 0.11]], rear: [[0.25, 0.1], [0.36, 0.02], [0.52, 0], [0.62, 0.01], [0.67, 0.04], [0.85, 0.045], [1.0, 0.04]] });
  if (q > 1) m.cut('top', rect(-1, -1.4, 0.64, 0.74), null, { face: 0.6 }); house(m, HOUSE); arch(m, A[0], 0.33); arch(m, A[1], 0.325); nose(m);
  m.cut('rear', round([[0.4, 0.71], [0.56, 0.675], [0.9, 0.72], [0.9, 0.9], [0.46, 0.875]], [0.03, 0.05, 0.01, 0.05, 0.03]), MAT.tail, { face: 0.02, max: -1.72, inset: q > 1 ? 0.003 : 0, wall: MAT.gap });
  if (q) { m.cut('rear', round([[0.47, 0.765], [0.64, 0.77], [0.64, 0.82], [0.47, 0.815]], 0.02), MAT.reverse, { on: [MAT.tail], face: 0.03 }); m.cut('side', [[-1.6, 0.6], [-1.92, 0.69], [-1.76, 0.92], [-1.6, 0.95]], MAT.paint, { on: [MAT.tail, MAT.reverse], face: 0.02 }); m.cut('rear', round([[-0.2, 0.25], [0.6, 0.25], [0.68, 0.38], [0.4, 0.35], [-0.2, 0.33]], 0.02), MAT.black, { on: [MAT.paint], hi: -1.6 }); m.cut('rear', rect(0.5, 0.35, 0.62, 0.38, 0.008), MAT.tail, { on: [MAT.black], face: 0.1 }); m.cut('rear', round([[-0.3, 0.695], [0.3, 0.695], [0.32, 0.83], [-0.3, 0.83]], 0.015), MAT.paint2, { inset: 0.016, on: [MAT.paint], hi: -1.6 }); }
  m.crease([[-1.75, 0.72], [-0.9, 0.7], [0.9, 0.74], [1.55, 0.68]], 0.2, 0.06);
  m.crease([[0, 0.5], [0.4, 0.5], [0.9, 0.52]], 0.3, 0.06, 'rear');
  cabin(m, { ...FRONT, back: [[-0.9, 1.075], [0.605, 1.065], [0.5, 1.345], [-0.9, 1.365]], bmin: -1.9, ...DOORS, bonnet: [[0.87, 0.94], [1.3, 0.875], [1.6, 0.82]], nose: [[-0.1, 0.752], [0.31, 0.75], [0.36, 0.745]], lid: [[-0.1, 0.63], [0.36, 0.635], [0.42, 0.71], [0.45, 0.88], [0.6, 0.98]], lidTop: [[0.61, -1.5], [0.59, -2.02]], cap: [-1.42, 0.8], wink: [1.0, 0.74], black: { mirror: MAT.paint }, wheels: { x: 0.785, r: R, w: 0.175, style: 'alloy', at: A } });
  if (q > 1) m.seam('side', [[1.6, 0.58], [1.72, 0.66], [1.8, 0.68]], 0.005); if (q) m.seam('side', [[-1.45, 0.64], [-1.85, 0.67]], 0.005);
  m.mirror(); inside(m, { w: 0.62, rows: [-0.08, -0.78], dash: [0.62, 0.95], back: 1.03, seat: 0.56 }); plate(m, 'front', 0.47); plate(m, 'rear', 0.765);
  wipers(m, [[0.08, 1.0, 0.6, 1.0], [-0.5, 1.0, 0.03, 1.0]]); if (q > 1) m.tube([[0, 1.465, 0.24], [0, 1.58, 0.0]], 0.004, MAT.rubber, 4); return m;
}
export const build = () => one('saina', { paint: 'white' });
