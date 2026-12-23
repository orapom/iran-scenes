// The long saloon: low, wide and smooth, painted bumpers with a broad black band, a wide strip along the doors, slim lamps swept round the corners, slats in the
// body's colour between them. After photographs from the front corners and the back (SOURCES.md, saloon-*); 4.41 x 1.70 x 1.41 m, wheels 2.67 m apart.
import { MAT, rect, round } from './model.js';
import { arch, band, doorMirror, handle, house, inside, pane, plate, shell, wheel, wipers } from './body.js';
import { one } from './show.js';

export const meta = {
  id: 'shared/car-saloon', name: { fa: 'سواری بلند', en: 'Long saloon' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 1.95, d: 4.41, h: 1.42 }, sources: ['src/lib/cars/SOURCES.md, rows saloon-*'], budget: { tris: 36000 },
};
export const spec = { l: 4.41, w: 1.7, h: 1.41, wheelbase: 2.67, track: 0.73, lamp: [0.6, 0.62], tail: [0.62, 0.73] };
const F = 2.205, B = -2.205, A = [1.4, -1.27], R = 0.295;
export function model(m, { taxi = false } = {}) {
  const { q } = m, w = q > 1 ? 0.005 : 0.007, old = taxi;   // the taxis are the plainer make of the same body, with dark plastic bumpers
  shell(m, { z: [B, F], w: 0.845, bot: 0.19, r: 0.055, sq: [4.4, 5.6], crown: 0.03, taper: [0.1, 0.07],
    top: [[-2.2, 0.955], [-2.05, 0.985], [-1.5, 0.975], [-0.9, 0.94], [0.6, 0.905], [1.05, 0.885], [1.55, 0.815], [1.95, 0.72], [2.2, 0.63]],
    side: [[0.19, 0.07], [0.3, 0.015], [0.5, 0], [0.62, 0.002], [0.78, 0.014], [0.97, 0.05]], front: [[0.19, 0.12], [0.27, 0.04], [0.45, 0], [0.53, 0.004], [0.56, 0.045], [0.68, 0.1]], rear: [[0.19, 0.12], [0.3, 0.03], [0.5, 0], [0.57, 0.01], [0.6, 0.04], [0.8, 0.055], [0.96, 0.09]] });
  if (q > 1) m.cut('top', rect(-1, -1.3, 0.68, 0.76), null, { face: 0.6 });
  house(m, { y: [0.87, 1.385], f: [1.08, 0.24], b: [-1.55, -0.86], x: [0.795, 0.585], sq: [5.2, 5.6], r: 0.05, crown: 0.028, bow: [0.05, 0.05] });
  band(m, 'front', 0.44, 0.525, 1.78, MAT.black, 0.014); band(m, 'rear', 0.47, 0.565, -1.63, MAT.black, 0.014); if (old) { band(m, 'front', 0.1, 0.44, 1.78, MAT.black, 0); band(m, 'rear', 0.1, 0.47, -1.63, MAT.black, 0); }
  if (q) { m.cut('side', rect(-0.78, 0.475, 0.98, 0.545, 0.012), MAT.black, { inset: -0.014, on: [MAT.paint] }); m.cut('side', rect(-0.78, 0.503, 0.98, 0.512), MAT.gap, { on: [MAT.black] }); if (taxi) m.cut('side', rect(-0.78, 0.6, 0.98, 0.69), MAT.checker, { on: [MAT.paint] }); }
  arch(m, A[0], 0.335); arch(m, A[1], 0.33);
  m.cut('front', round([[0.33, 0.565], [0.84, 0.545], [0.84, 0.7], [0.62, 0.7], [0.36, 0.63]], [0.01, 0.02, 0.05, 0.05, 0.02]), MAT.head, { inset: q > 1 ? 0.006 : 0, wall: MAT.gap, face: 0.08, min: 1.72 }); if (q) m.cut('front', [[0.72, 0.55], [0.84, 0.55], [0.84, 0.7], [0.76, 0.7]], old ? MAT.amber : MAT.lens, { face: 0.05, on: [MAT.head], min: 1.72 });
  m.cut('front', round([[-0.2, 0.555], [0.305, 0.565], [0.31, 0.62], [-0.2, 0.65]], 0.012), old ? MAT.grille : MAT.gap, { inset: 0.022, wall: MAT.paint2, lo: 1.7 }); if (q > 1 && !old) for (const [y, x] of [[0.578, 0.62], [0.605, 0.63]]) m.box([0, y, m.depth('front', 0.05, 0.54, 2.19) - 0.05], [x, 0.017, 0.03], MAT.paint, { tilt: -0.5 });
  if (q) { m.cut('front', round([[-0.2, 0.3], [0.45, 0.3], [0.5, 0.41], [-0.2, 0.41]], 0.03), MAT.grille, { inset: 0.03, wall: MAT.gap, face: 0.1, on: [MAT.paint, MAT.black] }); if (!old) m.cut('front', rect(0.56, 0.31, 0.74, 0.38, 0.02), MAT.lens, { inset: 0.012, wall: MAT.gap, face: 0.1 }); }
  m.cut('rear', round([[0.36, 0.635], [0.85, 0.625], [0.85, 0.8], [0.52, 0.8]], [0.02, 0.01, 0.03, 0.05]), MAT.tail, { face: 0.08, max: -1.98, inset: q > 1 ? 0.003 : 0, wall: MAT.gap }); if (q) { m.cut('rear', [[0.5, 0.7], [0.86, 0.7], [0.86, 0.725], [0.52, 0.725]], MAT.reverse, { on: [MAT.tail], face: 0.08 }); m.cut('rear', round([[-0.3, 0.645], [0.29, 0.645], [0.32, 0.815], [-0.3, 0.815]], 0.02), MAT.paint2, { inset: 0.022, on: [MAT.paint] }); }
  pane(m, 'front', round([[-0.9, 0.945], [0.715, 0.93], [0.545, 1.345], [-0.9, 1.352]], 0.06), { lo: 0.1 }); pane(m, 'rear', round([[-0.9, 1.0], [0.675, 1.0], [0.53, 1.335], [-0.9, 1.342]], 0.07), { hi: -0.6, min: -1.63 });
  pane(m, 'side', round([[0.76, 0.955], [-0.055, 0.955], [-0.055, 1.325], [0.2, 1.325]], [0.03, 0.02, 0.02, 0.08])); pane(m, 'side', round([[-0.125, 0.955], [-0.99, 0.965], [-0.98, 1.0], [-0.72, 1.31], [-0.125, 1.325]], [0.02, 0.02, 0.02, 0.08, 0.02])); if (q > 1) m.cut('side', [[-0.735, 0.95], [-0.7, 0.95], [-0.7, 1.33], [-0.735, 1.33]], MAT.rubber, { on: [MAT.glass] }); if (q) m.cut('side', rect(-0.112, 0.965, -0.068, 1.32), MAT.black, { on: [MAT.paint, MAT.rubber] });
  if (q) { m.seam('side', [[0.32, 1.37], [0.92, 0.93], [0.96, 0.84], [0.95, 0.27]], w); m.seam('side', [[-0.09, 1.37], [-0.09, 0.27]], w); m.seam('side', [[-0.72, 1.36], [-1.05, 0.97], [-1.03, 0.72], [-0.83, 0.45], [-0.8, 0.27]], w); m.seam('side', [[0.95, 0.268], [-0.8, 0.268]], w); m.seam('side', [[1.02, 0.86], [1.5, 0.765], [1.8, 0.69]], w); m.seam('front', [[-0.1, 0.665], [0.38, 0.655], [0.62, 0.712], [0.78, 0.712]], w, MAT.gap, { min: 1.7 }); if (q > 1) m.seam('top', [[-0.1, 1.05], [0.72, 0.99]], 0.016); m.seam('rear', [[-0.1, 0.612], [0.5, 0.612], [0.51, 0.63]], w); m.seam('rear', [[0.5, 0.8], [0.62, 0.945]], w, MAT.gap, { hi: -1.7 }); m.seam('top', [[0.64, -1.5], [0.63, -2.15]], w); band(m, 'front', 0.538, 0.545, 1.75, MAT.gap, -0.004); band(m, 'rear', 0.585, 0.592, -1.6, MAT.gap, -0.004); }
  handle(m, 0.09, 0.815, old ? MAT.black : MAT.paint); handle(m, -0.78, 0.825, old ? MAT.black : MAT.paint); if (q > 1) { m.seam('side', [[-1.45, 0.72], [-1.45, 0.87], [-1.6, 0.87], [-1.6, 0.72], [-1.45, 0.72]], 0.004); m.cut('side', rect(1.03, 0.62, 1.1, 0.655, 0.015), MAT.amber, { inset: -0.005, on: [MAT.paint] }); }
  wheel(m, 0.83, A[0], { r: R, w: 0.18 }); wheel(m, 0.82, A[1], { r: R, w: 0.18 }); doorMirror(m, 0.765, 0.985, 0.66, old ? MAT.black : MAT.paint, { w: 0.19 });
  m.mirror(); inside(m, { w: 0.65, rows: [0.05, -0.74], dash: [0.64, 0.9], back: 0.97, seat: 0.51 }); plate(m, 'front', old ? 0.4 : 0.375); plate(m, 'rear', 0.73);
  wipers(m, [[0.12, 0.945, 0.66, 0.955], [-0.5, 0.945, 0.05, 0.955]]); if (q > 1) m.tube([[0, 1.405, 0.12], [0, 1.56, -0.16]], 0.004, MAT.rubber, 4);
  if (taxi && q) { m.box([0, 1.425, -0.2], [0.42, 0.02, 0.14], MAT.black); m.box([0, 1.485, -0.2], [0.44, 0.1, 0.13], MAT.sign, { topd: 0.55, top: 0.94 }); } return m;
}
export const build = () => one('saloon', { paint: 'white' });
