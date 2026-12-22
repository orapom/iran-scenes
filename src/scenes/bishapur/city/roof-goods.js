// On the flat roofs of the complete city, where a household of the warm valleys lived half the year: the little house over the stair, a
// shade of reed on poles, bedding rolled up for the day, bundles of brushwood, washing on a line. All ASSUMED.
import { MeshStandardMaterial, Group } from 'three';
import { Geo } from './geo.js';
import { rng } from './plan.js';
import { DYES } from './vaulted-row.js';
export const meta = {
  id: 'bishapur/city-roof-goods', name: { fa: 'بام خانه‌ها: سایبان، رختخواب، هیزم (بازسازی)', en: 'On the roofs: shade, bedding, firewood (reconstruction)' },
  kind: 'prop', place: 'bishapur', made: 'code',
  size: { w: 2.6, d: 2.2, h: 2.1 }, sources: ['b003', 'places/bishapur/NOTES.md#the-complete-city'], budget: { tris: 900 },
};
const WOOD = [0.25, 0.195, 0.145], REED = [0.58, 0.49, 0.34], WOOL = [0.62, 0.55, 0.43];
export const THINGS = {
  // [needs a, needs b, draw(G, R, a, b, H, near, col, U)] ; a, b: its corner
  hut: [1.7, 2.3, (G, R, a, b, H, near, col) => { const h = 1.95 + R() * 0.15, s = R() < 0.5; G.box(a, H - 0.02, b, a + 1.7, H + h, b + 2.3, col); const x = s ? a - 0.012 : a + 1.712; G.quad([x, H, b + 0.75], [x, H, b + 1.55], [x, H + 1.65, b + 1.55], [x, H + 1.65, b + 0.75], [s ? -1 : 1, 0, 0], [0.13, 0.1, 0.075]); if (near) G.box(s ? a - 0.05 : a + 1.65, H + 1.65, b + 0.6, s ? a + 0.05 : a + 1.75, H + 1.76, b + 1.7, WOOD, 'b'); }],
  shade: [2.5, 2.1, (G, R, a, b, H, near) => { const y = H + 1.95, n = near ? 12 : 3; for (const [p, q] of [[0.08, 0.08], [2.4, 0.08], [0.08, 2.0], [2.4, 2.0]]) G.box(a + p - 0.03, H, b + q - 0.03, a + p + 0.03, y, b + q + 0.03, WOOD); for (const q of [0.08, 2.0]) G.box(a, y - 0.05, b + q - 0.03, a + 2.5, y + 0.02, b + q + 0.03, WOOD, 'b'); for (let k = 0; k < n; k++) { const c = REED.map((v) => v * (k % 2 ? 0.8 : 1)), p = a - 0.1 + 2.7 * k / n, q = a - 0.1 + 2.7 * (k + 1) / n, d = 0.05 * Math.sin(k * 1.9); G.flat(p, b - 0.1, q, b + 2.2, y + 0.05 + d * 0.4, c); G.flat(p, b - 0.1, q, b + 2.2, y + 0.04 + d * 0.4, c.map((v) => v * 0.5), false); } if (near) G.flat(a + 0.35, b + 0.35, a + 2.1, b + 1.7, H + 0.03, DYES[Math.floor(R() * 3)][0]); }],
  bed: [1.9, 0.6, (G, R, a, b, H, near) => { for (let k = 0; k < 3; k++) { const y = H + k * 0.2, D = DYES[Math.floor(R() * 3)], c = k === 1 ? WOOL : D[0], e = R() * 0.12; G.box(a + e, y, b + 0.03, a + 1.7 + e, y + 0.17, b + 0.55, c); if (near) for (const x of [0.4, 1.25]) G.box(a + e + x, y - 0.002, b + 0.022, a + e + x + 0.08, y + 0.178, b + 0.558, D[1], 'b'); } }],
  wood: [1.5, 0.7, (G, R, a, b, H, near) => { const n = near ? 16 : 3; for (let k = 0; k < n; k++) { const f = 0.6 + R() * 0.6, x = a + R() * 0.12, l = 1.15 + R() * 0.3, t = near ? 0.045 + R() * 0.04 : 0.2, q = b + 0.05 + R() * 0.5, y = H + Math.floor(k / n * 5) * (near ? 0.085 : 0.12); G.box(x, y, q, x + l, y + t, q + t, [0.4 * f, 0.31 * f, 0.21 * f]); } }],
  line: [2.6, 0.3, (G, R, a, b, H, near) => { for (const x of [0.05, 2.5]) G.box(a + x - 0.025, H, b + 0.12, a + x + 0.025, H + 1.75, b + 0.17, WOOD); G.box(a + 0.05, H + 1.66, b + 0.138, a + 2.5, H + 1.675, b + 0.152, REED, 'b'); let x = a + 0.3; for (let k = 0; k < 3; k++) { const w = 0.42 + R() * 0.25, h = 0.6 + R() * 0.45, c = R() < 0.45 ? [0.72, 0.66, 0.55] : DYES[Math.floor(R() * 3)][0], m = near ? 5 : 1; for (let j = 0; j < m; j++) { const p = x + w * j / m, q = x + w * (j + 1) / m, z = (v) => b + 0.145 + 0.03 * Math.sin(v * 17), Q = [[p, H + 1.67, b + 0.145], [q, H + 1.67, b + 0.145], [q, H + 1.67 - h, z(q)], [p, H + 1.67 - h, z(p)]]; G.quad(...Q, [0, 0, 1], c); G.quad(...Q, [0, 0, -1], c.map((v) => v * 0.9)); } x += w + 0.14; } }],
};
// rects: the roofs [a0, b0, a1, b1]; taken: what already stands there; n: how many things; low: nothing taller than the parapet
export function roofGoods(G, R, rects, H, taken, n, near, col, low) {
  const KINDS = low ? ['bed', 'wood', 'bed'] : ['hut', 'shade', 'bed', 'wood', 'line'], T = [...taken]; let hut = 0;
  for (let k = 0; k < n; k++) {
    const id = !low && !hut && R() < 0.5 ? 'hut' : KINDS[Math.floor(R() * KINDS.length)]; if (id === 'hut' && hut++) continue; const [w, d, draw] = THINGS[id];
    for (let t = 0; t < 6; t++) { const [a0, b0, a1, b1] = rects[Math.floor(R() * rects.length)], fa = a1 - a0 - w - 0.3, fb = b1 - b0 - d - 0.3, x = R(), z = R(); if (fa < 0 || fb < 0) continue;
      const a = a0 + 0.15 + fa * x, b = b0 + 0.15 + (id === 'bed' || id === 'wood' ? (z < 0.5 ? 0 : fb) : fb * z); if (T.some((q) => a < q[2] + 0.25 && a + w > q[0] - 0.25 && b < q[3] + 0.25 && b + d > q[1] - 0.25)) continue; T.push([a, b, a + w, b + d]); G.raw = id !== 'hut'; draw(G, R, a, b, H, near, col); G.raw = false; break; }
  }
}
export function build(ctx = {}) { const G = new Geo(), R = rng(4); G.frame(0, 0, 0, 0); let a = -5.5; for (const k of Object.keys(THINGS)) { THINGS[k][2](G, R, a, 0, 0, true, [0.94, 0.885, 0.8]); a += THINGS[k][0] + 0.5; } const r = new Group(); r.add(G.mesh(ctx.mat || new MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), 'roof-goods')); return r; }
