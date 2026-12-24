// The van: a short sloping nose running into a big windscreen, three windows a side, a sliding door on its rail, upright tail lamps. After photographs from the front and
// back corners (SOURCES.md, van-*); 4.74 x 1.69 x 1.95 m, wheels 2.43 m apart.
import { MAT, rect, round } from './model.js';
import { arch, band, doorMirror, handle, house, inside, mudflap, pane, plate, shell, wheel, wipers } from './body.js';
import { one } from './show.js';

export const meta = {
  id: 'shared/car-van', name: { fa: 'ون', en: 'Van' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 2.05, d: 4.74, h: 1.95 }, sources: ['src/lib/cars/SOURCES.md, rows van-*'], budget: { tris: 36000 },
};
export const spec = { l: 4.74, w: 1.69, h: 1.95, wheelbase: 2.43, track: 0.71, lamp: [0.62, 0.68], tail: [0.74, 0.85], solid: 1, plate: { private: 3, public: 2 } }, paints = { white: 60, silver: 12, cream: 6, navy: 8, taxi: 8, taxiGreen: 6 };
const F = 2.37, B = -2.37, A = [1.22, -1.21], R = 0.32;
export function model(m) {
  const { q } = m, w = q > 1 ? 0.006 : 0.008;
  shell(m, { z: [B, F], w: 0.845, bot: 0.24, r: 0.03, sq: [5.5, 9], bow: [0.13, 0.02], crown: 0.02, taper: [0.07, 0.02],
    top: [[-2.37, 1.09], [1.6, 1.09], [1.95, 1.07], [2.13, 0.99], [2.28, 0.86], [2.37, 0.74]],
    side: [[0.24, 0.05], [0.36, 0.01], [0.6, 0], [0.8, 0.002], [1.1, 0.012]], front: [[0.24, 0.1], [0.34, 0.02], [0.5, 0], [0.56, 0.02], [0.75, 0.06]], rear: [[0.24, 0.1], [0.36, 0.0], [0.52, 0.0], [0.56, 0.03], [1.1, 0.045]] });
  if (q > 1) m.cut('top', rect(-1, -2.2, 0.72, 1.5), null, { face: 0.6 });
  house(m, { y: [1.03, 1.91], f: [2.08, 1.12], b: [-2.33, -2.2], x: [0.836, 0.72], sq: [4.6, 9], r: 0.09, crown: 0.035, bow: [0.08, 0.02] });
  if (q) { band(m, 'front', 0.535, 0.543, 1.72, MAT.gap, -0.004); band(m, 'rear', 0.535, 0.543, -1.7, MAT.gap, -0.004); m.cut('side', rect(-1.62, 0.7, 1.62, 0.735, 0.01), MAT.black, { inset: -0.008, on: [MAT.paint] }); }
  m.cut('front', round([[-1, 0.965], [0.6, 0.965], [0.72, 1.09], [-1, 1.09]], 0.03), MAT.grey, { on: [MAT.paint], face: 0.1, lo: 1.5 });
  arch(m, A[0], 0.365); arch(m, A[1], 0.36);
  m.cut('front', round([[0.38, 0.6], [0.86, 0.59], [0.86, 0.755], [0.44, 0.73]], [0.03, 0.01, 0.04, 0.05]), MAT.headOne, { inset: q > 1 ? 0.006 : 0, wall: MAT.gap, face: 0.04, min: 1.86 }); if (q) { m.cut('front', [[0.7, 0.5], [0.9, 0.5], [0.9, 0.8], [0.72, 0.8]], MAT.amber, { on: [MAT.headOne], face: 0.02, min: 1.86 }); m.cut('front', rect(-0.3, 0.565, 0.33, 0.61, 0.02), MAT.grille, { inset: 0.02, wall: MAT.gap }); m.cut('front', rect(-0.3, 0.29, 0.52, 0.345, 0.02), MAT.gap, { inset: 0.02, on: [MAT.paint] }); }
  m.cut('rear', round([[0.68, 0.58], [0.9, 0.58], [0.9, 1.03], [0.7, 1.03]], 0.02), MAT.tail, { face: 0.02, max: -2.21, inset: q > 1 ? 0.002 : 0, wall: MAT.gap }); if (q) { m.cut('rear', rect(0.66, 0.72, 0.9, 0.84), MAT.reverse, { on: [MAT.tail], face: 0.02 }); m.cut('rear', rect(0.66, 0.58, 0.9, 0.7), MAT.amber, { on: [MAT.tail], face: 0.02 }); }
  pane(m, 'front', round([[-0.95, 1.13], [0.755, 1.11], [0.66, 1.76], [-0.95, 1.78]], 0.08), { lo: 0.6, rubber: 0.02, min: 1.0 }); if (q) m.seam('front', [[-0.1, 1.075], [0.74, 1.055]], 0.03, MAT.black, { lo: 1.4 });
  pane(m, 'rear', round([[-0.95, 1.17], [0.66, 1.17], [0.6, 1.72], [-0.95, 1.73]], 0.09), { hi: -1.9, rubber: 0.02 });
  pane(m, 'side', round([[1.7, 1.09], [1.2, 1.09], [1.02, 1.17], [0.5, 1.17], [0.5, 1.7], [1.1, 1.7]], [0.03, 0.04, 0.04, 0.03, 0.04, 0.06])); pane(m, 'side', round([[0.36, 1.17], [-0.72, 1.17], [-0.72, 1.7], [0.36, 1.7]], 0.05)); pane(m, 'side', round([[-0.86, 1.17], [-2.1, 1.17], [-2.04, 1.7], [-0.86, 1.7]], [0.05, 0.05, 0.07, 0.05])); if (q > 1) for (const z of [-0.18, -1.48]) m.cut('side', rect(z - 0.014, 1.15, z + 0.014, 1.72), MAT.rubber, { on: [MAT.glass] });
  if (q) { m.seam('side', [[1.02, 1.8], [1.68, 1.08], [1.66, 0.72], [1.56, 0.6]], w); m.seam('side', [[0.43, 1.8], [0.43, 0.33]], w); m.seam('side', [[-0.79, 1.8], [-0.79, 0.33]], w); m.seam('side', [[0.84, 0.328], [-0.79, 0.328]], w); m.cut('side', rect(-2.06, 0.93, -0.84, 0.965, 0.01), MAT.black, { inset: 0.012, on: [MAT.paint] }); m.seam('side', [[1.05, 1.785], [-2.2, 1.785]], 0.012, MAT.black); m.seam('rear', [[-0.1, 0.56], [0.655, 0.56], [0.665, 1.1], [0.66, 1.4], [0.6, 1.8], [-0.1, 1.83]], w); m.seam('front', [[-0.1, 0.77], [0.44, 0.76], [0.8, 0.79]], w, MAT.seam, { lo: 1.8 }); }
  handle(m, 0.53, 0.92, MAT.black); if (q) m.box([m.depth('side', 0.33, 0.93, 0.84) + 0.008, 0.93, 0.33], [0.025, 0.17, 0.04], MAT.black);
  wheel(m, 0.825, A[0], { r: R, w: 0.19 }); wheel(m, 0.82, A[1], { r: R, w: 0.19 }); mudflap(m, 0.82, A[1] - 0.4, R); doorMirror(m, 0.8, 1.3, 1.52, MAT.black, { w: 0.17, h: 0.27, d: 0.07 });
  m.mirror(); inside(m, { w: 0.68, floor: 0.45, seat: 0.8, back: 1.28, rows: [0.75, -0.25, -1.05, -1.8], bench: [1, 2, 3], dash: [1.45, 1.13], wheel: [0.36, 1.1, 1.24] }); plate(m, 'front', 0.44); plate(m, 'rear', 0.68);
  wipers(m, [[0.08, 1.13, 0.66, 1.17], [-0.52, 1.13, 0.02, 1.17]]); if (q > 1) { const z = m.depth('rear', 0.05, 1.1, -2.3); m.box([0, 0.9, z + 0.0], [0.3, 0.03, 0.03], MAT.black); } return m;
}
export const build = () => one('van', { paint: 'white' });
