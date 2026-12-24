// The old pickup: the Paykan with an open bed, built until 2015 and still at work: round lamps in a grille of wavy bright bars, black bumpers, a rack of tubes over the cab and
// round the bed. After photographs (SOURCES.md, paykanp-*, old-*); 4.38 x 1.61 x 1.75 m with the rack, wheels 2.50 m apart.
import { MAT, disc, rect } from './model.js';
import { arch, bar, cabin, house, inside, mudflap, plate, shell, wipers } from './body.js';
import { bed, rack } from './bed.js';
import { one } from './show.js';

export const meta = {
  id: 'shared/car-oldpickup', name: { fa: 'وانت پیکان', en: 'Old pickup' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 1.84, d: 4.38, h: 1.75 }, sources: ['src/lib/cars/SOURCES.md, rows paykanp-*, old-*'], budget: { tris: 38000 },
};
export const spec = { l: 4.38, w: 1.61, h: 1.75, wheelbase: 2.5, track: 0.66, lamp: [0.57, 0.665], tail: [0.7, 0.68], solid: 1, plate: { private: 6, public: 3 } }, paints = { white: 72, cream: 14, blue: 6, grey: 5, green: 3 };
const F = 2.06, B = -2.2, A = [1.37, -1.13], R = 0.295;
export function model(m) {
  const { q } = m, w = q > 1 ? 0.007 : 0.009;
  shell(m, { z: [B, F], w: 0.8, r: 0.03, sq: [11, 14], crown: 0.02, taper: [0.03, 0.02], bot: 0.25, low: [[-2.2, 0.38], [-1.5, 0.3], [-1.1, 0.25], [1.4, 0.25], [2.06, 0.3]],
    top: [[-2.2, 0.945], [0.0, 0.945], [0.7, 0.93], [1.05, 0.925], [1.6, 0.885], [2.06, 0.815]], side: [[0.25, 0.06], [0.36, 0.02], [0.55, 0.0], [0.76, 0.002], [0.79, 0.014], [0.95, 0.03]], front: [[0.25, 0.12], [0.4, 0.07], [0.52, 0.03], [0.8, 0]], rear: [[0.3, 0.04], [0.9, 0.0]] });
  if (q > 1) m.cut('top', rect(-1, -0.2, 0.64, 0.72), null, { face: 0.6 }); house(m, { y: [0.9, 1.395], f: [0.99, 0.47], b: [-0.32, -0.27], x: [0.755, 0.585], sq: [6.5, 12], r: 0.045, crown: 0.03, bow: [0.05, 0.0], arc: [0.02, 0.0] });
  bed(m, { z: [-0.4, -2.12], w: 0.7, y: [0.55, () => 0.955] }); arch(m, A[0], 0.33, { lip: 0.012, out: 0.005 }); arch(m, A[1], 0.32, { lip: 0.012, out: 0.005 });
  // round lamps at the ends of a grille of wavy bars
  m.cut('front', rect(-0.9, 0.565, 0.745, 0.775, 0.02), MAT.chrome, { inset: -0.004, face: 0.1, lo: 1.8 }); m.cut('front', rect(-0.9, 0.575, 0.735, 0.765), MAT.gap, { inset: 0.02, wall: MAT.silver, on: [MAT.chrome] });
  if (q) for (let i = 0; i < 7; i++) { const y = 0.592 + i * 0.026, s = i % 2 ? 1 : -1; m.tube([[0, y + s * 0.006, F - 0.016], [0.14, y - s * 0.006, F - 0.018], [0.3, y + s * 0.007, F - 0.022], [0.47, y, F - 0.028]], 0.0085, MAT.chrome, 4); }
  m.box([0.59, 0.67, F - 0.05], [0.24, 0.185, 0.02], MAT.silver); { const n = q > 1 ? 24 : 12, C = disc(0.59, 0.67, 0.092, n), D = disc(0.59, 0.67, 0.08, n), z = F - 0.012; for (let i = 0; i < n; i++) { const j = (i + 1) % n; m.quad([[...C[i], z], [...C[j], z], [...D[j], z + 0.006], [...D[i], z + 0.006]], MAT.chrome, [0, 0, 1]); m.quad([[...C[i], z], [...C[j], z], [...C[j], z - 0.04], [...C[i], z - 0.04]], MAT.chrome); const N = [0, 0, 1]; m.tri([0.59, 0.67, z + 0.014, ...N], [...D[i], z + 0.004, ...N], [...D[j], z + 0.004, ...N], MAT.head); } } m.box([0.62, 0.41, 2.0], [0.13, 0.055, 0.04], MAT.amber);
  const P = (s, z, x, k) => [[0, z], [x * 0.6, z - s * 0.012], [x - 0.07, z - s * 0.035], [x - 0.015, z - s * 0.075], [x, z - s * 0.13], [x, z - s * k]]; bar(m, P(1, 2.11, 0.822, 0.3), 0.485, 0.095, 0.05, MAT.black); bar(m, P(-1, -2.24, 0.81, 0.12), 0.45, 0.085, 0.05, MAT.black);
  m.cut('rear', rect(0.63, 0.57, 0.9, 0.79, 0.01), MAT.tail, { inset: -0.008, wall: MAT.chrome, face: 0.02, max: -2.13 }); if (q) { m.cut('rear', rect(0.6, 0.72, 0.9, 0.8), MAT.amber, { on: [MAT.tail], face: 0.02 }); m.cut('rear', rect(0.6, 0.62, 0.9, 0.655), MAT.reverse, { on: [MAT.tail], face: 0.02 }); }
  cabin(m, { front: [[-0.9, 0.975], [0.66, 0.97], [0.535, 1.35], [-0.9, 1.355]], fr: 0.05, back: [[-0.9, 1.03], [0.54, 1.03], [0.48, 1.32], [-0.9, 1.32]], bhi: -0.15, rubber: 0.016, side: [[[0.77, 0.975], [-0.08, 0.975], [-0.08, 1.33], [0.43, 1.33]]], sr: [[0.02, 0.015, 0.015, 0.04]], bar: 0.5,
    doors: [[[0.53, 1.375], [0.87, 0.94], [0.88, 0.3]], [[-0.13, 1.38], [-0.13, 0.3]]], sill: 0.298, cowl: [[-0.1, 1.07], [0.68, 1.02]], handles: [[0.02, 0.855, { cup: false, h: 0.026 }]], black: { handle: MAT.chrome }, mirror: [0.735, 1.0, 0.66, { w: 0.15, h: 0.1 }], wheels: { x: 0.765, r: R, w: 0.165, style: 'steel', at: A } });
  if (q) { m.seam('side', [[1.95, 0.782], [-2.1, 0.782]], 0.006, MAT.paint2); m.seam('top', [[0.63, 2.03], [0.66, 1.0]], w); m.seam('side', [[-0.36, 0.94], [-0.36, 0.3]], w); } mudflap(m, 0.77, A[1] - 0.35, 0.34); rack(m, 0.73, [0.55, -0.42, -2.1], [0.95, 1.38, 1.6]);
  m.mirror(); inside(m, { w: 0.61, rows: [0.14], bench: [0], dash: [0.62, 0.93], back: 0.98, seat: 0.55, mat: MAT.insideDark }); if (q > 1) m.box([0, 0.36, 2.09], [0.5, 0.1, 0.012], MAT.black); plate(m, 'front', 0.36, { z: 2.1 }); plate(m, 'rear', 0.69);
  wipers(m, [[0.05, 0.985, 0.52, 1.03], [-0.42, 0.985, -0.02, 1.03]]); return m;
}
export const build = () => one('oldpickup', { paint: 'white' });
