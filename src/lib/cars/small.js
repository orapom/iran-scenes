// The small saloon seen most in Iran: a short, narrow, upright body with grey plastic bumpers, a thin strip along the doors and an extra little window behind
// the back door. After photographs from three sides (SOURCES.md, small-*); 3.94 x 1.61 x 1.46 m, wheels 2.35 m apart.
import { MAT, rect, round } from './model.js';
import { arch, doorMirror, handle, house, inside, mudflap, pane, plate, shell, wheel, wipers } from './body.js';
import { one } from './show.js';

export const meta = {
  id: 'shared/car-small', name: { fa: 'سواری کوچک', en: 'Small saloon' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 1.85, d: 3.94, h: 1.46 }, sources: ['src/lib/cars/SOURCES.md, rows small-*'], budget: { tris: 32000 },
};
export const spec = { l: 3.94, w: 1.61, h: 1.46, wheelbase: 2.35, track: 0.7, lamp: [0.58, 0.66], share: 26 };
const F = 1.97, B = -1.97, A = [1.25, -1.1], R = 0.275;
export function model(m) {
  const { q } = m;
  shell(m, { z: [B, F], w: 0.795, bot: 0.2, r: 0.045, sq: [6, 7], crown: 0.025, taper: [0.09, 0.07],
    top: [[-1.97, 0.93], [-1.8, 0.965], [-1.3, 0.985], [-0.9, 0.955], [0.6, 0.915], [1.0, 0.9], [1.5, 0.815], [1.85, 0.735], [1.97, 0.69]],
    side: [[0.2, 0.05], [0.33, 0.015], [0.5, 0.0], [0.62, 0.004], [0.8, 0.018], [0.98, 0.045]], front: [[0.2, 0.09], [0.3, 0.05], [0.5, 0.05], [0.56, 0.055], [0.7, 0.085]], rear: [[0.2, 0.1], [0.35, 0.05], [0.55, 0.05], [0.95, 0.1]] });
  if (q > 1) m.cut('top', rect(-1, -1.22, 0.64, 0.78), null, { face: 0.6 });
  house(m, { y: [0.885, 1.43], f: [1.02, 0.33], b: [-1.36, -0.79], x: [0.755, 0.585], sq: [6, 7], r: 0.045, crown: 0.028, bow: [0.045, 0.03] });
  // bumpers, strip, sill
  for (const [v, z0] of [['front', 1.58], ['rear', -1.5]]) { const s = v === 'front' ? 1 : -1; m.planes([[0, 1, 0, -0.235], [0, -1, 0, 0.525], [0, 0, s, -z0 * s]], MAT.black, { inset: -0.028, on: [MAT.paint], tag: 2 }); if (q > 1) m.planes([[0, 1, 0, -0.44], [0, -1, 0, 0.446], [0, 0, s, -z0 * s]], MAT.gap, { inset: 0.004, on: [MAT.black] }); }
  if (q) { m.cut('front', rect(-1, 0.275, 0.42, 0.34, 0.015), MAT.gap, { inset: 0.02, on: [MAT.black] }); m.cut('side', rect(-0.76, 0.5, 0.86, 0.542, 0.01), MAT.black, { inset: -0.01, on: [MAT.paint] }); m.cut('side', [[-2, 0.1], [2, 0.1], [2, 0.245], [-2, 0.245]], MAT.black, { on: [MAT.paint] }); }
  if (q) m.cut('front', rect(0.52, 0.425, 0.66, 0.465, 0.008), MAT.amber, { inset: -0.004, on: [MAT.black], face: 0.1 });
  arch(m, A[0], 0.325); arch(m, A[1], 0.32);
  // the front: lamps round the corner, the slatted opening, plate
  m.cut('front', round([[0.35, 0.575], [0.85, 0.575], [0.85, 0.715], [0.33, 0.7]], 0.03), MAT.head, { inset: q > 1 ? 0.006 : 0, wall: MAT.gap, face: 0.1, min: 1.7 });
  m.cut('front', round([[-0.3, 0.6], [0.29, 0.6], [0.27, 0.69], [-0.3, 0.69]], 0.02), MAT.grille, { inset: 0.025, wall: MAT.paint2, lo: 1.4 }); if (q > 1) for (const y of [0.63, 0.66]) m.box([0, y, m.depth('front', 0.05, 0.58, 1.9) - 0.012], [0.54, 0.012, 0.02], MAT.paint);
  // the back: lamps, recess of the plate, lid
  m.cut('rear', round([[0.44, 0.59], [0.85, 0.59], [0.85, 0.79], [0.45, 0.79]], 0.025), MAT.tail, { face: 0.1, max: -1.83 }); if (q) { m.cut('rear', rect(0.47, 0.64, 0.68, 0.7, 0.01), MAT.reverse, { on: [MAT.tail] }); m.cut('rear', rect(-0.5, 0.6, 0.3, 0.8, 0.02), MAT.paint2, { inset: 0.02, on: [MAT.paint], hi: -1.4 }); m.cut('rear', rect(-0.5, 0.79, 0.31, 0.825, 0.01), MAT.black, { inset: -0.012, on: [MAT.paint, MAT.paint2], hi: -1.4 }); }
  // windows
  pane(m, 'front', round([[-0.9, 0.965], [0.66, 0.965], [0.535, 1.385], [-0.9, 1.385]], 0.05), { lo: 0.2 }); pane(m, 'rear', round([[-0.9, 1.02], [0.61, 1.02], [0.52, 1.375], [-0.9, 1.375]], 0.06), { hi: -0.6, min: -1.45 });
  pane(m, 'side', round([[0.72, 0.975], [-0.06, 0.975], [-0.06, 1.365], [0.27, 1.365]], [0.03, 0.02, 0.02, 0.05])); pane(m, 'side', round([[-0.12, 0.975], [-0.82, 0.975], [-0.7, 1.365], [-0.12, 1.365]], 0.02)); pane(m, 'side', round([[-0.91, 0.985], [-1.12, 0.985], [-0.8, 1.35], [-0.785, 1.35]], [0.03, 0.03, 0.01, 0.01])); if (q > 1) m.cut('side', [[-0.6, 0.96], [-0.57, 0.96], [-0.57, 1.38], [-0.6, 1.38]], MAT.rubber, { on: [MAT.glass] });
  // seams of doors, bonnet, lid; handles, filler flap, side lamp
  if (q) { const w = q > 1 ? 0.005 : 0.007; m.seam('side', [[0.36, 1.395], [0.84, 0.95], [0.87, 0.85], [0.85, 0.26]], w); m.seam('side', [[-0.09, 1.395], [-0.09, 0.26]], w); if (q > 1) m.seam('side', [[-0.76, 1.395], [-0.88, 0.97], [-0.88, 0.62], [-0.72, 0.42], [-0.72, 0.26]], w); m.seam('side', [[0.85, 0.262], [-0.72, 0.262]], w); m.seam('side', [[0.9, 0.86], [1.4, 0.79], [1.7, 0.735]], w); m.seam('front', [[-0.1, 0.705], [0.66, 0.712]], w, MAT.gap, { min: 1.75 }); m.seam('top', [[-0.1, 0.99], [0.66, 0.96]], 0.02); m.seam('rear', [[0.42, 0.55], [0.42, 0.93]], w, MAT.gap, { hi: -1.4 }); m.seam('top', [[0.62, -1.38], [0.62, -1.95]], w); }
  handle(m, 0.06, 0.835); handle(m, -0.66, 0.835); if (q > 1) { m.seam('side', [[-1.32, 0.72], [-1.32, 0.86], [-1.46, 0.86], [-1.46, 0.72], [-1.32, 0.72]], 0.004); m.cut('side', rect(0.98, 0.64, 1.05, 0.68, 0.015), MAT.amber, { inset: -0.006 }); }
  wheel(m, 0.785, A[0], { r: R, w: 0.165 }); wheel(m, 0.78, A[1], { r: R, w: 0.165 }); mudflap(m, 0.78, A[1] - 0.33, R); doorMirror(m, 0.745, 1.0, 0.6);
  m.mirror(); inside(m, { w: 0.62, rows: [0.1, -0.56], dash: [0.62, 0.92], back: 1.0, seat: 0.55 }); plate(m, 'front', 0.39); plate(m, 'rear', 0.7);
  wipers(m, [[0.1, 0.975, 0.6, 0.99], [-0.45, 0.975, 0.05, 0.99]]); if (q > 1) m.tube([[0.05, 1.45, 0.25], [0.05, 1.62, 0.02]], 0.004, MAT.rubber, 4); return m;
}
export const build = () => one('small', { paint: 'silver' });
