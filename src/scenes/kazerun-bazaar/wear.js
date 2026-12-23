// What years of use have left on the walls of the metal-roofed lanes (negah-4, ava-7): pipes and meters on the piers, bundles of
// cable, bulbs on their cords, wooden posts bound with rope, streaks of water and rust under the coolers.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
export const meta = {
  id: 'kazerun-bazaar/wear', name: { fa: 'لوله، کنتور و سیم روی دیوار', en: 'Pipes, meters and cables on the walls' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 3, d: 0.6, h: 4.5 }, sources: ['places/kazerun-bazaar/SOURCES.md'], budget: { tris: 420 },
};
const DARK = [0.025, 0.025, 0.028];
// P(a, y, b): a along the wall, b into it; hw: half the front, w: half the opening, T: its top, H: the wall's; cool: where a cooler stands (or null)
export function wear(B, P, { hw, w, T, H, yaw, col, sky, r, cool = null }) {
  const p = B.of('paint'), o = (c) => ({ yaw, col: c, sky: sky * 0.8, lamp: 0.42 }), a = hw - 0.09, k = r();
  if (k < 0.3) { const c = [[0.42, 0.42, 0.4], [0.2, 0.12, 0.08], [0.5, 0.49, 0.45]][Math.floor(r() * 3)]; p.bar(P(a, 0.12, -0.05), P(a, H - 0.15, -0.05), 0.05, o(c)); for (const y of [0.9, 2.2, 3.5]) { const q = P(a, y, -0.04); p.box(q[0], q[1], q[2], 0.1, 0.035, 0.07, { ...o([0.2, 0.19, 0.18]), skip: '' }); } if (r() < 0.5) p.bar(P(a, 3.1, -0.05), P(-hw * 0.4, 3.16, -0.05), 0.035, o(c)); }
  else if (k < 0.52) { const q = P(a - 0.02, 1.5, -0.07); p.box(q[0], q[1], q[2], 0.24, 0.34, 0.13, { ...o([0.46, 0.47, 0.45]), skip: '' }); const g = P(a - 0.02, 1.66, -0.139); p.box(g[0], g[1], g[2], 0.13, 0.1, 0.006, { ...o([0.05, 0.06, 0.06]), skip: '' }); for (const e of [-0.05, 0, 0.04]) p.bar(P(a + e, 1.84, -0.04), P(a + e * 2.2, 3.5, -0.03), 0.014, o(DARK)); }
  else if (k < 0.62) { const W = B.of('limed'), z = -0.27, x = -hw + 0.1; W.bar(P(x, 0, z), P(x + 0.03, 3.3, z), 0.12, o([0.3, 0.25, 0.21])); for (const y of [0.7, 1.9, 2.8]) for (let i = 0; i < 4; i++) { const q = P(x + 0.01, y + i * 0.03, z); p.box(q[0], q[1], q[2], 0.145, 0.02, 0.145, { ...o([0.3, 0.25, 0.17]), skip: '' }); } }
  // the bundle of cable over the doors, never quite level, a loose loop now and then
  for (const [y, t] of [[T + 0.86, 0.03], [T + 0.95, 0.016]]) { let q = P(-hw, y, -0.05); for (let i = 1; i <= 3; i++) { const n = P(-hw + i * 2 * hw / 3, y - (i < 3 ? 0.05 + r() * 0.09 : 0), -0.05); p.bar(q, n, t, o(DARK)); q = n; } }
  if (r() < 0.3) { const x = (r() - 0.5) * w; let q = P(x, T + 0.85, -0.05); for (let i = 1; i <= 5; i++) { const n = P(x + 0.32 * Math.sin(i * 1.05), T + 0.85 - 0.34 * Math.sin(i * 0.628), -0.07); p.bar(q, n, 0.011, o(DARK)); q = n; } }
  if (r() < 0.42) { const x = (r() - 0.5) * w * 1.2, z = -0.45 - r() * 0.3, y = T + 0.05; p.bar(P(x, y + 0.24, z), P(x, y + 0.62, z), 0.01, o(DARK)); p.bar(P(x, y + 0.62, z), P(x, T + 0.9, -0.04), 0.01, o(DARK)); const q = P(x, y, z); B.of('glow').lathe(q[0], q[1], q[2], [[0.004, 0], [0.036, 0.02], [0.05, 0.065], [0.036, 0.115], [0.016, 0.16]], 9, { col: [1.15, 1.13, 1.05] }); }
  if (cool !== null) { const L = B.of('limed'); for (let i = 0; i < 4; i++) { const x = cool - 0.3 + i * 0.19 + r() * 0.06, t = 0.03 + r() * 0.05, y0 = 3.75, y1 = T + 0.12 + r() * 0.5, m = i % 2 ? [0.84, 0.76, 0.68] : [0.82, 0.8, 0.76]; L.quad(P(x - t * 0.5, y1, -0.006), P(x + t * 0.5, y1, -0.006), P(x + t, y0, -0.006), P(x - t, y0, -0.006), { col: col.map((v, j) => v * m[j]), sky: sky * 0.75, lamp: 0.35 }); } }
}
export function build(ctx) { const B = new Bufs(); let s = 0.1; for (let i = 0; i < 3; i++) wear(B, (a, y, b) => [a + i * 3.1 - 3.1, y, -b], { hw: 1.5, w: 1.3, T: 2.7, H: 4.5, yaw: 0, col: [0.8, 0.75, 0.7], sky: 0.9, r: () => (s = (s * 7.13 + 0.37) % 1), cool: 0 }); return B.meshes(mats(ctx), new Group()); }
