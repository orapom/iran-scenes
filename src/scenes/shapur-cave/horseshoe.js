// The third basin: a free-standing tank like a horseshoe, more than 20 m round, of stones in thick pale mortar with a rounded top, plastered inside, one narrow
// gap in the straight side that looks into the mountain. It stands on the slope up to the north way, leaning on the rock to its west; over it one sees the
// cave's mouth. After the films of 2016, 2018 and 2023; Johnson's "dry tank" of 1817 is most likely the same (NOTES.md, "The water places as built").
import { BoxGeometry, BufferAttribute, BufferGeometry, Group, Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { fbm, noise2 } from '../../tex.js';
import { build as water } from './cave-water.js';
import { build as dripstone, stone as block } from './dripstone.js';
import { ease, field, lines, patch } from './pool-ground.js';
import { build as rock } from './rock.js';
export const meta = {
  id: 'shapur-cave/horseshoe-basin', name: { fa: 'حوض نعل‌اسبی', en: 'The horseshoe basin' }, kind: 'building-part', place: 'shapur-cave', made: 'code',
  size: { w: 5.9, d: 6.9, h: 1.8 }, sources: ['places/shapur-cave/NOTES.md#cisterns-built'], budget: { tris: 62000 },
};
export const TANK = [2.75, -6.98, -88.4];      // middle, height of the rim
const HALF = [2.72, 3.2], T = 0.33, DEPTH = 1.25, GAP = [0.62, 0.84];      // half sizes of the wall's middle line; the wall's thickness; the gap in the north side, from the middle eastwards
// the plan: straight to the north (-z) with rounded corners, a broad, slightly angular arch to the south
const radius = (a) => { const c = Math.abs(Math.cos(a)), s = Math.sin(a), n = s < 0 ? 5.5 : 2.5; return ((c / HALF[0]) ** n + (Math.abs(s) / HALF[1]) ** n) ** (-1 / n) * (s > 0 ? 1 + 0.018 * Math.cos(a * 6 + 1) : 1); };
export function build(ctx) {
  const g = new Group(), whole = ctx.era === 'complete', [X, TOP, Z] = TANK, n = noise2(91, 128), n2 = noise2(92, 128), F = field(ctx.floor, -11.5), step = ctx.phoneSheets ? 0.3 : 0.17; g.name = 'horseshoe';
  // the ledge it stands on: up from the hall's floor, still rising inwards; rough, with low steps of rock and loose stones
  const ledge = (x, z) => { const y = -7.50 - (z + 91) * 0.165 + 0.10 * (fbm(n, x * 0.55, z * 0.55, 4) - 0.5) * 2, r = fbm(n2, x * 0.8 + 30, z * 0.8, 4), away = ease(0.95, 1.5, Math.hypot((x - X) / HALF[0], (z - Z) / HALF[1])); return y + away * (0.34 * ease(0.52, 0.60, r) + 0.10 * (n2(x * 3, z * 3) - 0.5) + 0.05 * (n(x * 7, z * 7) - 0.5)) - 0.12; };
  const mid = F(2, -84), form = (u, w, x, z) => { const [fy, d0, l0] = F(x, Math.max(z, -91.5)), k = ease(-76.8, -84.0 + 0.8 * Math.sin(x * 0.9), z) * ease(-9, -4.5, x) * ease(13.5, 9.5, x), y = (fy - 0.06) * (1 - k) + ledge(x, z) * k + 0.5 * k * (1 - k) * (fbm(n, x * 0.7, z * 0.7 + 9, 4) - 0.5) * 2, top = k > 0.08 && z > -92 ? Math.max(y, fy + 0.012) : y;
    const p = fbm(n, x * 1.9 + 40, z * 1.9, 4), pale = ease(0.52, 0.68, fbm(n2, x * 0.9, z * 0.9 + 5, 4)); return { y: top, col: [0, 1, 2].map((i) => ([0.225, 0.185, 0.145][i] + ([0.36, 0.32, 0.26][i] - [0.225, 0.185, 0.145][i]) * pale * k) * (0.76 + 0.48 * p)), bake: [d0 + (mid[1] - d0) * k * 0.5, l0] }; };
  const ground = patch(ctx, { us: lines(-9, 13.5, step), ws: lines(-97.5, -76.5, step), at: (x, z) => [x, z], form, hole: (x, z) => Math.hypot(x - X, z - Z) < radius(Math.atan2(z - Z, x - X)) - 0.02 });      // (no ground in the tank: its own floor lies lower)
  ground.name = 'ledge'; g.add(ground); g.userData.walk = [ground];
  // the wall: a rounded profile led round the plan from one cheek of the gap to the other
  const P = [], C = [], I = [], rim = (a) => TOP + 0.035 * Math.sin(a * 3 + 1) + 0.03 * (n(a * 6 + 9, 3) - 0.5), len = [0], N = 720, A0 = -Math.PI / 2; for (let i = 1; i <= N; i++) { const q = [i - 1, i].map((k) => { const a = A0 + k / N * Math.PI * 2, r = radius(a); return [Math.cos(a) * r, Math.sin(a) * r]; }); len.push(len[i - 1] + Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1])); }
  const round = len[N], angle = (s) => { s = ((s % round) + round) % round; let i = 0, j = N; while (j - i > 1) { const k = i + j >> 1; if (len[k] <= s) i = k; else j = k; } return A0 + (i + (s - len[i]) / (len[j] - len[i])) / N * Math.PI * 2; };
  g.userData.round = round + Math.PI * T;      // length round the outside
  const prof = []; for (let k = 0; k <= 20; k++) prof.push([1, -1.75 + 1.60 * k / 20]); for (let k = 1; k < 7; k++) { const a = k / 7 * Math.PI; prof.push([Math.cos(a) * 0.98, -0.15 + 0.15 * Math.sin(a)]); } for (let k = 0; k <= 8; k++) prof.push([-1, -0.15 - (DEPTH - 0.1) * k / 8]);      // out: +1, in: -1; heights under the rim
  const M = Math.round((round - 0.22) / (ctx.phoneSheets ? 0.12 : 0.065)), K = prof.length;
  // field stones in the mortar: cells some 26 x 17 cm; how far from a joint, and which stone
  const stone = (s, h) => { const u = s / 0.27, v = h / 0.17; let a = 9, b = 9, id = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const p = Math.floor(u) + i, q = Math.floor(v) + j, r = Math.abs(Math.sin(p * 12.9898 + q * 78.233) * 43758.5453) % 1, t = Math.abs(Math.sin(p * 39.346 + q * 11.135) * 24634.633) % 1, d = Math.hypot(p + 0.15 + 0.7 * r - u, q + 0.15 + 0.7 * t - v); if (d < a) { b = a; a = d; id = r; } else if (d < b) b = d; } return [b - a, id]; };
  for (let i = 0; i <= M; i++) {
    const s = GAP[1] + (round - (GAP[1] - GAP[0])) * i / M, a = angle(s), a2 = angle(s + 0.03), a1 = angle(s - 0.03), p1 = [Math.cos(a1) * radius(a1), Math.sin(a1) * radius(a1)], p2 = [Math.cos(a2) * radius(a2), Math.sin(a2) * radius(a2)], l = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) || 1, nx = (p2[1] - p1[1]) / l, nz = -(p2[0] - p1[0]) / l, cx = Math.cos(a) * radius(a), cz = Math.sin(a) * radius(a), end = Math.min(1, Math.min(i, M - i) / 2), H = rim(a), wide = T / 2 * (1 + 0.10 * (n(s * 0.9, 5) - 0.5) * 2);
    for (const [o, h] of prof) {
      const out = o > 0 && h < 0.02, [gap, id] = stone(s, h * (o > 0 ? 1 : 0.6)), lump = ease(0.04, 0.32, gap), p = fbm(n, s * 1.3 + (o > 0 ? 0 : 50), h * 2 + 9, 4), bare = whole ? 0 : out ? 0.45 + 0.55 * ease(0.38, 0.52, p) : 0.12 * ease(0.6, 0.7, p), top = ease(-0.17, -0.06, h);
      const d = o * wide * (0.90 + 0.10 * end + (o > 0 ? 0.10 * ease(-0.3, -1.6, h) : 0)) + (o > 0 ? 1 : -1) * ((0.075 * lump * (0.45 + 0.55 * bare) + 0.03 * (id - 0.5)) * (out ? 1 : 0.12) + 0.03 * (n2(s * 1.6, h * 3) - 0.5)) * (1 - 0.2 * top);
      P.push(X + cx + nx * d, H + h + top * 0.035 * (whole ? 0.3 : 1) * (n2(s * 4.5, o * 1.5 + 8) - 0.5) * 2 * end, Z + cz + nz * d);
      const cope = out ? ease(-0.17, -0.10, h + 0.05 * (p - 0.5)) * (whole ? 0 : 0.8) : 0, lime = [0.60, 0.575, 0.51], grey = [0.21, 0.19, 0.165], wet = [0.17, 0.15, 0.115], stain = (whole ? 0.25 : 1) * ease(0.5, 0.66, fbm(n2, s * 0.8 + (o > 0 ? 9 : 70), h * 0.9, 4)), dark = o < 0 ? ease(-0.55, -0.95, h + 0.12 * (p - 0.5)) * (whole ? 0.5 : 0.8) : ease(-0.75, -1.2, h) * 0.6;
      C.push(...[0, 1, 2].map((q) => { let v = lime[q] + (grey[q] * (0.75 + 0.5 * id) - lime[q]) * bare * lump; v += ([0.33, 0.305, 0.265][q] - v) * top * (whole ? 0.3 : 0.6); v += ([0.30, 0.25, 0.18][q] - v) * stain * 0.6; v += (wet[q] - v) * dark; v += ([0.20, 0.19, 0.17][q] - v) * cope; return Math.sqrt(Math.max(0, v * (0.84 + 0.32 * p) * (out ? 0.55 + 0.45 * lump : 1))); }));
    }
    if (i < M) for (let k = 0; k < K - 1; k++) { const q = i * K + k; I.push(q, q + 1, q + K, q + 1, q + K + 1, q + K); }
  }
  for (const i of [0, M]) { const b = P.length / 3, w = i * K; for (let k = 0; k < K; k++) { P.push(...P.slice((w + k) * 3, (w + k) * 3 + 3)); C.push(...[0.52, 0.49, 0.44]); } for (let k = 0; k < K / 2 - 1; k++) { const q = b + k, r = b + K - 1 - k, t = [q, q + 1, r, q + 1, r - 1, r]; I.push(...(i ? t : t.reverse())); } }      // the two cheeks of the gap
  const wall = new BufferGeometry(); wall.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); wall.setAttribute('color', new BufferAttribute(new Float32Array(C), 3)); wall.setIndex(I); wall.computeVertexNormals();
  // what closes the gap: a sill, as high as the water in 270 (some stop there must have been: guess), today only its low rest
  { const h = whole ? 0.06 : 0.62, s = new BoxGeometry(GAP[1] - GAP[0] + 0.12, 1.75 - h, T * 0.62, 3, 8, 3), a = angle((GAP[0] + GAP[1]) / 2), p = s.attributes.position, c = []; s.translate(X + Math.cos(a) * radius(a), TOP - h - (1.75 - h) / 2, Z + Math.sin(a) * radius(a)); for (let i = 0; i < p.count; i++) { const t = 0.05 * (n2(p.getX(i) * 9, p.getY(i) * 6) - 0.5); p.setXYZ(i, p.getX(i), p.getY(i) + t, p.getZ(i) + t); c.push(...[0.36, 0.33, 0.28].map((v) => Math.sqrt(v * (0.8 + 4 * t)))); } s.setAttribute('color', new BufferAttribute(new Float32Array(c), 3)); s.computeVertexNormals(); g.userData.sill = s; }
  // the floor inside
  const ring = []; for (let i = 0; i < 48; i++) { const a = -i / 48 * Math.PI * 2, r = radius(a) - T * 0.4; ring.push([Math.cos(a) * r, Math.sin(a) * r]); }
  const Q = [], D = [], J = [], base = TOP - DEPTH + 0.06, rings = 7; for (let j = 0; j <= rings; j++) for (let i = 0; i < 48; i++) { const [u, w] = ring[i].map((v) => v * j / rings), p = fbm(n, u * 1.7 + 9, w * 1.7 + 9, 4); Q.push(X + u, base + 0.10 * (p - 0.5) - 0.03 * w, Z + w); D.push(...[0.25, 0.215, 0.165].map((v) => Math.sqrt(v * (0.65 + 0.7 * p)))); if (j < rings) { const a = j * 48 + i, b = j * 48 + (i + 1) % 48; J.push(a, a + 48, b, b, a + 48, b + 48); } }
  const bed = new BufferGeometry(); bed.setAttribute('position', new BufferAttribute(new Float32Array(Q), 3)); bed.setAttribute('color', new BufferAttribute(new Float32Array(D), 3)); bed.setIndex(J); bed.computeVertexNormals(); if (bed.attributes.normal.getY(60) < 0) { J.reverse(); bed.setIndex(J); bed.computeVertexNormals(); }
  // loose stones and low knobs of rock on the ledge, none in the way past the tank's east side
  let q = 11; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647, L = [wall, bed, g.userData.sill]; for (let i = 0; i < 46; i++) { const x = -0.5 + rnd() * 8, z = -96 + rnd() * 15, k = 0.08 + 0.34 * rnd() ** 3; if (Math.hypot((x - X) / 3.3, (z - Z) / 3.9) < 1.05 || (x > 5.6 && k > 0.14)) continue; L.push(block({ x, z, y: ledge(x, z) + k * 0.1, k, seed: 60 + i })); }
  const m = new Mesh(mergeGeometries(L.map((o) => { o.deleteAttribute('uv'); return o; })), rock(ctx, { kind: 'stone', vertexColors: true, bump: 0.8 })); m.name = 'horseshoe-wall'; g.add(m, dripstone(ctx, 'jamb'));
  const level = whole ? 0.10 : 0.88, inner = ring.map(([u, w]) => [u, w]); g.add(water(ctx, { outline: inner, at: (u, w) => [X + u, Z - w], e: [1, 0], half: [HALF[0] - T / 2, HALF[1] - T / 2], y: TOP - level, rim: level, depth: DEPTH - 0.06 - level, round: true }));      // full in 270 and in the film of 2023, a shallow rest as in 2018
  return g;
}
