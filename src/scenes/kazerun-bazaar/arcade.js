// A wall of rubble in lime plaster with pointed openings, seen from both sides, and a level sheet: what the buildings of the 1920s are made of.
import { Bufs } from './geo.js';
import { Group } from 'three';
import { mats } from './mats.js';
import { curve } from './vault.js';
export const meta = {
  id: 'kazerun-bazaar/arcade', name: { fa: 'دیوار با طاق‌نما', en: 'Wall with pointed openings' }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code',
  size: { w: 12, d: 0.6, h: 4 }, sources: ['places/kazerun-bazaar/NOTES.md#the-old-bazaar'], budget: { tris: 2000 },
};
// a wall from a to b (left to right as seen from its front) with pointed openings [middle, half width, springing, rise]
export function arcade(B, a, b, H, th, holes, o = {}) {
  const W = B.of(o.mat || 'old'), V = o.inMat ? B.of(o.inMat) : W, L = Math.hypot(b[0] - a[0], b[1] - a[1]), R = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], In = [R[1], -R[0]], y0 = o.y0 || 0, P = (u, y, d = 0) => [a[0] + R[0] * u + In[0] * d, y0 + y, a[1] + R[1] * u + In[1] * d], k = { col: o.col || [1, 0.98, 0.93], sky: o.sky ?? 0.9, lamp: o.lamp ?? 0.22 }, back = { ...k, sky: o.inSky ?? (o.sky ?? 0.9) * 0.67, lamp: o.inLamp ?? k.lamp }, reveal = { ...k, sky: Math.min(k.sky, 0.5) }, n = 12; let u = 0;
  const wall = (u0, u1, y) => { if (u1 - u0 < 0.01) return; W.quad(P(u0, y), P(u1, y), P(u1, H), P(u0, H), k); V.quad(P(u1, y, th), P(u0, y, th), P(u0, H, th), P(u1, H, th), back); };
  for (const [m, h, s, r] of holes) { wall(u, m - h, 0); for (let i = 0; i < n; i++) { const x0 = -1 + 2 * i / n, x1 = x0 + 2 / n, A = m + h * x0, C = m + h * x1, yA = s + r * curve(x0), yC = s + r * curve(x1); W.quad(P(A, yA), P(C, yC), P(C, H), P(A, H), { ...k, uv: [[A, yA], [C, yC], [C, H], [A, H]] }); V.quad(P(C, yC, th), P(A, yA, th), P(A, H, th), P(C, H, th), back); V.quad(P(A, yA, th), P(C, yC, th), P(C, yC), P(A, yA), reveal); }
    W.quad(P(m - h, 0), P(m - h, 0, th), P(m - h, s, th), P(m - h, s), reveal); W.quad(P(m + h, 0, th), P(m + h, 0), P(m + h, s), P(m + h, s, th), reveal); u = m + h; }
  wall(u, L, 0); W.quad(P(0, H), P(L, H), P(L, H, th), P(0, H, th), { ...k, sky: 1 });
  W.quad(P(0, 0, th), P(0, 0), P(0, H), P(0, H, th), k); W.quad(P(L, 0), P(L, 0, th), P(L, H, th), P(L, H), k);
}
export const flat = (B, m, x0, z0, x1, z1, y, o, down) => { const q = [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]]; if (down) q.reverse(); B.of(m).quad(...q, { uv: q.map((p) => [p[0], p[2]]), ...o }); };
export function build(ctx) { const B = new Bufs(); arcade(B, [-6, 0], [6, 0], 4, 0.6, [[2, 1.2, 2, 1.2], [6, 1.2, 2, 1.2], [10, 1.2, 2, 1.2]]); return B.meshes(mats(ctx), new Group()); }
