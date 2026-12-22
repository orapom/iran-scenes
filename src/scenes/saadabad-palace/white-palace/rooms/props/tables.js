// The small tables of the hall and what stands on them (white-palace-014, 044, 058, 092, 094): the long low walnut table with a cut-glass
// bowl on bronze, the gilt side tables with marble tops, each with a tall crystal girandole of five candles, a white one-legged round
// table, the round onyx and marble tables of the corners.
import { solo, shade, cabriole } from './kit.js';
import { drop, beads } from './chandelier.js';

export const meta = {
  id: 'saadabad-palace/white-palace-tables', name: { fa: 'میزها و شمعدان‌های بلور', en: 'White Palace: small tables and girandoles' },
  kind: 'prop', place: 'saadabad-palace', made: 'code', size: { w: 0.62, d: 0.62, h: 1.35 },
  sources: ['places/saadabad-palace/refs/white-palace (014, 044, 058, 092, 094)'], budget: { tris: 16000 },
};
export function coffeeTable(B) { const W = B.wood; shade(B, 0.85, 0.52, 0.8, 0.022); W.paint(0x4c2a17); W.box(-0.66, 0.43, -0.3, 0.66, 0.46, 0.3); W.box(-0.62, 0.35, -0.26, 0.62, 0.43, 0.26, 'Y'); for (const x of [-1, 1]) for (const z of [-1, 1]) cabriole(W, x * 0.59, z * 0.24, 0.38, x * 0.7, z * 0.7, 0.024);
  const g = B.gilt; g.paint(0x3d3322); g.lathe(0, 0, [[0.13, 0.46], [0.13, 0.475], [0.05, 0.5], [0.03, 0.56], [0.06, 0.6], [0.05, 0.61]], 14); for (const s of [-1, 1]) g.tube([[s * 0.05, 0.56, 0], [s * 0.13, 0.55, 0.02], [s * 0.2, 0.61, 0], [s * 0.27, 0.68, 0], [s * 0.31, 0.665, 0.02]], [0.02, 0.03, 0.024, 0.014, 0.006], 6); B.crystal.paint(0xffffff).lathe(0, 0, [[0.04, 0.605], [0.1, 0.63], [0.165, 0.69], [0.2, 0.745], [0.195, 0.75], [0.15, 0.69], [0.02, 0.64]], 22); }
export function sideTable(B) { const g = B.gilt; shade(B, 0.46, 0.46, 0.7, 0.022); B.marble.paint(0xffffff).box(-0.29, 0.475, -0.29, 0.29, 0.5, 0.29); g.paint(0xa07c3c); g.box(-0.3, 0.44, -0.3, 0.3, 0.475, 0.3); for (const x of [-1, 1]) for (const z of [-1, 1]) g.lathe(x * 0.265, z * 0.265, [[0.01, 0], [0.012, 0.03], [0.009, 0.05], [0.017, 0.38], [0.022, 0.41], [0.018, 0.44]], 7); }
export function girandole(B) {   // on a table: origin at its foot
  const g = B.gilt, P = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r]; B.paint.paint(0x16261d).box(-0.065, 0.03, -0.065, 0.065, 0.16, 0.065); g.paint(0xa07c3c); g.box(-0.08, 0, -0.08, 0.08, 0.03, 0.08); g.box(-0.07, 0.16, -0.07, 0.07, 0.17, 0.07); g.lathe(0, 0, [[0.03, 0.17], [0.012, 0.2], [0.025, 0.23], [0.012, 0.25], [0.012, 0.3], [0.13, 0.33], [0.135, 0.345], [0.012, 0.35], [0.01, 0.72], [0.09, 0.73], [0.092, 0.745], [0, 0.75]], 16);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283 + 0.3, r = 0.2; g.paint(0xa07c3c); g.tube([P(a, 0.12, 0.335), P(a, 0.16, 0.315), P(a, r, 0.345)], 0.005, 5); g.lathe(Math.cos(a) * r, Math.sin(a) * r, [[0.004, 0.335], [0.026, 0.35], [0.011, 0.355], [0.011, 0.375]], 8); B.paint.paint(0xf0e8cf).lathe(Math.cos(a) * r, Math.sin(a) * r, [[0.0105, 0.37], [0.009, 0.545], [0, 0.55]], 6); B.crystal.paint(0xffffff).lathe(Math.cos(a) * r, Math.sin(a) * r, [[0, 0.55], [0.01, 0.57], [0.002, 0.61]], 5); drop(B, Math.cos(a) * r, 0.33, Math.sin(a) * r, 0.05, 0.007); }
  for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.283; beads(B, P(a, 0.088, 0.70), P(a, 0.128, 0.36), 15, 0.012, 0.0085); beads(B, P(a, 0.13, 0.33), P(a, 0.03, 0.235), 5, 0.012, 0.008); drop(B, Math.cos(a) * 0.092, 0.735, Math.sin(a) * 0.092, 0.075, 0.008); drop(B, Math.cos(a) * 0.137, 0.335, Math.sin(a) * 0.137, 0.075, 0.007); }
}
export function tulip(B, r = 0.27, h = 0.52, hex = 0xdedbd2) { shade(B, r + 0.12, r + 0.12, 0.55, 0.022); B.paint.paint(hex).lathe(0, 0, [[0.17, 0.005], [0.16, 0.012], [0.05, 0.03], [0.018, 0.12], [0.018, h * 0.7], [0.05, h - 0.03], [r - 0.02, h - 0.018], [r, h - 0.01], [r, h], [0, h]], 26); }
export function roundTable(B, r = 0.45, h = 0.56, gilt = true) { shade(B, r + 0.16, r + 0.16, 0.85, 0.02); B.marble.paint(gilt ? 0xf0d9b8 : 0xffffff).lathe(0, 0, [[r - 0.03, h - 0.03], [r, h - 0.02], [r, h - 0.004], [r - 0.012, h], [0, h]], 32); const g = B[gilt ? 'gilt' : 'wood']; g.paint(gilt ? 0xb9a878 : 0x2c2a28); g.lathe(0, 0, [[r - 0.05, h - 0.1], [r - 0.035, h - 0.03]], 30); for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.283 + 0.785; cabriole(g, Math.cos(a) * (r - 0.08), Math.sin(a) * (r - 0.08), h - 0.05, Math.cos(a), Math.sin(a), 0.026); } }
export function build() { return solo((B) => { sideTable(B); B.gilt.m = B.crystal.m = B.paint.m = [1, 0, 0, 0.5, 0, 1]; girandole(B); }); }
