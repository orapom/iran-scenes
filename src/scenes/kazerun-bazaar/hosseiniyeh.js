// The Hosseiniyeh of the bazaar, a hall for the mourning gatherings of Muharram. Known: its name and place (OpenStreetMap) and, from the satellite image,
// a pale roof of about 34 x 16 m with a line along its middle, and a pale yard before it towards the square with trees.
// INFERRED: every elevation, the yard's wall and gate and the whole inside; the black hangings carry no words.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { arcade, flat } from './arcade.js';
import { room, under } from './soft.js';
import { IN, WOOD, carpets, tube, fan, pulpit, shelf } from './prayer-kit.js';
export const meta = {
  id: 'kazerun-bazaar/hosseiniyeh', name: { fa: 'حسینیهٔ بازار (نما و درون حدسی)', en: 'Hosseiniyeh of the bazaar (elevations and inside inferred)' }, kind: 'building', place: 'kazerun-bazaar', made: 'code',
  size: { w: 34, d: 25, h: 7.2 }, sources: ['places/kazerun-bazaar/NOTES.md#hosseiniyeh-of-the-bazaar'], budget: { tris: 30000 },
};
// own frame: 0 in the middle of the hall; x along it (south-east), z towards the yard and the square
export const HO = { x: 159.5, z: -36, yaw: Math.atan2(-0.736, 0.677) };
const C = Math.cos(HO.yaw), S = Math.sin(HO.yaw), X = 17, Z = 8, H = 6.1, CE = 5.2, T = 0.45, Y0 = -15.5, Y1 = 14, YZ = 17.5;
export const toWorld = (a, b) => [HO.x + a * C + b * S, HO.z - a * S + b * C];
export const inHosseiniyeh = (x, z, pad = 0) => { const p = x - HO.x, q = z - HO.z, a = p * C - q * S, b = p * S + q * C; return Math.abs(a) < X + pad && b > -Z - pad && (b < Z + pad || a > Y0 - pad && a < Y1 + pad && b < YZ + pad); };
const LIME = [0.95, 0.94, 0.9], STONE = [0.74, 0.7, 0.62], CREAM = [0.92, 0.86, 0.75], GREEN = [0.02, 0.16, 0.08], WINS = [-14.2, -10.6, 10.6, 14.2];

