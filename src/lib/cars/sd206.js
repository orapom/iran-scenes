// The rounded small saloon: the 206 with a boot (and its sister, the Rana): a steep round nose with lamps drawn back into the wings, one long arc of roof, a short high boot, round
// red lamps, black bumper corners. After photographs from every side (SOURCES.md, 206sd-*); 4.19 x 1.66 x 1.46 m, wheels 2.44 m apart.
import { MAT, disc, rect, round } from './model.js';
import { arch, band, cabin, house, inside, plate, shell, slat, wipers } from './body.js';
import { one } from './show.js';

export const meta = {
  id: 'shared/car-sd206', name: { fa: 'سواری ۲۰۶ صندوق‌دار', en: 'Rounded small saloon' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 1.9, d: 4.19, h: 1.47 }, sources: ['src/lib/cars/SOURCES.md, rows 206sd-*'], budget: { tris: 36000 },
};
export const spec = { l: 4.188, w: 1.655, h: 1.456, wheelbase: 2.442, track: 0.71, lamp: [0.56, 0.68], tail: [0.66, 0.83] };
const F = 2.094, B = -2.094, A = [1.3, -1.142], R = 0.29;
// The nose and the doors, the same on the hatchback (hatch.js): o moves them along the car.
const mv = (P, o) => P.map((p) => (Array.isArray(p[0]) ? mv(p, o) : [p[0] + o, p[1]]));
export const SHELL = { w: 0.824, r: 0.075, sq: [4.6, 6], bow: [0.22, 0.09], crown: 0.05, taper: [0.09, 0.08],
  side: [[0.2, 0.05], [0.32, 0.01], [0.5, 0], [0.65, 0.004], [0.85, 0.02], [1.0, 0.055]], front: [[0.2, 0.09], [0.3, 0.015], [0.45, 0], [0.54, 0.02], [0.6, 0.06]] };
export const TOPF = [[0.5, 0.955], [1.0, 0.93], [1.4, 0.87], [1.75, 0.765], [1.95, 0.665], [2.09, 0.58]];
export const DOORS = (o) => ({ front: [[-0.9, 0.99], [0.68, 0.965], [0.515, 1.34], [-0.9, 1.36]], fr: 0.07, cowl: [[-0.1, 1.29 + o], [0.68, 1.16 + o]],
  side: mv([[[0.84, 0.945], [-0.03, 0.965], [-0.04, 1.355], [0.08, 1.35], [0.24, 1.3], [0.56, 1.12]], [[-0.13, 0.965], [-0.86, 1.0], [-0.99, 1.09], [-0.94, 1.25], [-0.78, 1.325], [-0.6, 1.35], [-0.13, 1.36]]], o), sr: [[0.05, 0.02, 0.02, 0.08, 0.1, 0.1], [0.02, 0.08, 0.08, 0.1, 0.1, 0.1, 0.02]], post: [-0.125 + o, -0.035 + o, 0.975, 1.355],
  doors: mv([[[-0.08, 1.4], [0.1, 1.385], [0.28, 1.33], [0.9, 0.985], [0.93, 0.9], [0.86, 0.29]], [[-0.08, 1.4], [-0.08, 0.29]], [[-0.09, 1.4], [-0.62, 1.39], [-0.86, 1.34], [-1.07, 1.12], [-1.06, 0.95], [-0.93, 0.6], [-0.78, 0.29]]], o), sill: 0.288, bonnet: mv([[1.0, 0.94], [1.4, 0.87], [1.6, 0.815]], o),
  handles: [[0.08 + o, 0.84, { l: 0.13, h: 0.055 }], [-0.83 + o, 0.86, { l: 0.13, h: 0.055 }]], wink: [0.98 + o, 0.69], mirror: [0.75, 1.0, 0.68 + o, { w: 0.18, h: 0.13, d: 0.1 }] });
