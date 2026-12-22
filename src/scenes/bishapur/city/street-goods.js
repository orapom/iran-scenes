// What stands before the vaulted rooms of the complete city: storage jars, reed baskets heaped with dates, grain and
// pomegranates, tied sacks, low benches. ASSUMED: neither the rooms' use nor any find from them is published; the crops
// are those of the warm valleys of Fars. Between the doors, never in their way.
import { MeshStandardMaterial, Group } from 'three';
import { Geo } from './geo.js';
import { rng } from './plan.js';
import { jars } from './vessels.js';
export const meta = {
  id: 'bishapur/city-street-goods', name: { fa: 'کالاهای جلوی حجره‌ها (بازسازی)', en: 'Goods before the rooms (reconstruction)' },
  kind: 'prop', place: 'bishapur', made: 'code',
  size: { w: 1.6, d: 0.9, h: 0.9 }, sources: ['places/bishapur/NOTES.md#the-complete-city'], budget: { tris: 900 },
};
export const HEAP = [[0.2, 0.1, 0.05], [0.66, 0.52, 0.3], [0.36, 0.13, 0.08], [0.6, 0.45, 0.2], [0.33, 0.37, 0.12]], REED = [0.52, 0.43, 0.29], CLOTH = [0.66, 0.58, 0.44];
export function basket(G, a, b, s, heap, R) {
  const k = 0.85 + R() * 0.3, c = REED.map((v) => v * k), d = c.map((v) => v * 0.72);
  [[0.24, 0, 0.27, 0.06, d], [0.27, 0.06, 0.29, 0.12, c], [0.29, 0.12, 0.31, 0.18, d], [0.31, 0.18, 0.33, 0.25, c], [0.345, 0.25, 0.345, 0.29, d]].forEach(([r0, y0, r1, y1, q]) => G.lathe(a, b, 0, [[r0 * s, y0 * s], [r1 * s, y1 * s]], q, 12));
  G.lathe(a, b, 0, [[0.33 * s, 0.26 * s], [0.25 * s, 0.35 * s], [0.12 * s, 0.41 * s], [0.001, 0.43 * s]], heap, 12);
}
export function sack(G, a, b, s, R) { const k = 0.8 + R() * 0.35; G.lathe(a, b, 0, [[0.2 * s, 0], [0.27 * s, 0.1 * s], [0.27 * s, 0.34 * s], [0.2 * s, 0.52 * s], [0.07 * s, 0.6 * s], [0.12 * s, 0.7 * s], [0.02, 0.69 * s]], CLOTH.map((v) => v * k), 10); }
// r: a row of plan.js; y: its floor
export function streetGoods(G, r, y, seed) {
  const R = rng(seed * 131 + 9), A = r.open === 'A', at = (q) => (A ? -0.5 - q : r.len + 0.5 + q); G.frame(r.u, r.v, r.phi, y - 0.1);
  for (let k = 0; k <= r.n; k++) {
    const b = Math.min(r.n * 3 - 0.35, Math.max(0.35, k * 3)), t = R(); if (t < 0.2) continue;
    if (t < 0.5) { for (let i = 0; i < 3; i++) if (R() < 0.8) basket(G, at(0.42 + (i === 1 ? 0.5 : R() * 0.1)), b + (i - 1) * 0.42, 0.75 + R() * 0.35, HEAP[Math.floor(R() * HEAP.length)], R); }
    else if (t < 0.72) { const [p, q] = [at(0.12), at(0.5)].sort((x, z) => x - z); G.box(p, 0, b - 0.62, q, 0.42, b + 0.62, [0.8, 0.74, 0.64]); basket(G, at(0.8), b + (R() - 0.5) * 0.6, 0.8, HEAP[Math.floor(R() * 5)], R); }
    else if (t < 0.86) { sack(G, at(0.4), b - 0.3, 1, R); sack(G, at(0.45), b + 0.27, 0.9, R); if (R() < 0.6) sack(G, at(0.92), b, 0.85, R); }
    else jars(G, Math.min(at(0.35), at(0.95)), b - 0.32, 3, R);
  }
}
export function build(ctx = {}) { const G = new Geo(), R = rng(3); basket(G, -0.6, 0, 1, HEAP[0], R); basket(G, 0, 0.1, 0.9, HEAP[2], R); sack(G, 0.65, 0, 1, R); const r = new Group(); r.add(G.mesh(ctx.mat || new MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), 'street-goods')); return r; }
