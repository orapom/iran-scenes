// What breaks up the long walls along the streets of the complete city: rows of shallow arched niches, side by side as on the wall
// still standing in the ruins (b057), shops open to the main streets under a timber lintel, some with an awning on poles and goods
// beside the door, and wooden lattices in the small windows. That shops lined these streets is ASSUMED: none has been published.
import { MeshStandardMaterial, Group } from 'three';
import { groundY } from '../site.js';
import { xz, mainU, MAINV } from '../outline.js';
import { Geo } from './geo.js';
import { rng } from './plan.js';
import { DYES } from './vaulted-row.js';
import { basket, sack, HEAP } from './street-goods.js';
import { jars } from './vessels.js';
export const meta = {
  id: 'bishapur/city-street-front', name: { fa: 'نمای خیابان: طاقچه‌ها و دکان‌ها (بازسازی)', en: 'Street front: niches and shops (reconstruction)' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 20, d: 1.6, h: 3.8 }, sources: ['b057', 'b003', 'places/bishapur/NOTES.md#the-complete-city'], budget: { tris: 2600 },
};
const WOOD = [0.25, 0.195, 0.145], REED = [0.58, 0.49, 0.34];
// does side i of plot p face one of the two main streets?
export const onMain = (p, i) => !!p.st[i] && Math.abs(p.r[i] - (i % 2 ? MAINV : mainU((p.r[1] + p.r[3]) / 2))) < 9;
// what opens in side i, s along it. free: the middles of the rooms behind it, [at, width]; ops: the door and windows already there; run: the open stretch.
// Returns { shops, niches }: openings for Geo.wall
export function frontPlan(R, p, i, free, ops, run, style, shopsToo) {
  const shops = [], niches = [], door = ops.find((q) => q.wood);
  if (shopsToo && onMain(p, i)) for (const [at, w] of free) if ((!door || Math.abs(door.at - at) > w / 2 + 1.5) && R() < 0.72) shops.push({ at, w: Math.min(2.2, w - 0.7), head: 2.25 + R() * 0.15, shop: 1 });
  const keep = ops.filter((q) => !shops.some((s) => Math.abs(s.at - q.at) < s.w / 2 + 0.7));
  if (style !== 1 && run && R() < (onMain(p, i) ? 0.9 : 0.45)) {
    const w = 0.72 + R() * 0.2, gap = w + 0.62 + R() * 0.3, n = Math.floor((run[1] - run[0] - 1.2) / gap), s0 = (run[0] + run[1]) / 2 - (n - 1) * gap / 2, sill = 0.85 + R() * 0.25, head = sill + 1.35 + R() * 0.2;
    for (let k = 0; k < n; k++) { const at = s0 + k * gap; if (![...keep, ...shops].some((q) => Math.abs(q.at - at) < (q.w + w) / 2 + (q.wood ? 0.75 : 0.28))) niches.push({ at, w, sill, head, arch: 1, niche: 0.2, side: i < 2 ? 0 : 1, show: 1 }); }
  }
  return { shops, niches, windows: keep };
}
// what stands before and in the openings. f: where the wall's face lies; near: with the goods and lattices
export function dressFront(G, ...a) { G.prop(() => dressing(G, ...a)); }
function dressing(G, R, p, i, f, y, plan, near) {
  const U = i % 2, o = i < 2 ? -1 : 1, pt = (q, h, s) => (U ? [s, h, f + o * q] : [f + o * q, h, s]), out = [0, 0, 0]; out[U ? 2 : 0] = o;
  const box = (q0, h0, s0, q1, h1, s1, c, z = 'b') => { const a = pt(q0, h0, s0), b = pt(q1, h1, s1); G.box(Math.min(a[0], b[0]), h0, Math.min(a[2], b[2]), Math.max(a[0], b[0]), h1, Math.max(a[2], b[2]), c, z); };
  const low = (q, s) => { const [a, , b] = pt(q, 0, s); return groundY(...xz(p.r[0] + a, p.r[1] + b)) - y; };   // the street's level against the house's floor
  if (near) for (const w of plan.windows) if (w.sill) {   // a wooden lattice in each small window, a lintel over it
    for (let k = 1; k < 4; k++) box(-0.2, w.sill, w.at - w.w / 2 + w.w * k / 4 - 0.018, -0.165, w.head, w.at - w.w / 2 + w.w * k / 4 + 0.018, WOOD); for (let k = 1; k < 4; k++) { const h = w.sill + (w.head - w.sill) * k / 4; box(-0.21, h - 0.016, w.at - w.w / 2, -0.155, h + 0.016, w.at + w.w / 2, WOOD); }
    box(-0.08, w.head, w.at - w.w / 2 - 0.16, 0.025, w.head + 0.09, w.at + w.w / 2 + 0.16, WOOD);
  }
  for (const s of plan.shops) {
    const a = s.at - s.w / 2, b = s.at + s.w / 2, drop = -low(0.4, s.at);
    box(-0.1, s.head, a - 0.26, 0.045, s.head + 0.17, b + 0.26, WOOD); if (near && drop > 0.2) box(-0.02, -drop - 0.3, a + 0.1, 0.42, -drop / 2, b - 0.1, [0.72, 0.66, 0.56], '');
    if (R() < 0.62) {   // an awning of reed or dyed cloth on two poles
      const s0 = a - 0.25, s1 = b + 0.25, w = 1.35 + R() * 0.15, y0 = 2.78, y1 = 2.24, n = near ? 4 : 1, m = near ? 18 : 6, dye = R() < 0.55 ? DYES[Math.floor(R() * DYES.length)] : null, at = (k, e) => { const t = k / n; return pt(0.02 + w * t, y0 + (y1 - y0) * t - 0.11 * Math.sin(Math.PI * t), e); };
      for (let j = 0; j < m; j++) { const e0 = s0 + (s1 - s0) * j / m, e1 = s0 + (s1 - s0) * (j + 1) / m, c = dye ? dye[j % 9 === 2 || j % 9 === 4 ? 1 : 0] : REED.map((v) => v * (j % 2 ? 0.76 : 0.96)); for (let k = 0; k < n; k++) { const q = [at(k, e0), at(k, e1), at(k + 1, e1), at(k + 1, e0)]; G.quad(...q, [0, 1, 0], c); G.quad(...q, [0, -1, 0], c.map((v) => v * 0.5)); } }
      for (const e of [s0 + 0.06, s1 - 0.06]) box(w - 0.06, low(w, e) - 0.2, e - 0.03, w, y1 + 0.03, e + 0.03, WOOD); box(w - 0.06, y1 - 0.05, s0 - 0.1, w + 0.02, y1 + 0.02, s1 + 0.1, WOOD);
    }
    if (!near) continue;
    const y0 = G.y; for (const g of [-1, 1]) {   // goods to both sides of the opening, never in it
      const k = R(), e = s.at + g * (s.w / 2 + 0.42), [q, , r] = pt(0.42, 0, e), [q2, , r2] = pt(0.95, 0, e + g * 0.12); G.y = y0 + low(0.6, e) - 0.02;
      if (k < 0.5) { basket(G, q, r, 0.95, HEAP[Math.floor(R() * HEAP.length)], R); if (R() < 0.7) basket(G, q2, r2, 0.8, HEAP[Math.floor(R() * HEAP.length)], R); } else if (k < 0.72) { sack(G, q, r, 1, R); sack(G, q2, r2, 0.85, R); } else if (k < 0.88) jars(G, Math.min(q, q2), r - 0.2, 2, R);
    }
    G.y = y0; const c = [0.74, 0.67, 0.56], e = s.at - s.w / 2 + 0.24;   // inside: a plastered bench along one side with goods on it, the wares on a mat
    box(-1.9, 0, e - 0.2, -0.75, 0.42, e + 0.2, c, ''); G.y = y0 + 0.42; for (let k = 0; k < 3; k++) { const [q, , r] = pt(-0.95 - k * 0.38, 0, e); basket(G, q, r, 0.5, HEAP[Math.floor(R() * HEAP.length)], R); } G.y = y0;
  }
}
export function build(ctx = {}) {
  const G = new Geo(), R = rng(8), p = { r: [100, 100, 112, 100.7], st: [0, 1, 0, 0] }, col = [0.94, 0.885, 0.8]; G.frame(0, 0, 0, 0); const shops = [{ at: 9, w: 2.1, head: 2.3, shop: 1 }], windows = [{ at: 6.8, w: 0.45, sill: 2.15, head: 2.75 }], niches = [1, 2.5, 4, 5.5].map((at) => ({ at, w: 0.8, sill: 0.95, head: 2.4, arch: 1, niche: 0.2, side: 0 }));
  G.wall('a', 0, 12, 0, 0.7, 0, 3.8, { ops: [...shops, ...windows, ...niches], col, ends: 1 }); dressFront(G, R, p, 1, 0, groundY(...xz(109, 100)), { shops, windows, niches }, true);
  const r = new Group(); r.add(G.mesh(ctx.mat || new MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), 'street-front')); return r;
}
