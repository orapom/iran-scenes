// The shrine of Yahya, known as Abolfath (Abafath), between the Abafath lane and the lane to the Hosseiniyeh square. Known: its place (two map
// services within 12 m of each other), and from the satellite image the flat-roofed block with one small raised cupola, the bright paved yard on
// its south-western side, the rows of cars before it, and that its axis lies along the qibla.
// INFERRED: every elevation and the whole inside, kept plain: white plaster, a tiled foot, the tomb behind a metal lattice, no lettering.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { COLS } from './car.js';
import { park } from './fleet.js';
import { arcade, flat } from './arcade.js';
import { cupola } from './cupola.js';
import { curve } from './vault.js';
import { room, under } from './soft.js';
import { IN, WOOD, carpets, tube, fan, shelf } from './prayer-kit.js';
export const meta = {
  id: 'kazerun-bazaar/abolfath', name: { fa: 'امامزاده یحیی مشهور به ابوالفتح (نما و درون حدسی)', en: 'Shrine of Yahya, known as Abolfath (elevations and inside inferred)' }, kind: 'building', place: 'kazerun-bazaar', made: 'code',
  size: { w: 34.5, d: 22.5, h: 8.3 }, sources: ['places/kazerun-bazaar/NOTES.md#abolfath'], budget: { tris: 22000 },
};
// own frame: 0 under the cupola; -x to the qibla, z to the lane in front
export const AF = { x: 86.2, z: 17.5, yaw: Math.atan2(0.675, 0.737) };
const C = Math.cos(AF.yaw), S = Math.sin(AF.yaw), X0 = -9.7, X1 = 12, Z0 = -11.4, Z1 = 10, H = 4.9, CE = 4.2, T = 0.45, Q = 3.4, FRONT = 11.1;
const YARD = [[-22.5, -2.7], [X0, -5], [X0, FRONT], [-21.3, FRONT]];
export const afWorld = (a, b) => [AF.x + a * C + b * S, AF.z - a * S + b * C];
export const inAbolfath = (x, z, pad = 0) => { const p = x - AF.x, q = z - AF.z, a = p * C - q * S, b = p * S + q * C; return b < 12.9 + pad && (a > X0 - pad && a < X1 + pad && b > Z0 - pad || a > -22.6 - pad && a <= X0 && b > -2.7 - (a + 22.5) * 0.18 - pad); };
export const AF_YARD = YARD.map(([a, b]) => afWorld(a, b)), AF_HOUSE = [[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]].map(([a, b]) => afWorld(a, b));
const LIME = [0.95, 0.94, 0.9], STONE = [0.74, 0.7, 0.62], TQ = [0.02, 0.24, 0.27], DX = 4.2, DZ = 4.4, GATE = -15.4;