export function nose(m, o = 0, k207 = false) {
  const { q } = m; if (q) m.cut('side', round(mv([[-0.77, 0.55], [-0.77, 0.6], [0.74, 0.545], [0.74, 0.49]], o), 0.02), k207 ? MAT.paint : MAT.black, { inset: -0.014, on: [MAT.paint] });
  if (!k207) { band(m, 'front', 0.465, 0.555, 1.5 + o, MAT.black, 0.012);
    m.cut('front', round([[0.31, 0.6], [0.5, 0.578], [0.72, 0.61], [0.8, 0.72], [0.74, 0.78], [0.5, 0.71]], [0.01, 0.05, 0.06, 0.05, 0.03, 0.05]), MAT.head, { inset: q > 1 ? 0.004 : 0, wall: MAT.gap, face: 0.02, min: 1.5 + o }); if (q) m.cut('side', mv([[1.3, 0.55], [1.86, 0.55], [1.7, 0.7], [1.56, 0.8], [1.3, 0.95]], o), MAT.paint, { on: [MAT.head], face: 0.02 });
    if (q) { m.cut('front', round([[-0.2, 0.27], [0.34, 0.27], [0.52, 0.36], [0.54, 0.45], [-0.2, 0.45]], [0, 0.06, 0.05, 0.02, 0]), MAT.grille, { inset: 0.03, wall: MAT.gap, face: 0.1, on: [MAT.paint] }); m.cut('front', disc(0.64, 0.36, 0.052, 14), MAT.lens, { inset: 0.01, wall: MAT.gap, face: 0.03 }); m.seam('front', [[0, 0.64], [0.28, 0.63], [0.5, 0.73], [0.72, 0.79]], q > 1 ? 0.005 : 0.007, MAT.seam, { min: 1.5 + o }); if (q > 1) m.cut('top', round([[0.3, 1.3 + o], [0.46, 1.27 + o], [0.44, 1.35 + o], [0.3, 1.38 + o]], 0.01), MAT.gap, { inset: 0.008, on: [MAT.paint, MAT.gap] }); }
  } else {   // the later face: one big mouth under a thick dark bar, the plate on its lower lip, longer lamps
    m.cut('front', round([[0.36, 0.6], [0.58, 0.585], [0.76, 0.66], [0.8, 0.8], [0.74, 0.85], [0.52, 0.72]], [0.01, 0.05, 0.06, 0.04, 0.02, 0.08]), MAT.headDark, { inset: q > 1 ? 0.004 : 0, wall: MAT.gap, face: 0.02, min: 1.38 + o }); if (q) m.cut('side', mv([[1.2, 0.55], [1.72, 0.55], [1.5, 0.8], [1.42, 0.95], [1.2, 0.95]], o), MAT.paint, { on: [MAT.headDark], face: 0.02 });
    m.cut('front', round([[-0.2, 0.25], [0.36, 0.25], [0.45, 0.34], [0.5, 0.52], [0.4, 0.56], [-0.2, 0.54]], [0, 0.08, 0.08, 0.08, 0.08, 0]), MAT.grille, { inset: 0.03, wall: MAT.gap, lo: 1.2 }); if (q) { slat(m, 0.5, 0.49, 0.085, 0.05, MAT.black, 0.045); m.cut('front', round([[0.54, 0.31], [0.7, 0.36], [0.72, 0.44], [0.58, 0.41]], 0.03), MAT.gap, { inset: 0.012, wall: MAT.gap, face: 0.03, on: [MAT.paint] }); m.cut('front', disc(0.645, 0.378, 0.034, 12), MAT.lens, { on: [MAT.gap], face: 0.03 }); m.seam('front', [[0, 0.63], [0.3, 0.625], [0.5, 0.735], [0.72, 0.86]], q > 1 ? 0.005 : 0.007, MAT.seam, { min: 1.3 + o }); }
  }
}
export function model(m) {
  const { q } = m;
  shell(m, { ...SHELL, z: [B, F], low: [[-2.05, 0.3], [-1.5, 0.22], [-1, 0.2], [1.1, 0.2], [2, 0.21]], top: [[-2.09, 0.93], [-1.95, 0.985], [-1.5, 1.0], [-0.9, 0.985], ...TOPF], rear: [[0.25, 0.1], [0.36, 0.02], [0.52, 0], [0.62, 0.015], [0.68, 0.045], [0.85, 0.055], [1.0, 0.1]] });
  if (q > 1) m.cut('top', rect(-1, -1.45, 0.64, 0.74), null, { face: 0.6 });
  house(m, { y: [0.92, 1.42], f: [1.33, 0.36], b: [-1.75, -0.96], x: [0.768, 0.575], sq: [4.2, 4.4], r: 0.065, crown: 0.035, bow: [0.1, 0.07], arc: [0.05, 0.09] });
  band(m, 'rear', 0.535, 0.635, -1.62, MAT.black, 0.014); arch(m, A[0], 0.335); arch(m, A[1], 0.33); nose(m);
  m.cut('rear', round([[0.5, 0.775], [0.6, 0.735], [0.9, 0.745], [0.9, 0.9], [0.66, 0.915], [0.5, 0.86]], [0.05, 0.05, 0.02, 0.03, 0.06, 0.05]), MAT.tail, { face: 0.02, max: -1.66, inset: q > 1 ? 0.002 : 0, wall: MAT.gap });
  if (q) { m.cut('side', [[-1.5, 0.68], [-1.8, 0.72], [-1.72, 0.93], [-1.5, 0.95]], MAT.paint, { on: [MAT.tail], face: 0.02 }); m.cut('rear', round([[-0.3, 0.68], [0.3, 0.68], [0.33, 0.82], [-0.3, 0.82]], 0.025), MAT.paint2, { inset: 0.018, on: [MAT.paint], hi: -1.6 }); m.box([0, 0.83, -2.05], [0.6, 0.03, 0.03], MAT.paint); m.cut('rear', rect(-0.09, 0.4, 0.09, 0.45, 0.024), MAT.tail, { inset: 0.004, wall: MAT.gap }); }
  m.crease([[0, 0.42], [0.4, 0.42], [0.9, 0.44]], 0.3, 0.06, 'rear'); cabin(m, { ...DOORS(0), back: [[-0.9, 1.065], [0.62, 1.055], [0.51, 1.32], [-0.9, 1.34]], br: 0.07, bmin: -1.86, lid: [[-0.1, 0.655], [0.46, 0.66], [0.49, 0.88], [0.6, 0.97]], lidTop: [[0.61, -1.6], [0.59, -2.0]], cap: [-1.4, 0.8], wheels: { x: 0.778, r: R, w: 0.18, at: A } });
  m.mirror(); inside(m, { w: 0.62, rows: [0.02, -0.72], dash: [0.74, 0.95], back: 1.01, seat: 0.54 }); plate(m, 'front', 0.34); plate(m, 'rear', 0.75);
  wipers(m, [[0.05, 1.0, 0.62, 1.0], [-0.55, 1.0, 0.0, 1.0]]); if (q > 1) m.tube([[0, 1.44, 0.28], [0, 1.6, -0.1]], 0.004, MAT.rubber, 4); return m;
}
export const build = () => one('sd206', { paint: 'red' });
