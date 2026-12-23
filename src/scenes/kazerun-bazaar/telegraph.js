// The two-storey telegraph station near the caravanserai (a traveller's account of the 1920s, NOTES.md#the-old-bazaar). The account says no
// more than that: the plan, the arched galleries, the rooms, what is in them and the exact place are INFERRED from houses of the time.
import { Group } from 'three';
import { Bufs, hex } from './geo.js';
import { mats } from './mats.js';
import { arcade, flat } from './arcade.js';
import { room } from './soft.js';
import { SERAI } from './serai.js';
export const meta = {
  id: 'kazerun-bazaar/telegraph', name: { fa: 'تلگراف‌خانه (نقشه و جای آن حدسی است)', en: 'Telegraph station (plan and place inferred)' }, kind: 'building', place: 'kazerun-bazaar', made: 'code',
  size: { w: 14, d: 10, h: 7.3 }, sources: ['places/kazerun-bazaar/NOTES.md#the-old-bazaar'], budget: { tris: 9000 },
};
const c0 = Math.cos(SERAI.yaw), s0 = Math.sin(SERAI.yaw), AT = [27.4, 7.6];   // beside the caravanserai, its front on the same line
export const TELEGRAPH = { x: SERAI.x + AT[0] * c0 + AT[1] * s0, z: SERAI.z - AT[0] * s0 + AT[1] * c0, yaw: SERAI.yaw, w: 14, d: 10 };
const F2 = 3.4, TOP = 6.7, IZ = 2.3, PX = 1.2, IN = { sky: 0.32, lamp: 0.95 }, GAL = { sky: 0.6, lamp: 0.45 }, WOOD = [0.5, 0.39, 0.29], DARK = [0.3, 0.23, 0.17], BRASS = [0.78, 0.55, 0.24], LIME = [1, 0.985, 0.94], ST = { x0: 1.95, x1: 5.65, z0: -4.4, z1: -3.2, n: 17 };
function table(B, x, y, z, w, d, o) { const b = B.of('wood'); b.box(x, y + 0.72, z, w, 0.05, d, { col: WOOD, ...o, skip: '' }); for (const e of [-1, 1]) for (const f of [-1, 1]) b.box(x + e * (w / 2 - 0.07), y, z + f * (d / 2 - 0.07), 0.07, 0.72, 0.07, { col: WOOD, ...o }); }
function chair(B, x, y, z, f, o) { const b = B.of('wood'); b.box(x, y + 0.42, z, 0.42, 0.04, 0.42, { col: DARK, ...o, skip: '' }); for (const e of [-1, 1]) { b.box(x + e * 0.18, y, z - f * 0.18, 0.04, 0.95, 0.04, { col: DARK, ...o }); b.box(x + e * 0.18, y, z + f * 0.18, 0.04, 0.42, 0.04, { col: DARK, ...o }); } b.box(x, y + 0.72, z - f * 0.18, 0.4, 0.16, 0.025, { col: DARK, ...o, skip: '' }); }
// a key and a sounder on their boards, the paper-strip instrument between: brass on dark wood
function instruments(B, x, y, z, o) {
  const w = B.of('wood'), m = B.of('metal'), g = { col: BRASS, ...o };
  w.box(x - 0.42, y, z, 0.2, 0.025, 0.12, { col: DARK, ...o }); m.bar([x - 0.5, y + 0.055, z], [x - 0.35, y + 0.055, z], 0.014, g); m.lathe(x - 0.42, y + 0.025, z, [[0.012, 0], [0.012, 0.04]], 8, g); B.of('paint').lathe(x - 0.35, y + 0.05, z, [[0.022, 0], [0.024, 0.014], [0.004, 0.018]], 10, { col: [0.03, 0.03, 0.03], ...o });
  w.box(x + 0.38, y, z, 0.18, 0.025, 0.14, { col: DARK, ...o }); for (const e of [-0.03, 0.03]) m.lathe(x + 0.38 + e, y + 0.025, z, [[0.022, 0], [0.022, 0.07]], 10, { col: [0.1, 0.18, 0.1], ...o }); m.bar([x + 0.3, y + 0.11, z], [x + 0.46, y + 0.11, z], 0.014, g);
  w.box(x, y, z, 0.34, 0.06, 0.22, { col: DARK, ...o }); m.box(x, y + 0.06, z, 0.2, 0.13, 0.12, { col: BRASS, ...o }); B.of('white').sheet(18, 1, (u, v) => { const a = u * 6.2832; return { p: [x + 0.17 + (v - 0.5) * 0.02, y + 0.2 + Math.sin(a) * 0.09, z + Math.cos(a) * 0.09], uv: [u, v], ...o }; }, { col: [0.9, 0.86, 0.75] }); B.of('white').quad([x - 0.34, y + 0.004, z + 0.18], [x + 0.1, y + 0.004, z + 0.18], [x + 0.1, y + 0.004, z + 0.16], [x - 0.34, y + 0.004, z + 0.16], { col: [0.9, 0.86, 0.75], ...o });
}
function floor(B, y, holeIt, U = B) {   // a slab with the opening over the stair
  const R = holeIt ? [[-7, -5, ST.x0, 5], [ST.x0, ST.z1, 7, 5], [ST.x1, -5, 7, ST.z1], [ST.x0, -5, ST.x1, ST.z0 - 0.02]] : [[-7, -5, 7, 5]];
  for (const [a, b, c, d] of R) { flat(U, holeIt ? 'pave' : 'house', a, b, c, d, y, holeIt ? { ...IN, col: [1, 1, 1] } : { col: [0.86, 0.8, 0.68] }); flat(B, 'old', a, b, c, d, y - 0.22, { ...IN, col: [0.85, 0.82, 0.76] }, true); }
  for (let x = -6.6; x < 6.9; x += 0.55) if (!holeIt || x < ST.x0 - 0.1 || x > ST.x1 + 0.1) B.of('wood').bar([x, y - 0.27, -4.6], [x, y - 0.27, 4.55], 0.11, { col: DARK, sky: 0.3, lamp: 0.7 }); else B.of('wood').bar([x, y - 0.27, ST.z1], [x, y - 0.27, 4.55], 0.11, { col: DARK, sky: 0.3, lamp: 0.7 });
}
// a woven rug: a red field with rows of small lozenges and three medallions, blue and cream guards round it, a fringe at both ends
function carpet(B, x0, z0, x1, z1, y) {
  const b = B.of('cloth'), C = { red: [0.27, 0.045, 0.035], blue: [0.045, 0.06, 0.13], cream: [0.55, 0.48, 0.36], rust: [0.4, 0.15, 0.06] }, w = x1 - x0, d = z1 - z0, sheet = (i, c) => flat(B, 'cloth', x0 + i, z0 + i, x1 - i, z1 - i, y + i * 0.01, { col: C[c], ...IN }), loz = (x, z, a, c, h) => b.quad([x - a * 0.7, h, z], [x, h, z + a], [x + a * 0.7, h, z], [x, h, z - a], { col: C[c], ...IN });
  [[0, 'red'], [0.06, 'cream'], [0.09, 'blue'], [0.3, 'cream'], [0.33, 'red']].forEach(([i, c]) => sheet(i, c)); const h = y + 0.006;
  for (let i = 0; i < 24; i++) { const x = x0 + 0.2 + (i + 0.5) * (w - 0.4) / 24; for (const z of [z0 + 0.195, z1 - 0.195]) loz(x, z, 0.055, i % 2 ? 'rust' : 'cream', h); } for (let i = 0; i < 14; i++) { const z = z0 + 0.2 + (i + 0.5) * (d - 0.4) / 14; for (const x of [x0 + 0.195, x1 - 0.195]) loz(x, z, 0.055, i % 2 ? 'cream' : 'rust', h); }
  for (let i = 0; i < 17; i++) for (let j = 0; j < 9; j++) loz(x0 + 0.42 + (i + 0.5 * (j % 2)) * (w - 0.9) / 16.5, z0 + 0.42 + j * (d - 0.84) / 8, 0.03, (i + j) % 3 ? 'blue' : 'cream', h); for (const e of [-1, 0, 1]) [[0.36, 'blue'], [0.29, 'cream'], [0.26, 'rust'], [0.13, 'blue'], [0.06, 'cream']].forEach(([a, c], i) => loz((x0 + x1) / 2 + e * w * 0.24, (z0 + z1) / 2, a, c, h + 0.002 + i * 0.002));
  for (let i = 0; i < 50; i++) for (const [x, e] of [[x0, -1], [x1, 1]]) { const z = z0 + (i + 0.5) * d / 50; b.quad([x, y, z + 0.006], [x + e * 0.07, y, z + 0.006], [x + e * 0.07, y, z - 0.006], [x, y, z - 0.006], { col: C.cream, ...IN }); }
}
// U: takes the upper floor, S the stair: each storey has its own grid to walk on, the stair belongs to both
export function telegraph(B, U = B, S = B) {
  const lime = { col: LIME, lamp: 0.24 }, five = [1.7, 4.35, 7, 9.65, 12.3], win = (y, H, L, z) => L.map((x) => [x, 0.5, 1.7, 0.5, y, H, z]);
  for (const [y, H] of [[0, F2], [F2, TOP - F2 + 0.55]]) {
    const up = y > 0, o = { ...lime, y0: y };
    arcade(B, [-7, 5], [7, 5], H, 0.45, five.map((x) => [x, 0.95, up ? 1.55 : 1.75, up ? 0.85 : 0.95]), { ...o, inSky: 0.55, inLamp: 0.45 });
    arcade(B, [7, 5], [7, -5], H, 0.5, up ? [[4.6, 0.5, 1.9, 0.5]] : [], o); arcade(B, [7, -5], [-7, -5], H, 0.5, up ? [[9.4, 0.5, 1.9, 0.5], [12, 0.5, 1.9, 0.5]] : [], o); arcade(B, [-7, -5], [-7, 5], H, 0.5, up ? [[3.6, 0.5, 1.9, 0.5]] : [], o);
    const h = (up ? TOP : F2) - y, q = { y0: y, col: [0.97, 0.95, 0.9], sky: 0.6, lamp: 0.5, inSky: 0.3, inLamp: 0.95 };
    arcade(B, [-6.5, IZ], [6.5, IZ], h, 0.35, [[1.6, 0.5, 1.75, 0.5], [3.85, 0.78, 1.7, 0.75], [6.1, 0.5, 1.75, 0.5], [9.8, 0.78, 1.7, 0.75]], q); arcade(B, [PX, IZ - 0.35], [PX, -4.5], h, 0.3, [[2.2, 0.78, 1.7, 0.7]], { ...q, sky: 0.3, lamp: 0.95 });
    for (const [x0, x1, z0, z1] of [[-6.5, PX - 0.3, -4.5, IZ - 0.35], [PX, 6.5, -4.5, IZ - 0.35]]) room(B, x0, x1, z0, z1, y, y + h - 0.22);
    // leaves of the doors, turned in; railings where one could fall, sills that close the windows below the knee
    for (const x of [-2.65, 3.3]) for (const e of [-1, 1]) { B.of('wood').box(x + e * 1.18, y + (up ? 0.02 : 0.14), IZ - 0.4, 0.74, 2.2, 0.05, { col: WOOD, ...IN }); }
    for (const x of [-4.9, -0.4]) { B.of('old').box(x, y, IZ - 0.17, 1, 0.55, 0.33, { col: [0.97, 0.95, 0.9], ...GAL }); for (let i = 0; i < 4; i++) B.of('wood').box(x - 0.36 + i * 0.24, y + 0.55, IZ - 0.17, 0.035, 1.65, 0.035, { col: DARK, ...GAL }); }
    if (up) { for (const x of five) { const b = B.of('wood'), g = { col: WOOD, ...GAL }; b.box(x - 7, y + 0.9, 4.75, 1.9, 0.07, 0.08, { ...g, skip: '' }); b.box(x - 7, y + 0.1, 4.75, 1.9, 0.05, 0.06, { ...g, skip: '' }); for (let i = 0; i < 9; i++) b.box(x - 7 - 0.84 + i * 0.21, y + 0.12, 4.75, 0.045, 0.8, 0.045, g); } for (const [x, z, s] of [[6.75, 0.4, 1], [-6.75, -1.4, 1], [-2.4, -4.75, 0], [-5, -4.75, 0]]) { B.of('old').box(x, y, z, s ? 0.48 : 1, 0.6, s ? 1 : 0.48, { col: LIME, ...GAL }); for (let i = 0; i < 4; i++) B.of('wood').box(x + (s ? 0 : -0.36 + i * 0.24), y + 0.6, z + (s ? -0.36 + i * 0.24 : 0), 0.035, 1.7, 0.035, { col: DARK, ...GAL }); } }
  }
  flat(B, 'pave', -7, -5, 7, 5.4, 0.12, { sky: 0.4, lamp: 0.7, col: [1, 1, 1] }); B.of('stone').box(0, 0, 5.4, 14.2, 0.115, 0.5, { col: [0.95, 0.9, 0.82], sky: 0.8, lamp: 0.3 });
  floor(B, F2, true, U); floor(B, TOP, false);
  for (const y of [F2 - 0.05, TOP + 0.02]) B.of('old').box(0, y, 5.03, 14.16, 0.13, 0.16, { col: LIME, lamp: 0.25, skip: '' });   // two plain string courses
  // the stair along the back wall, its rail
  const tread = (ST.x1 - ST.x0) / ST.n; for (let i = 0; i < ST.n; i++) S.of('sill').box(ST.x0 + (i + 0.5) * tread, 0, (ST.z0 + ST.z1) / 2, tread, (i + 1) * F2 / ST.n, ST.z1 - ST.z0, { ...IN, col: [0.92, 0.87, 0.78] });
  for (let i = 3; i < ST.n; i += 2) { const x = ST.x0 + (i + 0.5) * tread, k = (x - ST.x0 - 0.75) / (ST.x1 - ST.x0 - 0.85), y0 = (i + 1) * F2 / ST.n, y1 = 1.55 + (F2 - 0.65) * k; if (k > -0.02 && y1 > y0) B.of('wood').box(x, y0, ST.z1 - 0.02, i === 3 ? 0.09 : 0.045, y1 - y0, i === 3 ? 0.09 : 0.045, { col: WOOD, ...IN }); }   // what the handrail stands on
  B.of('wood').bar([ST.x0 + 0.75, 1.55, ST.z1 - 0.02], [ST.x1 - 0.1, F2 + 0.9, ST.z1 - 0.02], 0.06, { col: WOOD, ...IN }); for (let x = ST.x0 + 0.1; x < ST.x1; x += 0.3) B.of('wood').box(x, F2, ST.z1 + 0.05, 0.045, 0.9, 0.045, { col: WOOD, ...IN }); B.of('wood').box((ST.x0 + ST.x1) / 2, F2 + 0.88, ST.z1 + 0.05, ST.x1 - ST.x0, 0.06, 0.07, { col: WOOD, ...IN, skip: '' }); B.of('wood').box(ST.x0 + 0.02, F2, (ST.z0 + ST.z1) / 2, 0.06, 0.92, ST.z1 - ST.z0, { col: WOOD, ...IN });
  // the office: a counter, the operator's table under the back wall, jars of the battery on a shelf, ledgers, a clock without a maker's name
  const y = 0.12; B.of('wood').box(-4.6, y, 0.35, 3.0, 1.0, 0.5, { col: WOOD, ...IN }); B.of('wood').box(-4.6, y + 1, 0.35, 3.15, 0.05, 0.62, { col: DARK, ...IN, skip: '' }); B.of('white').box(-3.4, y + 1.05, 0.35, 0.3, 0.02, 0.22, { yaw: 0.2, col: [0.86, 0.82, 0.7], ...IN }); B.of('paint').lathe(-4.4, y + 1.05, 0.3, [[0.035, 0], [0.04, 0.03], [0.02, 0.05], [0.02, 0.06]], 10, { col: [0.02, 0.025, 0.05], ...IN });
  table(B, -3.4, y, -3.85, 2, 0.8, IN); instruments(B, -3.4, y + 0.77, -3.8, IN); chair(B, -3.4, y, -3.0, -1, IN);
  for (const l of [0, 1, 2]) { B.of('wood').box(-6.25, y + 0.35 + l * 0.5, -2.4, 0.4, 0.035, 2.6, { col: DARK, ...IN, skip: '' }); for (let i = 0; i < 9; i++) { const z = -3.55 + i * 0.28; if (l < 2) { B.of('paint').lathe(-6.25, y + 0.385 + l * 0.5, z, [[0.085, 0], [0.088, 0.2], [0.075, 0.21], [0.07, 0.17], [0.004, 0.17]], 12, { col: [0.28, 0.4, 0.38], ...IN }); B.of('metal').bar([-6.25, y + 0.6 + l * 0.5, z], [-6.25, y + 0.62 + l * 0.5, z + 0.28], 0.012, { col: [0.5, 0.25, 0.1], ...IN }); } else for (let k = 0; k < 3; k++) B.of('cloth').box(-6.27, y + 0.385 + l * 0.5, z + k * 0.08 - 0.08, 0.24, 0.29 + 0.03 * ((i + k) % 3), 0.06, { col: [hex('#5a2a20'), hex('#2c3a2c'), hex('#6b5a3c')][(i + k) % 3], ...IN }); } }
  B.of('wood').box(-1.2, y + 1.7, -4.44, 0.34, 0.62, 0.12, { col: DARK, ...IN, skip: '' }); for (let i = 0; i < 20; i++) { const a = i * 0.31416, e = a + 0.31416, Z = -4.37; B.of('paint').quad([-1.2, y + 2.12, Z], [-1.2 + Math.cos(a) * 0.12, y + 2.12 + Math.sin(a) * 0.12, Z], [-1.2 + Math.cos(e) * 0.12, y + 2.12 + Math.sin(e) * 0.12, Z], [-1.2, y + 2.12, Z], { col: [0.75, 0.71, 0.6], ...IN }); } for (const [a, b] of [[0.05, 0.05], [-0.02, 0.09]]) B.of('paint').bar([-1.2, y + 2.12, -4.365], [-1.2 + a, y + 2.12 + b, -4.365], 0.008, { col: [0.02, 0.02, 0.02], ...IN });
  for (const [x, z] of [[4.2, 0.9], [5.4, 0.9]]) { B.of('wood').box(x, y, z, 0.95, 0.42, 0.4, { col: WOOD, ...IN }); }   // a bench for those who wait
  // upstairs: the operator's room, a table and carpet; a store beside the stair
  const u = F2 + 0.01; carpet(B, -5.2, -3.0, -2.0, 0.0, u);
  B.of('wood').box(-5.7, u, -3.8, 1.9, 0.38, 0.95, { col: WOOD, ...IN }); B.of('cloth').box(-5.7, u + 0.38, -3.8, 1.85, 0.14, 0.9, { col: [0.78, 0.74, 0.64], ...IN }); B.of('cloth').box(-6.35, u + 0.52, -3.8, 0.4, 0.13, 0.7, { col: [0.85, 0.82, 0.75], ...IN }); table(B, -1, u, -3.6, 1.1, 0.7, IN); chair(B, -1, u, -2.85, -1, IN); for (const [x, h] of [[2.0, 0.5], [5.3, 0.42]]) B.of('wood').box(x + 0.2, u, 1.3, 0.8, h, 0.5, { col: DARK, ...IN });
  B.of('metal').lathe(-1, u + 0.77, -3.65, [[0.07, 0], [0.075, 0.06], [0.03, 0.09], [0.035, 0.12]], 12, { col: BRASS, ...IN }); B.of('glow').lathe(-1, u + 0.89, -3.65, [[0.03, 0], [0.045, 0.05], [0.025, 0.14], [0.02, 0.2]], 10, { col: [0.9, 0.8, 0.6] });
  // the line: a bracket on the roof, iron posts over the houses behind, three wires that sag
  const p = B.of('paint'), iron = { col: [0.12, 0.11, 0.1] }, posts = [[-6.2, TOP + 0.2, -4.6, 2.6], [-14, 0, -38, 7.6], [-22, 0, -76, 7.6]]; posts.forEach(([x, y0, z, h]) => { p.bar([x, y0, z], [x, y0 + h, z], 0.1, iron); p.bar([x - 0.6, y0 + h - 0.3, z], [x + 0.6, y0 + h - 0.3, z], 0.07, iron); for (const e of [-0.5, 0, 0.5]) B.of('white').lathe(x + e, y0 + h - 0.26, z, [[0.035, 0], [0.045, 0.05], [0.025, 0.09], [0.004, 0.11]], 8, { col: [0.9, 0.9, 0.86] }); });
  for (let i = 1; i < posts.length; i++) for (const e of [-0.5, 0, 0.5]) { const A = posts[i - 1], C = posts[i], at = (t) => [A[0] + (C[0] - A[0]) * t + e, A[1] + A[3] - 0.2 + (C[1] + C[3] - A[1] - A[3]) * t - 0.9 * 4 * t * (1 - t) * 0.5, A[2] + (C[2] - A[2]) * t]; for (let k = 0; k < 8; k++) p.bar(at(k / 8), at((k + 1) / 8), 0.012, iron); } for (const e of [-0.5, 0, 0.5]) p.bar([-6.2 + e, TOP + 2.6, -4.6], [-3.6 + e * 0.2, 2.9, -5.02], 0.012, iron);
}
// the ground within d metres of the building, for the upper storey's own grid
export const outline = (d = 0) => [[-7 - d, -5 - d], [7 + d, -5 - d], [7 + d, 5 + d], [-7 - d, 5 + d]].map(([x, z]) => [TELEGRAPH.x + x * c0 + z * s0, TELEGRAPH.z - x * s0 + z * c0]);
// the operator at his table and one who waits, in the scene's frame
export const clerks = () => [[-3.4, -3.0, 0.54, Math.PI, 'sitLedge', 'coat'], [5.4, 0.95, 0.54, 0, 'sitLedge', 'robe'], [-4.4, 1.35, 0.12, Math.PI, 'stand', 'coat']].map(([x, z, y, turn, pose, outfit]) => ({ x: TELEGRAPH.x + x * c0 + z * s0, y, z: TELEGRAPH.z - x * s0 + z * c0, rot: TELEGRAPH.yaw + turn, pose, outfit }));
export function build(ctx) { const B = new Bufs(); telegraph(B); return B.meshes(mats(ctx), new Group()); }
