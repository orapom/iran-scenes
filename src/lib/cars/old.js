// The old square saloon of Iran's streets: flat bonnet, upright front with a bright frame round grille and square lamps, chrome bumpers, slots in the back posts,
// little pressed steel wheels. After photographs of the front from three sides and of the roof and side (SOURCES.md, old-*); 4.30 x 1.61 x 1.42 m, wheels 2.50 m apart.
import { MAT, rect, round } from './model.js';
import { arch, bar, doorMirror, handle, house, inside, pane, plate, shell, wheel, wipers } from './body.js';
import { one } from './show.js';

export const meta = {
  id: 'shared/car-old', name: { fa: 'سواری قدیمی', en: 'Old square saloon' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 1.84, d: 4.3, h: 1.43 }, sources: ['src/lib/cars/SOURCES.md, rows old-*'], budget: { tris: 36000 },
};
export const spec = { l: 4.3, w: 1.61, h: 1.42, wheelbase: 2.5, track: 0.66, lamp: [0.52, 0.665], tail: [0.68, 0.66], solid: 1 }, paints = { white: 34, cream: 22, beige: 10, blue: 7, green: 6, red: 6, brown: 6, taxi: 5, grey: 4 };
const F = 2.06, B = -2.08, A = [1.37, -1.13], R = 0.295;
export function model(m) {
  const { q } = m, w = q > 1 ? 0.007 : 0.009;
  shell(m, { z: [B, F], w: 0.8, bot: 0.25, r: 0.04, sq: [11, 10], crown: 0.02, taper: [0.03, 0.05],
    top: [[-2.08, 0.885], [-1.95, 0.905], [-1.3, 0.95], [-0.7, 0.955], [0.7, 0.93], [1.05, 0.925], [1.6, 0.885], [2.06, 0.815]],
    side: [[0.25, 0.06], [0.36, 0.02], [0.55, 0.0], [0.76, 0.002], [0.79, 0.014], [0.95, 0.03]], front: [[0.25, 0.12], [0.4, 0.07], [0.52, 0.03], [0.8, 0]], rear: [[0.25, 0.14], [0.42, 0.06], [0.6, 0.02], [0.9, 0.0]] });
  if (q > 1) m.cut('top', rect(-1, -1.15, 0.64, 0.72), null, { face: 0.6 });
  house(m, { y: [0.9, 1.395], f: [0.99, 0.47], b: [-1.42, -0.93], x: [0.755, 0.585], sq: [6.5, 7], r: 0.045, crown: 0.03, bow: [0.05, 0.03] });
  arch(m, A[0], 0.33, { lip: 0.012, out: 0.005 }); arch(m, A[1], 0.315, { lip: 0.012, out: 0.005 });
  // the front: bright frame, grille, square lamps, amber at the corners
  m.cut('front', rect(-0.9, 0.55, 0.9, 0.775, 0.03), MAT.chrome, { inset: -0.006, min: 1.93, face: 0.02 }); m.cut('front', rect(-0.9, 0.565, 0.405, 0.76), MAT.grille, { inset: 0.03, wall: MAT.chrome, on: [MAT.chrome] }); m.cut('front', rect(0.42, 0.565, 0.645, 0.76, 0.02), MAT.head, { inset: 0.008, wall: MAT.gap, on: [MAT.chrome] }); m.cut('front', rect(0.665, 0.565, 0.9, 0.76, 0.012), MAT.amber, { on: [MAT.chrome], min: 1.94, face: 0.02 }); if (q > 1) { for (let i = 0; i < 6; i++) m.box([0, 0.59 + i * 0.029, F - 0.03], [0.8, 0.007, 0.012], MAT.silver); m.box([0, 0.662, F - 0.02], [0.02, 0.19, 0.02], MAT.chrome); }
  // the back: upright lamps in three colours, lid
  m.cut('rear', rect(0.6, 0.56, 0.9, 0.79, 0.015), MAT.tail, { inset: -0.008, wall: MAT.chrome, face: 0.02, max: -1.985 }); if (q) { m.cut('rear', rect(0.6, 0.715, 0.9, 0.79), MAT.amber, { on: [MAT.tail], face: 0.02 }); m.cut('rear', rect(0.6, 0.615, 0.9, 0.65), MAT.reverse, { on: [MAT.tail], face: 0.02 }); m.seam('rear', [[-0.1, 0.545], [0.55, 0.545], [0.56, 0.87]], w); m.seam('top', [[0.56, -1.5], [0.56, -2.03]], w); }
  const P = (s, z, x, k) => [[0, z], [x * 0.6, z - s * 0.012], [x - 0.07, z - s * 0.035], [x - 0.015, z - s * 0.075], [x, z - s * 0.13], [x, z - s * k]]; bar(m, P(1, 2.1, 0.822, 0.36), 0.475, 0.105, 0.05, MAT.chrome); bar(m, P(-1, -2.115, 0.822, 0.4), 0.475, 0.105, 0.05, MAT.chrome); if (q > 1) for (const s of [1, -1]) m.box([0.34, 0.475, s * 2.118], [0.05, 0.15, 0.06], MAT.black);
  pane(m, 'front', round([[-0.9, 0.975], [0.66, 0.97], [0.535, 1.35], [-0.9, 1.355]], 0.05), { lo: 0.2, rubber: 0.018 }); pane(m, 'rear', round([[-0.9, 1.0], [0.6, 1.0], [0.51, 1.335], [-0.9, 1.34]], 0.06), { hi: -0.7, rubber: 0.018 });
  pane(m, 'side', round([[0.77, 0.975], [-0.02, 0.975], [-0.02, 1.33], [0.43, 1.33]], [0.02, 0.015, 0.015, 0.04])); pane(m, 'side', round([[-0.1, 0.975], [-0.99, 0.975], [-0.79, 1.325], [-0.1, 1.33]], [0.015, 0.03, 0.04, 0.015])); if (q > 1) { m.cut('side', [[0.545, 0.97], [0.565, 0.97], [0.49, 1.335], [0.47, 1.335]], MAT.rubber, { on: [MAT.glass] }); m.cut('side', [[-0.735, 0.97], [-0.715, 0.97], [-0.715, 1.335], [-0.735, 1.335]], MAT.rubber, { on: [MAT.glass] }); for (let i = 0; i < 9; i++) { const t = i / 8; m.cut('side', [[-1.13 + t * 0.2, 1.02 + t * 0.27], [-1.075 + t * 0.2, 1.02 + t * 0.27], [-1.066 + t * 0.2, 1.037 + t * 0.27], [-1.121 + t * 0.2, 1.037 + t * 0.27]], MAT.gap, { inset: 0.006, on: [MAT.paint] }); } }
  if (q) { m.seam('side', [[0.53, 1.375], [0.87, 0.94], [0.88, 0.3]], w); m.seam('side', [[-0.06, 1.38], [-0.06, 0.3]], w); m.seam('side', [[-0.86, 1.37], [-1.06, 0.95], [-1.05, 0.72], [-0.82, 0.5], [-0.78, 0.3]], w); m.seam('side', [[0.88, 0.298], [-0.78, 0.298]], w); m.seam('side', [[1.95, 0.782], [-1.95, 0.782]], 0.006, MAT.paint2); m.seam('top', [[0.63, 2.03], [0.66, 1.0]], w); if (q > 1) { m.seam('top', [[-0.1, 1.07], [0.68, 1.02]], 0.014); for (let i = 0; i < 7; i++) m.cut('top', rect(0.1 + i * 0.05, 1.09, 0.125 + i * 0.05, 1.115), MAT.gap, { on: [MAT.paint] }); } }
  handle(m, 0.09, 0.855, MAT.chrome, { cup: false, h: 0.026 }); handle(m, -0.72, 0.865, MAT.chrome, { cup: false, h: 0.026 });
  wheel(m, 0.765, A[0], { r: R, w: 0.165, style: 'steel', rim: 0.6 }); wheel(m, 0.755, A[1], { r: R, w: 0.165, style: 'steel', rim: 0.6 }); doorMirror(m, 0.735, 1.0, 0.66, MAT.black, { w: 0.15, h: 0.1 });
  m.mirror(); inside(m, { w: 0.61, rows: [0.1, -0.66], dash: [0.62, 0.93], back: 0.98, seat: 0.55, mat: MAT.insideDark }); m.box([0, 0.35, 2.09], [0.5, 0.11, 0.012], MAT.black); m.quad([[-0.26, 0.295, 2.1], [0.26, 0.295, 2.1], [0.26, 0.405, 2.1], [-0.26, 0.405, 2.1]], MAT.plate, [0, 0, 1]); plate(m, 'rear', 0.7);
  wipers(m, [[0.05, 0.985, 0.52, 1.03], [-0.42, 0.985, -0.02, 1.03]]); return m;
}
export const build = () => one('old', { paint: 'cream' });
