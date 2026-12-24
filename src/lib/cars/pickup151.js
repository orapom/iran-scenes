// The little pickup: the Pride with an open bed, the 151, seen in every street and village: the Pride's nose and front doors, a short cab with an upright back window behind bars,
// broad dark bumpers. After photographs from the front and the back (SOURCES.md, p151-*, pride-*); 3.94 x 1.61 x 1.46 m, wheels 2.35 m apart.
import { MAT, rect, round } from './model.js';
import { arch, cabin, house, inside, mudflap, plate, shell, wipers } from './body.js';
import { A, B, F, nose, R, SHELL, TOPF } from './small.js';
import { bed } from './bed.js';
import { one } from './show.js';

export const meta = {
  id: 'shared/car-pickup151', name: { fa: 'وانت پراید', en: 'Little pickup' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 1.85, d: 3.94, h: 1.46 }, sources: ['src/lib/cars/SOURCES.md, rows p151-*, pride-*'], budget: { tris: 36000 },
};
export const spec = { l: 3.935, w: 1.605, h: 1.455, wheelbase: 2.345, track: 0.7, lamp: [0.58, 0.66], tail: [0.66, 0.75], solid: 1, plate: { private: 7, public: 2 } }, paints = { white: 90, cream: 4, grey: 3, blue: 3 };
export function model(m) {
  const { q } = m;
  shell(m, { ...SHELL, z: [B, F], sq: [6.5, 11], low: [[-1.95, 0.32], [-1.5, 0.25], [-1.1, 0.2], [1.2, 0.2], [1.95, 0.22]], top: [[-1.97, 0.95], [-0.6, 0.945], ...TOPF], side: [[0.2, 0.05], [0.33, 0.012], [0.5, 0.0], [0.62, 0.004], [0.8, 0.012], [0.98, 0.025]], rear: [[0.25, 0.08], [0.35, 0.02], [0.56, 0.02], [0.6, 0.06], [0.95, 0.065]] });
  if (q > 1) m.cut('top', rect(-1, -0.33, 0.64, 0.78), null, { face: 0.6 });
  house(m, { y: [0.865, 1.425], f: [1.1, 0.35], b: [-0.46, -0.37], x: [0.75, 0.6], sq: [6, 12], r: 0.04, crown: 0.028, bow: [0.07, 0.0], arc: [0.03, 0.005] });
  bed(m, { z: [-0.47, -1.82], w: 0.665, y: [0.56, () => 0.955] });
  m.quad([[0.735, 0.93, -0.4], [0.62, 1.4, -0.36], [0.625, 1.36, -0.4], [0.74, 0.95, -0.72]], MAT.paint, [1, 0.3, 0]).quad([[0.715, 0.93, -0.4], [0.6, 1.4, -0.36], [0.605, 1.36, -0.4], [0.72, 0.95, -0.72]], MAT.paint, [-1, 0, 0]);
  m.planes([[0, 1, 0, -0.235], [0, -1, 0, 0.555], [0, 0, -1, -1.52]], MAT.bumper, { inset: -0.028, on: [MAT.paint], tag: 2 }); if (q > 1) m.planes([[0, 1, 0, -0.44], [0, -1, 0, 0.446], [0, 0, -1, -1.5]], MAT.gap, { inset: 0.004, on: [MAT.bumper] });
  if (q) m.cut('side', rect(-0.76, 0.495, 0.86, 0.54, 0.01), MAT.bumper, { inset: -0.01, on: [MAT.paint] });
  arch(m, A[0], 0.325); arch(m, A[1], 0.32); nose(m);
  m.cut('rear', round([[0.565, 0.6], [0.85, 0.6], [0.85, 0.85], [0.565, 0.85]], 0.012), MAT.tail, { face: 0.06, max: -1.81, inset: q > 1 ? 0.004 : 0, wall: MAT.gap }); if (q) { m.cut('rear', rect(0.55, 0.61, 0.9, 0.67), MAT.reverse, { on: [MAT.tail], face: 0.06 }); m.cut('rear', round([[-0.5, 0.63], [0.35, 0.63], [0.35, 0.8], [-0.5, 0.8]], 0.02), MAT.paint2, { inset: 0.014, on: [MAT.paint], hi: -1.88 }); m.cut('rear', rect(-0.5, 0.81, 0.34, 0.838, 0.01), MAT.bumper, { inset: -0.014, on: [MAT.paint, MAT.paint2], hi: -1.88 }); }
  cabin(m, { front: [[-0.9, 0.945], [0.67, 0.93], [0.55, 1.375], [-0.9, 1.385]], fr: 0.04, back: [[-0.9, 1.03], [0.52, 1.03], [0.47, 1.33], [-0.9, 1.33]], br: 0.05, bhi: -0.2,
    side: [[[0.74, 0.925], [-0.045, 0.94], [-0.07, 1.36], [0.27, 1.355]]], sr: [[0.03, 0.02, 0.02, 0.05]], rubber: 0.012,
    doors: [[[0.33, 1.4], [0.84, 0.92], [0.88, 0.82], [0.86, 0.26]], [[-0.092, 1.4], [-0.09, 0.26]]], sill: 0.262, bonnet: [[0.9, 0.865], [1.4, 0.815], [1.75, 0.75]], nose: [[-0.1, 0.742], [0.34, 0.75], [0.7, 0.768]], cowl: [[-0.1, 1.06], [0.68, 1.0]],
    handles: [[0.05, 0.835]], cap: [-1.5, 0.78], wink: [1.02, 0.675], mirror: [0.735, 0.985, 0.62, { w: 0.18 }], wheels: { x: 0.765, r: R, w: 0.165, at: A } });
  mudflap(m, 0.765, A[1] - 0.33, R); if (q) { m.seam('side', [[-0.42, 0.93], [-0.42, 0.26]], 0.006); for (const x of [0.1, 0.33]) m.box([x, 1.18, -0.475], [0.022, 0.42, 0.022], MAT.paint); }
  m.mirror(); inside(m, { w: 0.62, rows: [0.06], bench: [], dash: [0.62, 0.89], back: 0.98, seat: 0.53 }); plate(m, 'front', 0.44); plate(m, 'rear', 0.712);
  wipers(m, [[0.1, 0.955, 0.6, 0.965], [-0.45, 0.955, 0.05, 0.965]]); return m;
}
export const build = () => one('pickup151', { paint: 'white' });
