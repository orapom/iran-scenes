// The Sang-farsh fruit and vegetable market on the south-west side of Shohada Square: a wide gable of blue sheet metal on blue
// steel posts, open to the square under a red board with the market's name, a narrower gable beside it and low blue canopies
// (com-sang-farsh-fruit-and-vegetable-market, com-view-of-kazerun-18). Its plan is traced on the satellite image; how the
// stalls stand inside was not seen and is inferred.
import { Group, ShapeUtils, Vector2, BufferGeometry, Float32BufferAttribute, InstancedMesh, InstancedBufferAttribute, IcosahedronGeometry, MeshLambertMaterial, Matrix4, Color, CanvasTexture, SRGBColorSpace } from 'three';
import { Bufs } from './geo.js';
import { mats, patch } from './mats.js';
import { COLS } from './car.js';
import { park } from './fleet.js';
import { rng } from '../../tex.js';
import { inside, distTo } from './layout.js';
import { front } from './north-kit.js';

export const meta = {
  id: 'kazerun-bazaar/market', name: { fa: 'بازار میوه و تره‌بار سنگ‌فرش', en: 'Sang-farsh fruit and vegetable market' }, kind: 'building', place: 'kazerun-bazaar', made: 'code',
  size: { w: 54, d: 60, h: 6.2 }, sources: ['places/kazerun-bazaar/NOTES.md#sang-farsh-market'], budget: { tris: 260000 },
};
// local frame: x to the right as seen from the square (north-west), z towards the square
export const MARKET = { x: -140.5, z: -20, yaw: Math.atan2(0.716, -0.698), L: 50, W: 16 };
const S = Math.sin(MARKET.yaw), C = Math.cos(MARKET.yaw), local = (x, z) => { const a = x - MARKET.x, b = z - MARKET.z; return [a * C - b * S, a * S + b * C]; };
// Nothing here is square: the corners below are read off the satellite image and turned into the local frame. The front of the main hall runs
// 31 degrees askew, the hall is 16 m broad at the square and 14 m at the back, and the canopies' edge follows the square.
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const HL = [[-8.5, 4.9], [-6.2, -16.5], [-5.65, -55.1]], HR = [[6, -2.5], [8.15, -54.2]], BEND = 0.36;   // the main hall's two eaves, front to back
const patchOf = (x0, x1, z0, z1, [a, b, c, d]) => (x, z) => { const u = (x - x0) / (x1 - x0), t = (z - z0) / (z1 - z0); return lerp(lerp(a, b, u), lerp(d, c, u), t); };   // corners: front left, front right, back right, back left
const HALL = (x, z) => { const t = -z / 50, l = t < BEND ? lerp(HL[0], HL[1], t / BEND) : lerp(HL[1], HL[2], (t - BEND) / (1 - BEND)); return lerp(l, lerp(HR[0], HR[1], t), (x + 8) / 16); };
const SIDE = patchOf(10.4, 18.6, -14.5, -50, [[12, -18.4], [19.7, -19], [18.7, -55], [11.7, -53.5]]), THIRD = patchOf(25, 41, -16, -30, [[23.5, -16.9], [42.6, -16.5], [43.1, -29], [23.3, -31]]), CANOPY = patchOf(8.7, 43, 0.4, -13.8, [[8.7, -5.4], [43, -3], [43, -16], [8.7, -18.3]]);
export const FOOT = [[-8.5, 4.9], [6, -2.5], [8.7, -5.4], [43, -3], [43.1, -29.3], [23.3, -31], [23.3, -18.6], [19.8, -18.8], [18.7, -55], [-5.65, -55.1], [-6.2, -16.5]], RIM = [...FOOT, FOOT[0]];
const FC = Math.cos(0.473), FS = Math.sin(0.473), FRONT = (x, z) => [-1.25 + x * FC + z * FS, 1.2 - x * FS + z * FC];   // along the slanting front: x to the right, z out to the square
export const inMarket = (x, z, pad = 0) => { const [a, b] = local(x, z); return inside(FOOT, a, b) || (pad > 0 && distTo(RIM, a, b) < pad); };
const BLUE = [0.05, 0.17, 0.36], SHEET = [0.32, 0.6, 0.95], UNDER = [0.2, 0.185, 0.175];
const FRUIT = [['#d9731a', 0.045], ['#b3261c', 0.042], ['#d8b81f', 0.04], ['#4c7a22', 0.05], ['#7a1f3a', 0.03], ['#e8a53a', 0.048], ['#8a5a3a', 0.04], ['#c8371f', 0.036]];

