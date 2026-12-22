// A small mosque of the 1920s with two minarets. The writer of the 1920s saw minarets over the town (NOTES.md#the-old-bazaar); the building, its
// place and everything in it are INFERRED: a court, a prayer room with a dome on four corners, a plain niche towards the qibla, reed mats, lamps.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { arcade, flat } from './arcade.js';
import { curve } from './vault.js';
export const meta = {
  id: 'kazerun-bazaar/town-mosque', name: { fa: 'مسجد دههٔ ۱۹۲۰ (حدسی)', en: 'Mosque of the 1920s (inferred)' }, kind: 'building', place: 'kazerun-bazaar', made: 'code',
  size: { w: 22, d: 20, h: 14 }, sources: ['places/kazerun-bazaar/NOTES.md#the-old-bazaar'], budget: { tris: 16000 },
};
const IN = { sky: 0.36, lamp: 1 }, LIME = [1, 0.98, 0.94], Z = -5.4, HALF = 3.5;
function inside(B) {
  const w = B.of('white'), o = { col: LIME, ...IN };
  // the ceiling either side of the dome, and the square under it turned into a round by four corners
  for (const [a, b, c, d] of [[-11, -10, -HALF, -1], [HALF, -10, 11, -1], [-HALF, -10, HALF, Z - HALF], [-HALF, Z + HALF, HALF, -1]]) flat(B, 'white', a, b, c, d, 4.5, o, true);
  const side = (u) => { const t = (u * 4) % 4, k = Math.floor(t), q = (t - k) * 2 - 1; return [[1, q], [-q, 1], [-1, -q], [q, -1]][k]; };
  w.sheet(48, 4, (u, v) => { const [a, b] = side(u), l = Math.hypot(a, b), k = HALF * (1 - v) + 3.15 / l * v; return { p: [a * k, 4.5 + 0.9 * Math.sin(v * 1.5708), Z + b * k], uv: [u * 24, v * 1.2], ...IN }; }, { col: LIME });
  const P = [[3.15, 0], [3.2, 0.7], [3.05, 1.5], [2.5, 2.6], [1.6, 3.5], [0.7, 4.05], [0.01, 4.3]], n = P.length - 1; w.sheet(48, n, (u, v) => { const [r, h] = P[Math.round(v * n)], [a, b] = side(u), l = Math.hypot(a, b); return { p: [a / l * r, 5.4 + h, Z + b / l * r], uv: [u * 18, h], ...IN }; }, { col: LIME });
  // the qibla wall: a pointed niche, 0.45 m deep, a plain raised frame round it
  const zq = -9.3, W = 0.75, S = 1.75, R = 0.85, m = 14, top = (x) => S + R * curve(x); 
  for (let i = 0; i < m; i++) { const x0 = -1 + 2 * i / m, x1 = x0 + 2 / m, a = x0 * W, b = x1 * W, d = (x) => zq + 0.04 + 0.3 * Math.abs(x) ** 3; w.quad([a, 0.02, d(x0)], [b, 0.02, d(x1)], [b, top(x1), d(x1) + 0.02], [a, top(x0), d(x0) + 0.02], { col: [0.82, 0.88, 0.84], ...IN, sky: 0.3 }); w.quad([a, top(x0), zq + 0.4], [b, top(x1), zq + 0.4], [b, 3, zq + 0.4], [a, 3, zq + 0.4], o); w.quad([a, top(x0), zq], [b, top(x1), zq], [b, top(x1), zq + 0.4], [a, top(x0), zq + 0.4], { ...o, sky: 0.25 }); }
  for (const e of [-1, 1]) w.box(e * (W + 0.18), 0, zq + 0.2, 0.36, 3, 0.4, o); w.box(0, 3, zq + 0.22, 2.4, 0.14, 0.46, o);
  for (const e of [-1, 1]) for (const z of [Z - HALF + 0.05, Z + HALF - 0.1]) w.box(e * (HALF + 0.25), 0, z, 0.55, 4.5, 0.55, o);   // the four piers
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) flat(B, 'mat', -10.1 + i * 3.4, -8.75 + j * 2.35, -6.85 + i * 3.4, -6.5 + j * 2.35, 0.035, { col: [0.95, 0.9, 0.78], ...IN });
  for (const x of [-7, 0, 7]) { const y = 2.75, t = x ? 4.5 : 9.7; B.of('metal').bar([x, y + 0.1, Z], [x, t, Z], 0.012, { col: [0.2, 0.18, 0.15], ...IN }); B.of('glow').lathe(x, y - 0.06, Z, [[0.004, 0], [0.05, 0.03], [0.06, 0.1], [0.03, 0.16]], 10, { col: [1, 1, 1] }); }
  B.of('wood').box(1.9, 0, zq + 0.75, 0.75, 0.3, 1.1, { col: [0.5, 0.38, 0.28], ...IN }); B.of('wood').box(1.9, 0.3, zq + 0.5, 0.75, 0.3, 0.6, { col: [0.5, 0.38, 0.28], ...IN });
}
export function mosque(B) {   // a small court behind a wall, a domed prayer room, two short plastered minarets
  arcade(B, [-11, 10], [11, 10], 4.2, 0.7, [[11, 1.3, 2.1, 1.3]]); arcade(B, [11, 10], [11, -10], 4.2, 0.7, []); arcade(B, [11, -10], [-11, -10], 4.6, 0.7, []); arcade(B, [-11, -10], [-11, 10], 4.2, 0.7, []);
  arcade(B, [-10.3, -1], [10.3, -1], 5.2, 0.7, [[3.4, 1.4, 2.2, 1.4], [10.3, 1.9, 2.6, 1.9], [17.2, 1.4, 2.2, 1.4]], { mat: 'white' }); flat(B, 'house', -11, -10, 11, -1, 4.7, { col: [0.92, 0.88, 0.78] }); inside(B); flat(B, 'stone', -11, -10, 11, 10, 0.02, { sky: 0.8, lamp: 0.25 });
  B.of('white').lathe(0, 4.7, -5.4, [[3.4, 0], [3.4, 1.1], [3.5, 1.5], [3.3, 2.6], [2.4, 4], [1.1, 5], [0.05, 5.5], [0.03, 6.1], [0.004, 6.1]], 32, { lamp: 0.2 });
  for (const e of [-1, 1]) B.of('white').lathe(e * 9.6, 0, 9, [[0.95, 0], [0.95, 4.6], [0.72, 4.8], [0.6, 10.2], [0.95, 10.6], [0.95, 11.4], [0.88, 11.4], [0.88, 10.7], [0.45, 10.7], [0.45, 12.6], [0.62, 12.8], [0.45, 13.5], [0.004, 14.1]], 20, { lamp: 0.25 });
}
export function build(ctx) { const B = new Bufs(); mosque(B); return B.meshes(mats(ctx), new Group()); }
