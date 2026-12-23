// The bath of the 1920s: a low closed block with rows of little domes on its flat roof (a traveller's account, NOTES.md#the-old-bazaar).
// He says nothing of the inside; it is INFERRED from how such baths are laid out: a vestibule, a cold hall to undress in with benches round a
// pool, a bent passage that keeps the heat, a hot hall with a warm slab and a tank behind an arch. Light comes through glass eyes in the domes.
import { Group } from 'three';
import { Bufs, hex } from './geo.js';
import { mats } from './mats.js';
import { room } from './soft.js';
import { arcade, flat } from './arcade.js';
import { beam, steam } from './beams.js';
import { shoe } from './goods/kit.js';
export const meta = {
  id: 'kazerun-bazaar/bath', name: { fa: 'گرمابه (درون و جای آن حدسی است)', en: 'Bath (its inside and place inferred)' }, kind: 'building', place: 'kazerun-bazaar', made: 'code',
  size: { w: 22, d: 16, h: 5.8 }, sources: ['places/kazerun-bazaar/NOTES.md#the-old-bazaar'], budget: { tris: 45000 },
};
// x, z: middle; yaw: its front (+z of its own frame) looks along (sin yaw, cos yaw)
export const BATH = { x: -13.2, z: -70.4, yaw: 0.877, w: 22, d: 16 };
const FL = 0.05, SPRING = 2.2, RISE = 1.1, HX = 1.82, HZ = 2, R2 = HX * HX + HZ * HZ, sail = (r) => SPRING + RISE * Math.sqrt(Math.max(0, 1 - r * r / R2));
const COLD = { sky: 0.34, lamp: 1.12 }, HOT = { sky: 0.24, lamp: 1.02 }, LIME = [1, 0.97, 0.9], BUFF = [0.8, 0.72, 0.6];

// one bay of the roof from below: a shallow dome on four corners, a glass eye at its crown; big: a high dome on a ring, seven eyes
function bay(B, x, z, big, o) {
  const r0 = big ? 1.5 : 0.17, side = (u) => { const t = (u * 4) % 4, k = Math.floor(t), q = (t - k) * 2 - 1; return [[1, q], [-q, 1], [-1, -q], [q, -1]][k]; };
  B.of('lime').sheet(32, 6, (u, v) => { const [a, b] = side(u), ex = a * HX, ez = b * HZ, l = Math.hypot(ex, ez), r = l + (r0 - l) * v, px = ex / l * r, pz = ez / l * r; return { p: [x + px, sail(r), z + pz], uv: [px, pz], ...o, sky: o.sky * (0.6 + 1.1 * v * v) }; }, { col: LIME });   // light gathers round the eye, the corners stay dim
  const y = sail(r0), eye = (cx, cy, cz, q) => B.of('eye').sheet(10, 1, (u, v) => { const a = u * 6.2832; return { p: [cx + Math.cos(a) * q * (1 - v), cy, cz + Math.sin(a) * q * (1 - v)], uv: [0, 0], sky: 1, lamp: 0 }; }, { col: [1, 1, 1] });
  if (!big) { eye(x, y + 0.01, z, 0.18); return; }
  const prof = [[1.5, 0], [1.56, 0.06], [1.5, 0.12], [1.46, 0.5], [1.3, 0.95], [1.0, 1.4], [0.6, 1.72], [0.2, 1.88]], n = prof.length - 1;
  B.of('lime').sheet(32, n, (u, v) => { const [r, h] = prof[Math.round(v * n)], a = u * 6.2832; return { p: [x + Math.cos(a) * r, y + h, z + Math.sin(a) * r], uv: [u * 9, h], ...o, sky: o.sky * (0.9 + 1.2 * v) }; }, { col: LIME });
  eye(x, y + 1.885, z, 0.2); for (let i = 0; i < 6; i++) { const a = i * 1.0472; eye(x + Math.cos(a) * 0.72, y + 1.6, z + Math.sin(a) * 0.72, 0.09); }
}
function column(B, x, z, O) { const o = { ...O, col: [0.8, 0.74, 0.64] }; B.of('white').box(x, FL, z, 0.52, 0.22, 0.52, o); B.of('white').lathe(x, FL + 0.22, z, [[0.2, 0], [0.19, 0.8], [0.175, 1.6], [0.25, 1.78], [0.27, 1.84]], 14, o); B.of('white').box(x, SPRING - 0.11, z, 0.58, 0.13, 0.58, o); }
const water = (B, x, z, w, d, y, o) => flat(B, 'metal', x - w / 2, z - d / 2, x + w / 2, z + d / 2, y, { col: [0.1, 0.19, 0.18], ...o });
function lamp(B, x, y, z, top) { B.of('wood').bar([x, y + 0.12, z], [x, top, z], 0.012, { col: [0.1, 0.09, 0.08], sky: 0.3, lamp: 1 }); B.of('glow').lathe(x, y, z, [[0.004, 0], [0.05, 0.03], [0.06, 0.1], [0.03, 0.16]], 10, { col: [1, 1, 1] }); }