function gable(B, W, x0, x1, z0, z1, eave, ridge) {   // W: from the plain rectangle to the real plan
  const m = (x0 + x1) / 2, r = B.of('mk-sheet'), p = B.of('paint'), n = Math.round((z0 - z1) / 5), hw = (x1 - x0) / 2, V = (x, y, z) => { const q = W(x, z); return [q[0], y, q[1]]; }, K = 8;
  for (const e of [-1, 1]) for (let k = 0; k < K; k++) {
    const za = k ? z0 - (z0 - z1) * k / K : z0 + 0.4, zb = k < K - 1 ? z0 - (z0 - z1) * (k + 1) / K : z1 - 0.2, a = m + e * (hw + 0.5), up = [V(a, eave - 0.06, za), V(a, eave - 0.06, zb), V(m, ridge, zb), V(m, ridge, za)], uv = [[z0 - za, 0], [z0 - zb, 0], [z0 - zb, hw], [z0 - za, hw]], q = e > 0 ? up : [...up].reverse(), v = e > 0 ? uv : [...uv].reverse();
    r.quad(...q, { col: SHEET, sky: 1, lamp: 0.1, uv: v }); const dn = [...q].reverse().map(([x, y, z]) => [x, y - 0.05, z]); r.quad(...dn, { col: UNDER.map((c, i) => c * (0.75 + 0.5 * ((k * 5 + e) % 4) / 4) * [1.12, 0.97, 0.88][i]), sky: 0.3, lamp: 0.4, uv: [...v].reverse() });
    for (const f of [0.05, 0.35, 0.65, 0.95]) p.bar(V(m + e * hw * (1 - f), eave + (ridge - eave) * f - 0.1, Math.min(za, z0)), V(m + e * hw * (1 - f), eave + (ridge - eave) * f - 0.1, Math.max(zb, z1)), 0.07, { col: BLUE, sky: 0.45, lamp: 0.35 });
  }
  for (let i = 0; i <= n; i++) {
    const z = z0 - i * (z0 - z1) / n, o = { col: BLUE, sky: 0.55, lamp: 0.4 }, b = (a, c, d, e, k = 0.08) => p.bar(V(a, c, z), V(d, e, z), k, o); b(x0, eave - 0.15, x1, eave - 0.15, 0.1); b(x0, eave - 0.15, m, ridge - 0.1, 0.1); b(x1, eave - 0.15, m, ridge - 0.1, 0.1); b(m, eave - 0.15, m, ridge - 0.1);
    for (const e of [-1, 1]) { const c = W(m + e * hw, z); p.box(c[0], 0, c[1], 0.16, eave - 0.1, 0.16, { col: BLUE, sky: 0.6, lamp: 0.4 }); b(m + e * hw / 2, eave - 0.15, m + e * hw / 2, (eave + ridge) / 2 - 0.1); b(m + e * hw / 2, eave - 0.15, m, ridge - 0.1); b(m + e * hw, eave - 1, m + e * (hw - 0.9), eave - 0.15); }
    if (i < n) B.of('glow').bar(V(m - 0.7, eave - 0.3, z - 2.5), V(m + 0.7, eave - 0.3, z - 2.5), 0.06, { col: [1, 1, 1] });
  }
}
export function market(B, heaps = []) {
  const p = B.of('paint'), r = rng(19), E = 4.6, fb = B.of('paver'), i0 = fb.count, v2 = FOOT.map((q) => new Vector2(q[0], -q[1]));
  for (const q of FOOT) fb.v(q[0], 0.012, q[1], 0, 1, 0, q[0], q[1], [0.4, 0.36, 0.33], 0.45, 0.45); for (const t of ShapeUtils.triangulateShape(v2, [])) { const [a, c, d] = t.map((k) => v2[k]), up = (c.x - a.x) * (d.y - a.y) - (c.y - a.y) * (d.x - a.x) > 0; fb.i.push(...(up ? t : [...t].reverse()).map((k) => i0 + k)); }
  gable(B, HALL, -8, 8, 0, -50, E, 6.1); gable(B, SIDE, 10.4, 18.6, -14.5, -50, 4.1, 5.2); gable(B, THIRD, 25, 41, -16, -30, 4.5, 6.4);
  { const N = [[-8.5, 4.9], [-11, 4.7], [-11.1, 2.5], [-8.3, 0.8]], q = N.map(([x, z]) => [x, E - 0.12, z]), o = { col: SHEET, sky: 1, lamp: 0.2 }; const u = [q[3], q[0], q[1], q[2]].reverse(); B.of('mk-sheet').quad(...u, o); B.of('mk-sheet').quad(...[...u].reverse().map(([x, y, z]) => [x, y - 0.05, z]), { ...o, col: UNDER, sky: 0.4 }); p.box(-10.9, 0, 4.4, 0.14, E - 0.15, 0.14, { col: BLUE, sky: 0.7, lamp: 0.4 }); }   // the small nose of the roof at the corner of Abuzar Street
  for (const [x0, x1, y, c] of [[8.7, 14.5, 3.9, SHEET], [14.7, 18.5, 4, [1, 1, 1]], [18.7, 28.6, 3.8, SHEET], [28.8, 31.8, 3.9, [1, 1, 1]], [32, 43, 3.6, SHEET]]) {   // the low canopies along the square
    for (const [a, k] of [[0, 1], [1, 0.35]]) { const at = (x, h, z) => { const c = CANOPY(x, z); return [c[0], h - a * 0.06, c[1]]; }, q = [at(x0, y, 0.4), at(x1, y, 0.4), at(x1, y + 0.3, -13.8), at(x0, y + 0.3, -13.8)]; if (a) q.reverse(); B.of('mk-sheet').quad(...q, { col: a ? UNDER : c, sky: k, lamp: 0.3, uv: [[0, 0], [x1 - x0, 0], [x1 - x0, 14], [0, 14]] }); }
    for (const z of [0, -6.9, -13.6]) for (const x of [x0 + 0.1, x1 - 0.1]) { const at = CANOPY(x, z); p.box(at[0], 0, at[1], 0.1, y, 0.1, { col: BLUE, sky: 0.6, lamp: 0.4 }); }
  }
  for (const [a, b, c, d] of FOOT.map((q, i) => [...q, ...FOOT[(i + 1) % FOOT.length]]).slice(3).map((q, i, L) => (i === L.length - 1 ? [q[0], q[1], -8.1, 1.2] : q))) {   // the walls round it
    const L = Math.hypot(c - a, d - b), W = B.of('limed'), n = Math.ceil(L / 4); for (let i = 0; i < n; i++) { const P = (t, y) => [a + (c - a) * t, y, b + (d - b) * t], q = [P(i / n, 0), P((i + 1) / n, 0), P((i + 1) / n, 3.4), P(i / n, 3.4)], uv = [[i * 4, 0], [i * 4 + 4, 0], [i * 4 + 4, 3.4], [i * 4, 3.4]], o = { col: [0.72, 0.68, 0.6], sky: 0.5, lamp: 0.4, uv }; W.quad(...q, o); W.quad(...[...q].reverse(), { ...o, uv: [...uv].reverse(), sky: 0.9 }); }
  }
  // the red board under the front gable, the shuttered kiosk behind it with its red stripes
  const PIER = [0.6, 0.58, 0.55];
  const KEYS = ['shutter', 'white', 'paint'], was = KEYS.map((k) => B.of(k).count);   // drawn straight, then turned along the slanting front
  {   // a narrow middle that stands forward under a tall pale panel, a broad shutter in each wing, the wings falling back (com-sang-farsh-fruit-and-vegetable-market)
    const l = { sky: 0.45, lamp: 0.52 }, RED = { col: [0.5, 0.04, 0.05], ...l }, bay = (a, b, S, top, y1, panel) => {
      const f = front(B, a, b); let u = 0; for (const [s0, s1] of [...S, [f.L, f.L]]) { if (s0 > u) f.bx('white', (u + s0) / 2, 0, s0 - u, y1, -0.9, 0.06, { col: PIER, ...l }); u = s1; }
      for (const [s0, s1, c] of S) { const m = (s0 + s1) / 2, wd = s1 - s0; f.q('shutter', s0, 0.12, s1, y1, 0, { col: c, ...l, uv: [[s0, 0.12], [s1, 0.12], [s1, y1], [s0, y1]] }); f.bx('white', m, 0, wd, 0.12, -0.5, 0.05, { col: PIER, ...l }); for (const y of [0.62, 0.79, 0.96]) f.bx('paint', m, y, wd, 0.08, 0.012, 0.03, RED); }
      f.bx('white', f.L / 2, y1, f.L, 0.12, -0.9, 0.1, { col: [0.5, 0.49, 0.46], ...l }); f.bx('paint', f.L / 2, y1 + 0.12, f.L, 0.07, -0.3, 0.12, RED); f.bx('paint', f.L / 2, y1 + 0.19, f.L, 0.14, -0.3, 0.14, { col: [0.02, 0.035, 0.09], ...l });
      f.bx('white', f.L / 2, y1 + 0.33, f.L, top - y1 - 0.33, -0.9, 0.1, { col: panel, ...l }); for (let u = 1.45; u < f.L - 0.3; u += 1.45) f.bx('paint', u, y1 + 0.34, 0.02, top - y1 - 0.36, 0.1, 0.106, { col: [0.3, 0.3, 0.3], ...l });
    };
    bay([-5.9, -4.5], [-2.85, -3.75], [[0.95, 2.95, [0.62, 0.68, 0.72]]], 3.55, 2.5, [0.6, 0.61, 0.6]); bay([-2.9, -3.2], [-0.9, -3.2], [[0.32, 1.68, [0.95, 0.95, 0.93]]], 3.75, 2.3, [0.76, 0.75, 0.7]); bay([-0.95, -3.75], [3.75, -4.75], [[0.2, 2.95, [0.62, 0.68, 0.72]]], 3.55, 2.5, [0.6, 0.61, 0.6]);
  }
  B.of('white').box(-0.9, 0, -6.3, 9.8, 3.4, 2.6, { col: PIER, sky: 0.4, lamp: 0.4 });   // the shop's body
  KEYS.forEach((k, j) => { const b = B.of(k); for (let i = was[j]; i < b.count; i++) { const [x, z] = FRONT(b.p[i * 3] + 3, b.p[i * 3 + 2]), nx = b.n[i * 3], nz = b.n[i * 3 + 2]; b.p[i * 3] = x; b.p[i * 3 + 2] = z; b.n[i * 3] = nx * FC + nz * FS; b.n[i * 3 + 2] = -nx * FS + nz * FC; } });
  // stalls: tables of plastic crates in rows, a scale, sacks of onions and potatoes, awnings folded away
  const stall = (x, z, yaw) => {
    const c = Math.cos(yaw), s = Math.sin(yaw), P = (a, b) => [x + a * c + b * s, z - a * s + b * c], o = { yaw, sky: 0.45, lamp: 0.75 };
    for (let j = 0; j < 2; j++) { const t = P(0, 0.55 - j * 0.62); p.box(t[0], 0, t[1], 3.2, 0.5 + j * 0.28, 0.58, { ...o, col: [0.16, 0.25, 0.17] }); for (let i = 0; i < 6; i++) { const q = P(-1.33 + i * 0.53, 0.55 - j * 0.62), y = 0.5 + j * 0.28, col = [[0.05, 0.13, 0.07], [0.24, 0.05, 0.04], [0.06, 0.1, 0.22], [0.07, 0.07, 0.07], [0.09, 0.09, 0.08]][Math.floor(r() * 5)]; p.box(q[0], y, q[1], 0.5, 0.17, 0.54, { ...o, col }); heaps.push([q[0], y + 0.17, q[1], yaw, Math.floor(r() * FRUIT.length)]); } }
    const k2 = P(1.9, -0.4); B.of('metal').box(k2[0], 0.9, k2[1], 0.34, 0.12, 0.3, { ...o, col: [0.6, 0.6, 0.6] }); p.box(k2[0], 0, k2[1], 0.5, 0.9, 0.45, { ...o, col: [0.45, 0.42, 0.36] });
    for (let i = 0; i < 3; i++) { const q = P(-1.2 + i * 0.6, -0.75); B.of('cloth').box(q[0], 0, q[1], 0.5, 0.65 + r() * 0.25, 0.4, { ...o, col: [[0.5, 0.2, 0.08], [0.45, 0.36, 0.2], [0.55, 0.5, 0.4]][Math.floor(r() * 3)] }); }
  };
  // a broad table under a wet cloth, heaped with bundles of herbs, cabbages, carrots or oranges, a bulb hanging over it (after negah-1)
  const greens = (x, z, yaw, h) => {
    const c = Math.cos(yaw), s = Math.sin(yaw), P = (a, b) => [x + a * c + b * s, z - a * s + b * c], o = { yaw, sky: 0.45, lamp: 0.75 }, T = P(0, 0.2), K = [[0.05, 0.13, 0.03], [0.09, 0.17, 0.05], [0.03, 0.09, 0.03], [0.2, 0.27, 0.12]];
    const LEG = { col: [[0.16, 0.25, 0.22], [0.2, 0.19, 0.17], [0.07, 0.19, 0.2]][Math.floor(r() * 3)], sky: 0.4, lamp: 0.6 };
    for (let i = 0; i < 4; i++) {   // two rows of tin trays on thin welded legs, the back row higher; each heaped with one thing
      const f = i < 2 ? 1 : 0, a = (i % 2 ? 0.8 : -0.8) + (f ? 0 : 0.12), v = f ? 0.62 : -0.18, y = f ? 0.74 : 1.02, t = P(a, v), k = Math.floor(r() * 6), W = 1.5, D = 0.78;
      for (const [e, g] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const q = P(a + e * (W / 2 - 0.06), v + g * (D / 2 - 0.06)); p.bar([q[0], 0, q[1]], [q[0], y, q[1]], 0.035, LEG); } p.box(t[0], y - 0.05, t[1], W - 0.05, 0.04, D - 0.05, { ...LEG, yaw }); B.of('metal').box(t[0], y - 0.01, t[1], W, 0.035, D, { ...o, col: [[0.2, 0.2, 0.185], [0.26, 0.25, 0.22], [0.15, 0.17, 0.16]][i % 3] });
      const mound = (h0, col) => B.of('paint').sheet(14, 8, (m, n) => { const u = (m - 0.5) * W * 0.82, w = (n - 0.5) * D * 0.78, q = P(a + u, v + w); return { p: [q[0], y + 0.015 + h0 * Math.max(0, 1 - (m * 2 - 1) ** 2) * Math.max(0, 1 - (n * 2 - 1) ** 2) * (0.92 + 0.08 * Math.sin(m * 31 + n * 17)), q[1]], uv: [u, w], sky: 0.4, lamp: 0.6 }; }, { col, flip: true });   // what lies below, so that the tray does not show through
      const lay = (n, len, th, cols, h0) => { for (let j = 0; j < n; j++) { const u = (r() + r() - 1) * W * 0.44, w = (r() + r() - 1) * D * 0.44, e = y + 0.03 + h0 * Math.max(0, 1 - (u / W * 2) ** 2) * Math.max(0, 1 - (w / D * 2) ** 2) * (0.75 + r() * 0.3), z1 = r() * 6.28, q = P(a + u, v + w), c = cols[j % cols.length].map((g) => g * (0.65 + r() * 0.6)); p.bar([q[0] - Math.cos(z1) * len, e, q[1] - Math.sin(z1) * len], [q[0] + Math.cos(z1) * len, e + (r() - 0.3) * 0.04, q[1] + Math.sin(z1) * len], th, { col: c, sky: 0.45, lamp: 0.7 }); } };
      if (k === 0) { for (const [u, w, h] of [[-0.45, -0.12, 0], [0, -0.12, 0.04], [0.45, -0.12, 0], [-0.25, 0.14, 0.05], [0.25, 0.14, 0.05], [0, 0.02, 0.16]]) { const q = P(a + u, v + w); heaps.push([q[0], y + 0.03 + h, q[1], yaw, i % 2 ? 0 : 5]); } }
      else if (k === 1 || k === 2) { const c = k === 1 ? [0.34, 0.44, 0.2] : [0.085, 0.02, 0.05]; for (let j = 0; j < 19; j++) { const R = 0.09 + r() * 0.03, L2 = j > 12, u = L2 ? ((j - 13) % 3 - 1) * 0.32 : (j % 6 - 2.5) * 0.235, w = L2 ? ((j - 13) < 3 ? -0.1 : 0.12) : (Math.floor(j / 6) - 1) * 0.23, q = P(a + u, v + w), g = 0.75 + r() * 0.5; p.lathe(q[0], y + (L2 ? 0.15 : 0.01), q[1], [[R * 0.5, 0], [R, R * 0.7], [R * 0.72, R * 1.45], [R * 0.3, R * 1.65], [0.004, R * 1.7]], 14, { col: c.map((h) => h * g), sky: 0.45, lamp: 0.7 }); } }
      else if (k === 3) { mound(0.11, [0.42, 0.11, 0.02]); lay(120, 0.08, 0.03, [[0.62, 0.17, 0.03]], 0.13); lay(16, 0.06, 0.012, [[0.08, 0.17, 0.03]], 0.15); } else if (k === 4) { mound(0.2, [0.04, 0.1, 0.012]); lay(210, 0.055, 0.019, [[0.07, 0.17, 0.02], [0.04, 0.11, 0.015], [0.1, 0.2, 0.03]], 0.22); }
      else { mound(0.19, [0.02, 0.055, 0.012]); const tall = r() < 0.4, sp = B.of('spray');   // bunches of leaves laid across one another, their pale stalks tied and pointing to the front
        for (let j = 0; j < 34; j++) { const u = (r() * 2 - 1) * W * 0.4, w = (r() * 2 - 1) * D * 0.3, e = y + 0.05 + 0.2 * Math.max(0, 1 - (u / W * 2) ** 2) * Math.max(0, 1 - (w / D * 2) ** 2) + r() * 0.03, t = Math.PI / 2 + (r() - 0.5) * 1.5 + (r() < 0.25 ? Math.PI : 0), L2 = tall ? 0.36 : 0.25, g = 0.7 + r() * 0.7, c = [[0.1, 0.24, 0.05], [0.16, 0.3, 0.08], [0.06, 0.17, 0.05]][j % 3].map((q) => q * g), dx = Math.cos(t), dz = -Math.sin(t);
          for (let n = 0; n < 4; n++) { const f = (n - 1.5) * 0.3, ex = Math.cos(t + f), ez = -Math.sin(t + f), h = 0.05 * (n % 2) + 0.02, wd = 0.085, A = [a + u + dx * 0.1, v + w + dz * 0.1], E = [a + u - ex * L2, v + w - ez * L2], q = (m, y2, k2) => { const o2 = P(m[0] - ez * wd * k2, m[1] + ex * wd * k2); return [o2[0], y2, o2[1]]; }, V = [q(A, e, -0.35), q(A, e + 0.02, 0.35), q(E, e + h + 0.02, 1.1), q(E, e + h - 0.02, -1.1)], uv = [[0.15, 0], [0.85, 0], [1, 1], [0, 1]]; sp.quad(...V, { uv, col: c, sky: 0.5, lamp: 0.75 }); sp.quad(...[...V].reverse(), { uv: [...uv].reverse(), col: c, sky: 0.5, lamp: 0.75 }); }
          if (j % 3 === 0) { const m = P(a + u + dx * 0.06, v + w + dz * 0.06), n = P(a + u + dx * 0.2, v + w + dz * 0.2); p.bar([m[0], e + 0.02, m[1]], [n[0], e, n[1]], 0.035, { col: [0.42, 0.46, 0.3], sky: 0.5, lamp: 0.7 }); } } }
    }
    { const q = P(-0.8, 0.5), q2 = P(0.9, 0.3); p.box(q[0], 0, q[1], 0.52, 0.28, 0.36, { ...o, col: [0.2, 0.025, 0.045], sky: 0.3 }); p.box(q2[0], 0, q2[1], 0.3, 0.32, 0.3, { ...o, col: [0.4, 0.34, 0.06], sky: 0.3 }); B.of('wood').box(P(0.4, 0.2)[0], 0, P(0.4, 0.2)[1], 0.45, 0.5, 0.35, { ...o, sky: 0.3 }); }
    const q = P(0, 0.2); p.bar([q[0], 2.05, q[1]], [q[0], h, q[1]], 0.014, { col: [0.02, 0.02, 0.02] }); B.of('tube').lathe(q[0], 1.9, q[1], [[0.004, 0], [0.045, 0.04], [0.05, 0.08], [0.02, 0.15]], 8, { col: [1, 0.84, 0.58] });
  };
  // the seller's booth on the wall behind a table: cream tiles, a rolled-up shutter, posts with braces carrying a small sheet roof
  const booth = (W, x, z, e) => {
    const Q = (a, y, d) => { const c = W(x - e * d, z + a); return [c[0], y, c[1]]; }, F = (m, a0, y0, a1, y1, d, q) => { const v = [Q(a0, y0, d), Q(a1, y0, d), Q(a1, y1, d), Q(a0, y1, d)]; B.of(m).quad(...(e < 0 ? v.reverse() : v), { sky: 0.4, lamp: 0.7, ...q }); }, T = { col: [0.035, 0.24, 0.27], sky: 0.4, lamp: 0.5 };
    F('white', -1.8, 0, 1.8, 2.5, 0.06, { col: [0.62, 0.55, 0.42] }); for (let i = -8; i <= 8; i++) F('paint', i * 0.21 - 0.006, 0.9, i * 0.21 + 0.006, 2.5, 0.065, { col: [0.4, 0.33, 0.23] }); for (let y = 0.9; y < 2.5; y += 0.21) F('paint', -1.8, y, 1.8, y + 0.012, 0.066, { col: [0.4, 0.33, 0.23] });
    for (const [a, y, w, h] of [[-0.9, 1.5, 0.35, 0.45], [0.3, 1.55, 0.5, 0.4], [1.1, 1.45, 0.3, 0.5]]) { F('paint', a, y, a + w, y + h, 0.075, { col: [0.07, 0.055, 0.045] }); F('paint', a + 0.04, y + 0.04, a + w - 0.04, y + h - 0.04, 0.08, { col: [0.35, 0.33, 0.28] }); }
    p.bar(Q(-1.8, 2.68, 0.2), Q(1.8, 2.68, 0.2), 0.3, { col: [0.36, 0.36, 0.33], sky: 0.3, lamp: 0.5 }); for (const a of [-1.85, 1.85]) { p.bar(Q(a, 0, 1), Q(a, 3.1, 1), 0.08, T); p.bar(Q(a, 3.1, 1), Q(a, 3.1, 0), 0.06, T); p.bar(Q(a, 2.2, 1), Q(a, 2.95, 1.9), 0.05, T); p.bar(Q(a, 3.1, 1), Q(a, 2.95, 2), 0.05, T); } p.bar(Q(-1.85, 3.1, 1), Q(1.85, 3.1, 1), 0.06, T); p.bar(Q(-1.85, 2.95, 2), Q(1.85, 2.95, 2), 0.06, T);
    for (const up of [1, 0]) { const v = [Q(-1.9, 3.18 - (1 - up) * 0.05, 0), Q(1.9, 3.18 - (1 - up) * 0.05, 0), Q(1.9, 3 - (1 - up) * 0.05, 2.05), Q(-1.9, 3 - (1 - up) * 0.05, 2.05)]; B.of('mk-sheet').quad(...((e > 0) === !!up ? v.reverse() : v), { col: up ? [0.1, 0.3, 0.3] : [0.06, 0.16, 0.16], sky: up ? 0.4 : 0.25, lamp: 0.4 }); }
  };
  // the gutter down the middle of the hall, water standing in it and on the trodden bricks
  for (let i = 0; i < 24; i++) { const z0 = -8 - i * 1.9, z1 = z0 - 1.9, g = (x0, x1, y, m, col, sh = 0) => { const q = [HALL(x0 + sh, z0), HALL(x1 + sh, z0), HALL(x1 + sh, z1), HALL(x0 + sh, z1)].map(([x, z]) => [x, y, z]); B.of(m).quad(...q, { col, sky: 0.4, lamp: 0.4 }); }; g(-3.35, -2.95, 0.016, 'paint', [0.09, 0.075, 0.06]); g(-3.24, -3.06, 0.02, 'body', [0.05, 0.045, 0.04], 0.03 * Math.sin(i * 1.7)); }
  for (let i = 0; i < 70; i++) {   // water from the wetted greens: a broad film along the gutter, puddles in the trodden places, mirroring the roof and the light at the ends
    const by = i < 34, x = by ? -3.1 + (r() - 0.5) * 2.2 : (r() - 0.5) * 10, z = -8.5 - (by ? i * 1.36 : r() * 45), R = by ? 0.7 + r() * 0.5 : 0.2 + r() * 0.6, c = HALL(x, z), a = r() * 6.28, y = 0.0165 + (i % 9) * 0.0004, q = (u, w) => [c[0] + (Math.cos(a) * u - Math.sin(a) * w) * R * 1.3, y, c[1] + (Math.sin(a) * u + Math.cos(a) * w) * R * 1.7];
    B.of('wet').quad(q(-1, 1), q(1, 1), q(1, -1), q(-1, -1), { uv: [[0, 0], [1, 0], [1, 1], [0, 1]], col: [0.02, 0.016, 0.012], sky: 0.45, lamp: 0.3 });
  }
  for (let i = 0; i < 160; i++) { const c = HALL((r() - 0.5) * 11, -9 - r() * 43), t = r() * 6.28, l = 0.04 + r() * 0.07, dx = Math.cos(t) * l, dz = Math.sin(t) * l; B.of('paint').quad([c[0] - dx - dz * 0.4, 0.022, c[1] - dz + dx * 0.4], [c[0] + dx - dz * 0.3, 0.03, c[1] + dz + dx * 0.3], [c[0] + dx + dz * 0.3, 0.024, c[1] + dz - dx * 0.3], [c[0] - dx + dz * 0.4, 0.022, c[1] - dz - dx * 0.4], { col: [[0.07, 0.15, 0.03], [0.14, 0.2, 0.06], [0.2, 0.17, 0.1]][i % 3], sky: 0.4, lamp: 0.6 }); }   // trodden leaves
  let turn = 0; spots.length = 0;
  const on = (W, x, z, yaw) => { const c = W(x, z); (turn++ % 3 ? greens(c[0], c[1], yaw, 3.6) : stall(c[0], c[1], yaw)); spots.push([c[0], c[1], yaw]); };
  for (let i = 0; i < 9; i++) { const z = -12.5 - i * 4.2; on(HALL, -6.6, z, Math.PI / 2); on(HALL, 6.6, z, -Math.PI / 2); booth(HALL, -7.95, z, -1); booth(HALL, 7.95, z, 1); if (i % 2 === 0) { on(HALL, -1, z - 2, -Math.PI / 2); on(HALL, 1, z - 2, Math.PI / 2); } if (i > 0) on(SIDE, 17.4, z - 0.6, -Math.PI / 2); }
  for (const x of [40, 35, 30, 24, 17, 11.5]) on(CANOPY, x, -4, 0.07); for (const z of [-19, -23.5]) for (const x of [28, 33, 38]) on(THIRD, x, z, 0);
}
const spots = [];   // where the stalls stand, in the market's own frame
export const marketStalls = () => spots.map(([x, z, yaw]) => [MARKET.x + x * C + z * S, MARKET.z - x * S + z * C, MARKET.yaw + yaw]);
function board() {   // the market's own name, as on the real board
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1024; c.height = 133; x.fillStyle = '#b01023'; x.fillRect(0, 0, 1024, 133); x.globalAlpha = 0.12; x.fillStyle = '#300'; for (let i = 0; i < 9; i++) x.fillRect(i * 118 + 30, 0, 3, 133); x.globalAlpha = 1; x.fillStyle = '#f4efe6'; x.font = 'bold 50px Tahoma, "Geeza Pro", "Noto Naskh Arabic", sans-serif'; x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('بازار میوه و تره بار سنگ فرش', 512, 90);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
function dome(k) {   // a fruit without its underside, which the crate hides
  const g = new IcosahedronGeometry(1, k), p = g.attributes.position.array, n = g.attributes.normal.array, P = [], N = []; for (let i = 0; i < p.length; i += 9) if (p[i + 1] + p[i + 4] + p[i + 7] > -0.9) { P.push(...p.slice(i, i + 9)); N.push(...(k ? n : p).slice(i, i + 9)); }
  const o = new BufferGeometry(); o.setAttribute('position', new Float32BufferAttribute(P, 3)); o.setAttribute('normal', new Float32BufferAttribute(N, 3)); o.setAttribute('aLight', new Float32BufferAttribute(P.flatMap((_, i) => (i % 3 ? [] : [0.5, 0.8])), 2)); return o;
}
function ribs() {   // clean ribbed sheet, 1 m of it: the colour comes from the vertices
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 128; c.height = 8; for (let i = 0; i < 128; i++) { const v = 205 + 40 * Math.sin(i / 128 * Math.PI * 10); x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(i, 0, 1, 8); }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = 1000; t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
// cars drawn up before the market (com-sang-farsh-fruit-and-vegetable-market)
function parked() { for (const [x, z, yaw, k, f] of [[-5.5, 5.6, 2.9, 5, 1], [-2.2, 5.3, 3.05, 0, 1], [3.4, 5.6, 3.3, 2, 1], [7.4, 5.2, 2.8, 1, 1], [16, 4.4, 3.1, 3], [22, 4.8, 3.2, 1], [28, 4.6, 3.0, 6]]) { const [a, b] = f ? FRONT(x, z) : [x, z]; park(MARKET.x + a * C + b * S, MARKET.z - a * S + b * C, MARKET.yaw + yaw + (f ? 0.473 : 0), COLS[k]); } }
export function marketAt(M) {
  M['mk-board'] ||= patch(new MeshLambertMaterial({ map: board(), vertexColors: true })); M['mk-sheet'] ||= patch(new MeshLambertMaterial({ map: ribs(), vertexColors: true }));
  const B = new Bufs(), g = new Group(), H = [], r = rng(5); market(B, H); parked(); B.meshes(M, g); g.name = 'market';
  const s = new Bufs(), sg = new Group(), hy = (x) => 5.98 - Math.abs(x) / 7.9 * 1.42, q = s.of('mk-board'), uv = (x, y) => [(x + 7.9) / 15.8, (y - 3.55) / 2.45];   // the red board fills the front gable up to the roof
  for (const [x0, x1] of [[-7.9, 0], [0, 7.9]]) q.quad([x0, 3.55, 0.2], [x1, 3.55, 0.2], [x1, hy(x1), 0.2], [x0, hy(x0), 0.2], { uv: [uv(x0, 3.55), uv(x1, 3.55), uv(x1, hy(x1)), uv(x0, hy(x0))], sky: 1, lamp: 0.7 }); s.meshes(M, sg); sg.position.set(-1.25, 0, 1.2); sg.rotation.y = 0.473; g.add(sg);
  // fruit: per crate 26 pieces; round ones in the crates close by, coarse ones elsewhere
  const N = 26, mat = patch(new MeshLambertMaterial()), im = [1, 0].map((k) => new InstancedMesh(dome(k), mat, H.length * N)), T = new Float32Array(H.length * N * 16), K = new Float32Array(H.length * N * 3), m = new Matrix4(), c = new Color(); let n = 0;
  for (const [x, y, z, yaw, k] of H) for (let i = 0; i < N; i++) { const [col, q] = FRUIT[k], a = (i % 5 - 2) * 0.092 + (r() - 0.5) * 0.03, b = (Math.floor(i / 5) - 2.3) * 0.088 + (r() - 0.5) * 0.03, h = 0.09 * (1 - (a * a + b * b) * 7), co = Math.cos(yaw), si = Math.sin(yaw); m.makeScale(q, q * 0.95, q).setPosition(x + a * co + b * si, y + Math.max(0, h) + q * 0.3, z - a * si + b * co).toArray(T, n * 16); c.set(col).multiplyScalar(0.55 + r() * 0.35).toArray(K, n++ * 3); }
  for (const o of im) { o.instanceColor = new InstancedBufferAttribute(new Float32Array(K.length), 3); o.frustumCulled = false; o.userData.noCollide = true; o.visible = false; o.name = 'fruit'; g.add(o); }
  g.position.set(MARKET.x, 0, MARKET.z); g.rotation.y = MARKET.yaw; g.updateMatrixWorld(true); let at = null;
  g.userData.place = (p) => {
    const on = Math.hypot(p.x - MARKET.x, p.z - MARKET.z) < 75; for (const o of im) o.visible = on; const [u, v] = local(p.x, p.z); if (!on || (at && Math.hypot(u - at[0], v - at[1]) < 1.5)) return; at = [u, v]; const w = [0, 0];
    H.forEach((h, i) => { const k = Math.hypot(h[0] - u, h[2] - v) < 8 ? 0 : 1, a = i * N, b = a + N; im[k].instanceMatrix.array.set(T.subarray(a * 16, b * 16), w[k] * 16); im[k].instanceColor.array.set(K.subarray(a * 3, b * 3), w[k] * 3); w[k] += N; });
    im.forEach((o, k) => { o.count = w[k]; o.instanceMatrix.needsUpdate = o.instanceColor.needsUpdate = true; });
  }; return g;
}
export function build(ctx) { const g = marketAt(mats(ctx)); g.position.set(0, 0, 0); g.rotation.y = 0; g.userData.place({ x: MARKET.x, z: MARKET.z }); const o = new Group(); o.add(g); return o; }
