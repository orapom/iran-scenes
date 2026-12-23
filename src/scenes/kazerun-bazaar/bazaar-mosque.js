// The Bazaar Mosque (Masjed-e Bazar) north-east of the coppersmiths' square. Known: its place and name (OpenStreetMap, two local pages), and from the
// satellite image its outline, the flat roof and the round grey dome, about 12.5 m across; its long axis points to the qibla (234 degrees).
// INFERRED: every elevation and the whole inside, kept to the plain manner of such mosques in Fars: white plaster, stone foot, no lettering.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { arcade, flat } from './arcade.js';
import { cupola } from './cupola.js';
import { curve } from './vault.js';
import { room, under } from './soft.js';
import { IN, WOOD, carpets, tube, fan, pulpit, shelf } from './prayer-kit.js';
import { bazaarHall } from './bazaar-hall.js';
export const meta = {
  id: 'kazerun-bazaar/bazaar-mosque', name: { fa: 'مسجد بازار (نما و درون حدسی)', en: 'Bazaar Mosque (elevations and inside inferred)' }, kind: 'building', place: 'kazerun-bazaar', made: 'code',
  size: { w: 24.8, d: 23, h: 12 }, sources: ['places/kazerun-bazaar/NOTES.md#bazaar-mosque'], budget: { tris: 30000 },
};
// own frame: 0 under the dome; -x to the qibla, -z to the street
export const BM = { x: 101, z: 49, yaw: Math.atan2(0.615, 0.788) };
const C = Math.cos(BM.yaw), S = Math.sin(BM.yaw), X0 = -8.5, X1 = 16.3, Z0 = -13.5, Z1 = 9.5, H = 5.6, CE = 4.9, T = 0.5, Q = 6.2;
export const toWorld = (a, b) => [BM.x + a * C + b * S, BM.z - a * S + b * C];
export const inBazaarMosque = (x, z, pad = 0) => { const p = x - BM.x, q = z - BM.z, a = p * C - q * S, b = p * S + q * C; return a > X0 - pad && b > -17.2 - pad && (a < X1 + pad && b < Z1 + pad || a < 41 + pad && b < 14 + pad && a > 16); };
const LIME = [0.95, 0.94, 0.9], STONE = [0.74, 0.7, 0.62], DOOR = 11.2;

