// The small rounded hatchback: a short steep bonnet with lamps drawn up into it like cat's eyes, a wide mouth under a dark strip, tall lamps on the corners of the back.
// After photographs from both ends (SOURCES.md, hatch-*); 3.84 x 1.65 x 1.43 m, wheels 2.44 m apart.
import { MAT, rect, round } from './model.js';
import { arch, band, doorMirror, handle, house, inside, pane, plate, shell, wheel, wipers } from './body.js';
import { one } from './show.js';

export const meta = {
  id: 'shared/car-hatch', name: { fa: 'هاچ‌بک کوچک', en: 'Small hatchback' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 1.9, d: 3.84, h: 1.44 }, sources: ['src/lib/cars/SOURCES.md, rows hatch-*'], budget: { tris: 36000 },
};
export const spec = { l: 3.835, w: 1.65, h: 1.43, wheelbase: 2.44, track: 0.71, lamp: [0.56, 0.65], tail: [0.68, 0.83] };
const F = 1.918, B = -1.918, A = [1.16, -1.28], R = 0.295;
export function model(m) {
  const { q } = m, w = q > 1 ? 0.005 : 0.007;
  shell(m, { z: [B, F], w: 0.826, bot: 0.19, r: 0.08, sq: [3.7, 4.6], crown: 0.05, taper: [0.08, 0.08],
    top: [[-1.92, 0.95], [-1.75, 0.985], [-1.0, 0.98], [0.5, 0.93], [0.95, 0.905], [1.3, 0.845], [1.6, 0.755], [1.8, 0.655], [1.92, 0.57]],
    side: [[0.19, 0.06], [0.3, 0.012], [0.45, 0], [0.62, 0.006], [0.8, 0.02], [1.0, 0.055]], front: [[0.19, 0.1], [0.28, 0.02], [0.45, 0], [0.54, 0.02], [0.6, 0.06]], rear: [[0.19, 0.11], [0.3, 0.03], [0.5, 0], [0.6, 0.03], [0.8, 0.045], [0.98, 0.1]] });
  if (q > 1) m.cut('top', rect(-1, -1.35, 0.64, 0.7), null, { face: 0.6 });
  house(m, { y: [0.89, 1.4], f: [1.16, 0.2], b: [-1.81, -1.35], bp: 1.3, x: [0.768, 0.575], sq: [3.6, 3.8], r: 0.06, crown: 0.034, bow: [0.06, 0.05] });
  band(m, 'front', 0.46, 0.545, 1.42, MAT.black, 0.012); band(m, 'rear', 0.5, 0.6, -1.55, MAT.black, 0.012);
  if (q) m.cut('side', rect(-0.72, 0.505, 0.72, 0.56, 0.02), MAT.black, { inset: -0.014, on: [MAT.paint] });
  arch(m, A[0], 0.335); arch(m, A[1], 0.33);
  m.cut('front', round([[0.3, 0.575], [0.5, 0.558], [0.72, 0.59], [0.785, 0.69], [0.72, 0.735], [0.5, 0.67]], [0.01, 0.05, 0.06, 0.05, 0.03, 0.05]), MAT.head, { inset: q > 1 ? 0.004 : 0, wall: MAT.gap, face: 0.03, lo: 1.1 });
  m.cut('front', round([[-0.2, 0.56], [0.24, 0.56], [0.2, 0.595], [-0.2, 0.6]], 0.01), MAT.grille, { inset: 0.02, wall: MAT.gap, lo: 1.6 });
  if (q) { m.cut('front', round([[-0.2, 0.27], [0.34, 0.27], [0.52, 0.36], [0.54, 0.44], [-0.2, 0.44]], [0, 0.06, 0.05, 0.02, 0]), MAT.grille, { inset: 0.03, wall: MAT.gap, face: 0.1, on: [MAT.paint] }); m.cut('front', rect(0.58, 0.33, 0.69, 0.42, 0.045), MAT.lens, { inset: 0.012, wall: MAT.gap, face: 0.05 }); }
  m.cut('rear', round([[0.56, 0.71], [0.76, 0.69], [0.85, 0.74], [0.85, 0.95], [0.66, 0.9], [0.52, 0.82]], [0.04, 0.03, 0.02, 0.05, 0.05, 0.05]), MAT.tail, { face: 0.03, max: -1.5, inset: q > 1 ? 0.002 : 0, wall: MAT.gap }); if (q) { m.cut('rear', round([[0.6, 0.755], [0.73, 0.745], [0.73, 0.79], [0.6, 0.79]], 0.015), MAT.reverse, { on: [MAT.tail], face: 0.03 }); m.cut('rear', round([[-0.3, 0.66], [0.31, 0.66], [0.33, 0.83], [-0.3, 0.83]], 0.025), MAT.paint2, { inset: 0.018, on: [MAT.paint] }); m.cut('rear', rect(-0.1, 0.36, 0.07, 0.41, 0.02), MAT.tail, { inset: 0.006, wall: MAT.gap }); }
  pane(m, 'front', round([[-0.9, 0.97], [0.68, 0.945], [0.52, 1.35], [-0.9, 1.36]], 0.08), { lo: 0.1 }); pane(m, 'rear', round([[-0.9, 1.05], [0.63, 1.05], [0.5, 1.33], [-0.9, 1.34]], 0.09), { hi: -1.1, face: 0.1 });
  pane(m, 'side', round([[0.78, 0.975], [-0.05, 0.975], [-0.05, 1.34], [0.14, 1.34]], [0.04, 0.02, 0.02, 0.16])); pane(m, 'side', round([[-0.12, 0.975], [-0.86, 0.99], [-0.99, 1.09], [-0.86, 1.3], [-0.12, 1.34]], [0.02, 0.06, 0.06, 0.1, 0.02])); if (q) m.cut('side', rect(-0.107, 0.985, -0.063, 1.33), MAT.black, { on: [MAT.paint, MAT.rubber] });
  if (q) { m.seam('side', [[0.26, 1.38], [0.9, 0.96], [0.84, 0.8], [0.78, 0.27]], w); m.seam('side', [[-0.085, 1.385], [-0.085, 0.27]], w); m.seam('side', [[-0.86, 1.35], [-1.05, 1.1], [-0.95, 0.75], [-0.84, 0.45], [-0.76, 0.27]], w); m.seam('side', [[0.78, 0.268], [-0.76, 0.268]], w); m.seam('front', [[-0.1, 0.62], [0.24, 0.61], [0.5, 0.692], [0.71, 0.757]], w, MAT.gap, { face: 0.05, lo: 1.1 }); if (q > 1) { m.seam('top', [[0.7, 1.25], [0.72, 0.98]], w); m.seam('top', [[-0.1, 1.13], [0.68, 1.03]], 0.016); m.cut('top', round([[0.3, 1.12], [0.46, 1.1], [0.44, 1.17], [0.3, 1.19]], 0.01), MAT.gap, { inset: 0.008, on: [MAT.paint] }); } m.seam('rear', [[-0.1, 0.62], [0.5, 0.625], [0.55, 0.7]], w); m.seam('rear', [[0.52, 0.85], [0.69, 0.98], [0.6, 1.28], [0.5, 1.375], [-0.1, 1.38]], w); }
  handle(m, 0.06, 0.845, MAT.black, { l: 0.09, h: 0.05 }); handle(m, -0.74, 0.86, MAT.black, { l: 0.09, h: 0.05 }); if (q > 1) m.cut('side', rect(0.9, 0.67, 0.96, 0.7, 0.014), MAT.amber, { inset: -0.005, on: [MAT.paint] });
  wheel(m, 0.782, A[0], { r: R, w: 0.18 }); wheel(m, 0.775, A[1], { r: R, w: 0.18 }); doorMirror(m, 0.75, 1.01, 0.66, MAT.black, { w: 0.18, h: 0.13, d: 0.09 });
  m.mirror(); inside(m, { w: 0.63, rows: [0.05, -0.72], dash: [0.68, 0.93], back: 1.0, seat: 0.54 }); plate(m, 'front', 0.335); plate(m, 'rear', 0.74);
  if (q > 1) { m.box([0, 1.37, -1.41], [0.26, 0.022, 0.05], MAT.tail); const z = m.depth('rear', 0.05, 1.03, -1.8); m.tube([[0, 1.03, z - 0.02], [0.05, 1.06, z - 0.02], [0.42, 1.09, m.depth('rear', 0.42, 1.09, -1.75) - 0.014]], 0.008, MAT.rubber, 4); m.tube([[0, 1.42, 0.0], [0, 1.6, -0.25]], 0.004, MAT.rubber, 4); }
  wipers(m, [[0.05, 0.975, 0.62, 0.975], [-0.55, 0.975, 0.0, 0.975]]); return m;
}
export const build = () => one('hatch', { paint: 'green' });
