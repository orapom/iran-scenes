// Weaving in the open: a loom pegged to the ground with a cloth half done, wool in baskets, skeins on a line, two women at the loom and one spinning. A textile workshop
// with cloth, wool, plant fibre and wooden hooks was found on the east side of Building 1 (building 1 paper pp. 38-47). The kind of loom is not known: a ground loom is ours.
import { alone } from './index.js';
import { Yard, WOOD, WOOL, RED } from './kit.js';
import { basket } from '../things/stores.js';
import { lin } from '../mesh.js';
export const meta = { id: 'shahr-e-sukhteh/weaving', name: { fa: 'بافندگی', en: 'Weaving' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 6, d: 4, h: 2 }, sources: ['places/shahr-e-sukhteh/NOTES.md#crafts'], budget: { tris: 9000 } };
export function weaving(k, x, z, t = 0) {
  const Y = new Yard(k, x, z, t), h = 0.2, W = 0.5, L = 2.9, BROWN = lin([112, 86, 62]); for (const v of [0, L]) { Y.pole([-W - 0.2, v, h], [W + 0.2, v, h], 0.035, WOOD); for (const s of [-1, 1]) Y.pole([s * (W + 0.12), v + (v ? 0.06 : -0.06), -0.2], [s * (W + 0.12), v + (v ? 0.02 : -0.02), h + 0.14], 0.03, WOOD); }
  for (let i = 0; i < 50; i++) Y.pole([-W + i / 49 * 2 * W, 1.15, h + 0.012], [-W + i / 49 * 2 * W, L, h + 0.012], 0.0055, i % 10 < 2 ? BROWN : WOOL, { sides: 3, cap: 0 }); for (let i = 0; i < 11; i++) Y.board(0, 0.06 + i * 0.1, h + 0.012, 2 * W, 0.012, 0.1, 0, [WOOL, WOOL, RED, WOOL, BROWN, WOOL, WOOL, RED, WOOL, BROWN, WOOL][i], 0.75);
  Y.pole([-W - 0.15, 1.6, h + 0.08], [W + 0.15, 1.6, h + 0.08], 0.022, WOOD); Y.board(0, 1.2, h + 0.03, 1.15, 0.05, 0.02, 0, WOOD);
  Y.man(-0.95, 1.2, 1.57, 'kneelPick', 'woman', 'gown'); Y.man(0.98, 1.05, -1.6, 'kneelPick', 'woman', 'gown'); Y.man(2.3, 0.6, -1.0, 'sitCross', 'woman', 'gown', { load: 'spindle', up: 0.5, out: 0.34 }); Y.man(2.9, 1.5, -2.2, 'sitCross', 'girl', 'gownGirl');
  for (const [u, v, c] of [[2.15, 1.35, WOOL], [1.75, 0.1, BROWN]]) { const [a, b] = Y.at(u, v); basket(Y.S, a, Y.y(u, v), b, 1.15, 1); for (let i = 0; i < 6; i++) Y.lathe(u + Math.cos(i * 2.4) * 0.12, v + Math.sin(i * 2.4) * 0.12, [[0.04, 0], [0.09, 0.06], [0.06, 0.13], [0.01, 0.15]], c, { up: 0.22 + (i % 2) * 0.05, sides: 7, tile: 0.75 }); }
  for (const u of [-2.4, -0.2]) Y.pole([u, -1.1, -0.25], [u, -1.1, 1.7], 0.035, WOOD); Y.pole([-2.4, -1.1, 1.66], [-0.2, -1.1, 1.66], 0.012, WOOD); for (let i = 0; i < 7; i++) { const u = -2.2 + i * 0.3, c = [WOOL, RED, WOOL, BROWN, RED, WOOL, BROWN][i]; for (const s of [-1, 1]) Y.pole([u + s * 0.02, -1.1 + s * 0.03, 1.67], [u + s * 0.045, -1.1 + s * 0.035, 1.02], 0.028, c, { tile: 0.75, sides: 6 }); Y.lathe(u, -1.1, [[0.05, 0], [0.075, 0.05], [0.06, 0.1]], c, { up: 0.96, sides: 7, tile: 0.75 }); } return Y;
}
export const build = () => alone(weaving);
