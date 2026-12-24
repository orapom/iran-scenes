// The small rounded hatchback: the 206: the nose and front doors of its sister with a boot (sd206.js), a short round back with a deep window, lamps round the corners.
// After photographs from every side (SOURCES.md, hatch-*, p206-*, 206sd-*); 3.84 x 1.65 x 1.43 m, wheels 2.44 m apart.
import { MAT, rect, round } from './model.js';
import { arch, band, cabin, house, inside, plate, shell, wipers } from './body.js';
import { DOORS, nose, SHELL, TOPF } from './sd206.js';
import { one } from './show.js';

export const meta = {
  id: 'shared/car-hatch', name: { fa: 'سواری ۲۰۶', en: 'Small hatchback' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 1.9, d: 3.84, h: 1.44 }, sources: ['src/lib/cars/SOURCES.md, rows hatch-*, p206-*, 206sd-*'], budget: { tris: 38000 },
};
export const spec = { l: 3.835, w: 1.65, h: 1.43, wheelbase: 2.44, track: 0.71, lamp: [0.56, 0.68], tail: [0.68, 0.86] };
const o = -0.176, F = 1.918, B = -1.918, A = [1.124, -1.318], R = 0.29;
export function model(m, k207 = false) {   // k207: the later face (h207.js)
  const { q } = m;
  shell(m, { ...SHELL, z: [B, F], sq: [4.6, 7], bow: [0.22, 0.11], low: [[-1.9, 0.27], [-1.5, 0.22], [-1, 0.2], [1.0, 0.2], [1.85, 0.21]], top: [[-1.92, 0.97], [-1.75, 1.0], [-1.0, 0.99], ...TOPF.map(([z, y]) => [z + o, y])],
    rear: [[0.25, 0.1], [0.34, 0.025], [0.5, 0], [0.6, 0.02], [0.66, 0.045], [0.85, 0.06], [1.0, 0.09]] });
  if (q > 1) m.cut('top', rect(-1, -1.5, 0.64, 0.7), null, { face: 0.6 });
  house(m, { y: [0.92, 1.4], f: [1.33 + o, 0.36 + o], b: [-1.84, -1.36], x: [0.768, 0.575], sq: [4.2, 4], r: 0.065, crown: 0.035, bow: [0.1, 0.06], arc: [0.05, 0.05] });
  band(m, 'rear', 0.515, 0.61, -1.5, k207 ? MAT.paint : MAT.black, 0.012); arch(m, A[0], 0.335); arch(m, A[1], 0.33); nose(m, o, k207);
  m.cut('rear', round([[0.47, 0.79], [0.64, 0.72], [0.9, 0.73], [0.9, 0.95], [0.7, 0.94], [0.5, 0.85]], [0.05, 0.05, 0.02, 0.05, 0.06, 0.05]), MAT.tail, { face: 0.02, max: -1.5, inset: q > 1 ? 0.002 : 0, wall: MAT.gap });
  if (q) { m.cut('side', [[-1.4, 0.6], [-1.64, 0.68], [-1.54, 1.0], [-1.4, 1.02]], MAT.paint, { on: [MAT.tail], face: 0.02 }); m.cut('rear', round([[0.6, 0.73], [0.74, 0.725], [0.74, 0.765], [0.6, 0.775]], 0.015), MAT.reverse, { on: [MAT.tail], face: 0.03 }); m.cut('rear', round([[-0.3, 0.67], [0.31, 0.67], [0.33, 0.83], [-0.3, 0.83]], 0.025), MAT.paint2, { inset: 0.018, on: [MAT.paint], hi: -1.5 }); m.cut('rear', rect(-0.09, 0.37, 0.09, 0.415, 0.02), MAT.tail, { inset: 0.006, wall: MAT.gap }); }
  m.crease([[0, 0.4], [0.4, 0.4], [0.9, 0.42]], 0.3, 0.06, 'rear'); cabin(m, { ...DOORS(o), back: [[-0.9, 1.06], [0.64, 1.06], [0.5, 1.32], [-0.9, 1.335]], br: 0.09, bmin: -1.95, bhi: -1.1, lid: [[-0.1, 0.63], [0.5, 0.635], [0.54, 0.74]], cap: [-1.42, 0.83], wheels: { x: 0.778, r: R, w: 0.18, at: A } });
  if (q) m.seam('rear', [[0.6, 0.93], [0.7, 1.02], [0.55, 1.35], [0, 1.375]], 0.006, MAT.seam, { hi: -1.2 });
  m.mirror(); inside(m, { w: 0.62, rows: [0.02 + o, -0.76 + o], dash: [0.74 + o, 0.95], back: 1.01, seat: 0.54 }); plate(m, 'front', k207 ? 0.335 : 0.34, k207 ? { z: F + 0.0 } : {}); plate(m, 'rear', 0.75);
  if (q > 1) { m.box([0, 1.37, -1.4], [0.26, 0.022, 0.05], MAT.tail); const z = m.depth('rear', 0.05, 1.04, -1.8); m.tube([[0, 1.04, z - 0.02], [0.05, 1.07, z - 0.02], [0.42, 1.1, m.depth('rear', 0.42, 1.1, -1.75) - 0.014]], 0.008, MAT.rubber, 4); m.tube([[0, 1.42, 0.0], [0, 1.6, -0.25]], 0.004, MAT.rubber, 4); }
  wipers(m, [[0.05, 1.0, 0.62, 1.0], [-0.55, 1.0, 0.0, 1.0]]); return m;
}
export const build = () => one('hatch', { paint: 'silver' });
