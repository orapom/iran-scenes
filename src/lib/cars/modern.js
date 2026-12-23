// The rounded saloon: taller and softer than the long one, big clear lamps round the corners, a small dark grille, thin black strips. After photographs from the front
// corners and the back (SOURCES.md, modern-*); 4.50 x 1.72 x 1.46 m, wheels 2.67 m apart.
import { MAT, rect, round } from './model.js';
import { arch, band, doorMirror, handle, house, inside, pane, plate, shell, wheel, wipers } from './body.js';
import { one } from './show.js';

export const meta = {
  id: 'shared/car-modern', name: { fa: 'سواری گرد', en: 'Rounded saloon' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 1.98, d: 4.5, h: 1.47 }, sources: ['src/lib/cars/SOURCES.md, rows modern-*'], budget: { tris: 36000 },
};
export const spec = { l: 4.5, w: 1.72, h: 1.46, wheelbase: 2.67, track: 0.74, lamp: [0.6, 0.65], tail: [0.66, 0.8] };
const F = 2.25, B = -2.25, A = [1.4, -1.27], R = 0.305;
export function model(m) {
  const { q } = m, w = q > 1 ? 0.005 : 0.007;
  shell(m, { z: [B, F], w: 0.86, bot: 0.19, r: 0.075, sq: [3.5, 4.4], crown: 0.035, taper: [0.1, 0.07],
    top: [[-2.25, 1.0], [-2.1, 1.035], [-1.5, 1.02], [-0.9, 0.98], [0.6, 0.94], [1.1, 0.915], [1.6, 0.845], [2.0, 0.75], [2.25, 0.66]],
    side: [[0.19, 0.075], [0.3, 0.018], [0.5, 0], [0.66, 0.0], [0.82, 0.016], [1.02, 0.06]], front: [[0.19, 0.13], [0.28, 0.04], [0.45, 0], [0.55, 0.012], [0.58, 0.04], [0.72, 0.1]], rear: [[0.19, 0.12], [0.3, 0.03], [0.5, 0], [0.62, 0.01], [0.65, 0.035], [0.85, 0.05], [1.02, 0.09]] });
  if (q > 1) m.cut('top', rect(-1, -1.35, 0.68, 0.8), null, { face: 0.6 });
  house(m, { y: [0.9, 1.43], f: [1.16, 0.26], b: [-1.66, -0.86], x: [0.8, 0.585], sq: [4.2, 4.4], r: 0.065, crown: 0.032, bow: [0.06, 0.06] });
  band(m, 'front', 0.49, 0.53, 1.8, MAT.black, 0.01); band(m, 'rear', 0.56, 0.6, -1.65, MAT.black, 0.01); band(m, 'rear', 0.1, 0.27, -1.65, MAT.black, 0);
  if (q) m.cut('side', rect(-0.78, 0.5, 0.98, 0.542, 0.012), MAT.black, { inset: -0.012, on: [MAT.paint] });
  arch(m, A[0], 0.345); arch(m, A[1], 0.34);
  m.cut('front', round([[0.34, 0.6], [0.5, 0.57], [0.86, 0.57], [0.86, 0.745], [0.7, 0.74], [0.36, 0.69]], [0.02, 0.04, 0.02, 0.05, 0.06, 0.03]), MAT.head, { inset: q > 1 ? 0.006 : 0, wall: MAT.gap, face: 0.05, min: 1.7 }); if (q) m.cut('front', [[0.74, 0.5], [0.9, 0.5], [0.9, 0.8], [0.77, 0.8]], MAT.lens, { on: [MAT.head], face: 0.02, min: 1.7 });
  m.cut('front', round([[-0.2, 0.585], [0.22, 0.585], [0.3, 0.68], [-0.2, 0.69]], 0.02), MAT.grille, { inset: 0.03, wall: MAT.gap, lo: 1.7 });
  if (q) { m.cut('front', round([[-0.2, 0.29], [0.42, 0.29], [0.5, 0.44], [-0.2, 0.44]], 0.03), MAT.grille, { inset: 0.03, wall: MAT.gap, face: 0.1, on: [MAT.paint] }); m.cut('front', rect(0.58, 0.31, 0.72, 0.4, 0.045), MAT.lens, { inset: 0.012, wall: MAT.gap, face: 0.1 }); }
  m.cut('rear', round([[0.42, 0.735], [0.52, 0.715], [0.87, 0.715], [0.87, 0.885], [0.42, 0.87]], [0.01, 0.02, 0.02, 0.05, 0.02]), MAT.tail, { face: 0.05, max: -1.9, inset: q > 1 ? 0.003 : 0, wall: MAT.gap }); if (q) { m.cut('rear', round([[0.43, 0.775], [0.7, 0.775], [0.66, 0.825], [0.43, 0.825]], 0.015), MAT.reverse, { on: [MAT.tail], face: 0.05 }); m.cut('rear', round([[-0.3, 0.7], [0.38, 0.7], [0.38, 0.865], [-0.3, 0.865]], 0.02), MAT.paint2, { inset: 0.02, on: [MAT.paint] }); }
  pane(m, 'front', round([[-0.9, 0.975], [0.72, 0.96], [0.545, 1.385], [-0.9, 1.395]], 0.07), { lo: 0.1 }); pane(m, 'rear', round([[-0.9, 1.05], [0.65, 1.05], [0.53, 1.375], [-0.9, 1.385]], 0.07), { hi: -0.6, min: -1.76 });
  pane(m, 'side', round([[0.8, 0.985], [-0.055, 0.985], [-0.055, 1.365], [0.2, 1.365]], [0.03, 0.02, 0.02, 0.12])); pane(m, 'side', round([[-0.125, 0.985], [-1.06, 0.995], [-1.06, 1.04], [-0.72, 1.35], [-0.125, 1.365]], [0.02, 0.03, 0.04, 0.12, 0.02])); if (q > 1) m.cut('side', [[-0.77, 0.98], [-0.735, 0.98], [-0.735, 1.37], [-0.77, 1.37]], MAT.rubber, { on: [MAT.glass] }); if (q) m.cut('side', rect(-0.112, 0.995, -0.068, 1.36), MAT.black, { on: [MAT.paint, MAT.rubber] });
  if (q) { m.seam('side', [[0.32, 1.405], [0.95, 0.96], [0.99, 0.86], [0.96, 0.27]], w); m.seam('side', [[-0.09, 1.41], [-0.09, 0.27]], w); m.seam('side', [[-0.72, 1.4], [-1.13, 1.02], [-1.08, 0.74], [-0.84, 0.46], [-0.8, 0.27]], w); m.seam('side', [[0.96, 0.268], [-0.8, 0.268]], w); m.seam('side', [[1.05, 0.885], [1.5, 0.8], [1.85, 0.72]], w); m.seam('front', [[-0.1, 0.71], [0.34, 0.7], [0.7, 0.755], [0.8, 0.755]], w, MAT.gap, { min: 1.7 }); if (q > 1) m.seam('top', [[-0.1, 1.13], [0.72, 1.06]], 0.016); m.seam('rear', [[-0.1, 0.665], [0.4, 0.665], [0.405, 0.88], [0.6, 1.0]], w); m.seam('top', [[0.62, -1.6], [0.61, -2.2]], w); band(m, 'front', 0.556, 0.563, 1.78, MAT.gap, -0.004); band(m, 'rear', 0.628, 0.635, -1.62, MAT.gap, -0.004); }
  handle(m, 0.09, 0.86, MAT.black); handle(m, -0.8, 0.87, MAT.black); if (q > 1) { m.seam('side', [[-1.46, 0.76], [-1.46, 0.91], [-1.61, 0.91], [-1.61, 0.76], [-1.46, 0.76]], 0.004); m.cut('side', rect(1.05, 0.66, 1.12, 0.695, 0.015), MAT.amber, { inset: -0.005, on: [MAT.paint] }); }
  wheel(m, 0.84, A[0], { r: R, w: 0.185, style: 'alloy' }); wheel(m, 0.835, A[1], { r: R, w: 0.185, style: 'alloy' }); doorMirror(m, 0.775, 1.015, 0.69, MAT.black, { w: 0.19, h: 0.125 });
  m.mirror(); inside(m, { w: 0.66, rows: [0.05, -0.76], dash: [0.68, 0.93], back: 1.0, seat: 0.54 }); plate(m, 'front', 0.39); plate(m, 'rear', 0.785);
  wipers(m, [[0.12, 0.98, 0.67, 0.985], [-0.5, 0.98, 0.05, 0.985]]); if (q > 1) m.tube([[0, 1.45, 0.14], [0, 1.6, -0.12]], 0.004, MAT.rubber, 4); return m;
}
export const build = () => one('modern', { paint: 'grey' });
