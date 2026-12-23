// What stands in the two side rooms upstairs and the closet between them: bedding in its alcove, a water jar in the wind-catcher's draught, felt and bolsters at the left; striped rugs, sacks,
// saddle bags, a coffee fire on its clay hearth at the right; pots and bundles on the shelves. None is documented for this house (D).
import { Group } from 'three';
import { shared } from '../context.js';
import { SHELVES, light as store } from './closet.js';
import { BRASS, CLAY, basket, bolster, fine, jar, lampAt, lay, rod, soft } from './goods.js';
import { ALCOVE, light as west } from './left-room.js';
import { stuff } from './plaster.js';
import { CLOSET, U, at } from './plan.js';
import { FIRE, light as east } from './right-room.js';
import { Sheet } from './wall.js';

export const meta = {
  id: 'bagh-e-nazar/mansion-side-things', name: { fa: 'اسباب اتاق‌های کناری کوشک', en: 'Things in the side rooms of the mansion' }, kind: 'prop', place: 'bagh-e-nazar', made: 'code',
  size: { w: 15, d: 7, h: 2 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansion-inside-after-a-related-house'], budget: { tris: 60000 },
};
const RED = [0.155, 0.045, 0.032], BLUE = [0.042, 0.054, 0.085], OLIVE = [0.085, 0.09, 0.052], STRAW = [0.36, 0.25, 0.14], RAW = [0.37, 0.30, 0.205], SACK = [0.30, 0.215, 0.145], WOOD = [0.17, 0.10, 0.055], COPPER = [0.27, 0.125, 0.065], TIN = [0.27, 0.255, 0.23], IRON = [0.05, 0.047, 0.045], WHITE = [0.45, 0.39, 0.30];
// boxes one cannot walk through: s0, s1, y0, y1, d0, d1
export const STOPS = [[-7.5, -7.05, U + 0.05, U + 1, 1.4, 1.96], [-7.8, -7.55, U + 0.05, U + 0.6, 3.5, 5.0], [6.75, 7.5, U + 0.05, U + 0.8, 6.95, 7.7], [6.95, 7.4, U + 0.05, U + 0.4, 6.38, 6.82], [4.9, 5.25, U + 0.05, U + 0.5, 3.1, 3.9]];
// a woven strip rug: bands of colour along its length
function striped(F, s, d, w, l, rot, y, cols, light) { const c = Math.cos(rot), k = Math.sin(rot); let x = -w / 2; const sum = cols.reduce((m, q) => m + q[0], 0); for (const [b, col] of cols) { const e = x + b / sum * w; F.grid([x, e].map((a) => Array.from({ length: 19 }, (_, j) => { const v = (j / 18 - 0.5) * l; return { p: at(s + a * c - v * k, y + 0.007 + 0.004 * Math.sin(a * 5 + j * 1.1), d + a * k + v * c), u: [a, v], c: col }; })), () => true, light); x = e; } }
const bowl = (F, s, d, r, h, y, col, light) => F.lathe(-s, d, fine([[0, 0], [r * 0.45, 0], [r * 0.5, h * 0.1], [r * 0.86, h * 0.55], [r, h], [r * 0.95, h], [r * 0.8, h * 0.55], [r * 0.4, h * 0.2], [0, h * 0.17]]), col, 32, { y, light });
export function sideThings({ B, C, K, T, P, glow }) {
  // left: mats, a felt with two bands, bolsters, the bedding
  lay(K, -5.62, 4.3, 1.42, 6.6, 0, U, west, false, [0.49, 0.39, 0.24]); lay(K, -7.06, 4.75, 1.44, 5.6, 0, U, west, false, [0.46, 0.36, 0.22]);
  striped(C, -6.85, 4.35, 1.15, 2.5, 0.02, U + 0.012, [[1, [0.30, 0.25, 0.19]], [0.5, RED], [0.35, [0.30, 0.25, 0.19]], [5, [0.35, 0.295, 0.225]], [0.35, [0.30, 0.25, 0.19]], [0.5, RED], [1, [0.30, 0.25, 0.19]]], west);
  bolster(P, -7.65, 3.86, true, U + 0.02, RED, west); bolster(P, -7.65, 4.6, true, U + 0.02, BLUE, west);
  let y = ALCOVE.y0; for (const [h, c, b, q] of [[0.17, RAW, null, 1], [0.13, RED, null, 2], [0.12, [0.34, 0.27, 0.16], BLUE, 3], [0.13, BLUE, null, 4], [0.11, WHITE, RED, 5]]) { soft(P, -6.66 + 0.012 * Math.sin(q * 3), 7.82, 0.66 - 0.02 * q, 0.40, h, y, 0.03 * Math.sin(q * 2), c, west, { round: 0.3, seed: q, band: b }); y += h * 0.93; } y = ALCOVE.y0; for (const [h, c, q] of [[0.15, OLIVE, 6], [0.14, RAW, 7], [0.13, RED, 8]]) { soft(P, -5.92, 7.85, 0.58, 0.38, h, y, 0.05 * Math.sin(q), c, west, { round: 0.3, seed: q }); y += h * 0.93; }
  // the water jar in the draught of the wind-catcher, on a stand of poplar, a tinned bowl over its mouth, a cup on the floor
  for (const s of [-7.44, -7.12]) for (const d of [1.5, 1.86]) rod(T, [s, U, d], [s + (s < -7.3 ? 0.03 : -0.03), U + 0.46, d + (d < 1.7 ? 0.03 : -0.03)], 0.021, 0.018, WOOD, west); for (const h of [0.14, 0.36]) { for (const d of [1.51, 1.85]) rod(T, [-7.44, U + h, d], [-7.12, U + h, d], 0.014, 0.014, WOOD, west); for (const s of [-7.43, -7.13]) rod(T, [s, U + h + 0.03, 1.5], [s, U + h + 0.03, 1.86], 0.014, 0.014, WOOD, west); }
  jar(C, -7.28, 1.68, 0.66, U + 0.27, west, [0.46, 0.30, 0.18]); bowl(B, -7.28, 1.68, 0.13, 0.06, U + 0.27 + 0.575, TIN, west); bowl(B, -6.9, 1.5, 0.07, 0.05, U + 0.016, COPPER, west);
  lampAt(B, glow, [-4.72, U + 0.855, 4.55], west); bowl(C, -4.74, 5.8, 0.13, 0.09, U + 0.855, [0.12, 0.26, 0.27], west); jar(C, -4.74, 3.3, 0.36, U + 0.855, west); basket(C, -5.2, 7.2, 0.2, 0.3, U + 0.012, west); lampAt(B, glow, [-7.94, U + 0.855, 4.25], west);
  // the closet's shelves, each a little otherwise; big pots on the floor under them
  const X = CLOSET.s1 + SHELVES.deep / 2 + 0.01; SHELVES.bays.forEach(([a, b], i) => SHELVES.rows.forEach(([q], j) => { const n = i * 3 + j, m = (a + b) / 2; if (n === 4) { lampAt(B, glow, [X - 0.05, q + 0.005, 4.6], store); bowl(B, X, 5.1, 0.11, 0.08, q + 0.004, TIN, store); bowl(B, X, 5.42, 0.1, 0.07, q + 0.004, COPPER, store); return; } if (n % 3 === 0) for (const e of [-0.4, -0.05, 0.33]) jar(C, X, m + e, 0.42 + 0.05 * Math.sin(n + e * 9), q + 0.004, store, n ? CLAY : [0.43, 0.28, 0.17]); else if (n % 3 === 1) { for (let k = 0; k < 4; k++) bowl(B, X, m - 0.3, 0.125 - 0.004 * k, 0.07, q + 0.004 + k * 0.028, k % 2 ? COPPER : TIN, store); soft(P, X, m + 0.24, 0.23, 0.42, 0.2, q + 0.004, 0.04, n > 4 ? OLIVE : RED, store, { round: 0.8, seed: n }); } else { soft(P, X, m - 0.2, 0.22, 0.5, 0.17, q + 0.004, -0.03, n > 4 ? RAW : BLUE, store, { round: 0.5, seed: n }); basket(C, X, m + 0.33, 0.105, 0.2, q + 0.004, store); } }));
  for (const [d, k] of [[6.9, 0.95], [6.3, 0.8]]) jar(C, CLOSET.s0 + 0.32, d, k, U, store); basket(C, CLOSET.s0 + 0.3, 5.75, 0.22, 0.34, U, store);
  // right: worn mats, two striped rugs, sacks with tied necks, saddle bags
  lay(K, 6.2, 4.2, 2.45, 6.2, 0, U, east, false, [0.40, 0.31, 0.19]); const S1 = [[1, RED], [0.4, WHITE], [0.8, BLUE], [0.3, STRAW], [1.2, RED], [0.4, OLIVE], [0.4, WHITE], [1.4, [0.13, 0.05, 0.035]], [0.4, WHITE], [0.4, OLIVE], [1.2, RED], [0.3, STRAW], [0.8, BLUE], [0.4, WHITE], [1, RED]], S2 = [[1, RAW], [0.5, [0.13, 0.09, 0.06]], [1.6, RAW], [0.3, RED], [1.6, RAW], [0.5, [0.13, 0.09, 0.06]], [1, RAW]];
  striped(C, 5.62, 4.6, 1.05, 2.3, -0.04, U + 0.014, S1, east); striped(C, 6.85, 3.6, 0.95, 2.1, 0.07, U + 0.014, S2, east);
  for (const [s, d, w, l, h, q, r] of [[7.12, 7.3, 0.56, 0.46, 0.62, 1, 0.2], [6.55, 7.33, 0.52, 0.44, 0.5, 2, -0.3], [6.86, 7.02, 0.62, 0.4, 0.27, 5, 0.5]]) { soft(C, s, d, w, l, h, U, r, SACK.map((v) => v * (0.9 + 0.08 * q)), east, { round: 0.75, seed: q }); if (q < 5) C.lathe(-s - 0.02, d, fine([[0.16, 0], [0.075, 0.035], [0.034, 0.05], [0.032, 0.065], [0.075, 0.1], [0.06, 0.125], [0.02, 0.09], [0, 0.08]]), SACK, 24, { y: U + h - 0.035, light: east }); }
  soft(P, 5.08, 3.5, 0.24, 0.72, 0.42, U + 0.01, 0.03, RED, east, { round: 0.6, seed: 3, band: [0.26, 0.18, 0.09] }); bolster(P, 5.1, 5.0, true, U + 0.03, [0.13, 0.05, 0.035], east);
  // the coffee fire on a round of clay over the mats: three stones, ash, charred ends of wood, a copper pot with its spout, two cups
  C.lathe(-FIRE.s, FIRE.d, fine([[0, 0.032], [0.30, 0.030], [0.385, 0.026], [0.41, 0.012], [0.415, 0]]), [0.27, 0.205, 0.14], 48, { y: U + 0.01, light: east }); C.lathe(-FIRE.s, FIRE.d, [[0, 0.02], [0.13, 0.018], [0.22, 0.004]], [0.16, 0.145, 0.13], 28, { y: U + 0.036, light: east }); for (const [a, r] of [[0.4, 0.105], [2.5, 0.09], [4.6, 0.1]]) soft(C, FIRE.s + Math.cos(a) * 0.15, FIRE.d + Math.sin(a) * 0.15, r * 1.7, r * 1.4, r * 1.15, U + 0.034, a, [0.17, 0.15, 0.13], east, { round: 0.9, seed: a });
  for (const [a, l] of [[1.4, 0.32], [3.6, 0.28], [5.5, 0.26]]) rod(T, [FIRE.s, U + 0.077, FIRE.d], [FIRE.s + Math.cos(a) * l, U + 0.054, FIRE.d + Math.sin(a) * l], 0.012, 0.018, IRON, east);
  const pot = [6.72, 6.3]; B.lathe(-pot[0], pot[1], fine([[0, 0], [0.075, 0], [0.088, 0.02], [0.09, 0.06], [0.06, 0.12], [0.042, 0.16], [0.052, 0.2], [0.055, 0.205], [0.03, 0.225], [0.008, 0.245], [0.013, 0.26], [0, 0.27]]), COPPER, 32, { y: U + 0.014, light: east }); rod(B, [pot[0] - 0.05, U + 0.16, pot[1]], [pot[0] - 0.15, U + 0.21, pot[1]], 0.017, 0.008, COPPER, east); for (const [p, q] of [[[0.045, 0.19], [0.115, 0.17]], [[0.115, 0.17], [0.11, 0.09]], [[0.11, 0.09], [0.082, 0.06]]]) rod(B, [pot[0] + p[0], U + p[1], pot[1]], [pot[0] + q[0], U + q[1], pot[1]], 0.007, 0.007, COPPER, east);
  for (const [s, d] of [[6.5, 6.42], [6.58, 6.56]]) bowl(C, s, d, 0.034, 0.045, U + 0.014, WHITE, east);
  lampAt(B, glow, [4.74, U + 0.805, 5.6], east); jar(C, 4.75, 6.75, 0.4, U + 0.805, east); basket(C, 7.62, 2.7, 0.13, 0.17, U + 0.805, east);
}
export function build(ctx) { const M = stuff(shared(ctx)), q = { B: new Sheet(), C: new Sheet(), K: new Sheet(), T: new Sheet(), P: new Sheet(), glow: [] }, g = new Group(); sideThings(q); g.add(q.B.mesh(M.metal), q.C.mesh(M.cloth), q.K.mesh(M.mat), q.T.mesh(M.woodIn), q.P.mesh(M.cloth)); return g; }
