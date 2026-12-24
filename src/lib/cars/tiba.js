// The small rounded saloon: the Tiba, built by hundreds of thousands since 2009: a high arched cabin with a half-round back door, big slanting lamps, an oval grille with bars, lamps
// at the back corners. After photographs from every side (SOURCES.md, tiba-*); 4.11 x 1.64 x 1.48 m, wheels 2.41 m apart. Its cabin serves saina.js and quick.js too.
import { MAT, disc, rect, round } from './model.js';
import { arch, cabin, house, inside, plate, shell, wipers } from './body.js';
import { one } from './show.js';

export const meta = {
  id: 'shared/car-tiba', name: { fa: 'سواری تیبا', en: 'Small rounded saloon' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 1.88, d: 4.11, h: 1.49 }, sources: ['src/lib/cars/SOURCES.md, rows tiba-*'], budget: { tris: 36000 },
};
export const spec = { l: 4.105, w: 1.635, h: 1.48, wheelbase: 2.41, track: 0.7, lamp: [0.58, 0.68], tail: [0.68, 0.78] };
export const F = 2.05, B = -2.055, A = [1.25, -1.16], R = 0.285;
export const HOUSE = { y: [0.92, 1.45], f: [1.12, 0.3], b: [-1.8, -1.08], x: [0.755, 0.57], sq: [4.4, 4.6], r: 0.07, crown: 0.035, bow: [0.09, 0.07], arc: [0.06, 0.075] };
export const FRONT = { front: [[-0.9, 0.99], [0.67, 0.97], [0.51, 1.35], [-0.9, 1.375]], fr: 0.07 };
export const DOORS = {
  side: [[[0.73, 0.945], [-0.125, 0.945], [-0.18, 1.385], [0.06, 1.37], [0.22, 1.31], [0.5, 1.13]], [[-0.235, 0.955], [-1.02, 0.985], [-1.09, 1.04], [-0.99, 1.22], [-0.82, 1.335], [-0.62, 1.385], [-0.27, 1.39]]], sr: [[0.04, 0.02, 0.02, 0.08, 0.1, 0.1], [0.02, 0.05, 0.05, 0.1, 0.1, 0.1, 0.02]], bar: -0.79,
  doors: [[[-0.18, 1.43], [0.1, 1.41], [0.28, 1.34], [0.58, 1.14], [0.8, 0.96], [0.84, 0.85], [0.82, 0.29]], [[-0.21, 1.43], [-0.19, 0.95], [-0.18, 0.29]], [[-0.22, 1.43], [-0.62, 1.415], [-0.88, 1.36], [-1.08, 1.22], [-1.17, 1.02], [-1.13, 0.82], [-0.98, 0.58], [-0.8, 0.44], [-0.76, 0.29]]], sill: 0.288,
  handles: [[-0.06, 0.845, { l: 0.13, h: 0.05 }], [-0.92, 0.86, { l: 0.13, h: 0.05 }]], mirror: [0.735, 1.02, 0.62, { w: 0.18, h: 0.13, d: 0.09 }], cowl: [[-0.1, 1.13], [0.66, 1.03]],
};
export function model(m) {
  const { q } = m;
  shell(m, { z: [B, F], w: 0.815, r: 0.07, sq: [4.6, 6.5], bow: [0.17, 0.08], crown: 0.05, taper: [0.09, 0.08], low: [[-2.05, 0.3], [-1.5, 0.22], [-1, 0.2], [1.1, 0.2], [2, 0.21]],
    top: [[-2.05, 0.985], [-1.9, 1.01], [-1.45, 1.005], [-0.9, 0.975], [0.5, 0.96], [0.95, 0.945], [1.3, 0.905], [1.6, 0.825], [1.85, 0.735], [2.05, 0.63]],
    side: [[0.2, 0.05], [0.32, 0.012], [0.5, 0], [0.7, 0.004], [0.85, 0.02], [1.0, 0.05]], front: [[0.2, 0.09], [0.3, 0.015], [0.42, 0], [0.55, 0.03], [0.7, 0.12]], rear: [[0.25, 0.1], [0.36, 0.02], [0.52, 0], [0.62, 0.025], [0.66, 0.045], [0.85, 0.045], [1.0, 0.06]] });
  if (q > 1) m.cut('top', rect(-1, -1.4, 0.64, 0.74), null, { face: 0.6 }); house(m, HOUSE);
  if (q) { m.cut('side', rect(-0.78, 0.475, -0.2, 0.515, 0.008), MAT.black, { inset: -0.012, on: [MAT.paint] }); m.cut('side', rect(-0.17, 0.475, 0.75, 0.515, 0.008), MAT.black, { inset: -0.012, on: [MAT.paint] }); }
  arch(m, A[0], 0.325); arch(m, A[1], 0.32);
  // slanting lamps, the oval grille with bars, fog lamps, the slot over the bright lip
  m.cut('front', round([[0.38, 0.565], [0.62, 0.555], [0.77, 0.66], [0.8, 0.76], [0.7, 0.795], [0.52, 0.72]], [0.02, 0.05, 0.06, 0.03, 0.03, 0.08]), MAT.head, { inset: q > 1 ? 0.005 : 0, wall: MAT.gap, face: 0.02, min: 1.52 });
  m.cut('front', round([[-0.29, 0.69], [-0.2, 0.545], [0.2, 0.545], [0.29, 0.69]], [0.03, 0.06, 0.06, 0.03]), MAT.grille, { inset: 0.03, wall: MAT.gap, lo: 1.5 }); if (q > 1) for (let i = 0; i < 4; i++) m.box([0, 0.572 + i * 0.03, 1.962 - i * 0.012], [0.4 + i * 0.045, 0.011, 0.02], MAT.black, { tilt: -0.4 });
  if (q) { m.cut('front', round([[-0.2, 0.275], [0.4, 0.29], [0.47, 0.345], [-0.2, 0.345]], [0, 0.03, 0.02, 0]), MAT.gap, { inset: 0.03, wall: MAT.gap, face: 0.1 }); m.cut('front', disc(0.61, 0.33, 0.05, 14), MAT.lens, { inset: 0.008, wall: MAT.chrome, face: 0.03 }); if (q > 1) m.seam('front', [[0, 0.268], [0.42, 0.28]], 0.02, MAT.silver, { face: 0.1 }); }
  m.cut('rear', round([[0.6, 0.67], [0.9, 0.65], [0.9, 0.9], [0.62, 0.89], [0.55, 0.77]], [0.03, 0.01, 0.05, 0.03, 0.05]), MAT.tail, { face: 0.02, max: -1.64, inset: q > 1 ? 0.003 : 0, wall: MAT.gap });
  if (q) { m.cut('rear', round([[0.57, 0.75], [0.65, 0.75], [0.65, 0.805], [0.57, 0.805]], 0.02), MAT.reverse, { on: [MAT.tail], face: 0.03 }); m.cut('side', [[-1.5, 0.6], [-1.74, 0.62], [-1.68, 0.92], [-1.5, 0.95]], MAT.paint, { on: [MAT.tail, MAT.reverse], face: 0.02 }); m.cut('rear', rect(-0.4, 0.835, 0.36, 0.872, 0.012), MAT.black, { inset: -0.012, on: [MAT.paint], hi: -1.6 }); m.cut('rear', round([[-0.3, 0.69], [0.32, 0.69], [0.34, 0.835], [-0.3, 0.835]], 0.015), MAT.paint2, { inset: 0.018, on: [MAT.paint], hi: -1.6 }); m.cut('rear', rect(-0.4, 0.29, 0.5, 0.33, 0.01), MAT.black, { on: [MAT.paint], hi: -1.6 }); }
  m.crease([[-1.75, 0.7], [-0.9, 0.69], [0.9, 0.73], [1.55, 0.66]], 0.2, 0.06);
  m.crease([[0, 0.45], [0.4, 0.45], [0.9, 0.47]], 0.3, 0.06, 'rear');
  cabin(m, { ...FRONT, back: [[-0.9, 1.07], [0.605, 1.06], [0.5, 1.345], [-0.9, 1.365]], bmin: -1.9, ...DOORS, bonnet: [[0.87, 0.93], [1.3, 0.865], [1.62, 0.8]], nose: [[-0.1, 0.712], [0.31, 0.71], [0.38, 0.6]], lid: [[-0.1, 0.6], [0.48, 0.605], [0.53, 0.8], [0.6, 0.97]], lidTop: [[0.61, -1.5], [0.59, -1.98]], cap: [-1.42, 0.78], wink: [1.0, 0.725], black: { mirror: MAT.black }, wheels: { x: 0.775, r: R, w: 0.17, at: A } });
  if (q > 1) m.seam('side', [[1.6, 0.56], [1.72, 0.61], [1.85, 0.6]], 0.005); if (q) m.seam('side', [[-1.45, 0.62], [-1.8, 0.63]], 0.005);
  m.mirror(); inside(m, { w: 0.62, rows: [-0.08, -0.78], dash: [0.62, 0.95], back: 1.03, seat: 0.56 }); plate(m, 'front', 0.42); plate(m, 'rear', 0.76);
  wipers(m, [[0.08, 1.0, 0.6, 1.0], [-0.5, 1.0, 0.03, 1.0]]); if (q > 1) m.tube([[0, 1.465, 0.24], [0, 1.58, 0.0]], 0.004, MAT.rubber, 4); return m;
}
export const build = () => one('tiba', { paint: 'white' });
