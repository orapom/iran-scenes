// The bead makers: lumps of lapis lazuli and turquoise, flint micro-blades for sawing, little drill heads of jasper, a grooved stone on which beads are rubbed
// round, finished strings. Such tools lay in the grave of a stone cutter (2701) and in waste heaps with blades, turquoise and lapis chips (nomination file pp. 110, 337-340).
import { alone } from './index.js';
import { Yard, WHITE, LAPIS, TURQ, RED, FLINT, WOOD } from './kit.js';
import { hash } from '../mesh.js';
export const meta = { id: 'shahr-e-sukhteh/bead-yard', name: { fa: 'کارگاه مهره‌سازی: لاجورد و فیروزه', en: 'Bead makers: lapis and turquoise' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 6, d: 4, h: 2.3 }, sources: ['places/shahr-e-sukhteh/NOTES.md#crafts'], budget: { tris: 12000 } };
export function beadYard(k, x, z, t = 0) {
  const Y = new Yard(k, x, z, t); Y.awning(0, 0, 4.2, 2.9); Y.mat(-0.9, 0.35, 0.8, 0.6); Y.mat(1.05, 0.35, 0.8, 0.6);
  const lumps = (u, v, r, n, col, s) => { for (let i = 0; i < n; i++) { const a = hash(i, u * 3) * 6.283, q = r * Math.sqrt(hash(i, v * 5 + 2)), e = s * (0.6 + hash(i, 4) * 0.8); Y.board(u + Math.cos(a) * q, v + Math.sin(a) * q, 0.03 + e / 2 + (q < r * 0.4 ? s * 0.6 : 0), e, e * 0.8, e * 0.9, a, col, 0.25); } };
  lumps(-1.35, 0.55, 0.13, 13, LAPIS, 0.06); lumps(-0.95, 0.65, 0.1, 9, TURQ, 0.035); lumps(1.5, 0.6, 0.1, 9, RED, 0.035);
  Y.board(-0.75, 0.3, 0.055, 0.34, 0.07, 0.2, 0.15, FLINT, 0.25); for (let i = 0; i < 4; i++) Y.board(-0.86 + i * 0.07, 0.31, 0.094, 0.012, 0.008, 0.17, 0.15, [70, 60, 52], 0.25);   // the grooved stone
  for (let i = 0; i < 9; i++) Y.board(-0.4 + (i % 3) * 0.035, 0.45 + Math.floor(i / 3) * 0.07, 0.032, 0.009, 0.004, 0.05, 0.2 * (i % 4), [150, 130, 104], 0.25);
  Y.board(1.0, 0.42, 0.04, 0.3, 0.035, 0.16, -0.1, WOOD); for (let i = 0; i < 5; i++) Y.lathe(0.9 + i * 0.05, 0.42, [[0.006, 0], [0.007, 0.006], [0.001, 0.007]], i % 2 ? LAPIS : TURQ, { up: 0.058, sides: 6, wob: 0 }); Y.pole([1.0, 0.42, 0.066], [1.02, 0.36, 0.42], 0.007, WOOD); Y.pole([0.8, 0.36, 0.24], [1.22, 0.42, 0.26], 0.006, WOOD);
  const ring = (u, v, a, b, cols) => { for (let i = 0; i < 40; i++) { const w = i / 40 * 6.283; Y.lathe(u + Math.cos(w) * a, v + Math.sin(w) * b, [[0.005, 0], [0.008, 0.006], [0.005, 0.012]], cols[i % cols.length], { up: 0.028, sides: 6, wob: 0 }); } }; ring(1.45, 0.2, 0.12, 0.09, [LAPIS, LAPIS, WHITE]); ring(0.6, 0.65, 0.11, 0.08, [TURQ, WHITE, TURQ, RED]);
  Y.man(-0.85, -0.42, 0, 'sitCross', 'man', 'kilt'); Y.man(1.0, -0.38, 0.05, 'sitCross', 'man', 'gownMan'); Y.man(1.9, 1.5, -2.6, 'stand', 'woman', 'gown'); Y.chips(-1, 0.8, 0.9, 46, [LAPIS, TURQ, FLINT, WHITE], 0.016); return Y;
}
export const build = () => alone(beadYard);
