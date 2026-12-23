// A small mosque of the 1920s with two minarets. The writer of the 1920s saw minarets over the town (NOTES.md#the-old-bazaar); the building, its
// place and everything in it are INFERRED: a court, a prayer room with a dome on four corners, a plain niche towards the qibla, reed mats, lamps.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { room } from './soft.js';
import { arcade, flat } from './arcade.js';
import { curve } from './vault.js';
import { cupola } from './cupola.js';
import { cell } from './felts.js';
export const meta = {
  id: 'kazerun-bazaar/town-mosque', name: { fa: 'مسجد دههٔ ۱۹۲۰ (حدسی)', en: 'Mosque of the 1920s (inferred)' }, kind: 'building', place: 'kazerun-bazaar', made: 'code',
  size: { w: 22, d: 20, h: 14 }, sources: ['places/kazerun-bazaar/NOTES.md#the-old-bazaar'], budget: { tris: 16000 },
};
const IN = { sky: 0.36, lamp: 1 }, LIME = [1, 0.98, 0.94], Z = -5.4, HALF = 3.5, ROOM = { inMat: 'lime', inSky: 0.36, inLamp: 1 };
function inside(B) {
  const w = B.of('white'), o = { col: LIME, ...IN };
  // the ceiling either side of the dome, and the square under it turned into a round by four corners
  for (const [a, b, c, d] of [[-11.6, -10.6, -HALF, -0.6], [HALF, -10.6, 11.6, -0.6], [-HALF, -10.6, HALF, Z - HALF], [-HALF, Z + HALF, HALF, -0.6]]) flat(B, 'white', a, b, c, d, 4.5, o, true);
  cupola(B, 0, Z, HALF, 4.5, 3.15, 0.9, [[1, 0], [1.015, 0.7], [0.97, 1.5], [0.79, 2.6], [0.51, 3.5], [0.22, 4.05], [0.003, 4.3]], o);
  room(B, -10.3, 10.3, -9.3, -1, 0.04, 4.5, 0.8);
  // four pointed arches carry the dome, their soffits turned with a thin edge; shallow shelf niches in the long walls
  { const O = { mat: 'lime', inMat: 'lime', sky: 0.36, inSky: 0.36, lamp: 1, inLamp: 1, col: LIME }, q = HALF + 0.52, h = [[q, HALF - 0.05, 2.3, 2.02]];
    arcade(B, [-q, Z + q], [q, Z + q], 4.5, 0.5, h, O); arcade(B, [q, Z - q], [-q, Z - q], 4.5, 0.5, h, O); arcade(B, [q, Z + q], [q, Z - q], 4.5, 0.5, h, O); arcade(B, [-q, Z - q], [-q, Z + q], 4.5, 0.5, h, O); }
  for (const e of [-1, 1]) for (const z of [-8.1, -5.1, -2.2]) { const x = e * 10.29, X = (d) => x - e * d, n = 10, yt = (t) => 1.55 + 0.5 * curve(t); for (let i = 0; i < n; i++) { const a = -1 + 2 * i / n, b = a + 2 / n, v = [[X(0.012), 0.85, z + a * 0.42], [X(0.012), 0.85, z + b * 0.42], [X(0.012), yt(b), z + b * 0.42], [X(0.012), yt(a), z + a * 0.42]]; if (e < 0) v.reverse(); w.quad(...v, { col: [0.5, 0.46, 0.4], sky: 0.14, lamp: 0.55 }); w.bar([X(0.02), yt(a) + 0.03, z + a * 0.45], [X(0.02), yt(b) + 0.03, z + b * 0.45], 0.05, o); } w.box(X(0.06), 0.8, z, 0.14, 0.05, 0.98, o); if (z > -8) for (let i = 0; i < 3; i++) B.of('paint').box(X(0.09), 0.85 + i * 0.05, z - 0.1 + i * 0.03, 0.12, 0.045, 0.26 - i * 0.02, { col: [[0.2, 0.06, 0.04], [0.07, 0.1, 0.07], [0.15, 0.11, 0.06]][i], ...IN }); }
  // the qibla wall: a pointed niche, 0.45 m deep, a plain raised frame round it
  const zq = -9.3, W = 0.75, S = 1.75, R = 0.85, m = 14, top = (x) => S + R * curve(x); 
  for (let i = 0; i < m; i++) { const x0 = -1 + 2 * i / m, x1 = x0 + 2 / m, a = x0 * W, b = x1 * W, d = (x) => zq + 0.04 + 0.3 * Math.abs(x) ** 3; w.quad([a, 0.02, d(x0)], [b, 0.02, d(x1)], [b, top(x1), d(x1) + 0.02], [a, top(x0), d(x0) + 0.02], { col: [0.82, 0.88, 0.84], ...IN, sky: 0.3 }); w.quad([a, top(x0), zq + 0.4], [b, top(x1), zq + 0.4], [b, 3, zq + 0.4], [a, 3, zq + 0.4], o); w.quad([a, top(x0), zq], [b, top(x1), zq], [b, top(x1), zq + 0.4], [a, top(x0), zq + 0.4], { ...o, sky: 0.25 }); }
  for (const e of [-1, 1]) w.box(e * (W + 0.18), 0, zq + 0.2, 0.36, 3, 0.4, o); w.box(0, 3, zq + 0.22, 2.4, 0.14, 0.46, o);
  for (let k = 0; k < 3; k++) { const f = 1.06 + k * 0.1; let p = [-W * f, 0.05, zq + 0.42]; for (const x of [-1, ...Array.from({ length: 14 }, (_, i) => -1 + (i + 1) / 7)]) { const c = [x * W * f, S + R * f * curve(x), zq + 0.42]; w.bar(p, c, 0.035 - k * 0.007, o); p = c; } w.bar(p, [W * f, 0.05, zq + 0.42], 0.035 - k * 0.007, o); }   // three mouldings round the niche
  for (let i = -5; i <= 5; i++) w.box(i * 0.215, 3.14, zq + 0.3, 0.12, 0.12 + 0.05 * (5 - Math.abs(i)) / 5, 0.2, o);
  for (const e of [-1, 1]) for (const f of [-1, 1]) w.box(e * (HALF + 0.27), 0, Z + f * (HALF + 0.27), 0.62, 2.3, 0.62, o);   // the four piers
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) flat(B, 'mat', -10.1 + i * 3.4, -8.75 + j * 2.35, -6.85 + i * 3.4, -6.5 + j * 2.35, 0.035, { col: [0.95, 0.9, 0.78], ...IN });
  for (const x of [-7, 0, 7]) { const y = 2.75, t = x ? 4.5 : 9.7; B.of('metal').bar([x, y + 0.1, Z], [x, t, Z], 0.012, { col: [0.2, 0.18, 0.15], ...IN }); B.of('glow').lathe(x, y - 0.06, Z, [[0.004, 0], [0.05, 0.03], [0.06, 0.1], [0.03, 0.16]], 10, { col: [1, 1, 1] }); }
  for (let i = 0; i < 4; i++) B.of('wood').box(1.9, 0, zq + 1.55 - i * 0.29, 0.72, 0.24 * (i + 1), 0.29, { col: [0.55, 0.43, 0.32], ...IN }); for (const e of [-1, 1]) { B.of('wood').bar([1.9 + e * 0.36, 0.95, zq + 1.6], [1.9 + e * 0.36, 1.85, zq + 0.6], 0.05, { col: [0.45, 0.34, 0.25], ...IN }); for (const [y, z] of [[0.95, 1.6], [1.85, 0.6]]) B.of('wood').bar([1.9 + e * 0.36, 0, zq + z], [1.9 + e * 0.36, y + 0.08, zq + z], 0.06, { col: [0.45, 0.34, 0.25], ...IN }); }   // a stepped pulpit
  for (const [x, z, a, b, k] of [[0, zq + 1.75, 1.1, 1.7, 4], [-5.6, -6.8, 1.3, 2, 4], [5.4, -4.2, 1.3, 2, 4]]) B.of('felt').quad([x - a, 0.05, z + b], [x + a, 0.05, z + b], [x + a, 0.05, z - b], [x - a, 0.05, z - b], { uv: [cell(k, 0, 0), cell(k, 1, 0), cell(k, 1, 1), cell(k, 0, 1)], ...IN });
}
export function mosque(B) {   // a small court behind a wall, a domed prayer room, two short plastered minarets
  arcade(B, [-11, 10], [11, 10], 4.2, 0.7, [[11, 1.3, 2.1, 1.3]]); arcade(B, [11, 10], [11, -1], 4.2, 0.7, []); arcade(B, [11, -1], [11, -10], 4.7, 0.7, [], ROOM); arcade(B, [11, -10], [-11, -10], 4.7, 0.7, [], ROOM); arcade(B, [-11, -10], [-11, -1], 4.7, 0.7, [], ROOM); arcade(B, [-11, -1], [-11, 10], 4.2, 0.7, []);
  arcade(B, [-10.3, -1], [10.3, -1], 5.2, 0.7, [[3.4, 1.4, 2.2, 1.4], [10.3, 1.9, 2.6, 1.9], [17.2, 1.4, 2.2, 1.4]], { mat: 'white' }); flat(B, 'house', -11, -10, 11, -1, 4.7, { col: [0.92, 0.88, 0.78] }); inside(B); flat(B, 'stone', -11, -10, 11, 10, 0.02, { sky: 0.8, lamp: 0.25 });
  B.of('white').lathe(0, 4.7, -5.4, [[3.4, 0], [3.4, 1.1], [3.5, 1.5], [3.3, 2.6], [2.4, 4], [1.1, 5], [0.05, 5.5], [0.03, 6.1], [0.004, 6.1]], 32, { lamp: 0.2 });
  // the gate: a brick frame standing out from the wall, a pointed band round the opening, a bench each side; spouts and a foot worn by rain
  { const b = B.of('brick'), w = B.of('white'), BR = { col: [0.86, 0.8, 0.72], lamp: 0.25, skip: '' }, z = 10.12, n = 16;
    for (const e of [-1, 1]) { b.box(e * 1.95, 0, z, 0.62, 5.1, 0.34, BR); w.box(e * 1.95, 2.0, z + 0.175, 0.3, 1.9, 0.02, { col: [0.8, 0.75, 0.66], lamp: 0.25 }); w.box(e * 3.3, 0, 10.3, 1.9, 0.46, 0.62, { col: [0.78, 0.73, 0.64], lamp: 0.25 }); }
    b.box(0, 4.05, z, 3.3, 1.05, 0.34, BR); b.box(0, 5.1, z, 4.7, 0.12, 0.46, BR); b.box(0, 5.22, z, 4.52, 0.1, 0.36, BR);
    for (let k = 0; k < 2; k++) { let p = null; for (let i = 0; i <= n; i++) { const x = -1 + 2 * i / n, c = [x * (1.38 + k * 0.13), 2.1 + (1.38 + k * 0.13) * curve(x), z + 0.02 - k * 0.05]; if (p) b.bar(p, c, 0.11, BR); p = c; } }
    for (const x of [-8.2, -5.4, 5.4, 8.2]) { B.of('wood').box(x, 3.78, 10.35, 0.16, 0.12, 0.75, { col: [0.5, 0.4, 0.3], lamp: 0.2, skip: '' }); w.quad([x - 0.16, 0.5, 10.012], [x + 0.2, 0.5, 10.012], [x + 0.06, 3.76, 10.012], [x - 0.06, 3.76, 10.012], { col: [0.62, 0.56, 0.47], lamp: 0.2 }); } }
  for (const e of [-1, 1]) B.of('white').lathe(e * 9.6, 0, 9, [[0.95, 0], [0.95, 4.6], [0.72, 4.8], [0.6, 10.2], [0.95, 10.6], [0.95, 11.4], [0.88, 11.4], [0.88, 10.7], [0.45, 10.7], [0.45, 12.6], [0.62, 12.8], [0.45, 13.5], [0.004, 14.1]], 20, { lamp: 0.25 });
}
export function build(ctx) { const B = new Bufs(); mosque(B); return B.meshes(mats(ctx), new Group()); }