function shell(B) {
  const o = { mat: 'white', col: CREAM, inMat: 'white', inSky: 0.3, inLamp: 1 }, w = B.of('white'), p = B.of('paint'), r = B.of('house'), up = 7;
  arcade(B, [-X, Z], [X, Z], H, T, [[X - 5, 1.25, 2.3, 1], [X, 1.25, 2.3, 1], [X + 5, 1.25, 2.3, 1]], o); arcade(B, [X, Z], [X, -Z], H, T, [], o); arcade(B, [X, -Z], [-X, -Z], H, T, [], o); arcade(B, [-X, -Z], [-X, Z], H, T, [], o);
  // the roof: two very flat slopes that meet along the middle, as the image's line suggests
  r.quad([-X - 0.3, H, Z + 0.3], [X + 0.3, H, Z + 0.3], [X + 0.3, up, 0], [-X - 0.3, up, 0], { col: [1.25, 1.17, 1.02] }); r.quad([X + 0.3, H, -Z - 0.3], [-X - 0.3, H, -Z - 0.3], [-X - 0.3, up, 0], [X + 0.3, up, 0], { col: [1.25, 1.17, 1.02] });
  for (const e of [-1, 1]) { const a = [e * X, H, e * Z], b = [e * X, H, -e * Z], c = [e * X, up, 0]; w.quad(a, b, c, c, { col: CREAM }); } for (const e of [-1, 1]) w.box(0, H - 0.1, e * (Z + 0.18), 2 * X + 0.6, 0.14, 0.36, { col: STONE, skip: '' });
  // yard front: stone foot, pilasters, windows, a blank green band over the doors
  const f = (x, y, a, h, d, m, col, lamp = 0.35) => B.of(m).box(x, y, Z + d / 2 - 0.01, a, h, d, { col, lamp, skip: '' });
  for (const [a, b] of [[-X, -6.3], [-3.7, -1.3], [1.3, 3.7], [6.3, X]]) f((a + b) / 2, 0, b - a, 0.9, 0.04, 'white', STONE);
  for (const x of [-16.7, -12.4, -8, -2.5, 2.5, 8, 12.4, 16.7]) f(x, 0, 0.5, H - 0.1, 0.16, 'brick', [1, 0.97, 0.92]); f(0, 3.75, 13.6, 0.75, 0.07, 'paint', GREEN); for (const y of [3.7, 4.5]) f(0, y, 13.8, 0.06, 0.1, 'white', LIME);
  for (const x of WINS) { f(x, 1.4, 1.9, 2, 0.03, 'body', [0.03, 0.045, 0.05]); for (const e of [-0.98, 0, 0.98]) f(x + e, 1.36, 0.07, 2.1, 0.07, 'paint', [0.62, 0.61, 0.56]); for (const y of [1.34, 2.75, 3.4]) f(x, y, 2.04, 0.06, 0.07, 'paint', [0.62, 0.61, 0.56]); f(x, 1.22, 2.2, 0.09, 0.2, 'white', STONE); }
  for (const x of [-5, 5]) { p.box(x, 0.05, Z - 0.22, 2.46, 2.9, 0.05, { col: [0.02, 0.13, 0.1], lamp: 0.5, skip: '' }); for (const e of [-0.62, 0.62]) for (const y of [0.25, 1.35]) p.box(x + e, y, Z - 0.22, 0.95, 0.95, 0.09, { col: [0.03, 0.2, 0.14], lamp: 0.5, skip: '' }); p.box(x, 0.05, Z - 0.22, 0.04, 2.9, 0.1, { col: [0.01, 0.03, 0.02], skip: '' }); }
  for (const e of [-1, 1]) p.box(e * 1.22, 0.05, Z - 1.05, 0.05, 2.5, 1.15, { col: [0.02, 0.13, 0.1], lamp: 0.6, skip: '' });
  yard(B);
}
function yard(B) {
  const o = { mat: 'white', col: [0.88, 0.8, 0.68], sky: 0.95, inSky: 0.9 }, p = B.of('paint'), w = B.of('white'), h = 2.7;
  arcade(B, [Y0, YZ], [-1.8, YZ], h, 0.3, [], o); arcade(B, [1.8, YZ], [Y1, YZ], h, 0.3, [], o); arcade(B, [Y1, YZ], [Y1, Z], h, 0.3, [], o); arcade(B, [Y0, Z], [Y0, YZ], h, 0.3, [], o);
  for (const e of [-1, 1]) { B.of('brick').box(e * 2.05, 0, YZ - 0.15, 0.6, 3.7, 0.62, { col: [1, 0.97, 0.92], lamp: 0.3, skip: '' }); p.box(e * 1.72, 0.06, YZ - 1.05, 0.05, 2.5, 1.65, { col: [0.02, 0.13, 0.1], lamp: 0.4, skip: '' }); }
  B.of('brick').box(0, 3.1, YZ - 0.15, 3.6, 0.6, 0.62, { col: [1, 0.97, 0.92], lamp: 0.3, skip: '' }); p.box(0, 3.18, YZ + 0.18, 3.2, 0.42, 0.04, { col: GREEN, lamp: 0.4, skip: '' }); w.box(0, 3.7, YZ - 0.15, 5, 0.1, 0.8, { col: STONE, skip: '' });
  // taps for washing along the side wall, two flag poles
  w.box(Y1 - 0.65, 0, 13, 0.7, 0.75, 4.6, { col: [0.7, 0.72, 0.7], lamp: 0.3, skip: '' }); for (let i = 0; i < 6; i++) B.of('metal').bar([Y1 - 0.31, 1.05, 11.1 + i * 0.75], [Y1 - 0.55, 1.03, 11.1 + i * 0.75], 0.035, { col: [0.6, 0.6, 0.58] });
}
function inside(B) {
  const w = B.of('white'), p = B.of('paint'), c = B.of('cloth'), g = B.of('metal'), D = B.of('wood'), x0 = -X + T, x1 = X - T, z0 = -Z + T, z1 = Z - T, o = { col: LIME, ...IN };
  flat(B, 'white', x0, z0, x1, z1, CE, o, true); room(B, x0, x1, z0, z1, 0.07, CE, 0.8);
  B.of('terrazzo').quad([x0 - 0.1, 0.03, Z + 0.02], [x1 + 0.1, 0.03, Z + 0.02], [x1 + 0.1, 0.03, z0 - 0.1], [x0 - 0.1, 0.03, z0 - 0.1], { ...IN, col: [1.2, 1.15, 1.05] });
  for (const x of [-13.6, -8.2, -2.8, 2.8, 8.2, 13.6]) { w.box(x, CE - 0.45, 0, 0.35, 0.45, 2 * Z - 1, { ...o, skip: 't' }); for (const z of [-3.6, 3.6]) { w.box(x, 0, z, 0.52, 1.3, 0.52, { ...o, col: STONE }); w.box(x, 1.3, z, 0.44, CE - 1.75, 0.44, o); under(B, x, 0.075, z, 1.3, 1.3); } }
  carpets(B, x0 + 0.3, x1 - 0.4, z0, z1 - 1.5, 0.045, { red: [0.13, 0.03, 0.03], blue: [0.03, 0.1, 0.07], line: [0.5, 0.4, 0.25] });
  // black cloth along the walls with a green hem, scalloped below; no words
  const hang = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 0.8), r = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], N = [-r[1], r[0]], P = (u, y, d) => [a[0] + r[0] * u + N[0] * d, y, a[1] + r[1] * u + N[1] * d];
    for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const u = (i + j / 4) * L / n, v = u + L / n / 4, d = (t) => 0.05 + 0.03 * Math.sin(t * 7.85), s = (t) => 0.22 * Math.sin((t * n / L % 1) * Math.PI) ** 0.7, y = (t) => 3.45 - s(Math.min(t, (i + 1) * L / n - 1e-4)); c.quad(P(u, y(u) + 0.1, d(u)), P(v, y(v) + 0.1, d(v)), P(v, CE - 0.3, d(v)), P(u, CE - 0.3, d(u)), { col: [0.012, 0.012, 0.014], ...IN }); c.quad(P(u, y(u), d(u)), P(v, y(v), d(v)), P(v, y(v) + 0.1, d(v)), P(u, y(u) + 0.1, d(u)), { col: GREEN, ...IN }); } };
  hang([x0, z1], [x0, z0]); hang([x0, z0], [x1, z0]); hang([x1, z0], [x1, z1]); hang([x1, z1], [x0, z1]);
  // windows from inside
  for (const x of WINS) { B.of('eye').quad([x + 0.95, 1.4, z1 - 0.02], [x - 0.95, 1.4, z1 - 0.02], [x - 0.95, 3.2, z1 - 0.02], [x + 0.95, 3.2, z1 - 0.02], { col: [1, 1, 1] }); for (const e of [-0.98, 0, 0.98]) p.box(x + e, 1.36, z1 - 0.05, 0.07, 1.9, 0.06, { col: [0.62, 0.61, 0.56], ...IN }); for (const y of [1.34, 2.6]) p.box(x, y, z1 - 0.05, 2.04, 0.06, 0.06, { col: [0.62, 0.61, 0.56], ...IN }); }
  // the speaker's end: pulpit draped in black, two standards with green cloths, a rail of cushions; shelves at the other end
  pulpit(B, x0, 0); c.box(x0 + 0.2, 1.5, 0, 0.36, 0.98, 0.9, { col: [0.015, 0.015, 0.017], ...IN, skip: '' });
  for (const z of [-2.3, 2.3]) { g.bar([x0 + 0.7, 0.05, z], [x0 + 0.7, 3.2, z], 0.045, { col: [0.6, 0.6, 0.58], ...IN }); D.box(x0 + 0.7, 0.05, z, 0.5, 0.18, 0.5, WOOD); g.lathe(x0 + 0.7, 3.2, z, [[0.02, 0], [0.09, 0.1], [0.07, 0.25], [0.02, 0.42], [0.004, 0.6]], 12, { col: [0.65, 0.6, 0.45], ...IN }); for (let i = 0; i < 6; i++) { const a = z + 0.03 + i * 0.13, d = (k) => x0 + 0.7 + 0.05 * Math.sin(k * 1.9); for (const q of [[[d(i), 2 + i * 0.09, a], [d(i + 1), 2.09 + i * 0.09, a + 0.13], [d(i + 1), 3.05 - i * 0.05, a + 0.13], [d(i), 3.1 - i * 0.05, a]]]) { c.quad(...q, { col: GREEN, ...IN }); c.quad(...[...q].reverse(), { col: GREEN, ...IN }); } } }
  shelf(B, x0, -5.6); shelf(B, x0, 5.2); for (let i = 0; i < 9; i++) c.box(-13.6 + i * 1.7, 0.06, z0 + 0.22, 1.2, 0.42, 0.24, { col: i % 2 ? [0.2, 0.03, 0.035] : [0.03, 0.1, 0.07], ...IN, skip: '' });
  // a curtain on a rail parts off the women's side at the far end
  g.bar([8.2, 2.75, z0], [8.2, 2.75, z1 - 1.8], 0.035, { col: [0.6, 0.6, 0.58], ...IN }); for (let i = 0, n = 84, L = z1 - 1.8 - z0; i < n; i++) { const P = (k, y) => [8.2 + 0.055 * Math.sin(k * 1.35), y, z0 + k * L / n], q = [P(i + 1, 0.12), P(i, 0.12), P(i, 2.74), P(i + 1, 2.74)]; for (const m of [q, [...q].reverse()]) c.quad(...m, { col: [0.03, 0.13, 0.09], ...IN }); }
  // the tea corner by the door: counter, two samovars, trays of glasses
  D.box(5.6, 0.03, z1 - 0.45, 3, 0.9, 0.6, WOOD); D.box(5.6, 0.93, z1 - 0.45, 3.1, 0.04, 0.68, { ...WOOD, col: [0.7, 0.66, 0.6] }); for (const x of [4.8, 5.5]) { g.lathe(x, 0.97, z1 - 0.45, [[0.16, 0], [0.17, 0.05], [0.12, 0.09], [0.19, 0.18], [0.2, 0.42], [0.13, 0.5], [0.09, 0.53], [0.09, 0.6], [0.004, 0.61]], 18, { col: [0.75, 0.73, 0.68], ...IN }); g.bar([x, 1.15, z1 - 0.65], [x, 1.13, z1 - 0.76], 0.025, { col: [0.6, 0.5, 0.25], ...IN }); }
  g.box(6.5, 0.97, z1 - 0.45, 0.65, 0.015, 0.42, { col: [0.6, 0.6, 0.6], ...IN }); for (let i = 0; i < 15; i++) p.lathe(6.25 + (i % 5) * 0.125, 0.985, z1 - 0.57 + Math.floor(i / 5) * 0.12, [[0.022, 0], [0.018, 0.04], [0.027, 0.08]], 8, { col: [0.5, 0.55, 0.54], ...IN });
  for (const x of [-11, -5.5, 0, 5.5, 11]) { for (const z of [-5.6, 5.4]) tube(B, x, CE, z); tube(B, x, CE, 0); } for (const x of [-9.6, 0.9, 11.8]) for (const z of [-2.2, 2.2]) fan(B, x, CE, z);
}
export function hosseiniyehAt(M) {
  const A = new Bufs(), I = new Bufs(), g = new Group(), n = new Group(); g.name = 'hosseiniyeh'; shell(A); inside(I);
  A.of('walk').quad([Y0, 0.02, YZ], [Y1, 0.02, YZ], [Y1, 0.02, Z], [Y0, 0.02, Z], { lamp: 0.35, col: [1.35, 1.2, 1] });
  A.meshes(M, g); I.meshes(M, n); g.add(n); g.position.set(HO.x, 0, HO.z); g.rotation.y = HO.yaw; g.userData.place = (p) => { n.visible = Math.hypot(p.x - HO.x, p.z - HO.z) < 60; }; return g;
}
export function build(ctx) { const g = hosseiniyehAt(mats(ctx)), o = new Group(); g.position.set(0, 0, -5); g.rotation.y = 0; o.add(g); return o; }
