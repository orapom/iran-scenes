// The small high hatchback: the Quick: the Saina's nose and doors, a short back with a wide sloping window, dark plastic round the wheel arches and along the sills, bars on the roof.
// After photographs from the corners (SOURCES.md, quick-*); 4.01 x 1.69 x 1.53 m, wheels 2.41 m apart.
import { MAT, rect, round } from './model.js';
import { arch, band, cabin, house, inside, plate, shell, wipers } from './body.js';
import { DOORS, FRONT, HOUSE } from './tiba.js';
import { nose } from './saina.js';
import { one } from './show.js';

export const meta = {
  id: 'shared/car-quick', name: { fa: 'سواری کوییک', en: 'Small high hatchback' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 1.92, d: 4.01, h: 1.55 }, sources: ['src/lib/cars/SOURCES.md, rows quick-*'], budget: { tris: 38000 },
};
export const spec = { l: 4.005, w: 1.69, h: 1.53, wheelbase: 2.41, track: 0.72, lamp: [0.58, 0.72], tail: [0.62, 0.86] };
const F = 2.12, B = -1.885, A = [1.25, -1.16], R = 0.3;
export function model(m) {
  const { q } = m;
  shell(m, { z: [B, F], w: 0.828, r: 0.065, sq: [4.8, 5.6], bow: [0.19, 0.1], crown: 0.045, taper: [0.1, 0.07], low: [[-1.9, 0.31], [-1.5, 0.24], [-1, 0.21], [1.1, 0.21], [2, 0.22]],
    top: [[-1.9, 0.95], [-1.75, 0.985], [-0.9, 0.98], [0.5, 0.96], [0.95, 0.95], [1.3, 0.905], [1.6, 0.845], [1.9, 0.76], [2.12, 0.68]],
    side: [[0.2, 0.05], [0.32, 0.012], [0.5, 0], [0.7, 0.004], [0.85, 0.02], [1.0, 0.05]], front: [[0.2, 0.08], [0.3, 0.01], [0.42, 0], [0.58, 0.025], [0.74, 0.11]], rear: [[0.25, 0.09], [0.36, 0.02], [0.5, 0], [0.62, 0.03], [0.67, 0.045], [0.95, 0.075]] });
  if (q > 1) m.cut('top', rect(-1, -1.6, 0.64, 0.74), null, { face: 0.6 }); house(m, { ...HOUSE, y: [0.92, 1.46], b: [-1.79, -1.32], arc: [0.06, 0.08], sq: [4.4, 4] });
  // the dark plastic: sills, wheel arches, the lower back and front corners
  if (q) { m.cut('side', [[-1.5, 0.1], [1.5, 0.1], [1.5, 0.3], [-1.5, 0.3]], MAT.black, { on: [MAT.paint], face: 0.4 }); m.cut('side', rect(-0.8, 0.44, 0.78, 0.475, 0.008), MAT.black, { inset: -0.01, on: [MAT.paint] }); } band(m, 'rear', 0.1, 0.4, -1.55, MAT.black, 0);
  arch(m, A[0], 0.335, { mat: MAT.black, lip: 0.05, out: 0.014 }); arch(m, A[1], 0.33, { mat: MAT.black, lip: 0.05, out: 0.014 }); nose(m);
  if (q > 1) m.seam('front', [[0, 0.262], [0.4, 0.27]], 0.024, MAT.silver, { face: 0.1 });
  m.cut('rear', round([[0.4, 0.8], [0.54, 0.73], [0.9, 0.735], [0.9, 0.96], [0.6, 0.945], [0.42, 0.87]], [0.04, 0.05, 0.02, 0.05, 0.06, 0.04]), MAT.tail, { face: 0.02, max: -1.45, inset: q > 1 ? 0.003 : 0, wall: MAT.gap });
  if (q) { m.cut('rear', round([[0.5, 0.775], [0.64, 0.765], [0.64, 0.8], [0.5, 0.81]], 0.012), MAT.reverse, { on: [MAT.tail], face: 0.03 }); m.cut('side', [[-1.3, 0.6], [-1.68, 0.72], [-1.52, 0.97], [-1.3, 1.0]], MAT.paint, { on: [MAT.tail, MAT.reverse], face: 0.02 }); m.cut('rear', rect(0.5, 0.34, 0.68, 0.385, 0.01), MAT.tail, { on: [MAT.black], face: 0.05 }); m.cut('rear', round([[-0.3, 0.7], [0.3, 0.7], [0.32, 0.84], [-0.3, 0.84]], 0.015), MAT.paint2, { inset: 0.016, on: [MAT.paint], hi: -1.4 }); if (q > 1) m.seam('rear', [[0, 0.3], [0.42, 0.3]], 0.05, MAT.silver, { on: [MAT.black], face: 0.2 }); }
  m.crease([[-1.6, 0.74], [-0.9, 0.7], [0.9, 0.74], [1.55, 0.68]], 0.2, 0.06);
  m.crease([[0, 0.5], [0.4, 0.5], [0.9, 0.52]], 0.3, 0.06, 'rear');
  cabin(m, { ...FRONT, back: [[-0.9, 1.0], [0.66, 1.0], [0.52, 1.35], [-0.9, 1.37]], br: 0.1, bmin: -1.9, ...DOORS, bonnet: [[0.87, 0.94], [1.3, 0.875], [1.6, 0.82]], nose: [[-0.1, 0.752], [0.31, 0.75], [0.36, 0.745]], lid: [[-0.1, 0.56], [0.52, 0.565], [0.56, 0.72]], cap: [-1.45, 0.82], wink: [1.0, 0.74], black: { mirror: MAT.paint }, wheels: { x: 0.79, r: R, w: 0.18, style: 'alloy', at: A } });
  if (q) { m.seam('rear', [[0.63, 0.93], [0.7, 1.0], [0.57, 1.37], [-0.1, 1.41]], 0.006, MAT.seam, { hi: -1.2 }); m.seam('side', [[1.6, 0.58], [1.72, 0.66], [1.8, 0.68]], 0.005); }
  if (q) m.tube([[0.53, 1.44, 0.12], [0.535, 1.475, 0.0], [0.535, 1.495, -0.5], [0.53, 1.47, -1.0], [0.52, 1.41, -1.16]], 0.016, MAT.grey, 6);
  m.mirror(); inside(m, { w: 0.62, rows: [-0.08, -0.78], dash: [0.62, 0.95], back: 1.03, seat: 0.56 }); plate(m, 'front', 0.47); plate(m, 'rear', 0.77);
  if (q > 1) { m.box([0, 1.41, -1.36], [0.3, 0.025, 0.04], MAT.tail); const z = m.depth('rear', 0.05, 1.02, -1.75); m.tube([[0, 1.0, z - 0.015], [0.06, 1.03, z - 0.015], [0.45, 1.06, m.depth('rear', 0.45, 1.06, -1.72) - 0.014]], 0.009, MAT.rubber, 4); }
  wipers(m, [[0.08, 1.0, 0.6, 1.0], [-0.5, 1.0, 0.03, 1.0]]); return m;
}
export const build = () => one('quick', { paint: 'white' });
