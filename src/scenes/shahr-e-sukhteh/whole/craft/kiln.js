// The potter's place, west of Building 1: a kiln of mud brick in two storeys, fire below and pots above, its top closed with sherds; a slow wheel, clay, new pots
// drying. A pottery workshop lay west of Building 1 (building 1 paper p. 47), kilns by the hundred stood in and about the city (report 2, on pottery); no plan of this
// one was found: its form, 2.3 m wide, is that of the round two-storey kilns of the region (ours).
import { alone } from './index.js';
import { Yard, ASH, CLAY, WET, WOOD } from './kit.js';
import { jar, bowl, beaker, WARE } from '../things/jars.js';
import { hash, lin } from '../mesh.js';
export const meta = { id: 'shahr-e-sukhteh/kiln', name: { fa: 'کورهٔ سفال', en: 'Pottery kiln' }, kind: 'building-part', place: 'shahr-e-sukhteh', made: 'code', size: { w: 11, d: 4.5, h: 2 }, sources: ['places/shahr-e-sukhteh/NOTES.md#crafts'], budget: { tris: 14000 } };
const drum = (Y, u, v, P) => { const [x, z] = Y.at(u, v), M = Y.M, o = M.n, N = 28, y = Y.y(u, v); P.forEach(([r, h, l], j) => { const a = P[Math.max(0, j - 1)], b = P[Math.min(P.length - 1, j + 1)], dr = b[0] - a[0], dh = b[1] - a[1], m = Math.hypot(dr, dh) || 1; for (let i = 0; i <= N; i++) { const w = i / N * 6.2832, e = 1 + 0.02 * Math.sin(w * 5 + h * 3) + 0.012 * Math.sin(w * 11); M.v(x + Math.cos(w) * r * e, y + h, z + Math.sin(w) * r * e, Math.cos(w) * dh / m, -dr / m, Math.sin(w) * dh / m, l, 1, 0.3); } }); for (let j = 0; j < P.length - 1; j++) for (let i = 0; i < N; i++) { const q = o + j * (N + 1) + i, p = q + N + 1; M.I.push(q, p, q + 1, q + 1, p, p + 1); } };
export function kiln(k, x, z, t = 0) {
  const Y = new Yard(k, x, z, t); drum(Y, 0, 0, [[1.24, -0.3, 0.7], [1.2, 0.1, 0.78], [1.14, 0.7, 0.92], [1.1, 0.78, 0.95], [1.05, 1.3, 0.9], [0.94, 1.62, 0.85], [0.8, 1.72, 0.8], [0.72, 1.7, 0.7], [0.45, 1.86, 0.62], [0.02, 1.94, 0.6]]);
  for (const s of [-1, 1]) Y.board(s * 0.36, 1.22, 0.28, 0.16, 0.62, 0.34, 0, CLAY, 0.25); Y.board(0, 1.22, 0.66, 0.94, 0.16, 0.36, 0, CLAY, 0.25); Y.board(0, 1.27, 0.28, 0.56, 0.6, 0.12, 0, lin([28, 20, 16]), 0.25);      // the stoke hole
  for (let i = 0; i < 46; i++) { const a = hash(i, 1) * 6.283, q = 0.86 * Math.sqrt(hash(i, 2)); Y.board(Math.cos(a) * q, Math.sin(a) * q, 1.94 - q * q * 0.28, 0.13 + hash(i, 3) * 0.12, 0.022, 0.12, a * 2, WARE[i % 5], 0.5); }
  Y.heap(1.15, 1.75, 0.62, 0.2, ASH); Y.chips(1.2, 1.8, 0.9, 36, [WARE[0], WARE[4], ASH], 0.08); for (let i = 0; i < 9; i++) Y.pole([-1.75 + i * 0.05, 0.6 + (i % 4) * 0.17, 0.06 + Math.floor(i / 4) * 0.11], [-1.7 - 0.9 + i * 0.04, 1.0 + (i % 4) * 0.17, 0.07 + Math.floor(i / 4) * 0.11], 0.045, WOOD);
  Y.fire = [...Y.at(0, 1.36), Y.y(0, 1.36)]; Y.man(0.12, 2.62, Math.PI, 'shsStirPick', 'man', 'kilt', { load: 'poker' });
  // the potter: a low wheel of wood on a pivot, a jar growing on it
  const p = 4.6; Y.lathe(p, 0.4, [[0.1, 0], [0.08, 0.16], [0.3, 0.17], [0.31, 0.2], [0.02, 0.205]], WOOD, { sides: 20, tile: 0 }); Y.lathe(p, 0.4, [[0.1, 0], [0.15, 0.08], [0.17, 0.18], [0.14, 0.27], [0.11, 0.3], [0.1, 0.29], [0.13, 0.2], [0.02, 0.05]], WET, { up: 0.205, sides: 20 }); Y.man(p, -0.12, 0, 'shsPotPick', 'man', 'kilt'); Y.lathe(p + 0.6, 0.1, [[0.2, 0], [0.21, 0.1], [0.14, 0.2], [0.01, 0.24]], WET, { tile: 0.25, wob: 0.06 }); bowl(Y.S, ...((q) => [q[0], Y.y(p - 0.45, 0.3), q[1]])(Y.at(p - 0.45, 0.3)), 1.1, WARE[3], 1);
  Y.mat(7.0, 0.3, 0.95, 1.25); for (let i = 0; i < 17; i++) { const u = 6.3 + (i % 4) * 0.44 + hash(i, 1) * 0.08, v = -0.65 + Math.floor(i / 4) * 0.46 + hash(i, 2) * 0.06, [a, b] = Y.at(u, v), y = Y.y(u, v) + 0.02; i % 3 === 0 ? jar(Y.S, a, y, b, 0.38 + hash(i, 3) * 0.12, WET, 1) : i % 3 === 1 ? bowl(Y.S, a, y, b, 1.1, CLAY, 1, i % 2) : beaker(Y.S, a, y, b, 1.5, CLAY, 1, true); } Y.man(5.75, 1.35, 1.9, 'kneelPick', 'woman', 'gown'); return Y;
}
export const build = () => alone(kiln);
