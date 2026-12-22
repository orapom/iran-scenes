// The round and the garden of Shohada Square (com-shohada-square-of-kazerun-10): the painted kerb, a stone wall set back behind it, a lawn
// that falls away to the north, stone walks from the monument's steps, white benches, a floodlight mast; and the small green
// island on the way to the market with its lantern and chained bollards (com-sang-farsh-fruit-and-vegetable-market).
// Outlines, walks and plots from the satellite image; benches and trees are placed after the photo, not surveyed.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { ROUND } from './layout.js';
import { tower } from './tower.js';

export const meta = {
  id: 'kazerun-bazaar/garden', name: { fa: 'باغچهٔ میدان شهدا', en: 'Garden of Shohada Square' }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code',
  size: { w: 78, d: 60, h: 21 }, sources: ['places/kazerun-bazaar/NOTES.md#shohada-square-and-its-garden'], budget: { tris: 32000 },
};
const EDGE = [[-158.6, 78], [-166, 87], [-175, 97], [-178, 107], [-176, 113], [-168, 117], [-155, 120], [-140, 120], [-125, 117], [-110, 111], [-101, 104], [-100, 98], [-108, 88], [-125.4, 78]].map(([e, n]) => [e, -n]);
const [X, Z] = ROUND.c, R = 16.6, STONE = { col: [0.86, 0.79, 0.69], lamp: 0.4 }, WALK = { col: [0.95, 0.88, 0.78], lamp: 0.4 }, YEL = [0.72, 0.64, 0.04], BLU = [0.1, 0.27, 0.46], LAWN = [1.06, 0.96, 0.8], JOINT = { col: [0.2, 0.18, 0.15], lamp: 0.3 };
const rise = (x, z) => { const t = Math.min(1, Math.max(0, (Math.hypot(x - X, z - Z) - R) / 24)); return 0.96 - 0.6 * t * t * (3 - 2 * t); };
// [east, north, kind, scale]
export const GARDEN_TREES = [[-153, 83, 1.1], [-150, 88, 1], [-131, 87, 1.05], [-128.5, 81, 0.95], [-152, 71, 1.1], [-128.5, 72, 0.9], [-172, 107, 0.95], [-164, 97, 1.1], [-160, 114, 0.9], [-150, 116, 1], [-152, 102, 0.95], [-133, 103, 1.1], [-128, 114, 0.95], [-121, 94, 1], [-109, 97, 1], [-107, 107, 0.85], [-136, 47, 0.5], [-133, 40, 0.42]].map(([e, n, s]) => [e, -n, 'broad', s]);
export const gardenPosts = [];

