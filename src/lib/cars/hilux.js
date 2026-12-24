// The working pickup of Iraq and Arabia, and of Iran's south and its police and offices: the Hilux with two rows of doors and an open bed. After photographs (SOURCES.md, hilux-*);
// 5.33 x 1.86 x 1.82 m, wheels 3.09 m apart.
import { MAT, disc, rect, round } from './model.js';
import { arch, cabin, house, inside, plate, shell, slat, wipers } from './body.js';
import { bed } from './bed.js';
import { one } from './show.js';

export const meta = {
  id: 'shared/car-hilux', name: { fa: 'وانت دو کابین', en: 'Pickup with two rows of doors' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 2.15, d: 5.33, h: 1.82 }, sources: ['src/lib/cars/SOURCES.md, rows hilux-*'], budget: { tris: 40000 },
};
export const spec = { l: 5.33, w: 1.855, h: 1.815, wheelbase: 3.085, track: 0.78, lamp: [0.72, 0.92], tail: [0.82, 0.92], solid: 1, plate: { private: 4, public: 1 } }, paints = { white: 86, silver: 6, grey: 5, beige: 3 };
const F = 2.665, B = -2.665, A = [1.67, -1.415], R = 0.375;
export function model(m) {
  const { q } = m;
  shell(m, { z: [B, F], w: 0.92, r: 0.05, sq: [5.5, 14], bow: [0.22, 0.02], crown: 0.035, taper: [0.09, 0.02], low: [[-2.6, 0.56], [-1.9, 0.46], [-1.2, 0.42], [1.5, 0.42], [2.6, 0.45]],
    top: [[-2.665, 1.115], [-0.7, 1.12], [0.9, 1.14], [1.4, 1.135], [2.0, 1.105], [2.4, 1.05], [2.66, 0.99]],
    side: [[0.42, 0.05], [0.54, 0.01], [0.72, 0], [0.92, 0.0], [1.0, 0.012], [1.13, 0.035]], front: [[0.42, 0.1], [0.55, 0.01], [0.72, 0], [0.82, 0.03], [1.0, 0.1]], rear: [[0.5, 0.03], [1.12, 0.0]] });
  if (q > 1) m.cut('top', rect(-1, -0.62, 0.74, 0.95), null, { face: 0.6 });
  house(m, { y: [1.07, 1.77], f: [1.46, 0.52], b: [-0.93, -0.75], x: [0.87, 0.67], sq: [5.5, 9], r: 0.055, crown: 0.035, bow: [0.08, 0.01], arc: [0.05, 0.02] }); bed(m, { z: [-1.02, -2.58], w: 0.77, y: [0.66, () => 1.125], gate: 0.68 });
  arch(m, A[0], 0.44, { y: 0.39, foot: 0.5, lip: 0.045, out: 0.018 }); arch(m, A[1], 0.435, { y: 0.39, foot: 0.52, lip: 0.045, out: 0.018, w: 0.14 });
  m.cut('front', round([[0.46, 0.85], [0.7, 0.835], [0.95, 0.92], [0.95, 1.0], [0.48, 0.965]], [0.02, 0.04, 0.03, 0.02, 0.02]), MAT.headDark, { inset: q > 1 ? 0.007 : 0, wall: MAT.gap, face: 0.02, min: 2.08 }); m.cut('front', round([[-0.2, 0.66], [0.38, 0.66], [0.46, 0.75], [0.42, 0.95], [-0.2, 0.96]], 0.03), MAT.grille, { inset: 0.03, wall: MAT.gap, lo: 2.0 }); if (q) { slat(m, 0.86, 0.43, 0.045, 0.03, MAT.silver, 0.02); if (q > 1) for (const y of [0.72, 0.765, 0.81, 0.915]) slat(m, y, 0.42, 0.012, 0.02, MAT.black, 0.01); m.seam('front', [[0, 0.955], [0.42, 0.945], [0.455, 0.76]], 0.022, MAT.chrome, { lo: 2.0 }); m.cut('front', round([[-0.2, 0.5], [0.5, 0.5], [0.44, 0.6], [-0.2, 0.6]], 0.02), MAT.gap, { inset: 0.03, wall: MAT.gap, face: 0.1, on: [MAT.paint] }); m.cut('front', disc(0.72, 0.62, 0.05, 14), MAT.lens, { inset: 0.012, wall: MAT.gap, face: 0.03 }); }
  m.cut('rear', rect(0.72, 0.8, 1, 1.09, 0.015), MAT.tail, { face: 0.02, max: -2.5, inset: q > 1 ? 0.004 : 0, wall: MAT.gap }); if (q) { m.cut('rear', rect(0.6, 0.86, 1, 0.915), MAT.amber, { on: [MAT.tail], face: 0.02 }); m.cut('rear', rect(0.6, 0.8, 1, 0.855), MAT.reverse, { on: [MAT.tail], face: 0.02 }); m.box([0, 1.0, -2.67], [0.24, 0.05, 0.02], MAT.black); } m.box([0, 0.52, -2.6], [1.5, 0.13, 0.12], MAT.silver); m.box([0, 0.605, -2.61], [0.7, 0.02, 0.13], MAT.black);
  cabin(m, { front: [[-0.9, 1.15], [0.77, 1.135], [0.61, 1.665], [-0.9, 1.68]], fr: 0.06, back: [[-0.9, 1.2], [0.63, 1.2], [0.57, 1.63], [-0.9, 1.64]], br: 0.05, bhi: -0.6, side: [[[1.1, 1.145], [0.2, 1.145], [0.17, 1.68], [0.38, 1.675], [0.5, 1.635]], [[0.12, 1.145], [-0.72, 1.155], [-0.68, 1.62], [-0.58, 1.67], [0.09, 1.685]]], sr: [[0.03, 0.02, 0.02, 0.05, 0.05], [0.02, 0.03, 0.04, 0.05, 0.02]], post: [0.1, 0.195, 1.15, 1.68], rubber: 0.016,
    doors: [[[0.5, 1.71], [1.2, 1.13], [1.24, 1.0], [1.2, 0.47]], [[0.135, 1.74], [0.16, 1.14], [0.16, 0.47]], [[-0.62, 1.73], [-0.78, 1.65], [-0.8, 0.98], [-0.72, 0.47]]], sill: 0.468, bonnet: [[1.3, 1.12], [2.0, 1.08], [2.25, 1.03]], nose: [[-0.1, 0.975], [0.45, 0.97], [0.86, 1.005]], cowl: [[-0.1, 1.47], [0.78, 1.34]],
    handles: [[0.32, 1.02, { l: 0.18 }], [-0.6, 1.025, { l: 0.18 }]], cap: [-1.95, 0.98], mirror: [0.86, 1.23, 0.98, { w: 0.2, h: 0.18, d: 0.11 }], black: {}, wheels: { x: 0.885, r: R, w: 0.235, style: 'alloy', at: A } });
  if (q) { m.seam('side', [[-0.97, 1.1], [-0.97, 0.47]], 0.012); m.crease([[-0.9, 0.86], [1.15, 0.86]], 0.2, 0.05); } m.box([0.84, 0.45, 0.2], [0.16, 0.04, 1.75], MAT.grey);
  m.mirror(); m.box([0, 0.52, -1.5], [0.8, 0.14, 2.2], MAT.dark); inside(m, { w: 0.7, floor: 0.6, rows: [0.28, -0.38], dash: [1.0, 1.12], back: 1.22, seat: 0.82 }); plate(m, 'front', 0.6); plate(m, 'rear', 0.53, { z: -2.674 });
  wipers(m, [[0.12, 1.16, 0.7, 1.165], [-0.52, 1.16, 0.04, 1.165]]); return m;
}
export const build = () => one('hilux', { paint: 'white' });
