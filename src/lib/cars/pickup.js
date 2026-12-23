// The one-ton pickup, mostly blue: two round lamps one over the other at each corner, a grille of bright squares, steel bumper, and the sheet-iron sides that are welded on
// top of the bed with a shelf over the cab. After photographs from the front corner (SOURCES.md, pickup-*); 4.69 x 1.69 x 1.95 m with the sides, wheels 2.78 m apart.
import { MAT, disc, rect, round } from './model.js';
import { arch, bar, doorMirror, handle, house, inside, mudflap, pane, shell, wheel, wipers } from './body.js';
import { one } from './show.js';

export const meta = {
  id: 'shared/car-pickup', name: { fa: 'وانت', en: 'Pickup' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 2.0, d: 4.72, h: 1.96 }, sources: ['src/lib/cars/SOURCES.md, rows pickup-*'], budget: { tris: 36000 },
};
export const spec = { l: 4.69, w: 1.69, h: 1.95, wheelbase: 2.78, track: 0.7, lamp: [0.69, 0.74], tail: [0.72, 0.68], solid: 1, yellow: 1 }, paints = { blue: 74, white: 14, cream: 6, green: 3, grey: 3 };
const F = 2.27, A = [1.55, -1.23], R = 0.34;
export function model(m) {
  const { q } = m, w = q > 1 ? 0.007 : 0.009, Y = 1.07;
  shell(m, { z: [-0.5, F], w: 0.815, bot: 0.34, r: 0.045, sq: [9, 14], crown: 0.03, taper: [0.03, 0.0],
    top: [[-0.5, 1.05], [0.8, 1.04], [1.2, 1.03], [1.8, 0.985], [2.27, 0.91]], side: [[0.34, 0.05], [0.45, 0.02], [0.65, 0], [0.85, 0.004], [0.9, 0.018], [1.05, 0.04]], front: [[0.34, 0.08], [0.55, 0.03], [0.9, 0.0]], rear: [[0.34, 0], [1.05, 0]] });
  if (q > 1) m.cut('top', rect(-1, -0.44, 0.66, 0.82), null, { face: 0.6 });
  house(m, { y: [1.0, 1.575], f: [1.06, 0.56], b: [-0.47, -0.4], x: [0.765, 0.635], sq: [6.5, 12], r: 0.05, crown: 0.03, bow: [0.05, 0.0] });
  // the bed: its own skin, floor, ends
  const n = q > 1 ? 16 : q ? 8 : 3, L = [-0.56, -2.34], G = Array.from({ length: n + 1 }, (_, i) => { const z = L[0] + (L[1] - L[0]) * i / n; return [[0.79, 0.5, z], [0.82, 0.56, z], [0.835, 0.7, z], [0.835, 0.92, z], [0.845, 0.955, z], [0.845, Y, z]]; }); m.grid(G, MAT.paint, [0, 0.8, -1.4]);
  m.quad([[0, 0.76, L[0]], [0.8, 0.76, L[0]], [0.8, 0.76, L[1]], [0, 0.76, L[1]]], MAT.black, [0, 1, 0]); m.quad([[0, 0.74, L[0]], [0.8, 0.74, L[0]], [0.8, 0.74, L[1]], [0, 0.74, L[1]]], MAT.dark, [0, -1, 0]); m.quad([[0.8, 0.76, L[0]], [0.8, Y, L[0]], [0.8, Y, L[1]], [0.8, 0.76, L[1]]], MAT.paint2, [-1, 0, 0]);
  arch(m, A[0], 0.385, { lip: 0.02, out: 0.012, y: 0.35 }); arch(m, A[1], 0.385, { lip: 0.02, out: 0.012, y: 0.35, w: 0.25 });
  for (const [z, s] of [[L[0], 1], [L[1], -1]]) { m.grid([0.0, 0.3, 0.6, 0.84].map((x) => [0.5, 0.75, Y].map((y) => [x, y, z])), MAT.paint, [0, 0.8, -1.4]); m.quad([[0, 0.76, z - s * 0.04], [0.8, 0.76, z - s * 0.04], [0.8, Y, z - s * 0.04], [0, Y, z - s * 0.04]], MAT.paint2, [0, 0, -s]); m.quad([[0, Y, z], [0.84, Y, z], [0.84, Y, z - s * 0.04], [0, Y, z - s * 0.04]], MAT.paint, [0, 1, 0]); }
  // sheet-iron sides on top: posts, sheets with pressed ribs, rail; the shelf over the cab
  const T = 1.68, X = 0.85; m.box([X, (Y + T) / 2, (L[0] + L[1]) / 2], [0.012, T - Y, L[0] - L[1]], MAT.paint); m.box([X, T, (L[0] + L[1]) / 2], [0.045, 0.045, L[0] - L[1] + 0.04], MAT.paint); m.box([X, Y + 0.02, (L[0] + L[1]) / 2], [0.045, 0.04, L[0] - L[1] + 0.02], MAT.paint2);
  for (const z of q ? [L[0], -1.15, -1.75, L[1]] : [L[0], L[1]]) m.box([X + 0.012, (Y + T) / 2, z], [0.05, T - Y, 0.045], MAT.paint2); if (q > 1) for (const y of [1.28, 1.48]) m.box([X + 0.009, y, (L[0] + L[1]) / 2], [0.02, 0.02, L[0] - L[1]], MAT.paint2);
  m.box([0, 1.375, L[1]], [1.7, 0.62, 0.014], MAT.paint); m.box([0, T, L[1]], [1.74, 0.045, 0.045], MAT.paint); m.box([0, T, L[0]], [1.74, 0.045, 0.045], MAT.paint); if (q) for (const y of [1.15, 1.32, 1.5]) m.box([0, y, L[0]], [1.7, 0.03, 0.03], MAT.paint2); if (q > 1) for (const x of [0.28, 0.6]) m.box([x, 1.375, L[1] - 0.012], [0.035, 0.61, 0.03], MAT.paint2);
  m.quad([[0, 1.665, L[0]], [0.86, 1.665, L[0]], [0.92, 1.68, 0.82], [0, 1.68, 0.82]], MAT.paint, [0, 1, 0]); m.quad([[0, 1.65, L[0]], [0.86, 1.65, L[0]], [0.92, 1.665, 0.82], [0, 1.665, 0.82]], MAT.paint2, [0, -1, 0]); m.box([0.89, 1.745, 0.13], [0.014, 0.17, 1.4], MAT.paint, { yaw: 0.043 }); m.box([0, 1.76, 0.83], [1.84, 0.17, 0.014], MAT.paint, { tilt: 0.12 }); if (q) { m.box([0.89, 1.83, 0.13], [0.035, 0.03, 1.42], MAT.paint2, { yaw: 0.043 }); m.box([0, 1.845, 0.845], [1.86, 0.03, 0.035], MAT.paint2); m.tube([[0.84, 1.4, L[0]], [0.88, 1.66, -0.12]], 0.02, MAT.paint, 6); }
  // the front
  if (q) m.cut('front', rect(-0.9, 0.61, 0.79, 0.875, 0.02), MAT.silver, { inset: -0.006, lo: 2.0 }); m.cut('front', rect(-0.9, 0.62, 0.585, 0.865), MAT.gap, { inset: 0.03, wall: MAT.silver, lo: 2.0 }); if (q) { for (let i = 0; i < 4; i++) m.box([0, 0.655 + i * 0.06, F - 0.015], [1.15, 0.014, 0.03], MAT.silver); for (let i = 0; i < 6; i++) m.box([0.05 + i * 0.1, 0.742, F - 0.018], [0.012, 0.24, 0.028], MAT.silver); m.box([0.53, 0.742, F - 0.008], [0.09, 0.05, 0.02], MAT.amber); }
  for (const y of [0.805, 0.68]) { if (q > 1) m.cut('front', disc(0.69, y, 0.072, 22), MAT.chrome, { inset: -0.012, lo: 2.0 }); m.cut('front', disc(0.69, y, 0.06, q > 1 ? 22 : 10), MAT.head, { inset: q > 1 ? -0.004 : -0.01, lo: 2.0 }); }
  bar(m, [[0, 2.35], [0.5, 2.345], [0.74, 2.325], [0.83, 2.28], [0.85, 2.2], [0.85, 2.08]], 0.5, 0.13, 0.05, MAT.steel); bar(m, [[0, -2.4], [0.4, -2.4], [0.8, -2.4]], 0.5, 0.1, 0.05, MAT.steel);
  m.box([0.74, 0.68, L[1] - 0.012], [0.12, 0.24, 0.03], MAT.tail); if (q) { m.box([0.74, 0.76, L[1] - 0.014], [0.115, 0.07, 0.034], MAT.amber); m.box([0.74, 0.605, L[1] - 0.014], [0.115, 0.06, 0.034], MAT.reverse); }
  pane(m, 'front', round([[-0.9, 1.085], [0.68, 1.08], [0.58, 1.52], [-0.9, 1.525]], 0.06), { lo: 0.2, rubber: 0.02 }); pane(m, 'rear', round([[-0.9, 1.12], [0.55, 1.12], [0.52, 1.48], [-0.9, 1.48]], 0.05), { hi: -0.3 });
  pane(m, 'side', round([[0.87, 1.08], [-0.24, 1.08], [-0.24, 1.505], [0.5, 1.505]], [0.02, 0.03, 0.03, 0.04])); if (q > 1) m.cut('side', [[0.565, 1.07], [0.59, 1.07], [0.52, 1.51], [0.495, 1.51]], MAT.rubber, { on: [MAT.glass] });
  if (q) { m.seam('side', [[0.62, 1.55], [0.98, 1.06], [1.0, 0.4]], w); m.seam('side', [[-0.31, 1.55], [-0.31, 0.6], [-0.25, 0.4]], w); m.seam('side', [[1.0, 0.4], [-0.25, 0.4]], w); m.seam('side', [[1.0, 0.94], [2.2, 0.885]], w); if (q > 1) m.seam('top', [[-0.1, 1.15], [0.7, 1.09]], 0.016); }
  handle(m, -0.16, 0.95, MAT.chrome, { cup: false }); wheel(m, 0.79, A[0], { r: R, w: 0.19, style: 'steel', rim: 0.56 }); wheel(m, 0.785, A[1], { r: R, w: 0.19, style: 'steel', rim: 0.56 }); mudflap(m, 0.8, A[1] - 0.44, 0.5); doorMirror(m, 0.76, 1.17, 0.74, MAT.black, { w: 0.15, h: 0.22, d: 0.06 });
  m.mirror(); m.box([0, 0.5, -1.4], [0.7, 0.12, 1.9], MAT.dark); m.tube([[-0.75, 0.42, -1.23], [0.75, 0.42, -1.23]], 0.06, MAT.dark, 6); inside(m, { w: 0.66, rows: [0.1], dash: [0.72, 1.06], back: 1.12, seat: 0.68, floor: 0.45, bench: [0], mat: MAT.insideDark });
  if (q > 1) m.box([0, 0.5, 2.385], [0.55, 0.13, 0.01], MAT.black); m.quad([[-0.26, 0.444, 2.392], [0.26, 0.444, 2.392], [0.26, 0.556, 2.392], [-0.26, 0.556, 2.392]], MAT.plate, [0, 0, 1]); m.quad([[-0.26, 0.6, -2.375], [0.26, 0.6, -2.375], [0.26, 0.712, -2.375], [-0.26, 0.712, -2.375]], MAT.plate, [0, 0, -1]); wipers(m, [[0.05, 1.095, 0.54, 1.12], [-0.45, 1.095, -0.02, 1.12]]); return m;
}
export const build = () => one('pickup', { paint: 'blue' });
