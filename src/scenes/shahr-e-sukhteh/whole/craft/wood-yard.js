// The comb and tool maker: poplar and tamarisk wood, half-made and finished combs on a board, a copper adze and flint blades. Unfinished wooden things, combs, a ruler and hooks were
// found in Building 1 (building 1 paper p. 40; report 3 pp. 560-570); the bench of a log is ours.
import { alone } from './index.js';
import { Yard, WOOD, FLINT } from './kit.js';
import { bundles } from '../things/stores.js';
import { lin } from '../mesh.js';
export const meta = { id: 'shahr-e-sukhteh/wood-yard', name: { fa: 'کارگاه شانه و چوب', en: 'Comb and wood maker' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 5, d: 3.5, h: 2.3 }, sources: ['places/shahr-e-sukhteh/NOTES.md#crafts'], budget: { tris: 7000 } };
export function woodYard(k, x, z, t = 0) {
  const Y = new Yard(k, x, z, t), PALE = lin([206, 172, 118]), COPPER = lin([168, 104, 62]); Y.awning(0, 0, 3.6, 2.7); Y.pole([-0.95, 0.35, 0.13], [0.75, 0.45, 0.14], 0.15, WOOD, { sides: 10 }); Y.board(-0.2, 0.4, 0.31, 0.5, 0.03, 0.12, 0.2, PALE); Y.man(-0.2, -0.2, 0, 'shsChipPick', 'man', 'kilt', { load: 'adze' }); Y.pole([0.45, 0.02, 0.03], [0.8, 0.1, 0.04], 0.013, WOOD); Y.board(0.44, 0.0, 0.05, 0.05, 0.11, 0.02, 0.2, COPPER, 0.25);
  Y.mat(1.35, 0.4, 0.4, 0.55); for (let i = 0; i < 6; i++) { const u = 1.15 + (i % 2) * 0.32, v = 0.08 + Math.floor(i / 2) * 0.3; Y.board(u, v, 0.034, 0.11, 0.012, 0.05, 0.1 * i, PALE); if (i > 1) for (let q = 0; q < 9; q++) Y.board(u - 0.045 + q * 0.011, v + 0.05, 0.034, 0.005, 0.008, 0.06, 0, PALE); }
  Y.chips(-0.2, 0.6, 0.9, 80, [PALE, WOOD], 0.05); Y.chips(0.5, 0.3, 0.3, 8, [FLINT], 0.03); const [a, b] = Y.at(-1.4, -0.7); bundles(Y.S, a, Y.y(-1.4, -0.7), b, 1.4 - t, 1, 9, 1); Y.man(1.4, -0.45, 0.05, 'sitCross', 'boy', 'kiltBoy'); return Y;
}
export const build = () => alone(woodYard);