function shell(B) {
  const o = { mat: 'white', col: [0.93, 0.87, 0.76], inMat: 'white', inSky: 0.3, inLamp: 1 }, p = B.of('paint'), w = B.of('white'), k = B.of('brick');
  arcade(B, [X0, Z1], [X1, Z1], H, T, [[DX - X0, 1.1, 2.1, 0.95]], o); arcade(B, [X1, Z1], [X1, Z0], H, T, [], o); arcade(B, [X1, Z0], [X0, Z0], H, T, [], o); arcade(B, [X0, Z0], [X0, Z1], H, T, [[DZ - Z0, 1.1, 2.1, 0.95]], o);
  flat(B, 'house', X0 + T, Z0 + T, X1 - T, Z1 - T, H - 0.35, { col: [0.6, 0.62, 0.57] });
  w.lathe(0, H - 0.35, 0, [[2.75, 0], [2.75, 0.75], [2.6, 0.82], [2.58, 1.15], [2.5, 1.7], [2.15, 2.4], [1.5, 3], [0.7, 3.33], [0.05, 3.45], [0.05, 3.6], [0.11, 3.7], [0.04, 3.82], [0.02, 4.2], [0.004, 4.2]], 40, { col: [0.97, 0.93, 0.83], lamp: 0.15 });
  // both fronts: a stone foot, a brick frame round the door, windows with grilles; f draws on the lane side, y on the yard side
  const f = (x, y, a, h, d, m, col) => B.of(m).box(x, y, Z1 + d / 2 - 0.01, a, h, d, { col, lamp: 0.3, skip: '' }), y = (z, h0, a, h, d, m, col) => B.of(m).box(X0 - d / 2 + 0.01, h0, z, d, h, a, { col, lamp: 0.3, skip: '' });
  const front = (g, u, u0, u1, wins) => {
    g((u0 + u - 1.5) / 2, 0, u - 1.5 - u0, 0.75, 0.04, 'white', STONE); g((u1 + u + 1.5) / 2, 0, u1 - u - 1.5, 0.75, 0.04, 'white', STONE);
    for (const e of [-1, 1]) g(u + e * 1.45, 0, 0.55, 4.2, 0.2, 'brick', [1, 0.97, 0.92]); g(u, 3.55, 3.45, 0.65, 0.22, 'brick', [1, 0.97, 0.92]); g(u, 3.2, 2.3, 0.3, 0.05, 'paint', TQ); g(u, 4.2, 3.8, 0.1, 0.3, 'white', STONE); g((u0 + u1) / 2, H, u1 - u0, 0.08, 0.28, 'white', STONE);
    for (const x of wins) { g(x, 1.25, 1.3, 1.6, 0.03, 'body', [0.03, 0.045, 0.05]); for (const e of [-0.68, 0, 0.68]) g(x + e, 1.2, 0.06, 1.7, 0.07, 'paint', [0.62, 0.61, 0.56]); for (const h of [1.18, 2.35, 2.85]) g(x, h, 1.44, 0.05, 0.07, 'paint', [0.62, 0.61, 0.56]); for (let i = 0; i < 8; i++) g(x - 0.56 + i * 0.16, 1.25, 0.016, 1.6, 0.1, 'paint', [0.02, 0.16, 0.09]); g(x, 1.08, 1.6, 0.08, 0.18, 'white', STONE); }
  };
  front(f, DX, X0, X1, [-7.6, -4.4, -1.2, 8.8]); front(y, DZ, -5, Z1, [-2.6, 0.6, 8]);
  for (const e of [-1, 1]) { p.box(DX + e * 1.07, 0.05, Z1 - 1.0, 0.05, 2.2, 1.0, { col: [0.02, 0.14, 0.08], lamp: 0.6, skip: '' }); p.box(X0 + 1.0, 0.05, DZ + e * 1.07, 1.0, 2.2, 0.05, { col: [0.02, 0.14, 0.08], lamp: 0.6, skip: '' }); }
  for (const x of [X0 + 0.4, 7]) p.bar([x, 0.1, Z1 + 0.07], [x, H, Z1 + 0.07], 0.08, { col: [0.5, 0.5, 0.47], lamp: 0.3 });
  // the yard: stone paving, a wall along the lane with an iron gate, blank walls to the neighbours, a bench, a trough with taps
  const wall = (a, b, h, holes = []) => arcade(B, a, b, h, 0.25, holes, { mat: 'white', col: [0.9, 0.84, 0.73], inMat: 'white', col2: LIME }), G0 = GATE + 21.3;
  wall([-21.3, FRONT], [X0, FRONT], 2.9, [[G0, 1.35, 2.2, 0.3]]); wall([-22.5, -2.7], [-21.3, FRONT], 3.4); wall([X0, -5], [-22.5, -2.7], 3.4); k.box((X0 - 21.3) / 2, 2.9, FRONT - 0.12, X0 + 21.3, 0.1, 0.34, { col: [1, 0.97, 0.92], lamp: 0.3 });
  { const v = YARD.map(([a, b]) => [a, 0.035, b]); B.of('walk').quad(v[3], v[2], v[1], v[0], { uv: [v[3], v[2], v[1], v[0]].map((q) => [q[0] * 0.8, q[2] * 0.8]), col: [1.22, 1.12, 1.0], lamp: 0.3 }); }
  for (const e of [-1, 1]) for (let i = 0; i <= 8; i++) p.bar([GATE + e * 1.33, 0.08, FRONT - 0.3 - i * 0.15], [GATE + e * 1.33, 2.1, FRONT - 0.3 - i * 0.15], 0.022, { col: [0.02, 0.14, 0.08], lamp: 0.3 }); for (const e of [-1, 1]) for (const h of [0.1, 1.1, 2.08]) p.bar([GATE + e * 1.33, h, FRONT - 0.3], [GATE + e * 1.33, h, FRONT - 1.5], 0.04, { col: [0.02, 0.14, 0.08], lamp: 0.3 });
  w.box(-21.4, 0, 5, 0.5, 0.45, 3.2, { col: STONE, lamp: 0.3 }); w.box(-16.5, 0, -3.2, 3.6, 0.5, 0.55, { col: STONE, lamp: 0.3 }); w.box(-16.5, 0.5, -3.5, 3.6, 0.9, 0.1, { col: [0.2, 0.5, 0.52], lamp: 0.3 }); for (let i = 0; i < 5; i++) { B.of('metal').bar([-17.9 + i * 0.7, 1.05, -3.45], [-17.9 + i * 0.7, 1.05, -3.27], 0.03, { col: [0.6, 0.6, 0.6] }); B.of('metal').bar([-17.9 + i * 0.7, 1.05, -3.27], [-17.9 + i * 0.7, 0.96, -3.27], 0.022, { col: [0.6, 0.6, 0.6] }); }
  flat(B, 'walk', X0, Z1, X1, 13, 0.02, { lamp: 0.3 }); flat(B, 'walk', -22.6, FRONT, X0, 13, 0.02, { lamp: 0.3 });
}
// the lattice round the tomb: a stone step, bars between posts, a cornice with small points, green cloth within
function tomb(B) {
  const g = B.of('metal'), w = B.of('white'), W = 1.5, D = 1.05, SI = { col: [0.72, 0.71, 0.66], ...IN }, AU = { col: [0.62, 0.45, 0.14], ...IN }; under(B, 0, 0.075, 0, 5, 4.2);
  w.box(0, 0.04, 0, W * 2 + 0.4, 0.3, D * 2 + 0.4, { col: [0.5, 0.56, 0.5], ...IN }); B.of('cloth').box(0, 0.34, 0, 2, 0.85, 1, { col: [0.02, 0.2, 0.08], ...IN, lamp: 0.8 });
  const run = (a, b, n) => { for (let i = 0; i <= n; i++) { const q = [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]; g.bar([q[0], 0.5, q[1]], [q[0], 1.95, q[1]], i % 4 ? 0.02 : 0.055, i % 4 ? SI : AU); } for (const [h, t, c] of [[0.42, 0.14, AU], [0.75, 0.025, SI], [1.0, 0.025, SI], [1.25, 0.025, SI], [1.5, 0.025, SI], [1.75, 0.025, SI], [2.02, 0.14, AU]]) g.bar([a[0], h, a[1]], [b[0], h, b[1]], t, c); };
  run([-W, D], [W, D], 24); run([-W, -D], [W, -D], 24); run([-W, -D], [-W, D], 16); run([W, -D], [W, D], 16);
  g.box(0, 2.08, 0, W * 2 + 0.3, 0.14, D * 2 + 0.3, { ...SI, skip: '' }); for (let i = 0; i < 9; i++) for (const e of [-1, 1]) g.box(-W + i * W / 4, 2.22, e * (D + 0.1), 0.1, 0.16, 0.03, AU); for (let i = 0; i < 6; i++) for (const e of [-1, 1]) g.box(e * (W + 0.1), 2.22, -D + i * D / 2.5, 0.03, 0.16, 0.1, AU); B.of('cloth').box(0, 2.22, 0, W * 2, 0.05, D * 2, { col: [0.02, 0.2, 0.08], ...IN });
}
function inside(B) {
  const w = B.of('white'), p = B.of('paint'), D = B.of('wood'), g = B.of('metal'), x0 = X0 + T, x1 = X1 - T, z0 = Z0 + T, z1 = Z1 - T, o = { col: LIME, ...IN };
  for (const [a, b, e, d] of [[x0, z0, x1, -Q], [x0, Q, x1, z1], [x0, -Q, -Q, Q], [Q, -Q, x1, Q]]) flat(B, 'white', a, b, e, d, CE, o, true);
  cupola(B, 0, 0, Q, CE, 2.3, 0.85, [[1, 0], [0.98, 0.5], [0.9, 1.1], [0.7, 1.65], [0.38, 2.05], [0.003, 2.2]], o);
  for (let i = 0; i < 48; i++) { const P = (t, y) => [Math.cos(t) * 2.27, y, Math.sin(t) * 2.27], a = i / 48 * 6.2832, b = a + 6.2832 / 48, y = CE + 0.9; p.quad(P(a, y), P(b, y), P(b, y + 0.16), P(a, y + 0.16), { col: i % 2 ? TQ : [0.03, 0.07, 0.24], ...IN }); }
  { const q = Q + 0.45, O = { mat: 'lime', inMat: 'lime', sky: 0.3, inSky: 0.3, lamp: 1, inLamp: 1, col: LIME }, h = [[q, 1.75, 2.1, 1.3]]; arcade(B, [-q, q], [q, q], CE, 0.45, h, O); arcade(B, [q, -q], [-q, -q], CE, 0.45, h, O); arcade(B, [q, q], [q, -q], CE, 0.45, h, O); arcade(B, [-q, -q], [-q, q], CE, 0.45, h, O); }
  for (const z of [-7.3, 0, 6.8]) { if (z) { w.box(8, 0, z, 0.5, 1.5, 0.5, { ...o, col: STONE }); w.box(8, 1.5, z, 0.44, CE - 1.5, 0.44, o); w.box(8, CE - 0.22, z, 0.66, 0.22, 0.66, { ...o, skip: 't' }); under(B, 8, 0.075, z, 1.3, 1.3); } }
  const foot = (a, b, col, y0, y1, k) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), r = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], N = [-r[1] * k, r[0] * k], P = (q, y) => [q[0] + N[0], y, q[1] + N[1]]; w.quad(P(a, y0), P(b, y0), P(b, y1), P(a, y1), { col, ...IN }); };   // left to right as seen from inside
  for (const [a, b] of [[[x0, z1], [x0, DZ + 1.15]], [[x0, DZ - 1.15], [x0, z0]], [[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [DX + 1.15, z1]], [[DX - 1.15, z1], [x0, z1]]]) { foot(a, b, [0.24, 0.5, 0.5], 0, 1.3, 0.015); foot(a, b, [0.03, 0.08, 0.26], 1.3, 1.38, 0.017); }
  room(B, x0, x1, z0, z1, 0.07, CE, 0.7);
  for (const x of [-7.6, -4.4, -1.2, 8.8]) { B.of('eye').quad([x - 0.65, 1.25, z1 - 0.02], [x + 0.65, 1.25, z1 - 0.02], [x + 0.65, 2.85, z1 - 0.02], [x - 0.65, 2.85, z1 - 0.02], { col: [1, 1, 1] }); for (const e of [-0.68, 0, 0.68]) p.box(x + e, 1.2, z1 - 0.04, 0.06, 1.7, 0.06, { col: [0.62, 0.61, 0.56], ...IN }); }
  for (const z of [-2.6, 0.6, 8]) { B.of('eye').quad([x0 + 0.02, 1.25, z + 0.65], [x0 + 0.02, 1.25, z - 0.65], [x0 + 0.02, 2.85, z - 0.65], [x0 + 0.02, 2.85, z + 0.65], { col: [1, 1, 1] }); for (const e of [-0.68, 0, 0.68]) p.box(x0 + 0.04, 1.2, z + e, 0.06, 1.7, 0.06, { col: [0.62, 0.61, 0.56], ...IN }); }
  flat(B, 'terrazzo', X0 + 0.02, Z0 + 0.1, X1 - 0.1, Z1 + 0.02, 0.03, { ...IN, col: [1.12, 1.1, 1.06], uv: [[X0, Z1], [X1, Z1], [X1, Z0], [X0, Z0]].map((q) => [q[0] * 0.3, q[1] * 0.3]) }); carpets(B, x0 + 1.5, x1, z0, -Q - 0.6); carpets(B, x0 + 1.5, 2.4, Q + 0.6, z1);
  { // the mihrab on the qibla wall, in the quieter back of the hall
    const G = B.of('mq-glaze'), n = 14, hw = 0.65, zc = -7.6, P = (t, y, d) => [x0 + d, y, zc - t], top = (q) => 1.7 + 0.75 * curve(q); for (let i = 0; i < n; i++) { const a = -1 + 2 * i / n, b = a + 2 / n; w.quad(P(a * hw, 0.04, 0.04), P(b * hw, 0.04, 0.04), P(b * hw, top(b), 0.04), P(a * hw, top(a), 0.04), { col: [0.05, 0.13, 0.26], ...IN, lamp: 0.72 }); w.quad(P(a * hw, top(a), 0.22), P(b * hw, top(b), 0.22), P(b * hw, 2.75, 0.22), P(a * hw, 2.75, 0.22), { col: [0.1, 0.36, 0.38], ...IN }); w.quad(P(a * hw, top(a), 0.04), P(b * hw, top(b), 0.04), P(b * hw, top(b), 0.22), P(a * hw, top(a), 0.22), { col: [0.1, 0.3, 0.32], ...IN, lamp: 0.7 }); }
    for (const e of [-1, 1]) w.box(x0 + 0.11, 0.04, zc + e * (hw + 0.18), 0.22, 2.71, 0.36, { col: [0.1, 0.36, 0.38], ...IN }); G.box(x0 + 0.13, 2.75, zc, 0.3, 0.1, 2.1, { col: TQ, ...IN, skip: '' }); }
  shelf(B, x0, -4.6); for (const [x, z] of [[-3.2, 6.3], [1, -8.6], [9.6, -9.2]]) for (const e of [-1, 1]) D.bar([x - e * 0.14, 0.06, z], [x + e * 0.14, 0.4, z], 0.03, WOOD);
  for (const h of [0.1, 0.42, 0.74]) { g.box(6.9, h, z1 - 0.25, 1.9, 0.025, 0.34, { col: [0.5, 0.5, 0.5], ...IN }); for (let i = 0; i < 9; i++) if ((i * 5 + h * 10) % 4 > 1) p.box(6.1 + i * 0.2, h + 0.025, z1 - 0.25, 0.09, 0.07, 0.26, { ...IN, col: [[0.02, 0.02, 0.02], [0.1, 0.05, 0.03], [0.2, 0.2, 0.21]][i % 3] }); }
  { const y = 3.5, k = { col: [0.5, 0.38, 0.14], ...IN }; g.bar([0, y, 0], [0, CE + 2.9, 0], 0.02, k); for (let i = 0; i < 12; i++) { const P = (a, h) => [Math.cos(a) * 0.7, h, Math.sin(a) * 0.7], a = i / 12 * 6.2832; g.bar(P(a, y), P(a + 0.5236, y), 0.03, k); if (i % 3 === 0) g.bar(P(a, y), [0, y + 0.6, 0], 0.012, k); const e = P(a, y); B.of('tube').lathe(e[0], e[1] + 0.03, e[2], [[0.02, 0], [0.045, 0.05], [0.03, 0.11], [0.003, 0.14]], 7, { col: [1, 1, 1] }); } }
  tomb(B); for (const [x, z] of [[-6.5, -7.6], [0, -7.6], [6, -8.6], [-6.5, 6.6], [0, 6.6], [10, 6.6], [6, 0], [10, -4]]) tube(B, x, CE, z); for (const [x, z] of [[-3.5, -7.6], [3.4, -7.6], [-3.5, 6.8], [10, 1.5]]) fan(B, x, CE, z);
}
export function abolfathAt(M) {
  for (const [a, k] of [[-6.6, 0], [-1.3, 3], [9.2, 6]]) { const [x, z] = afWorld(a, 11.95); park(x, z, Math.atan2(C, -S), COLS[k]); }   // cars stand along the front on the satellite image
  M['mq-glaze'] ??= M.paint; const A = new Bufs(), I = new Bufs(), g = new Group(), n = new Group(); g.name = 'abolfath'; shell(A); inside(I); A.meshes(M, g); I.meshes(M, n); g.add(n); g.position.set(AF.x, 0, AF.z); g.rotation.y = AF.yaw;
  g.userData.place = (p) => { n.visible = Math.hypot(p.x - AF.x, p.z - AF.z) < 45; }; return g;
}
export function build(ctx) { const g = abolfathAt(mats(ctx)), o = new Group(); g.position.set(5, 0, 0); g.rotation.y = 0; o.add(g); return o; }