function shell(B) {
  const o = { mat: 'white', col: [0.9, 0.84, 0.73], inMat: 'white', inSky: 0.3, inLamp: 1 }, p = B.of('paint'), w = B.of('white');
  arcade(B, [X1, Z0], [X0, Z0], H, T, [[X1 - DOOR, 1.3, 2.2, 1.1]], o); arcade(B, [X0, Z0], [X0, Z1], H, T, [], o); arcade(B, [X0, Z1], [X1, Z1], H, T, [], o); arcade(B, [X1, Z1], [X1, Z0], H, T, [], o);
  flat(B, 'house', X0 + T, Z0 + T, X1 - T, Z1 - T, H - 0.4, { col: [0.6, 0.62, 0.57] });
  w.lathe(0, H - 0.4, 0, [[6.7, 0], [6.7, 0.5], [6.3, 0.56], [6.28, 1.3], [6.1, 2.4], [5.35, 3.7], [4.05, 4.8], [2.2, 5.5], [0.06, 5.85], [0.05, 6.1], [0.13, 6.25], [0.05, 6.4], [0.03, 7], [0.004, 7]], 48, { col: [0.6, 0.66, 0.61], lamp: 0.15 });
  // the street front: stone foot, a brick frame round the door, windows with grilles, the open steel leaves
  const f = (x, y, a, h, d, m, col, lamp = 0.3) => B.of(m).box(x, y, Z0 - d / 2 + 0.01, a, h, d, { col, lamp, skip: '' });
  f((X0 + DOOR - 2) / 2, 0, DOOR - 2 - X0, 0.8, 0.04, 'white', STONE); f((X1 + DOOR + 2) / 2, 0, X1 - DOOR - 2, 0.8, 0.04, 'white', STONE);
  for (const e of [-1, 1]) f(DOOR + e * 1.75, 0, 0.6, 4.9, 0.22, 'brick', [1, 0.97, 0.92]); f(DOOR, 4.2, 4.1, 0.7, 0.24, 'brick', [1, 0.97, 0.92]); f(DOOR, 3.62, 2.7, 0.46, 0.05, 'paint', [0.02, 0.2, 0.24]); f(DOOR, 4.9, 4.5, 0.12, 0.34, 'white', STONE); f((X0 + X1) / 2, H, X1 - X0, 0.08, 0.3, 'white', STONE);
  for (const x of [-6.4, -2.9, 0.6, 4.1, 7.2]) { f(x, 1.35, 1.5, 1.9, 0.03, 'body', [0.03, 0.045, 0.05]); for (const e of [-0.78, 0, 0.78]) f(x + e, 1.3, 0.07, 2, 0.07, 'paint', [0.62, 0.61, 0.56]); for (const y of [1.28, 2.7, 3.25]) f(x, y, 1.64, 0.06, 0.07, 'paint', [0.62, 0.61, 0.56]); for (let i = 0; i < 9; i++) f(x - 0.66 + i * 0.165, 1.35, 0.018, 1.9, 0.1, 'paint', [0.05, 0.12, 0.11]); f(x, 1.18, 1.8, 0.08, 0.2, 'white', STONE); }
  for (const e of [-1, 1]) { const x = DOOR + e * 1.27, z = Z0 + 1.15; p.box(x, 0.05, z, 0.05, 2.35, 1.2, { col: [0.015, 0.13, 0.12], lamp: 0.6, skip: '' }); for (const y of [0.3, 1.3]) p.box(x - e * 0.03, y, z, 0.02, 0.8, 0.95, { col: [0.02, 0.2, 0.18], lamp: 0.6, skip: '' }); }
  for (const x of [-7.6, 9]) p.bar([x, 0.1, Z0 - 0.07], [x, H, Z0 - 0.07], 0.09, { col: [0.5, 0.5, 0.47], lamp: 0.3 });
}
function inside(B) {
  const w = B.of('white'), p = B.of('paint'), D = B.of('wood'), g = B.of('metal'), x0 = X0 + T, x1 = X1 - T, z0 = Z0 + T, z1 = Z1 - T, o = { col: LIME, ...IN };
  for (const [a, b, e, d] of [[x0, z0, x1, -Q], [x0, Q, x1, z1], [x0, -Q, -Q, Q], [Q, -Q, x1, Q]]) flat(B, 'white', a, b, e, d, CE, o, true);
  cupola(B, 0, 0, Q, CE, 5.7, 1.05, [[1, 0], [1, 0.6], [0.95, 1.5], [0.82, 2.6], [0.6, 3.45], [0.3, 4.05], [0.003, 4.3]], o);
  // arches on piers carry the dome
  { const q = Q + 0.55, O = { mat: 'lime', inMat: 'lime', sky: 0.3, inSky: 0.3, lamp: 1, inLamp: 1, col: LIME }, h = [[2.45, 1.55, 2.5, 1.35], [q, 1.95, 2.5, 1.75], [2 * q - 2.45, 1.55, 2.5, 1.35]]; arcade(B, [-q, q], [q, q], CE, 0.55, h, O); arcade(B, [q, -q], [-q, -q], CE, 0.55, h, O); arcade(B, [q, q], [q, -q], CE, 0.55, h, O); arcade(B, [-q, -q], [-q, q], CE, 0.55, h, O); }
  // sixteen small windows' light at the foot of the bowl, a painted band over it
  for (let i = 0; i < 16; i++) { const a = (i + 0.5) / 16 * 6.2832, P = (t, r, y) => [Math.cos(t) * r, y, Math.sin(t) * r], y = CE + 1.45, e = 0.055, n = (m, d, r, h0, h1, k) => B.of(m).quad(P(a - d, r, y + h0), P(a + d, r, y + h0), P(a + d, r - 0.02, y + h1), P(a - d, r - 0.02, y + h1), k); n('eye', e, 5.6, 0, 0.8, { col: [1, 1, 1] }); for (const d of [-e, 0, e]) p.bar(P(a + d, 5.58, y), P(a + d, 5.56, y + 0.8), 0.03, { col: [0.5, 0.5, 0.46], ...IN }); }
  for (let i = 0; i < 64; i++) { const P = (t, y) => [Math.cos(t) * 5.66, y, Math.sin(t) * 5.66], a = i / 64 * 6.2832, b = a + 6.2832 / 64, y = CE + 1.08; p.quad(P(a, y), P(b, y), P(b, y + 0.22), P(a, y + 0.22), { col: i % 2 ? [0.02, 0.2, 0.24] : [0.03, 0.07, 0.24], ...IN }); }
  // columns of the flat-roofed part, and a stone foot to the walls
  for (const z of [-9.8, -3.3, 3.3]) { w.box(11.2, 0, z, 0.55, 1.6, 0.55, { ...o, col: STONE }); w.box(11.2, 1.6, z, 0.48, CE - 1.6, 0.48, o); w.box(11.2, CE - 0.25, z, 0.72, 0.25, 0.72, { ...o, skip: 't' }); under(B, 11.2, 0.075, z, 1.4, 1.4); }
  const foot = (a, b, col, y0, y1, k) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), r = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], N = [-r[1] * k, r[0] * k], P = (q, y) => [q[0] + N[0], y, q[1] + N[1]]; w.quad(P(a, y0), P(b, y0), P(b, y1), P(a, y1), { col, ...IN }); };   // a -> b, left to right as seen from inside
  for (const [a, b] of [[[x0, z1], [x0, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z0], [DOOR - 1.35, z0]], [[DOOR + 1.35, z0], [x1, z0]]]) { foot(a, b, STONE, 0, 1.15, 0.015); foot(a, b, [0.02, 0.2, 0.24], 1.15, 1.2, 0.017); }
  room(B, x0, x1, z0, z1, 0.07, CE, 0.8);
  // windows seen from inside
  for (const x of [-6.4, -2.9, 0.6, 4.1, 7.2]) { B.of('eye').quad([x + 0.75, 1.35, z0 + 0.02], [x - 0.75, 1.35, z0 + 0.02], [x - 0.75, 3.25, z0 + 0.02], [x + 0.75, 3.25, z0 + 0.02], { col: [1, 1, 1] }); for (const e of [-0.78, 0, 0.78]) p.box(x + e, 1.3, z0 + 0.04, 0.07, 2, 0.06, { col: [0.62, 0.61, 0.56], ...IN }); for (const y of [1.28, 2.7, 3.25]) p.box(x, y, z0 + 0.04, 1.64, 0.06, 0.06, { col: [0.62, 0.61, 0.56], ...IN }); }
  // stone at the door, carpets in rows across the qibla
  B.of('terrazzo').quad([x0 - 0.1, 0.03, z1 + 0.1], [x1 + 0.1, 0.03, z1 + 0.1], [x1 + 0.1, 0.03, Z0 - 0.02], [x0 - 0.1, 0.03, Z0 - 0.02], { ...IN, col: [1.2, 1.15, 1.05] });
  carpets(B, x0, x1, z0 + 1.7, z1);
  // the mihrab: a pointed niche in a tiled frame, on the qibla wall
  { const G = B.of('mq-glaze'), n = 16, hw = 0.85, P = (t, y, d) => [x0 + d, y, -t], top = (q) => 1.95 + 0.95 * curve(q), TQ = [0.02, 0.24, 0.27], F = 0.32;
    for (let i = 0; i < n; i++) { const a = -1 + 2 * i / n, b = a + 2 / n, d = (q) => 0.03 + 0.24 * Math.abs(q) ** 3; w.quad(P(a * hw, 0.04, d(a)), P(b * hw, 0.04, d(b)), P(b * hw, top(b), d(b)), P(a * hw, top(a), d(a)), { col: [0.05, 0.13, 0.26], ...IN, sky: 0.15, lamp: 0.75 }); w.quad(P(a * hw, top(a), F), P(b * hw, top(b), F), P(b * hw, 3.25, F), P(a * hw, 3.25, F), { col: [0.06, 0.3, 0.32], ...IN }); w.quad(P(a * hw, top(a), 0.02), P(b * hw, top(b), 0.02), P(b * hw, top(b), F), P(a * hw, top(a), F), { col: LIME, ...IN, lamp: 0.7 }); G.bar(P(a * (hw + 0.05), top(a) + 0.05, F + 0.02), P(b * (hw + 0.05), top(b) + 0.05, F + 0.02), 0.06, { col: [0.6, 0.5, 0.2], ...IN }); }
    for (const e of [-1, 1]) { w.box(x0 + F / 2, 0.04, -e * (hw + 0.24), F, 3.21, 0.48, { col: [0.06, 0.3, 0.32], ...IN }); for (const t of [hw + 0.06, hw + 0.44]) G.box(x0 + F + 0.01, 0.04, -e * t, 0.05, 3.2, 0.07, { col: t < 1 ? [0.6, 0.5, 0.2] : TQ, ...IN, skip: '' }); } G.box(x0 + F / 2, 3.25, 0, F + 0.1, 0.12, 2.75, { col: TQ, ...IN, skip: '' }); }
  // a wooden pulpit beside it, book shelves, Koran stands, shoe racks at the door
  pulpit(B, x0, -2.3); for (const z of [-9.5, 7.2]) shelf(B, x0, z);
  for (const [x, z] of [[-4, 3.2], [8.6, -6.4], [13.4, 1]]) for (const e of [-1, 1]) D.bar([x - e * 0.14, 0.06, z], [x + e * 0.14, 0.4, z], 0.03, WOOD);
  for (const y of [0.1, 0.42, 0.74, 1.06]) { g.box(14.6, y, z0 + 0.25, 1.9, 0.025, 0.34, { col: [0.5, 0.5, 0.5], ...IN }); for (let i = 0; i < 9; i++) if ((i * 5 + y * 10) % 4 > 1) p.box(13.8 + i * 0.2, y + 0.025, z0 + 0.25, 0.09, 0.07, 0.26, { ...IN, col: [[0.02, 0.02, 0.02], [0.1, 0.05, 0.03], [0.2, 0.2, 0.21]][i % 3] }); }
  // light: a ring of lamps under the dome, tubes on the flat ceiling, fans
  { const y = 4.3, k = { col: [0.5, 0.38, 0.14], ...IN }; g.bar([0, y, 0], [0, CE + 5.3, 0], 0.025, k); for (let i = 0; i < 18; i++) { const P = (a, r, q) => [Math.cos(a) * r, q, Math.sin(a) * r], a = i / 18 * 6.2832; g.bar(P(a, 1.25, y), P(a + 0.349, 1.25, y), 0.035, k); if (i % 3 === 0) g.bar(P(a, 1.25, y), [0, y + 0.8, 0], 0.015, k); const e = P(a, 1.25, y); B.of('tube').lathe(e[0], e[1] + 0.03, e[2], [[0.02, 0], [0.045, 0.05], [0.03, 0.12], [0.004, 0.16]], 8, { col: [1, 0.95, 0.85] }); } }
  for (const [x, z] of [[8.9, -11], [13.5, -6.5], [8.9, 0], [13.5, 3.5], [8.9, 7.8], [0, -10], [0, 7.9], [-4.5, -10], [4.5, 7.9]]) tube(B, x, CE, z);
  for (const [x, z] of [[13.5, -10.5], [8.9, -5], [13.5, -0.5], [8.9, 4.5]]) fan(B, x, CE, z);
}
export function bazaarMosqueAt(M) {
  M['mq-glaze'] ??= M.paint; const A = new Bufs(), I = new Bufs(), g = new Group(), n = new Group(); g.name = 'bazaar mosque'; shell(A); bazaarHall(A);
  A.of('walk').quad([X0, 0.02, Z0 + 0.05], [41, 0.02, Z0 + 0.05], [41, 0.02, -17.2], [X0, 0.02, -17.2], { lamp: 0.3 }); A.of('walk').quad([X1, 0.02, 14], [41, 0.02, 14], [41, 0.02, Z0], [X1, 0.02, Z0], { lamp: 0.3 });
  inside(I); A.meshes(M, g); I.meshes(M, n); g.add(n); g.position.set(BM.x, 0, BM.z); g.rotation.y = BM.yaw;
  g.userData.place = (p) => { n.visible = Math.hypot(p.x - BM.x, p.z - BM.z) < 55; }; return g;
}
export function build(ctx) { const g = bazaarMosqueAt(mats(ctx)), o = new Group(); g.position.set(-4, 0, 0); g.rotation.y = Math.PI; o.add(g); return o; }
