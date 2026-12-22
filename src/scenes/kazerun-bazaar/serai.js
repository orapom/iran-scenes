// The caravanserai by the market square of the 1920s: stone, with a coffee-shop before it whose roof stands on stone columns (a traveller's
// account, NOTES.md#the-old-bazaar). He gives no plan: the court with its rooms, what is in them and the exact place are INFERRED.
import { Group } from 'three';
import { Bufs, hex } from './geo.js';
import { mats } from './mats.js';
import { rng } from '../../tex.js';
import { arcade, flat } from './arcade.js';
import { sack, bag, heap } from './goods/kit.js';
import { saddle } from './goods/saddle.js';
export const meta = {
  id: 'kazerun-bazaar/serai', name: { fa: 'کاروانسرا و قهوه‌خانه (نقشه و جای آن حدسی است)', en: 'Caravanserai and coffee-shop (plan and place inferred)' }, kind: 'building', place: 'kazerun-bazaar', made: 'code',
  size: { w: 36, d: 34, h: 5.2 }, sources: ['places/kazerun-bazaar/NOTES.md#the-old-bazaar'], budget: { tris: 60000 },
};
// x, z: middle; yaw: its front (+z of its own frame) looks along (sin yaw, cos yaw)
export const SERAI = { x: -160, z: -161, yaw: -0.205, w: 36, d: 34 };
const DRESSED = [0.74, 0.66, 0.54];
const IN = { sky: 0.3, lamp: 1 }, PORCH = { sky: 0.5, lamp: 0.5 }, DYE = ['#7a2420', '#27406b', '#8d6a3a', '#3c4a2c', '#b9ab8d'].map(hex), CLAY = [0.5, 0.27, 0.15], BRASS = [0.78, 0.55, 0.24], JUTE = [0.5, 0.4, 0.26], GRAINS = [[0.6, 0.48, 0.24], [0.42, 0.3, 0.12], [0.62, 0.55, 0.4]];

