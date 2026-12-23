// The minibus of Iran's town and village roads: a blunt nose with a dark grille panel, big flat screen, a row of windows, steel bumper. After photographs in Iranian
// streets and the side view of its longer sister (SOURCES.md, minibus-*); 5.95 x 2.08 x 2.55 m, wheels 3.50 m apart, two at each end of the back axle.
import { MAT, rect, round } from './model.js';
import { arch, bar, house, inside, mudflap, pane, shell, wheel, wipers } from './body.js';
import { one } from './show.js';

export const meta = {
  id: 'shared/car-minibus', name: { fa: 'مینی‌بوس', en: 'Minibus' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 2.5, d: 6.06, h: 2.56 }, sources: ['src/lib/cars/SOURCES.md, rows minibus-*'], budget: { tris: 42000 },
};
export const spec = { l: 5.95, w: 2.08, h: 2.55, wheelbase: 3.5, track: 0.88, lamp: [0.72, 0.89], tail: [0.93, 0.85], solid: 1, yellow: 1 }, paints = { cream: 30, white: 34, red: 18, blue: 10, green: 4, taxi: 4 };
const F = 2.92, B = -2.95, A = [2.02, -1.48], R = 0.37;
export function model(m) {
  const { q } = m, w = q > 1 ? 0.007 : 0.01, X = 1.03;
  shell(m, { z: [B, F], w: X, bot: 0.45, r: 0.035, sq: [6.5, 13], crown: 0.02, taper: [0.05, 0.01],
    top: [[-2.95, 1.43], [2.3, 1.43], [2.5, 1.415], [2.75, 1.33], [2.92, 1.22]], side: [[0.45, 0.02], [0.6, 0.0], [1.0, 0], [1.43, 0.012]], front: [[0.45, 0.08], [0.6, 0.02], [0.85, 0.0], [1.08, 0.01], [1.25, 0.05]], rear: [[0.45, 0.03], [0.7, 0], [1.43, 0.01]] });
  if (q > 1) m.cut('top', rect(-1.2, -2.85, 0.92, 2.2), null, { face: 0.6 });
  house(m, { y: [1.36, 2.49], f: [2.62, 2.32], b: [-2.94, -2.86], x: [1.018, 0.9], sq: [6.5, 13], r: 0.12, crown: 0.055, bow: [0.05, 0.0] });
  arch(m, A[0], 0.44, { y: 0.4, lip: 0.03, out: 0.014 }); arch(m, A[1], 0.44, { y: 0.4, lip: 0.03, out: 0.014, w: 0.42 });
  // the front: panel with slats and square lamps, vents, flashers
  m.cut('front', round([[-1.2, 0.73], [0.86, 0.73], [0.9, 1.06], [-1.2, 1.06]], 0.03), MAT.black, { inset: q ? -0.008 : 0, lo: 2.6 }); if (q) { for (let i = 0; i < 6; i++) m.cut('front', rect(-1.2, 0.765 + i * 0.046, 0.56, 0.787 + i * 0.046), MAT.gap, { inset: 0.015, on: [MAT.black], lo: 2.6 }); }
  m.cut('front', rect(0.61, 0.8, 0.83, 0.99, 0.035), MAT.head, { inset: 0.006, wall: MAT.chrome, lo: 2.6 }); if (q) { m.cut('front', rect(0.7, 1.12, 0.98, 1.17, 0.012), MAT.amber, { inset: -0.012, face: 0.05, min: 2.55 }); if (q > 1) for (let i = 0; i < 3; i++) m.cut('front', rect(0.44, 1.115 + i * 0.024, 0.64, 1.127 + i * 0.024), MAT.gap, { inset: 0.008, on: [MAT.paint] }); m.seam('front', [[-0.1, 1.095], [0.38, 1.095], [0.36, 1.28]], w, MAT.gap, { lo: 2.4 }); }
  bar(m, [[0, 2.99], [0.6, 2.98], [0.9, 2.93], [1.0, 2.83], [1.03, 2.68], [1.035, 2.52]], 0.61, 0.17, 0.05, MAT.black); bar(m, [[0, -3.0], [0.6, -3.0], [1.02, -3.0]], 0.56, 0.12, 0.05, MAT.black);
  m.cut('rear', rect(0.86, 0.68, 1.2, 1.02, 0.02), MAT.tail, { inset: -0.01, wall: MAT.black, face: 0.02, max: -2.87 }); if (q) { m.cut('rear', rect(0.86, 0.9, 1.2, 1.02), MAT.amber, { on: [MAT.tail], face: 0.02 }); m.cut('rear', rect(0.86, 0.76, 1.2, 0.83), MAT.reverse, { on: [MAT.tail], face: 0.02 }); }
  pane(m, 'front', round([[-1.2, 1.51], [0.87, 1.5], [0.8, 2.26], [-1.2, 2.28]], 0.09), { min: 2.2, rubber: 0.025 }); for (const [a, b] of [[-1.2, -0.04], [0.02, 0.74]]) pane(m, 'rear', round([[a, 1.5], [b, 1.5], [b, 2.2], [a, 2.2]], 0.05), { hi: -2.5, rubber: 0.02 });
  pane(m, 'side', round([[2.45, 1.47], [2.16, 1.47], [2.16, 2.22], [2.27, 2.22]], [0.03, 0.02, 0.03, 0.05]), { rubber: 0.02 }); pane(m, 'side', round([[2.05, 1.47], [1.36, 1.47], [1.36, 2.22], [2.05, 2.22]], 0.05), { rubber: 0.02 });
  for (let i = 0; i < 5; i++) { const z = 1.2 - i * 0.79; pane(m, 'side', round([[z, 1.49], [z - 0.69, 1.49], [z - 0.69, 2.2], [z, 2.2]], 0.06), { rubber: 0.02 }); if (q > 1) m.cut('side', rect(z - 0.355, 1.47, z - 0.335, 2.22), MAT.silver, { on: [MAT.glass] }); }
  if (q) { m.seam('side', [[2.1, 2.3], [2.1, 1.2], [2.02, 0.9]], w); m.seam('side', [[1.29, 2.3], [1.29, 0.5]], w); m.seam('side', [[0.46, 2.3], [0.46, 0.5]], w); for (const y of [1.4, 0.66]) m.seam('side', [[2.45, y], [-2.9, y]], 0.014, MAT.paint2); m.seam('side', [[2.35, 2.33], [-2.9, 2.33]], 0.02, MAT.paint2); m.seam('rear', [[0, 0.62], [0, 2.3]], w); m.seam('rear', [[0.82, 0.62], [0.82, 2.3], [-0.1, 2.3]], w); m.cut('side', rect(-2.6, 1.02, 1.9, 1.1), MAT.paint2, { on: [MAT.paint] }); }
  if (q) for (const [z, y] of [[1.4, 1.28], [0.55, 1.28]]) { m.box([m.depth('side', z, y, X) + 0.02, y, z], [0.03, 0.022, 0.15], MAT.chrome); }
  wheel(m, 0.985, A[0], { r: R, w: 0.21, style: 'steel', rim: 0.58 }); wheel(m, 0.98, A[1], { r: R, w: 0.21, style: 'steel', rim: 0.58 }); if (q) wheel(m, 0.74, A[1], { r: R, w: 0.2, style: 'steel', rim: 0.58 }); mudflap(m, 0.98, A[1] - 0.52, 0.55);
  if (q) { m.tube([[1.0, 1.56, 2.36], [1.2, 1.6, 2.52], [1.2, 2.06, 2.52], [0.96, 2.2, 2.34]], 0.011, MAT.black, 5); m.box([1.2, 1.83, 2.5], [0.17, 0.32, 0.05], MAT.black); m.quad([[1.13, 1.69, 2.474], [1.27, 1.69, 2.474], [1.27, 1.97, 2.474], [1.13, 1.97, 2.474]], MAT.chrome, [0, 0, -1]); }
  m.mirror(); inside(m, { w: 0.85, floor: 0.8, seat: 1.2, back: 1.72, rows: [1.7, 0.75, 0.0, -0.75, -1.5, -2.25], bench: [5], dash: [2.12, 1.5], wheel: [0.46, 1.5, 1.98] });
  m.box([0, 0.52, 3.02], [0.56, 0.14, 0.012], MAT.black); m.quad([[-0.26, 0.464, 3.028], [0.26, 0.464, 3.028], [0.26, 0.576, 3.028], [-0.26, 0.576, 3.028]], MAT.plate, [0, 0, 1]); m.quad([[-0.7, 0.77, -2.972], [-0.18, 0.77, -2.972], [-0.18, 0.882, -2.972], [-0.7, 0.882, -2.972]], MAT.plate, [0, 0, -1]);
  wipers(m, [[0.2, 1.52, 0.75, 1.56], [-0.5, 1.52, 0.05, 1.56]]); return m;
}
export const build = () => one('minibus', { paint: 'cream' });
