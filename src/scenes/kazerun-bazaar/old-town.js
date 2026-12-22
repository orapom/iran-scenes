// The 1920s only (era `complete`): the caravanserai by the market square, its coffee-shop roof on stone columns; the bath
// with rows of little domes on its flat roof; a mosque with its minarets (a traveller's account of the 1920s, NOTES.md). It gives neither plan
// nor place: the types are simple ones after his words, their places inferred (NOTES.md#the-old-bazaar).
import { inMosque } from './mosque.js';
import { inMarket } from './market.js';
import { inShrine } from './mir-abdollah.js';
import { inSeminary } from './seminary.js';
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { curve } from './vault.js';

export const meta = {
  id: 'kazerun-bazaar/old-town', name: { fa: 'کاروانسرا، گرمابه و مسجد (حدسی)', en: 'Caravanserai, bath and mosque (inferred)' }, kind: 'building', place: 'kazerun-bazaar', made: 'code',
  size: { w: 36, d: 36, h: 14 }, sources: ['places/kazerun-bazaar/NOTES.md#the-old-bazaar'], budget: { tris: 60000 },
};
// x, z: middle; yaw: its front (+z of its own frame) looks along (sin yaw, cos yaw)
export const SITES = { serai: { x: -160, z: -161, yaw: -0.205, w: 36, d: 34 }, bath: { x: -13.2, z: -70.4, yaw: 0.877, w: 22, d: 16 }, mosque: { x: 48.9, z: -77, yaw: 1.41, w: 22, d: 20 } };
const local = (s, x, z) => { const c = Math.cos(s.yaw), i = Math.sin(s.yaw), dx = x - s.x, dz = z - s.z; return [dx * c - dz * i, dx * i + dz * c]; };
export const reserved = (x, z, old) => (old ? Object.values(SITES).some((s) => { const p = local(s, x, z); return Math.abs(p[0]) < s.w / 2 + 0.4 && Math.abs(p[1]) < s.d / 2 + 0.4; }) : inMosque(x, z, 0.6) || inMarket(x, z, 0.5) || inShrine(x, z, 0.5) || inSeminary(x, z, 0.5));

// a wall from a to b (left to right as seen from its front) with pointed openings [middle, half width, springing, rise]
function arcade(B, a, b, H, th, holes, o = {}) {
  const W = B.of(o.mat || 'old'), L = Math.hypot(b[0] - a[0], b[1] - a[1]), R = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], In = [R[1], -R[0]], y0 = o.y0 || 0, P = (u, y, d = 0) => [a[0] + R[0] * u + In[0] * d, y0 + y, a[1] + R[1] * u + In[1] * d], k = { col: o.col || [1, 0.98, 0.93], sky: 0.9, lamp: 0.22 }, n = 12; let u = 0;
  const wall = (u0, u1, y) => { if (u1 - u0 < 0.01) return; W.quad(P(u0, y), P(u1, y), P(u1, H), P(u0, H), k); W.quad(P(u1, y, th), P(u0, y, th), P(u0, H, th), P(u1, H, th), { ...k, sky: 0.6 }); };
  for (const [m, h, s, r] of holes) { wall(u, m - h, 0); for (let i = 0; i < n; i++) { const x0 = -1 + 2 * i / n, x1 = x0 + 2 / n, A = m + h * x0, C = m + h * x1, yA = s + r * curve(x0), yC = s + r * curve(x1); W.quad(P(A, yA), P(C, yC), P(C, H), P(A, H), { ...k, uv: [[A, yA], [C, yC], [C, H], [A, H]] }); W.quad(P(C, yC, th), P(A, yA, th), P(A, H, th), P(C, H, th), { ...k, sky: 0.6 }); W.quad(P(A, yA, th), P(C, yC, th), P(C, yC), P(A, yA), { ...k, sky: 0.45 }); }
    W.quad(P(m - h, 0), P(m - h, 0, th), P(m - h, s, th), P(m - h, s), { ...k, sky: 0.5 }); W.quad(P(m + h, 0, th), P(m + h, 0), P(m + h, s), P(m + h, s, th), { ...k, sky: 0.5 }); u = m + h; }
  wall(u, L, 0); W.quad(P(0, H), P(L, H), P(L, H, th), P(0, H, th), { ...k, sky: 1 });
  W.quad(P(0, 0, th), P(0, 0), P(0, H), P(0, H, th), k); W.quad(P(L, 0), P(L, 0, th), P(L, H, th), P(L, H), k);
}
const flat = (B, m, x0, z0, x1, z1, y, o, down) => { const q = [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]]; if (down) q.reverse(); B.of(m).quad(...q, { uv: q.map((p) => [p[0], p[2]]), ...o }); };

