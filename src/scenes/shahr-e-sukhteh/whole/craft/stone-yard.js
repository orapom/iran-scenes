// The alabaster cutters: blocks as they come from the hills, rough shapes struck with hammer and chisel, vessels hollowed with a wide drill bit that is turned, then
// rubbed and polished: the four steps of the nomination file pp. 87-88, side by side. Tools as found: stone drill heads, flint, rubbing stones; the bow that turns them is ours.
import { alone } from './index.js';
import { Yard, WHITE, WOOD, FLINT } from './kit.js';
export const meta = { id: 'shahr-e-sukhteh/stone-yard', name: { fa: 'کارگاه مرمرتراشی', en: 'Alabaster yard' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 7, d: 4, h: 2.3 }, sources: ['places/shahr-e-sukhteh/NOTES.md#crafts'], budget: { tris: 9000 } };
export function stoneYard(k, x, z, t = 0) {
  const Y = new Yard(k, x, z, t); Y.awning(0, 0, 4.4, 3); for (const [u, v, w, h, d, r] of [[-2.9, 0.6, 0.6, 0.42, 0.45, 0.2], [-3.3, -0.1, 0.5, 0.36, 0.5, 0.9], [-2.95, 0.55, 0.4, 0.3, 0.34, 0.6], [-2.7, -0.9, 0.46, 0.4, 0.42, 1.3]]) Y.board(u, v, h / 2 - 0.02 + (w === 0.4 ? 0.42 : 0), w, h, d, r, WHITE, 0.25);
  Y.board(-1.2, 0.4, 0.13, 0.42, 0.28, 0.36, 0.3, FLINT, 0.25); Y.lathe(-1.2, 0.4, [[0.09, 0], [0.13, 0.07], [0.12, 0.15], [0.02, 0.16]], WHITE, { up: 0.27, sides: 6, tile: 0.25 }); Y.man(-1.25, -0.3, 0.05, 'squatPick', 'man', 'kilt'); Y.board(-0.85, 0.05, 0.03, 0.05, 0.05, 0.12, 0.4, FLINT, 0.25); Y.pole([-0.85, 0.05, 0.05], [-0.62, 0.3, 0.05], 0.014, WOOD);
  // the drill: a shaft with a stone bit in a half-made bowl held in clay, a cord bow about it
  Y.lathe(0.5, 0.5, [[0.2, 0], [0.19, 0.08], [0.13, 0.11], [0.02, 0.1]], [140, 116, 88], { tile: 0.25 }); Y.lathe(0.5, 0.5, [[0.05, 0], [0.12, 0.12], [0.125, 0.13], [0.09, 0.125], [0.02, 0.05]], WHITE, { up: 0.08, sides: 16, tile: 0.25 }); Y.pole([0.5, 0.5, 0.16], [0.5, 0.48, 0.72], 0.014, WOOD); Y.lathe(0.5, 0.48, [[0.03, 0], [0.045, 0.03], [0.02, 0.06]], FLINT, { up: 0.7, sides: 8 }); Y.pole([0.2, 0.42, 0.46], [0.86, 0.55, 0.48], 0.01, WOOD); Y.man(0.52, -0.16, 0, 'squatPick', 'man', 'kilt');
  Y.mat(1.65, 0.55, 0.45, 0.9); [[0.3, 6, 0], [-0.05, 10, 1], [0.95, 18, 1.05], [1.25, 20, 1]].forEach(([v, n, e], i) => { const r = 0.085 + i * 0.006; Y.lathe(1.65 + (i % 2 ? 0.14 : -0.12), v, e ? [[0.035, 0], [r, 0.085], [r - 0.008, 0.09], [0.03, 0.02]] : [[0.05, 0], [0.09, 0.06], [0.08, 0.1], [0.01, 0.1]], WHITE, { up: 0.025, sides: n, tile: 0.25, wob: i > 1 ? 0 : 0.03 }); }); Y.man(1.7, -0.45, 0.1, 'sitCross', 'oldman', 'gownMan');
  Y.chips(-1, 0.6, 1.3, 110, [WHITE, WHITE, [198, 184, 158]], 0.05); Y.chips(0.5, 0.7, 0.8, 36, [WHITE, FLINT], 0.025); return Y;
}
export const build = () => alone(stoneYard);