// the floor, brighter in a soft round under every glass eye; in the hot hall dark with water
function floors(B) {
  const w = B.of('walk'), eyes = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) eyes.push([-9.1 + i * 3.64, -6 + j * 4, j === 1 && (i === 1 || i === 4) ? 0.34 : 0.13]);
  const n = 44, m = 32, at = (x, z) => { let k = 0; for (const [a, b, q] of eyes) k += q * Math.exp(-((x - a) ** 2 + (z - b) ** 2) / 0.9); return k; };
  for (const [x0, x1, o, col] of [[-11, 0, COLD, [0.9, 0.87, 0.8]], [0, 11, HOT, [0.62, 0.585, 0.53]]]) w.sheet(n / 2, m, (u, v) => { const x = x0 + (x1 - x0) * u, z = 8 - 16 * v; return { p: [x, FL, z], uv: [x, z], sky: o.sky * 0.8 + at(x, z), lamp: o.lamp }; }, { col });
  for (const [x, z, r] of [[3.1, -4.9, 0.7], [2.6, 0.5, 0.9], [7.9, -2.6, 0.75], [8, 1.6, 0.85], [5.2, 1.9, 0.6], [4.4, -5.4, 0.5], [6.6, -5.1, 0.6]]) for (let i = 0; i < 26; i++) { const R = (k) => { const a = k / 26 * 6.2832; return r * (0.75 + 0.18 * Math.sin(a * 2 + x) + 0.13 * Math.sin(a * 3 + z) + 0.06 * Math.sin(a * 7)); }, p = (k) => [x + Math.cos(k / 26 * 6.2832) * R(k % 26), FL + 0.004, z + Math.sin(k / 26 * 6.2832) * R(k % 26)]; B.of('metal').quad([x, FL + 0.004, z], p(i + 1), p(i), p(i), { col: [0.13, 0.12, 0.1], ...HOT }); }   // standing water
}
// a dado in red ochre lime, a dark line and a zigzag over it, on the walls without doors
function dado(B) {
  const RED = [0.27, 0.085, 0.055], INK = [0.05, 0.06, 0.075], TUR = [0.05, 0.24, 0.26];
  for (const [ax, az, bx, bz, o] of [[-10.19, 3.7, -10.19, -7.2, COLD], [-10.2, -7.19, -0.3, -7.19, COLD], [-0.31, -7.2, -0.31, 3.7, COLD], [0.31, 3.7, 0.31, -7.2, HOT], [0.3, -7.19, 10.2, -7.19, HOT], [10.19, -7.2, 10.19, 3.7, HOT]]) {
    const L = Math.hypot(bx - ax, bz - az), n = Math.round(L / 0.32), P = (t, y, k = 0) => [ax + (bx - ax) * t - (bz - az) / L * k, y, az + (bz - az) * t + (bx - ax) / L * k], w = B.of('lime'), strip = (y0, y1, col) => { for (let i = 0; i < 8; i++) w.quad(P(i / 8, y0), P((i + 1) / 8, y0), P((i + 1) / 8, y1), P(i / 8, y1), { col, ...o }); };
    strip(FL, 1.42, RED); strip(1.42, 1.46, INK); strip(1.46, 1.68, [0.82, 0.76, 0.64]); strip(1.68, 1.71, INK); for (let i = 0; i < n; i++) w.quad(P(i / n, 1.47, 0.005), P((i + 1) / n, 1.47, 0.005), P((i + 0.5) / n, 1.67, 0.005), P((i + 0.5) / n, 1.67, 0.005), { col: i % 2 ? TUR : INK, ...o });
  }
}
export function bath(B) {
  const W = { inMat: 'lime', inSky: COLD.sky, inLamp: COLD.lamp }, IN = { mat: 'lime', ...COLD, inSky: COLD.sky, inLamp: COLD.lamp }, WARM = { mat: 'lime', ...HOT, inSky: COLD.sky, inLamp: COLD.lamp }, H = 3.3, door = (u) => [u, 0.8, 2.05, 0.5];
  // outside: four closed walls and one door
  arcade(B, [-11, 8], [11, 8], 3.6, 0.8, [[5.54, 0.84, 2.05, 0.75]], W); arcade(B, [11, 8], [11, -8], 3.6, 0.8, [], W); arcade(B, [11, -8], [-11, -8], 3.6, 0.8, [], W); arcade(B, [-11, -8], [-11, 8], 3.6, 0.8, [], W);
  // inside: the wall along the front rooms, the wall between the halls, the ends of the passage
  arcade(B, [-10.2, 4.3], [10.2, 4.3], H, 0.6, [door(1.15), door(8.38), door(12.02), [17.48, 0.8, 1.5, 0.6]], IN); arcade(B, [0.3, 3.7], [0.3, -7.2], H, 0.6, [], WARM);
  arcade(B, [-3.34, 7.2], [-3.34, 4.3], H, 0.6, [], IN); arcade(B, [3.94, 7.2], [3.94, 4.3], H, 0.6, [], WARM);
  flat(B, 'house', -11, -8, 11, 8, 3.3, { col: [0.9, 0.86, 0.76] }); floors(B); dado(B);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) {
    const big = j === 1 && (i === 1 || i === 4), s = big ? 1.75 : 1, x = -9.1 + i * 3.64, z = -6 + j * 4;
    B.of('house').lathe(x, 3.25, z, [[1.25, 0], [1.2, 0.35], [0.98, 0.8], [0.6, 1.12], [0.18, 1.24], [0.16, 1.34], [0.004, 1.36]].map(([a, b]) => [a * (big ? 1.3 : 1), b * s]), 18, { col: [0.98, 0.95, 0.88] }); bay(B, x, z, big, i < 3 ? COLD : HOT); if (j < 3) { if (!big) beam(B, x, 3.26, z, FL + 0.1, { r0: 0.15, r1: 0.34, dx: 0, dz: 0, k: i < 3 ? 0.045 : 0.1 }); else for (let e = 0; e < 7; e++) { const a = e * 1.0472, q = e ? 0.72 : 0; beam(B, x + Math.cos(a) * q, 4.7 + (e ? 0 : 0.25), z + Math.sin(a) * q, FL + 0.3, { r0: e ? 0.09 : 0.18, r1: e ? 0.24 : 0.4, dx: Math.cos(a) * q * 0.25, dz: Math.sin(a) * q * 0.25, k: i < 3 ? 0.045 : 0.1 }); } } if (!big) flat(B, 'house', x - HX, z - HZ, x + HX, z + HZ, 3.31, {}, true);   // the roof keeps the sun out
  }
  // the door, open inwards
  B.of('wood').box(-4.66, FL, 6.5, 0.06, 2.6, 1.3, { col: [0.5, 0.4, 0.3], ...COLD });
  for (const x of [-7.28, -3.64]) for (const z of [-4, 0]) column(B, x, z, COLD); for (const x of [3.64, 7.28]) for (const z of [-4, 0]) column(B, x, z, HOT);
  // the cold hall: benches with mats, bundles of clothes, shoes below, loincloths on a line, a pool under the big dome
  room(B, -10.2, 0, -7.2, 3.7, FL + 0.01, 0, 0.8); room(B, 0.9, 10.2, -7.2, 3.7, FL + 0.01, 0, 0.8); room(B, -10.2, 10.2, 4.3, 7.2, FL + 0.01, 0, 0.6);
  const bench = (x0, z0, x1, z1, h, o, mat) => { B.of('white').box((x0 + x1) / 2, FL, (z0 + z1) / 2, x1 - x0, h, z1 - z0, { col: BUFF, ...o }); if (mat) flat(B, 'mat', x0 + 0.08, z0 + 0.08, x1 - 0.08, z1 - 0.08, FL + h + 0.012, o); };
  bench(-10.2, -7.2, -8.9, 2.2, 0.42, COLD, true); bench(-8.9, -7.2, -1.6, -5.9, 0.42, COLD, true); bench(-1.6, -7.2, -0.3, 2.2, 0.42, COLD, true);
  const DYE = ['#7a2420', '#27406b', '#8d6a3a', '#3c4a2c', '#5b3a52', '#b9ab8d'].map(hex), set = [[-9.75, -5.2], [-9.75, -3.1], [-9.75, -0.4], [-9.75, 1.3], [-7.2, -6.8], [-4.4, -6.8], [-0.75, -4.3], [-0.75, -1.2], [-0.75, 0.9]];
  set.forEach(([x, z], i) => { const side = Math.abs(x + 5.2) > 4, y = FL + 0.44; for (let k = 0; k < 3; k++) B.of('cloth').box(x, y + k * 0.075, z, side ? 0.36 : 0.44 - k * 0.03, 0.07, side ? 0.44 - k * 0.03 : 0.36, { col: DYE[(i * 2 + k) % 6], ...COLD, yaw: 0.12 * ((i + k) % 3 - 1) });
    const f = x < -9 ? [-8.72, z, Math.PI / 2] : x > -1 ? [-1.78, z, -Math.PI / 2] : [x, -5.72, 0]; for (const e of [-0.06, 0.06]) shoe(B, f[0] + (f[2] ? 0 : e), FL, f[1] + (f[2] ? e : 0), f[2], DYE[(i + 2) % 3 === 0 ? 0 : 2]); });
  for (const z of [-4, 0]) { B.of('wood').bar([-7.28, 1.95, z], [-3.64, 1.95, z], 0.014, { col: [0.5, 0.42, 0.3], ...COLD }); for (let i = 0; i < 5; i++) { const x = -6.75 + i * 0.66, c = DYE[(i + (z ? 0 : 3)) % 2 ? 1 : 0]; B.of('cloth').sheet(8, 6, (u, v) => ({ p: [x + (u - 0.5) * 0.52, 1.96 - v * (0.62 + 0.05 * (i % 3)), z + 0.02 * Math.sin(u * 14 + i) * v], uv: [u * 0.5, v * 0.7], ...COLD }), { col: c, flip: true }); } }
  B.of('white').lathe(-5.46, FL, -2, [[1.25, 0], [1.25, 0.54], [0.98, 0.54], [0.98, 0.2]], 8, { col: BUFF, ...COLD }); B.of('metal').lathe(-5.46, FL + 0.42, -2, [[1, 0], [0.004, 0]], 8, { col: [0.1, 0.19, 0.18], ...COLD });
  lamp(B, -5.46, 2.75, -2, 4.95); lamp(B, -1.0, 2.3, 5.8, 3.05); lamp(B, 5.46, 2.75, -2, 4.95);
  // the hot hall: low benches, the warm slab, basins with copper bowls, steps up to the tank
  bench(0.3, -7.2, 1.2, 2.2, 0.34, HOT); bench(1.2, -7.2, 10.2, -6.3, 0.34, HOT); bench(9.3, -6.3, 10.2, 3.7, 0.34, HOT);
  B.of('white').lathe(5.46, FL, -2, [[1.35, 0], [1.35, 0.36], [1.28, 0.4]], 8, { col: [0.85, 0.82, 0.76], ...HOT });
  for (let i = 0; i < 8; i++) { const p = (k) => [5.46 + Math.cos(k * 0.7854) * 1.28, FL + 0.4, -2 + Math.sin(k * 0.7854) * 1.28], a = p(i + 1), b = p(i), c = [5.46, FL + 0.4, -2]; B.of('white').quad(a, b, c, c, { uv: [a, b, c, c].map((q) => [q[0], q[2]]), col: [0.78, 0.73, 0.64], ...HOT }); }
  for (const [x, z] of [[1.55, -4.8], [1.55, -0.6], [8.95, -4.2], [8.95, 0.4]]) { B.of('white').lathe(x, FL, z, [[0.27, 0], [0.3, 0.42], [0.24, 0.42], [0.2, 0.26], [0.004, 0.26]], 14, { col: BUFF, ...HOT }); B.of('metal').lathe(x + (x < 5 ? 0.42 : -0.42), FL, z + 0.2, [[0.07, 0], [0.12, 0.05], [0.13, 0.09], [0.11, 0.05], [0.004, 0.02]], 14, { col: [0.62, 0.3, 0.16], ...HOT }); }
  steam(B, 5.46, 0.9, -2, 2.6, 2.4, 0.035); steam(B, 7.6, 1.1, 1.6, 2, 1.8, 0.045); steam(B, 2.4, 1.3, -4.6, 1.7, 2, 0.03); steam(B, 7.1, 1.3, 5.7, 1.4, 1.1, 0.05);
  B.of('white').box(7.28, FL, 4, 1.6, 0.95, 0.6, { col: BUFF, ...HOT }); bench(6.5, 3.3, 8.06, 3.7, 0.5, HOT); bench(6.5, 2.9, 8.06, 3.3, 0.25, HOT); water(B, 7.07, 5.75, 6.26, 2.9, 0.86, HOT);
}
// the keeper on the bench by the way in, two men in the cold hall
export const bathers = () => { const c = Math.cos(BATH.yaw), s = Math.sin(BATH.yaw); return [[-1.62, -3.2, 0.47, -1.57, 'sitLedge', 'robe'], [-8.0, 0.9, FL, 1.9, 'stand', 'coat'], [-3.0, 1.6, FL, -2.3, 'stand', 'robe']].map(([x, z, y, turn, pose, outfit]) => ({ x: BATH.x + x * c + z * s, y, z: BATH.z - x * s + z * c, rot: BATH.yaw + turn, pose, outfit })); };
export function build(ctx) { const B = new Bufs(); bath(B); return B.meshes(mats(ctx), new Group()); }
