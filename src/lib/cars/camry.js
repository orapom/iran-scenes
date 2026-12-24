// The big saloon of the Arab streets: a Camry of the 2010s, the car seen most in Mecca and Medina and common in Iraq: big swept lamps, a wide grille of bright
// bars, bright strip under the windows, broad red lamps with a bright bar between them. After photographs (SOURCES.md, camry-*); 4.83 x 1.82 x 1.47 m, wheels 2.78 m apart.
import { MAT, rect, round } from './model.js';
import { arch, cabin, house, inside, plate, shell, slat, wipers } from './body.js';
import { one } from './show.js';

export const meta = {
  id: 'shared/car-camry', name: { fa: 'سواری بزرگ کشورهای عربی', en: 'Big saloon, Arab countries' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 2.1, d: 4.83, h: 1.48 }, sources: ['src/lib/cars/SOURCES.md, rows camry-*'], budget: { tris: 38000 },
};
export const spec = { l: 4.825, w: 1.82, h: 1.47, wheelbase: 2.775, track: 0.78, lamp: [0.68, 0.68], tail: [0.7, 0.86] };
const F = 2.4125, B = -2.4125, A = [1.45, -1.325], R = 0.33;
export function model(m) {
  const { q } = m;
  shell(m, { z: [B, F], w: 0.91, r: 0.055, sq: [5, 6], bow: [0.22, 0.13], crown: 0.035, taper: [0.1, 0.08], low: [[-2.35, 0.32], [-1.8, 0.25], [-1.2, 0.2], [1.2, 0.2], [2.3, 0.2]],
    top: [[-2.41, 1.03], [-2.25, 1.06], [-1.7, 1.04], [-0.9, 0.99], [0.7, 0.96], [1.2, 0.935], [1.7, 0.87], [2.1, 0.79], [2.41, 0.72]],
    side: [[0.2, 0.05], [0.32, 0.01], [0.5, 0], [0.72, 0.0], [0.85, 0.016], [1.05, 0.05]], front: [[0.2, 0.09], [0.3, 0.02], [0.45, 0], [0.55, 0.015], [0.76, 0.1]], rear: [[0.28, 0.12], [0.38, 0.03], [0.55, 0], [0.68, 0.01], [0.73, 0.045], [0.9, 0.06], [1.05, 0.045]] });
  if (q > 1) m.cut('top', rect(-1, -1.55, 0.72, 0.85), null, { face: 0.6 });
  house(m, { y: [0.93, 1.44], f: [1.36, 0.36], b: [-2.02, -1.12], x: [0.85, 0.62], sq: [5, 5], r: 0.055, crown: 0.03, bow: [0.1, 0.07], arc: [0.045, 0.05] }); arch(m, A[0], 0.37); arch(m, A[1], 0.365);
  m.cut('front', round([[0.48, 0.665], [0.66, 0.6], [0.82, 0.64], [0.93, 0.78], [0.93, 0.83], [0.62, 0.765]], [0.02, 0.05, 0.05, 0.02, 0.02, 0.05]), MAT.head, { inset: q > 1 ? 0.006 : 0, wall: MAT.gap, face: 0.02, min: 1.72 }); if (q) m.cut('side', [[1.6, 0.55], [2.05, 0.55], [1.78, 0.82], [1.6, 0.9]], MAT.paint, { on: [MAT.head], face: 0.02 });
  m.cut('front', round([[-0.2, 0.575], [0.36, 0.585], [0.45, 0.71], [-0.2, 0.742]], 0.015), MAT.gap, { inset: 0.02, wall: MAT.chrome, lo: 1.9 }); if (q) { for (let i = 0; i < 5; i++) slat(m, 0.597 + i * 0.027, 0.355 + i * 0.02, 0.015, 0.02, MAT.chrome, 0.012); slat(m, 0.732, 0.44, 0.022, 0.03, MAT.chrome, 0.014); m.cut('front', round([[-0.2, 0.27], [0.5, 0.27], [0.55, 0.33], [0.5, 0.375], [-0.2, 0.385]], 0.025), MAT.grille, { inset: 0.03, wall: MAT.gap, face: 0.1, on: [MAT.paint] }); m.cut('front', round([[0.62, 0.3], [0.8, 0.33], [0.8, 0.42], [0.66, 0.4]], 0.025), MAT.gap, { inset: 0.012, wall: MAT.gap, face: 0.03, on: [MAT.paint] }); m.cut('front', rect(0.66, 0.335, 0.75, 0.39, 0.025), MAT.lens, { on: [MAT.gap], face: 0.03 }); }
  m.cut('rear', round([[0.42, 0.785], [0.6, 0.755], [0.95, 0.77], [0.95, 0.95], [0.44, 0.93]], [0.01, 0.03, 0.02, 0.04, 0.03]), MAT.tail, { face: 0.02, max: -1.98, inset: q > 1 ? 0.003 : 0, wall: MAT.gap }); if (q) { m.cut('rear', [[0.42, 0.83], [0.62, 0.83], [0.64, 0.87], [0.42, 0.87]], MAT.reverse, { on: [MAT.tail], face: 0.05 }); m.cut('side', [[-1.8, 0.65], [-2.15, 0.76], [-2.02, 0.97], [-1.8, 1.0]], MAT.paint, { on: [MAT.tail], face: 0.02 }); m.cut('rear', round([[-0.3, 0.7], [0.36, 0.7], [0.39, 0.9], [-0.3, 0.9]], 0.02), MAT.paint2, { inset: 0.025, on: [MAT.paint], hi: -1.8 }); m.box([0, 0.912, -2.34], [0.84, 0.03, 0.03], MAT.chrome); m.cut('rear', [[-0.2, 0.2], [0.8, 0.2], [0.8, 0.36], [-0.2, 0.36]], MAT.black, { on: [MAT.paint], hi: -1.9, face: 0.2 }); }
  m.crease([[-1.95, 0.87], [-0.9, 0.84], [1.1, 0.78], [1.9, 0.72]], 0.25, 0.05); m.crease([[-0.95, 0.36], [1.0, 0.31]], -0.25, 0.06);
  const side = [[[1.0, 0.985], [-0.03, 0.99], [-0.08, 1.385], [0.12, 1.38], [0.3, 1.33]], [[-0.1, 0.99], [-1.05, 1.005], [-1.0, 1.31], [-0.7, 1.365], [-0.14, 1.385]], [[-1.12, 1.01], [-1.42, 1.035], [-1.34, 1.12], [-1.08, 1.27]]]; if (q > 1) m.seam('side', [[1.03, 0.965], [0, 0.97], [-1.46, 1.012]], 0.018, MAT.chrome, { inset: -0.004 });
  m.crease([[0, 0.5], [0.4, 0.5], [0.9, 0.52]], 0.3, 0.06, 'rear');
  cabin(m, { front: [[-0.9, 0.98], [0.77, 0.965], [0.57, 1.36], [-0.9, 1.375]], fr: 0.06, back: [[-0.9, 1.08], [0.7, 1.08], [0.56, 1.35], [-0.9, 1.365]], br: 0.06, bmin: -2.1, side, sr: [[0.02, 0.02, 0.02, 0.05, 0.08], [0.02, 0.02, 0.05, 0.08, 0.02], 0.03], post: [-0.13, -0.045, 1.0, 1.38],
    doors: [[[0.33, 1.4], [1.13, 0.97], [1.17, 0.86], [1.12, 0.29]], [[-0.09, 1.42], [-0.065, 0.98], [-0.065, 0.29]], [[-0.7, 1.405], [-1.06, 1.33], [-1.1, 1.0], [-1.13, 0.8], [-0.98, 0.5], [-0.9, 0.29]]], sill: 0.288, bonnet: [[1.2, 0.915], [1.7, 0.845], [1.95, 0.79]], nose: [[-0.1, 0.757], [0.45, 0.735], [0.62, 0.785], [0.86, 0.85]], lid: [[-0.1, 0.665], [0.38, 0.67], [0.43, 0.94], [0.68, 1.03]], lidTop: [[0.7, -1.85], [0.68, -2.3]], cowl: [[-0.1, 1.33], [0.76, 1.22]],
    handles: [[0.12, 0.88, { l: 0.18 }], [-0.93, 0.905, { l: 0.18 }]], cap: [-1.72, 0.92], mirror: [0.82, 1.04, 0.86, { w: 0.2, h: 0.13, d: 0.1 }], black: { mirror: MAT.paint, handle: MAT.paint2 }, wheels: { x: 0.86, r: R, w: 0.21, style: 'alloy', at: A } });
  m.mirror(); inside(m, { w: 0.7, rows: [-0.02, -0.98], dash: [0.8, 0.95], back: 1.0, seat: 0.52 }); plate(m, 'front', 0.46); plate(m, 'rear', 0.79);
  wipers(m, [[0.12, 0.99, 0.72, 0.99], [-0.55, 0.99, 0.05, 0.99]]); if (q > 1) m.box([0, 1.485, -0.85], [0.035, 0.05, 0.12], MAT.paint, { topd: 0.4, top: 0.4 }); return m;
}
export const build = () => one('camry', { paint: 'white' });
