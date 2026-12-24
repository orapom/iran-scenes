// The long flat saloon with slim square lamps: the 405, for thirty years the commonest big saloon of Iran. A black bumper band with a thin bright line on it, slats in the
// body's colour between the lamps, plate in the rear bumper. After photographs from every side (SOURCES.md, p405-*); 4.41 x 1.70 x 1.41 m, wheels 2.67 m apart.
import { MAT, rect, round } from './model.js';
import { arch, band, cabin, house, inside, plate, shell, wipers } from './body.js';
import { one } from './show.js';

export const meta = {
  id: 'shared/car-s405', name: { fa: 'سواری ۴۰۵', en: 'Saloon 405' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 1.95, d: 4.41, h: 1.42 }, sources: ['src/lib/cars/SOURCES.md, rows p405-*'], budget: { tris: 36000 },
};
export const spec = { l: 4.41, w: 1.7, h: 1.41, wheelbase: 2.67, track: 0.73, lamp: [0.58, 0.63], tail: [0.66, 0.7] };
export const F = 2.205, B = -2.205, A = [1.4, -1.27], R = 0.295;
// the body and cabin the 405 shares with its younger sister (saloon.js) and the taxis
export const HOUSE = { y: [0.85, 1.38], f: [1.13, 0.32], b: [-1.7, -0.9], x: [0.79, 0.6], sq: [6, 6], r: 0.045, crown: 0.03, bow: [0.07, 0.05], arc: [0.03, 0.035] };
export const CABIN = {
  front: [[-0.9, 0.89], [0.71, 0.88], [0.55, 1.345], [-0.9, 1.355]], fr: 0.05, back: [[-0.9, 0.99], [0.66, 0.985], [0.54, 1.335], [-0.9, 1.345]], bmin: -1.8,
  side: [[[0.8, 0.88], [-0.03, 0.88], [-0.075, 1.315], [0.22, 1.315]], [[-0.1, 0.88], [-1.06, 0.89], [-1.07, 0.93], [-0.8, 1.29], [-0.145, 1.315]]], sr: [[0.03, 0.02, 0.02, 0.07], [0.02, 0.02, 0.03, 0.08, 0.02]], bar: -0.82, post: [-0.135, -0.04, 0.91, 1.31],
  doors: [[[0.36, 1.37], [0.96, 0.89], [1.0, 0.8], [0.98, 0.27]], [[-0.09, 1.37], [-0.06, 0.88], [-0.06, 0.27]], [[-0.8, 1.36], [-1.12, 0.95], [-1.08, 0.72], [-0.86, 0.45], [-0.82, 0.27]]], sill: 0.268, bonnet: [[1.05, 0.84], [1.5, 0.765], [2.0, 0.685]], cowl: [[-0.1, 1.1], [0.72, 1.03]],
  handles: [[0.13, 0.755], [-0.83, 0.765]], cap: [-1.56, 0.78], wink: [1.12, 0.62], mirror: [0.765, 0.965, 0.72, { w: 0.18, h: 0.11 }],
};
export function model(m, extra = null) {   // extra: what is painted on before the doors are cut (the taxis' band)
  const { q } = m;
  shell(m, { z: [B, F], w: 0.845, r: 0.03, sq: [8, 9], bow: [0.09, 0.05], crown: 0.02, taper: [0.075, 0.06], low: [[-2.2, 0.31], [-1.7, 0.24], [-1.2, 0.2], [1.2, 0.2], [2.2, 0.24]],
    top: [[-2.2, 1.0], [-2.05, 0.985], [-1.6, 0.955], [-0.9, 0.915], [0.6, 0.88], [1.05, 0.865], [1.6, 0.795], [2.0, 0.715], [2.2, 0.68]],
    side: [[0.19, 0.06], [0.3, 0.012], [0.5, 0], [0.62, 0.0], [0.72, 0.012], [0.97, 0.045]], front: [[0.2, 0.1], [0.3, 0.035], [0.44, 0.0], [0.53, 0], [0.55, 0.055], [0.7, 0.1]], rear: [[0.25, 0.1], [0.36, 0.025], [0.48, 0], [0.6, 0], [0.62, 0.045], [0.8, 0.04], [1.0, 0.03]] });
  if (q > 1) m.cut('top', rect(-1, -1.45, 0.68, 0.8), null, { face: 0.6 }); house(m, HOUSE);
  // bumpers: the dark band with its bright line, a dark lip in front, the strip along the doors
  band(m, 'front', 0.44, 0.535, 1.78, MAT.black, 0.02); band(m, 'rear', 0.5, 0.605, -1.63, MAT.black, 0.02); band(m, 'front', 0.1, 0.3, 1.7, MAT.black, 0); if (q > 1) { band(m, 'front', 0.517, 0.525, 1.78, MAT.chrome, 0.002, { on: [MAT.black] }); band(m, 'rear', 0.587, 0.595, -1.63, MAT.chrome, 0.002, { on: [MAT.black] }); }
  if (q) { m.cut('side', rect(-0.86, 0.485, 0.97, 0.545, 0.008), MAT.black, { inset: -0.014, on: [MAT.paint] }); m.cut('front', round([[-0.2, 0.33], [0.42, 0.33], [0.5, 0.44], [-0.2, 0.44]], 0.01), MAT.grille, { inset: 0.02, wall: MAT.gap, face: 0.1, on: [MAT.paint, MAT.black] }); }
  arch(m, A[0], 0.335); arch(m, A[1], 0.325);
  // lamps square and slim, the turn signal outside; the slats between
  m.cut('front', round([[0.38, 0.55], [0.86, 0.55], [0.86, 0.685], [0.42, 0.685]], 0.008), MAT.headOne, { inset: q > 1 ? 0.008 : 0, wall: MAT.gap, face: 0.08, min: 1.86 }); if (q) m.cut('front', [[0.705, 0.55], [0.86, 0.55], [0.86, 0.69], [0.7, 0.69]], MAT.lens, { face: 0.05, on: [MAT.headOne], min: 1.86 });
  m.cut('front', [[-0.2, 0.56], [0.365, 0.56], [0.4, 0.665], [-0.2, 0.665]], MAT.gap, { inset: 0.04, wall: MAT.paint2, lo: 1.7 }); if (q) for (const y of [0.585, 0.612, 0.639]) m.box([0, y, 2.125 - (y - 0.55) * 0.35], [0.74 + (y - 0.585) * 0.5, 0.014, 0.05], MAT.paint, { tilt: -0.35 });
  m.cut('rear', round([[0.46, 0.635], [0.86, 0.635], [0.86, 0.82], [0.46, 0.82]], 0.012), MAT.tail, { face: 0.08, max: -1.99, inset: q > 1 ? 0.004 : 0, wall: MAT.gap }); if (q) { m.cut('rear', rect(0.48, 0.65, 0.68, 0.69, 0.004), MAT.reverse, { on: [MAT.tail], face: 0.1 }); m.cut('rear', [[-0.2, 0.33], [0.36, 0.33], [0.36, 0.6], [-0.2, 0.6]], MAT.black, { inset: 0.02, on: [MAT.black, MAT.paint], hi: -1.6 }); m.box([0, 0.99, -2.17], [0.3, 0.018, 0.02], MAT.tail); }
  extra?.(); cabin(m, { ...CABIN, nose: [[-0.1, 0.688], [0.72, 0.692]], lid: [[-0.1, 0.63], [0.44, 0.63], [0.44, 0.83], [0.66, 0.84], [0.68, 0.98]], lidTop: [[0.68, -1.66], [0.675, -2.2]], wheels: { x: 0.806, r: R, w: 0.18, at: A } });
  m.mirror(); inside(m, { w: 0.65, rows: [-0.02, -0.86], dash: [0.66, 0.88], back: 0.95, seat: 0.5 }); plate(m, 'front', 0.435); plate(m, 'rear', 0.455);
  wipers(m, [[0.1, 0.92, 0.66, 0.93], [-0.5, 0.92, 0.04, 0.93]]); if (q > 1 && !extra) m.tube([[0, 1.41, 0.2], [0, 1.56, -0.12]], 0.004, MAT.rubber, 4); return m;
}
export const build = () => one('s405', { paint: 'silver' });
