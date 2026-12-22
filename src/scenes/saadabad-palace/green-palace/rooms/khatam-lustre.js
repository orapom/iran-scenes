// The khatam room's bronze chandelier (green-palace-051, 098, 100, 147, 160): six winged figures blowing long horns round a basket of leaves, scrolled arms with dark pans in three tiers,
// twenty-four candle lamps, a berried drop under it, a chain-like stem to the plaster rose.
import { solo, smooth } from '../../white-palace/rooms/props/kit.js';
import { candle } from '../../white-palace/rooms/props/chandelier.js';

export const meta = {
  id: 'saadabad-palace/green-palace-khatam-lustre', name: { fa: 'چلچراغ برنزی با پیکره‌های بال‌دار', en: 'Green Palace: bronze chandelier with winged figures' },
  kind: 'prop', place: 'saadabad-palace', made: 'code', size: { w: 1.5, d: 1.5, h: 2.6 }, sources: ['places/saadabad-palace/refs/green-palace (051, 098, 100, 147, 160)'], budget: { tris: 60000 },
};
const TAU = 6.28318, GO = 0x9a7230, BR = 0x6a4c24;
// y = 0: the pans of the lowest ring of lights; `ceil` metres to the ceiling
export function bronzeLustre(B, ceil) { const g = B.gilt, T = (P, R, n = 7, k = 4) => g.tube(...smooth(P, R, k), n);
  g.paint(GO).lathe(0, 0, [[0, -0.66], [0.025, -0.64], [0.045, -0.6], [0.03, -0.56], [0.07, -0.53], [0.1, -0.48], [0.13, -0.42], [0.08, -0.38], [0.1, -0.33], [0.05, -0.24], [0.045, 0.1], [0.08, 0.2], [0.05, 0.3], [0.035, 0.5], [0.07, 0.62], [0.04, 0.7], [0.03, 0.9], [0.05, 0.96], [0.12, 1.0], [0.13, 1.04], [0.05, 1.08], [0.028, 1.2], [0.028, ceil - 0.1], [0.07, ceil - 0.05], [0.1, ceil]], 16);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; g.lathe(Math.cos(a) * 0.12, Math.sin(a) * 0.12, [[0, 0.95], [0.016, 0.97], [0, 0.99]], 6); }
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, c = Math.cos(a), s = Math.sin(a), Q = (r, y) => [c * r, y, s * r]; g.paint(i % 2 ? BR : GO); T([Q(0.03, -0.56), Q(0.15, -0.55), Q(0.27, -0.46), Q(0.31, -0.34), Q(0.27, -0.27), Q(0.23, -0.31)], [0.01, 0.017, 0.019, 0.016, 0.011, 0.006], 6); }   // the basket's leaves
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU, c = Math.cos(a), s = Math.sin(a), P = (r, t, y) => { const e = 0.36 + (r - 0.31) * 1.25, q = t * 1.35, v = -0.08 + (y - 0.05) * 1.3; return [c * e - s * q, v, s * e + c * q]; }; g.paint(BR);
    T([P(0.35, 0, -0.2), P(0.365, 0, -0.14), P(0.375, 0, -0.08), P(0.385, 0, 0.0), P(0.39, 0, 0.05)], [0.03, 0.05, 0.03, 0.046, 0.016], 9, 3); for (const k of [-1, 1]) T([P(0.35, k * 0.018, -0.17), P(0.385, k * 0.03, -0.25), P(0.35, k * 0.022, -0.33), P(0.3, k * 0.012, -0.37)], [0.034, 0.024, 0.015, 0.007], 7, 3); T([P(0.39, 0, 0.05), P(0.405, 0, 0.09), P(0.4, 0, 0.13)], [0.02, 0.04, 0.016], 9, 3);   // the body, the head thrown back
    for (const k of [-1, 1]) { T([P(0.39, k * 0.045, 0.02), P(0.45, k * 0.085, 0.0), P(0.5, k * 0.03, 0.07)], [0.017, 0.013, 0.009], 6, 3); 
      // a wing: long feathers fanned from the shoulder
      for (let f = 0; f < 6; f++) { const t = f / 5, l = 0.27 - 0.1 * t; g.paint(f % 2 ? GO : BR); T([P(0.36, k * 0.03, 0.03 - t * 0.04), P(0.35, k * (0.05 + l * 0.5), 0.13 - 0.12 * t), P(0.33, k * (0.04 + l * 0.85), 0.2 - 0.27 * t)], [0.018, 0.028, 0.006], 5, 2); } g.paint(BR); }
    g.paint(GO); T([P(0.42, 0, 0.09), P(0.55, 0, 0.115), P(0.74, 0, 0.15)], [0.006, 0.008, 0.012], 7, 3); T([P(0.74, 0, 0.15), P(0.78, 0, 0.157)], [0.012, 0.03], 9, 1); }
  // the arms: three tiers
  for (const [n, R, y, dip, o] of [[12, 0.68, 0.1, 0.24, 0.5], [6, 0.48, 0.34, 0.2, 0], [6, 0.28, 0.56, 0.18, 0.5]]) for (let i = 0; i < n; i++) { const a = ((i + o) / n) * TAU, r = R * (n === 12 && i % 2 ? 0.88 : 1), Y = y + (n === 12 && i % 2 ? 0.09 : 0), c = Math.cos(a), s = Math.sin(a), Q = (e, v) => [c * e, v, s * e]; g.paint(i % 2 ? GO : 0x6a4c22); T([Q(0.05, Y - dip * 0.4), Q(r * 0.4, Y - dip * 1.25), Q(r * 0.8, Y - dip * 1.0), Q(r * 1.02, Y - dip * 0.45), Q(r, Y - 0.02)], [0.017, 0.016, 0.014, 0.012, 0.01], 6); T([Q(r * 0.75, Y - dip * 1.02), Q(r * 0.62, Y - dip * 0.55), Q(r * 0.74, Y - dip * 0.4), Q(r * 0.78, Y - dip * 0.66)], [0.012, 0.011, 0.009, 0.005], 5, 3); g.paint(BR).lathe(c * r, s * r, [[0.01, Y - 0.05], [0.028, Y - 0.035], [0.02, Y - 0.02], [0.058, Y - 0.004], [0.062, Y + 0.006], [0.02, Y + 0.004]], 12); candle(B, c * r, Y + 0.01, s * r, 0.14, 1.05); } }
export function build() { return solo((B) => bronzeLustre(B, 2.0), 1.4); }