export function garden(B) {
  const k = B.of('paint'), w = B.of('white'), pv = B.of('walk'), N = 72, P = (a, r, y) => [X + Math.cos(a) * r, y, Z + Math.sin(a) * r]; gardenPosts.length = 0;
  for (let i = 0; i < N; i++) {   // a: 0 east, growing towards the south
    const b = i / N * 6.2832, a = (i + 1) / N * 6.2832, south = b < Math.PI + 0.02 || b > 6.2, ring = (m, r0, y0, r1, y1, o) => B.of(m).quad(P(a, r0, y0), P(b, r0, y0), P(b, r1, y1), P(a, r1, y1), m === 'lawn' ? { ...o, uv: [P(a, r0, 0), P(b, r0, 0), P(b, r1, 0), P(a, r1, 0)].map((q) => [q[0], q[2]]) } : o);
    if (south) {
      const c = b < 1.05 ? (i % 2 ? YEL : BLU) : YEL, o = (q, t = 1) => ({ ...STONE, col: STONE.col.map((v) => v * q * t) }), j = 0.94 + ((i * 7) % 5) * 0.025;
      ring('paint', R - 0.012, -0.05, R - 0.012, 0.4, JOINT); const bit = (r0, y0, y1, n, gap, m, q) => { for (let h = 0; h < n; h++) { const f = b + (a - b) * h / n + gap / r0, t = b + (a - b) * (h + 1) / n, v = 0.88 + ((i * 11 + h * 7) % 9) * 0.025; B.of(m).quad(P(t, r0, y0), P(f, r0, y0), P(f, r0, y1), P(t, r0, y1), q(h, v)); } };
      bit(R, -0.05, 0.385, 5, 0.014, 'paint', (h, v) => ({ col: (b < 1.05 ? ((i * 5 + h) % 2 ? YEL : BLU) : YEL).map((x) => x * v), lamp: 0.4 })); void c; ring('white', R, 0.4, R - 0.6, 0.4, o(1)); ring('paint', R - 0.612, 0.4, R - 0.612, 0.88, JOINT); bit(R - 0.6, 0.4, 0.88, 2, 0.012, 'white', (h, v) => o(0.96, v)); ring('white', R - 0.52, 0.88, R - 0.52, 0.96, o(1.04)); ring('white', R - 0.52, 0.96, R - 1.05, 0.96, o(1.04));
    }
    ring('lawn', south ? R - 1.05 : R, 0.96, 11, 1.02, { col: LAWN, lamp: 0.3 }); ring('lawn', 11, 1.02, 3.6, 1.1, { col: LAWN, lamp: 0.4 });
  }
  w.lathe(X, 1.0, Z, [[3.9, 0], [3.9, 0.4], [3.3, 0.4], [3.3, 0.78], [0.01, 0.78]], 48, STONE); tower(B, X, Z, 1.78);
  for (const deg of [138, 107, 80, 45, 14]) {   // stone walks from the steps out towards the wall
    const a = deg * Math.PI / 180, d = [Math.cos(a), Math.sin(a)], s = [-d[1], d[0]], at = (r, t, y) => [X + d[0] * r + s[0] * t, y, Z + d[1] * r + s[1] * t], y0 = 1.4, y1 = 1.07;
    w.quad(at(3.85, -0.4, y0), at(13.4, -0.4, y1), at(13.4, 0.4, y1), at(3.85, 0.4, y0), WALK); w.quad(at(3.85, 0.4, 1), at(3.85, 0.4, y0), at(13.4, 0.4, y1), at(13.4, 0.4, 0.95), WALK); w.quad(at(13.4, -0.4, 0.95), at(13.4, -0.4, y1), at(3.85, -0.4, y0), at(3.85, -0.4, 1), WALK); w.quad(at(13.4, 0.4, 0.95), at(13.4, 0.4, y1), at(13.4, -0.4, y1), at(13.4, -0.4, 0.95), WALK);
  }
  for (let i = 0; i < 40; i++) {   // strings of small lamps from the monument's head to the lawn's edge
    const a = 0.1 + i / 40 * 6.2832, e = [X + Math.cos(a) * 14.6, 1.15, Z + Math.sin(a) * 14.6], h = [X + Math.cos(a) * 0.5, 13.6, Z + Math.sin(a) * 0.5], n = 13, q = (t) => [h[0] + (e[0] - h[0]) * t, h[1] + (e[1] - h[1]) * t - 1.1 * Math.sin(t * Math.PI), h[2] + (e[2] - h[2]) * t];
    for (let j = 0; j < n; j++) { const p = q(j / n); k.bar(p, q((j + 1) / n), 0.006, { col: [0.3, 0.3, 0.3] }); if (j) B.of('glow').box(p[0], p[1] - 0.05, p[2], 0.04, 0.055, 0.04, { col: [1.9, 1.85, 1.7], skip: '' }); }
  }
  // the garden: rings between the round and its outline
  const L = []; EDGE.forEach((a, i) => { const b = EDGE[i + 1]; if (!b) { L.push(a); return; } const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3)); for (let j = 0; j < n; j++) L.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); });
  const inner = L.map(([x, z]) => { const l = Math.hypot(x - X, z - Z); return [X + (x - X) / l * R, Z + (z - Z) / l * R]; }), at = (i, t) => { const x = inner[i][0] + (L[i][0] - inner[i][0]) * t, z = inner[i][1] + (L[i][1] - inner[i][1]) * t; return [x, rise(x, z), z]; };
  for (let i = 0; i < L.length - 1; i++) {
    for (let j = 0; j < 8; j++) B.of('lawn').quad(at(i, j / 8), at(i + 1, j / 8), at(i + 1, (j + 1) / 8), at(i, (j + 1) / 8), { col: LAWN.map((v, q) => v * (0.94 + 0.1 * Math.sin(i * 1.7 + j * 2.3) * (q ? 1 : 0.4))), lamp: 0.25, uv: [at(i, j / 8), at(i + 1, j / 8), at(i + 1, (j + 1) / 8), at(i, (j + 1) / 8)].map((q) => [q[0], q[2]]) });
    const a = L[i], b = L[i + 1], ya = rise(...a) + 0.05, yb = rise(...b) + 0.05; k.quad([b[0], -0.05, b[1]], [a[0], -0.05, a[1]], [a[0], ya, a[1]], [b[0], yb, b[1]], { col: i % 4 === 3 ? BLU : YEL, lamp: 0.3 });
    const u = (p, y) => { const l = Math.hypot(p[0] - X, p[1] - Z); return [p[0] - (p[0] - X) / l * 0.35, y, p[1] - (p[1] - Z) / l * 0.35]; }; w.quad([b[0], yb, b[1]], [a[0], ya, a[1]], u(a, ya), u(b, yb), STONE);
  }
  // the walk that bends round the monument on the north and east, and three paved plots
  const path = (pts, wd) => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), s = [-(b[1] - a[1]) / l * wd / 2, (b[0] - a[0]) / l * wd / 2], y = (p) => rise(...p) + 0.05, q = [[a[0] - s[0], y(a), a[1] - s[1]], [b[0] - s[0], y(b), b[1] - s[1]], [b[0] + s[0], y(b), b[1] + s[1]], [a[0] + s[0], y(a), a[1] + s[1]]]; pv.quad(q[3], q[2], q[1], q[0], { col: [1.25, 1, 0.8], lamp: 0.35, uv: [[0, i * 3], [0, i * 3 + 3], [wd, i * 3 + 3], [wd, i * 3]] }); } };
  path(Array.from({ length: 13 }, (_, i) => { const a = -1.75 + i / 12 * 1.6; return [X + Math.cos(a) * 19, Z + Math.sin(a) * 19]; }), 3.2); path([[-160.5, -83], [-154, -93], [-146, -98]], 1.6); path([[-125, -83], [-117, -97], [-112, -109]], 1.6);
  for (const [e, n, a, b] of [[-164, 106, 10, 11], [-143, 110, 12, 8], [-117, 103, 9, 9]]) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const p = (u, v) => { const x = e - a / 2 + a * u / 3, z = -n - b / 2 + b * v / 3; return [x, rise(x, z) + 0.06, z]; }; pv.quad(p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), p(i, j), { col: [1.15, 1.08, 0.98], lamp: 0.3, uv: [[i * 3, j * 3 + 3], [i * 3 + 3, j * 3 + 3], [i * 3 + 3, j * 3], [i * 3, j * 3]] }); }
  // white stone benches and blocks, a litter bin
  const seat = (x, z, yaw, l = 1.9) => { const y = Math.hypot(x - X, z - Z) < R ? 0.99 : rise(x, z); w.box(x, y, z, l, 0.42, 0.62, { yaw, col: [0.88, 0.87, 0.83], lamp: 0.4 }); w.box(x, y + 0.42, z, l + 0.1, 0.08, 0.7, { yaw, col: [0.92, 0.91, 0.87], lamp: 0.45 }); gardenPosts.push([x, z, 0.75]); };
  for (const deg of [160, 122, 93, 62, 30]) { const a = deg * Math.PI / 180; seat(X + Math.cos(a) * 13.6, Z + Math.sin(a) * 13.6, Math.PI / 2 - a); }
  for (const [e, n, y] of [[-169, 102, 0.3], [-159, 101, 0.3], [-148, 106, 0], [-138, 106, 0], [-121, 99, 0.4], [-113, 101, 0.4]]) seat(e, -n, y);
  k.lathe(X + 12.4, 1, Z + 7.6, [[0.2, 0.1], [0.24, 0.8], [0.27, 0.82], [0.02, 0.95]], 12, { col: [0.03, 0.05, 0.04], lamp: 0.3 });
  const mx = X + R * 0.86, mz = Z - R * 0.3; k.lathe(mx, 0.9, mz, [[0.3, 0], [0.24, 1], [0.13, 19]], 12, { col: [0.42, 0.2, 0.07], lamp: 0.3 }); gardenPosts.push([mx, mz, 0.35]);
  for (let i = 0; i < 8; i++) { const a = i * 0.785, c = [mx + Math.cos(a) * 0.9, mz + Math.sin(a) * 0.9]; k.bar([mx, 19.6, mz], [c[0], 19.7, c[1]], 0.07, { col: [0.1, 0.1, 0.1] }); k.box(c[0], 19.36, c[1], 0.52, 0.38, 0.3, { yaw: -a, col: [0.06, 0.07, 0.07] }); B.of('glow').box(c[0], 19.32, c[1], 0.42, 0.05, 0.24, { yaw: -a, col: [1, 1, 1], skip: '' }); }
  islet(B);
}
function islet(B) {   // the green triangle in the roadway before the market
  const O = [[-141, 46], [-139.5, 50], [-130.5, 51], [-129.2, 47], [-131, 37], [-132.3, 34.5], [-134, 35.5]].map(([e, n]) => [e, -n]), c = [-134.8, -44.5], k = B.of('paint'), N = O.length;
  O.forEach((a, i) => { const b = O[(i + 1) % N]; B.of('grass').quad([b[0], 0.2, b[1]], [a[0], 0.2, a[1]], [c[0], 0.32, c[1]], [c[0], 0.32, c[1]], { col: LAWN, lamp: 0.3, uv: [b, a, c, c] }); k.bar([a[0], 0.1, a[1]], [b[0], 0.1, b[1]], 0.28, { col: [0.66, 0.64, 0.58], lamp: 0.3 }); });
  const S = []; O.forEach((a, i) => { const b = O[(i + 1) % N], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.4)); for (let j = 0; j < n; j++) { const x = a[0] + (b[0] - a[0]) * j / n, z = a[1] + (b[1] - a[1]) * j / n; S.push([x + (c[0] - x) * 0.09, z + (c[1] - z) * 0.09]); } });
  S.forEach((a, i) => { const b = S[(i + 1) % S.length]; k.lathe(a[0], 0.15, a[1], [[0.09, 0], [0.09, 0.12], [0.055, 0.16], [0.055, 0.72], [0.08, 0.76]], 8, { col: [0.025, 0.025, 0.025], lamp: 0.3 }); k.lathe(a[0], 0.91, a[1], [[0.05, 0], [0.085, 0.07], [0.05, 0.14], [0.01, 0.17]], 8, { col: [0.5, 0.36, 0.08], lamp: 0.3 }); let p = null; for (let j = 0; j <= 6; j++) { const t = j / 6, q = [a[0] + (b[0] - a[0]) * t, 0.82 - 0.28 * Math.sin(t * Math.PI), a[1] + (b[1] - a[1]) * t]; if (p) k.bar(p, q, 0.035, { col: [0.7, 0.68, 0.6], lamp: 0.3 }); p = q; } });
  lantern(B, -138, -47.5); gardenPosts.push([-134.8, -44.5, 3]);
}
export function lantern(B, x, z) {   // a black cast post with a six-sided lantern, about 3.6 m
  const k = B.of('paint'), I = { col: [0.02, 0.02, 0.022], lamp: 0.2 }; k.lathe(x, 0.15, z, [[0.13, 0], [0.13, 0.5], [0.08, 0.6], [0.055, 0.8], [0.05, 2.7], [0.09, 2.75], [0.05, 2.85]], 10, I); k.lathe(x, 1, z, [[0.075, 0], [0.09, 0.05], [0.075, 0.1]], 10, { col: [0.55, 0.42, 0.1] });
  B.of('glow').lathe(x, 3.02, z, [[0.1, 0], [0.2, 0.42]], 6, { col: [0.9, 0.8, 0.6] }); k.lathe(x, 3.44, z, [[0.26, 0], [0.22, 0.06], [0.1, 0.17], [0.09, 0.24], [0.03, 0.27], [0.04, 0.33], [0.01, 0.38]], 6, I);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; k.bar([x + Math.cos(a) * 0.105, 3, z + Math.sin(a) * 0.105], [x + Math.cos(a) * 0.215, 3.46, z + Math.sin(a) * 0.215], 0.022, I); }
}
export function build(ctx) { const B = new Bufs(), g = new Group(), o = new Group(); garden(B); B.meshes(mats(ctx), g); g.position.set(-X, 0, -Z); o.add(g); return o; }