function serai(B) {   // 36 x 34: rooms behind pointed arches round a court with a well; before it the coffee-shop's porch
  const W = 18, D = 13, C = 11.5, H = 4.6; const row = (L, n, h = 1.35) => Array.from({ length: n }, (_, i) => [(i + 0.5) * L / n, h, 2, 1.3]);
  arcade(B, [-W, D], [W, D], H + 0.6, 0.9, [[W, 1.7, 2.4, 1.6]], { mat: 'stone' }); arcade(B, [W, D], [W, -17], H, 0.8, [], { mat: 'stone' }); arcade(B, [W, -17], [-W, -17], H, 0.8, [], { mat: 'stone' }); arcade(B, [-W, -17], [-W, D], H, 0.8, [], { mat: 'stone' });
  const bz = D - 5.5, fz = -11.5; arcade(B, [-C, fz], [C, fz], H, 0.6, row(2 * C, 6)); arcade(B, [C, bz], [-C, bz], H, 0.6, [...row(2 * C, 7).map((h, i) => (i === 3 ? [h[0], 1.35, 2.2, 1.5] : h))]); arcade(B, [-C, bz], [-C, fz], H, 0.6, row(bz - fz, 5)); arcade(B, [C, fz], [C, bz], H, 0.6, row(bz - fz, 5));
  for (const [a, b, c, d] of [[-W, -17, W, fz], [-W, bz, W, D], [-W, fz, -C, bz], [C, fz, W, bz]]) { flat(B, 'house', a, b, c, d, H - 0.4, { col: [0.86, 0.8, 0.68] }); flat(B, 'old', a, b, c, d, H - 0.6, { sky: 0.22, lamp: 0.4 }, true); }
  flat(B, 'earth', -W, -17, W, D, 0.01, { sky: 0.85, lamp: 0.25 });
  B.of('stone').lathe(0, 0, -2, [[1.1, 0], [1.1, 0.7], [0.8, 0.7], [0.8, 0.1], [0.01, 0.1]], 20, { lamp: 0.2 });
  for (let i = 0; i < 7; i++) { const x = -15 + i * 5; if (i === 3) continue; column(B, x, 16.4); } for (const [a, b] of [[-17.5, -2.4], [2.4, 17.5]]) { for (let x = a; x < b; x += 0.62) B.of('wood').bar([x, 3.72, D - 0.05], [x, 3.62, 16.95], 0.1, { col: [0.62, 0.55, 0.45], sky: 0.5, lamp: 0.35 }); B.of('wood').bar([a, 3.52, 16.4], [b, 3.52, 16.4], 0.2, { col: [0.55, 0.45, 0.36], sky: 0.6, lamp: 0.35 }); flat(B, 'mat', a, D, b, 17.1, 3.78, { sky: 0.7, lamp: 0.3 }); B.of('wood').box((a + b) / 2, 0, 14.6, 9, 0.42, 1.5, { col: [0.6, 0.5, 0.42], sky: 0.5, lamp: 0.4 }); B.of('cloth').box((a + b) / 2, 0.42, 14.6, 8.6, 0.02, 1.4, { col: [0.32, 0.06, 0.04], sky: 0.5, lamp: 0.4 }); }
}
function column(B, x, z) { B.of('stone').box(x, 0, z, 0.62, 0.3, 0.62, { lamp: 0.3 }); B.of('stone').lathe(x, 0.3, z, [[0.23, 0], [0.22, 1.2], [0.2, 2.75], [0.29, 2.95], [0.3, 3.1]], 16, { lamp: 0.35, sky: 0.8 }); B.of('stone').box(x, 3.38, z, 0.6, 0.14, 0.6, { lamp: 0.3 }); }
function bath(B) {   // low and closed, its roof all little domes with glass eyes
  arcade(B, [-11, 8], [11, 8], 3.6, 0.8, [[4, 0.8, 1.7, 0.8]]); arcade(B, [11, 8], [11, -8], 3.6, 0.8, []); arcade(B, [11, -8], [-11, -8], 3.6, 0.8, []); arcade(B, [-11, -8], [-11, 8], 3.6, 0.8, []);
  flat(B, 'house', -11, -8, 11, 8, 3.3, { col: [0.9, 0.86, 0.76] }); B.of('wood').quad([-7.8, 0, 7.4], [-6.2, 0, 7.4], [-6.2, 2.5, 7.4], [-7.8, 2.5, 7.4], { col: [0.5, 0.4, 0.3], sky: 0.5, lamp: 0.5 });
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const s = j === 1 && (i === 1 || i === 4) ? 1.75 : 1, x = -9.1 + i * 3.64, z = -6 + j * 4; B.of('house').lathe(x, 3.25, z, [[1.25, 0], [1.2, 0.35], [0.98, 0.8], [0.6, 1.12], [0.18, 1.24], [0.16, 1.34], [0.004, 1.36]].map(([a, b]) => [a * (s > 1 ? 1.3 : 1), b * s]), 18, { col: [0.98, 0.95, 0.88] }); }
}
function mosque(B) {   // a small court behind a wall, a domed prayer room, two short plastered minarets
  arcade(B, [-11, 10], [11, 10], 4.2, 0.7, [[11, 1.3, 2.1, 1.3]]); arcade(B, [11, 10], [11, -10], 4.2, 0.7, []); arcade(B, [11, -10], [-11, -10], 4.6, 0.7, []); arcade(B, [-11, -10], [-11, 10], 4.2, 0.7, []);
  arcade(B, [-10.3, -1], [10.3, -1], 5.2, 0.7, [[3.4, 1.4, 2.2, 1.4], [10.3, 1.9, 2.6, 1.9], [17.2, 1.4, 2.2, 1.4]], { mat: 'white' }); flat(B, 'house', -11, -10, 11, -1, 4.7, { col: [0.92, 0.88, 0.78] }); flat(B, 'old', -11, -10, 11, -1, 4.5, { sky: 0.25, lamp: 0.5 }, true); flat(B, 'stone', -11, -10, 11, 10, 0.02, { sky: 0.8, lamp: 0.25 });
  B.of('white').lathe(0, 4.7, -5.4, [[3.4, 0], [3.4, 1.1], [3.5, 1.5], [3.3, 2.6], [2.4, 4], [1.1, 5], [0.05, 5.5], [0.03, 6.1], [0.004, 6.1]], 32, { lamp: 0.2 });
  for (const e of [-1, 1]) B.of('white').lathe(e * 9.6, 0, 9, [[0.95, 0], [0.95, 4.6], [0.72, 4.8], [0.6, 10.2], [0.95, 10.6], [0.95, 11.4], [0.88, 11.4], [0.88, 10.7], [0.45, 10.7], [0.45, 12.6], [0.62, 12.8], [0.45, 13.5], [0.004, 14.1]], 20, { lamp: 0.25 });
}
export function oldTown(M) {
  const G = new Group(); G.name = 'old town';
  for (const [k, f] of [['serai', serai], ['bath', bath], ['mosque', mosque]]) { const B = new Bufs(), g = new Group(), s = SITES[k]; f(B); B.meshes(M, g); g.position.set(s.x, 0, s.z); g.rotation.y = s.yaw; g.name = k; G.add(g); }
  return G;
}
export function build(ctx) { const g = new Group(), B = new Bufs(); serai(B); return B.meshes(mats(ctx), g); }