function teapot(B, x, y, z, o, col = BRASS) { const m = B.of('metal'); m.lathe(x, y, z, [[0.05, 0], [0.09, 0.05], [0.085, 0.12], [0.03, 0.17], [0.012, 0.2], [0.004, 0.21]], 12, { col, ...o }); m.bar([x + 0.07, y + 0.07, z], [x + 0.15, y + 0.15, z], 0.018, { col, ...o }); }
function samovar(B, x, y, z, o) { B.of('metal').lathe(x, y, z, [[0.12, 0], [0.12, 0.03], [0.06, 0.07], [0.07, 0.12], [0.16, 0.2], [0.17, 0.4], [0.11, 0.5], [0.07, 0.53], [0.09, 0.58], [0.05, 0.6], [0.004, 0.6]], 18, { col: BRASS, ...o }); B.of('metal').bar([x, y + 0.2, z + 0.15], [x, y + 0.2, z + 0.24], 0.022, { col: BRASS, ...o }); teapot(B, x, y + 0.6, z, o, [0.85, 0.83, 0.78]); }
function waterPipe(B, x, y, z, o) {   // a clay jar, a turned stem, its bowl, a straight reed to smoke through
  B.of('house').lathe(x, y, z, [[0.07, 0], [0.12, 0.08], [0.1, 0.18], [0.035, 0.25]], 14, { col: CLAY, ...o }); B.of('wood').lathe(x, y + 0.24, z, [[0.02, 0], [0.03, 0.08], [0.016, 0.14], [0.03, 0.22], [0.016, 0.3], [0.02, 0.36]], 10, { col: [0.5, 0.32, 0.2], ...o });
  B.of('house').lathe(x, y + 0.6, z, [[0.02, 0], [0.045, 0.05], [0.05, 0.09], [0.03, 0.07], [0.004, 0.06]], 10, { col: CLAY, ...o }); B.of('wood').bar([x + 0.08, y + 0.17, z], [x + 0.5, y + 0.5, z + 0.1], 0.016, { col: [0.45, 0.3, 0.18], ...o });
}
// the coffee-shop's things under one half of the porch, e: towards the gate
function porch(B, x, e) {
  const o = PORCH, c = x + e * 5.6; B.of('old').box(c, 0, 13.75, 1.5, 0.92, 0.7, { col: [1, 0.96, 0.88], ...o }); B.of('stone').box(c, 0.92, 13.75, 1.6, 0.05, 0.8, o); samovar(B, c - 0.4, 0.97, 13.7, o); teapot(B, c + 0.05, 0.97, 13.8, o);
  for (let i = 0; i < 8; i++) B.of('metal').lathe(c + 0.3 + (i % 4) * 0.1, 0.97, 13.65 + (i >> 2) * 0.12, [[0.018, 0], [0.024, 0.03], [0.02, 0.05], [0.028, 0.08], [0.02, 0.05]], 8, { col: [0.75, 0.8, 0.8], ...o });
  for (const d of [-2.9, 0.4, 3.2]) { waterPipe(B, x + d, 0.44, 14.45, o); teapot(B, x + d + 0.62, 0.45, 14.2, o, [0.3, 0.42, 0.6]); }
  for (const d of [-3.6, -0.6, 2.4]) B.of('cloth').box(x + d, 0.44, 14.02, 0.8, 0.22, 0.24, { col: DYE[Math.abs(Math.round(d)) % 5], ...o });
}
function rooms(B, W, C, D, H) {
  const top = H - 0.62, w = B.of('old'), wall = (x, z, a, b) => w.box(x, 0, z, a, top, b, { col: [0.95, 0.92, 0.86], ...IN }), L = [], r = rng(27);
  for (let k = 0; k <= 6; k++) { wall(-C + k * 23 / 6, -14.15, 0.36, 4.1); if (k < 6) { const x = -C + (k + 0.5) * 23 / 6; L.push([(a, b) => [x + a, -12.1 - b], 0]); } }
  for (const e of [-1, 1]) for (let k = 0; k <= 5; k++) { wall(e * 14.65, -11.5 + k * 3.8, 5.1, 0.36); if (k < 5) { const z = -11.5 + (k + 0.5) * 3.8; L.push([(a, b) => [e * (12.1 + b), z + a], Math.PI / 2]); } }
  for (let k = 0; k <= 7; k++) { wall(-C + k * 23 / 7, 10.1, 0.36, 4); if (k < 7 && k !== 3) { const x = -C + (k + 0.5) * 23 / 7; L.push([(a, b) => [x + a, 8.1 + b], 0]); } }
  L.forEach(([P, yaw], n) => {
    const at = (a, b) => { const p = P(a, b); return [p[0], p[1]]; }, kind = [0, 1, 0, 2, 1, 3][n % 6], [cx, cz] = at(0, 2.7), size = yaw ? [2.2, 2.9] : [2.9, 2.2];
    if (kind === 0) {   // travellers: a mat, bedding rolled along the back wall, saddlebags, a hearth with its kettle
      flat(B, 'mat', cx - size[0] / 2, cz - size[1] / 2, cx + size[0] / 2, cz + size[1] / 2, 0.03, IN); for (const a of [-0.8, 0.25]) { const p = at(a, 3.35); roll(B, p[0], 0.03, p[1], 0.92, 0.16, yaw, DYE[(n + (a > 0 ? 1 : 0)) % 5], DYE[(n + 2) % 5]); }
      const h = at(0.95, 1.1); B.of('stone').lathe(h[0], 0, h[1], [[0.26, 0], [0.26, 0.12], [0.18, 0.12], [0.16, 0.05], [0.004, 0.05]], 10, { col: [0.5, 0.46, 0.42], ...IN }); teapot(B, h[0], 0.12, h[1], IN, [0.1, 0.09, 0.085]);
    } else if (kind === 1) {   // a store: sacks open and tied
      for (let i = 0; i < 5; i++) { const p = at(-1.1 + (i % 3) * 0.62, 3.2 - (i > 2 ? 0.7 : 0)); sack(B, p[0], 0, p[1], 0.95 + r() * 0.2, JUTE, GRAINS[i % 3]); }
      for (let i = 0; i < 4; i++) { const p = at(1.05, 1.5 + (i % 2) * 0.95); bag(B, p[0], (i >> 1) * 0.3, p[1], 0.8, 0.32, 0.5, yaw + Math.PI / 2, JUTE, [0.32, 0.12, 0.08]); }
    } else if (kind === 2) for (const [i, a] of [-0.95, 0, 0.95].entries()) {   // the animals' gear
      const p = at(a, 2.6); B.of('wood').box(p[0], 0, p[1], 0.1, 0.56, 0.7, { yaw, col: [0.6, 0.45, 0.3], ...IN }); saddle(B, p[0], 0.56, p[1], yaw, [0.24, 0.12, 0.06], DYE[i]);
    } else { const p = at(-0.5, 2.7), q = at(1.0, 2.9); heap(B, p[0], 0.01, p[1], 1.05, 0.75, [0.72, 0.58, 0.28], 20); B.of('stone').box(q[0], 0, q[1], ...(yaw ? [1.6, 0.5, 0.5] : [0.5, 0.5, 1.6]), { col: [0.9, 0.86, 0.8], ...IN }); }   // fodder, a trough
  });
  // the gate's two leaves, open; the frame, rope and pail over the well; a trough by it
  for (const e of [-1, 1]) { B.of('wood').box(e * 1.36, 0.02, 11.3, 0.08, 3.1, 1.45, { col: [0.5, 0.38, 0.27], sky: 0.4, lamp: 0.6 }); for (let i = 0; i < 4; i++) B.of('metal').box(e * 1.31, 0.4 + i * 0.75, 11.3, 0.03, 0.06, 1.4, { col: [0.2, 0.18, 0.16], sky: 0.4, lamp: 0.5 }); }
  const o = { col: [0.55, 0.42, 0.3], sky: 0.9, lamp: 0.25 }; for (const e of [-1, 1]) B.of('wood').bar([e * 0.98, 0.6, -2], [e * 0.98, 2.1, -2], 0.11, o); B.of('wood').bar([-1.25, 2.05, -2], [1.25, 2.05, -2], 0.13, o); B.of('cloth').bar([0.1, 2, -2], [0.1, 0.95, -2], 0.02, { ...o, col: JUTE }); B.of('cloth').lathe(0.1, 0.68, -2, [[0.09, 0], [0.13, 0.26], [0.11, 0.24], [0.004, 0.1]], 10, { ...o, col: [0.22, 0.13, 0.08] });
  trough(B, 3.1, -2, 0.75, 2.2, { col: [0.95, 0.91, 0.84], sky: 0.9, lamp: 0.25 });
}
// a hollow trough of rough stone with water in it
function trough(B, x, z, w, d, o) {
  const t = 0.13, h = 0.52, s = B.of('stone'); for (const e of [-1, 1]) { s.box(x + e * (w - t) / 2, 0, z, t, h, d, o); s.box(x, 0, z + e * (d - t) / 2, w - 2 * t, h, t, o); }
  B.of('paint').quad([x - w / 2 + t, 0.36, z + d / 2 - t], [x + w / 2 - t, 0.36, z + d / 2 - t], [x + w / 2 - t, 0.36, z - d / 2 + t], [x - w / 2 + t, 0.36, z - d / 2 + t], { ...o, col: [0.05, 0.075, 0.07] });
}
// bedding rolled up and tied twice: l long, r its radius; the layers show at the ends
function roll(B, x, y, z, l, r, yaw, col, tie) {
  const c = Math.cos(yaw), s = Math.sin(yaw), P = (a, h, d) => [x + a * c + d * s, y + r + h, z - a * s + d * c], b = B.of('cloth');
  b.sheet(14, 18, (u, v) => { const t = v * 6.2832, e = Math.abs(u * 2 - 1), q = Math.min(Math.abs(e - 0.5) / 0.07, 1), k = r * (0.86 + 0.14 * q) * (1 + 0.04 * Math.sin(t * 3 + u * 9)) * (e > 0.98 ? 0.93 : 1); return { p: P((u - 0.5) * l, Math.max(-r * 0.9, Math.cos(t) * k), Math.sin(t) * k * 1.12), uv: [u * l, v * r * 6], ...IN, col: q < 0.35 ? tie : col }; }, { col, flip: true });
  for (const e of [-1, 1]) for (let i = 0; i < 5; i++) { const R0 = r * (0.95 - i * 0.19), R1 = R0 - r * 0.19; b.sheet(16, 1, (u, v) => { const t = e * u * 6.2832, k = v ? R1 : R0; return { p: P(e * (l / 2 - 0.01 * (i % 2)), Math.max(-r * 0.9, Math.cos(t) * k), Math.sin(t) * k * 1.12), uv: [u, v], ...IN, col: (i % 2 ? col : tie).map((q) => q * (i % 2 ? 0.6 : 0.9)) }; }, { flip: true }); }
}
export function serai(B) {   // 36 x 34: rooms behind pointed arches round a court with a well; before it the coffee-shop's porch
  const W = 18, D = 13, C = 11.5, H = 4.6; const row = (L, n, h = 1.35) => Array.from({ length: n }, (_, i) => [(i + 0.5) * L / n, h, 2, 1.3]);
  arcade(B, [-W, D], [W, D], H + 0.6, 0.9, [[W, 1.7, 2.4, 1.6]], { mat: 'stone' }); arcade(B, [W, D], [W, -17], H, 0.8, [], { mat: 'stone' }); arcade(B, [W, -17], [-W, -17], H, 0.8, [], { mat: 'stone' }); arcade(B, [-W, -17], [-W, D], H, 0.8, [], { mat: 'stone' });
  const bz = D - 5.5, fz = -11.5; arcade(B, [-C, fz], [C, fz], H, 0.6, row(2 * C, 6)); arcade(B, [C, bz], [-C, bz], H, 0.6, [...row(2 * C, 7).map((h, i) => (i === 3 ? [h[0], 1.35, 2.2, 1.5] : h))]); arcade(B, [-C, bz], [-C, fz], H, 0.6, row(bz - fz, 5)); arcade(B, [C, fz], [C, bz], H, 0.6, row(bz - fz, 5));
  for (const [a, b, c, d] of [[-W, -17, W, fz], [-W, bz, W, D], [-W, fz, -C, bz], [C, fz, W, bz]]) { flat(B, 'house', a, b, c, d, H - 0.4, { col: [0.86, 0.8, 0.68] }); flat(B, 'old', a, b, c, d, H - 0.6, { sky: 0.22, lamp: 0.4 }, true); }
  flat(B, 'earth', -W, -17, W, D, 0.01, { sky: 0.85, lamp: 0.25 });
  B.of('stone').lathe(0, 0, -2, [[1.1, 0], [1.1, 0.7], [0.8, 0.7], [0.8, 0.1], [0.01, 0.1]], 20, { lamp: 0.2 });
  for (let i = 0; i < 7; i++) { const x = -15 + i * 5; if (i === 3) continue; column(B, x, 16.4); } for (const [a, b] of [[-17.5, -2.4], [2.4, 17.5]]) { for (let x = a; x < b; x += 0.62) B.of('wood').bar([x, 3.72, D - 0.05], [x, 3.62, 16.95], 0.1, { col: [0.62, 0.55, 0.45], sky: 0.5, lamp: 0.35 }); B.of('wood').bar([a, 3.52, 16.4], [b, 3.52, 16.4], 0.2, { col: [0.55, 0.45, 0.36], sky: 0.6, lamp: 0.35 }); porch(B, (a + b) / 2, a < 0 ? 1 : -1); flat(B, 'mat', a, D, b, 17.1, 3.78, { sky: 0.7, lamp: 0.3 }); B.of('wood').box((a + b) / 2, 0, 14.6, 9, 0.42, 1.5, { col: [0.6, 0.5, 0.42], sky: 0.5, lamp: 0.4 }); B.of('cloth').box((a + b) / 2, 0.42, 14.6, 8.6, 0.02, 1.4, { col: [0.32, 0.06, 0.04], sky: 0.5, lamp: 0.4 }); }
  rooms(B, W, C, D, H);
}
function column(B, x, z) { B.of('white').box(x, 0, z, 0.62, 0.3, 0.62, { lamp: 0.3, col: DRESSED }); B.of('white').lathe(x, 0.3, z, [[0.23, 0], [0.22, 1.2], [0.2, 2.75], [0.29, 2.95], [0.3, 3.1]], 16, { lamp: 0.35, sky: 0.8, col: DRESSED }); B.of('white').box(x, 3.38, z, 0.6, 0.14, 0.6, { lamp: 0.3, col: DRESSED }); for (const [y, r] of [[1.15, 0.223], [2.15, 0.212]]) B.of('paint').lathe(x, y, z, [[r, 0], [r, 0.018]], 16, { col: [0.2, 0.17, 0.13], lamp: 0.2 }); }
// at the coffee-shop and in the court
export const travellers = () => { const c = Math.cos(SERAI.yaw), s = Math.sin(SERAI.yaw); return [[-11.4, 15.3, 0.46, 0, 'sitLedge', 'robe'], [-9, 15.3, 0.46, 0.2, 'sitLedge', 'coat'], [8.3, 15.3, 0.46, -0.2, 'sitLedge', 'robe'], [11.3, 15.3, 0.46, 0.1, 'sitLedge', 'robe'], [-4.4, 14.9, 0, -1.4, 'stand', 'coat'], [2.2, -0.4, 0, -2.4, 'stand', 'robe'], [-6.5, 2.6, 0, 1.2, 'stand', 'robe'], [-5.4, 2.9, 0, -1.6, 'stand', 'coat']].map(([x, z, y, turn, pose, outfit]) => ({ x: SERAI.x + x * c + z * s, y, z: SERAI.z - x * s + z * c, rot: SERAI.yaw + turn, pose, outfit })); };
export function build(ctx) { const B = new Bufs(); serai(B); return B.meshes(mats(ctx), new Group()); }
