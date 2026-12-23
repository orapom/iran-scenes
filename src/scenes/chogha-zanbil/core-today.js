// The mud-brick core of the ziggurat as it stands today: terraces of trodden mud behind the restored facings, slopes slumped
// over them, the scarp on the south-east where the upper stage broke away, the tall stump of the upper temple's mud walls,
// and the gullied mound behind it. A height field; heights measured in the classic photograph (NOTES.md#today).
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Mesh } from 'three';
import { simplex2, fbm2, ridged, smooth } from './noise.js';
import { eroded } from './erosion.js';
import { S1, SIDES } from './ziggurat-measures.js';
import { masonry } from './masonry-material.js';

export const meta = {
  id: 'chogha-zanbil/core-today', name: { fa: 'هستهٔ خشتی فروریخته', en: 'Slumped mud-brick core' }, kind: 'terrain', place: 'chogha-zanbil', made: 'code',
  size: { w: 99, d: 99, h: 25.4 }, sources: ['NOTES.md#today'], budget: { tris: 90000 },
};

const n1 = simplex2(4412), n2 = simplex2(4413), n3 = simplex2(4414), n4 = simplex2(4415);
const lerpP = (P, d) => { for (let i = 1; i < P.length; i++) if (d >= P[i][0]) { const [a, h] = P[i], [b, g] = P[i - 1]; return h + (g - h) * (d - a) / (b - a || 1); } return P[P.length - 1][1]; };
const mix = (a, b, t) => a + (b - a) * t;

// each side's profile from the outside in: [distance from the centre, height], at s along the side
function profile(side, s) {
  const w = fbm2(n1, s * 0.05 + side.length * 3 + side.charCodeAt(1), 3.3, 3);
  if (side === 'SW') {
    const mid = smooth(-13, -9, s) * smooth(14, 10, s), left = smooth(-9, -22, s), far = smooth(-14, -18, s), band = smooth(0, 6, s) * smooth(36, 33, s), a = mix(6.0, 4.8, far);
    return [[50, a - 0.3], [46, a + 0.3 + w * 0.3], [43.2, a + 1.0], [41.8, mix(a + 1.6, 9.2, band)], [40.9, mix(a + 2.0, 9.5, band)], [39.6, 10.9], [35.6, 11.4], [34.3, 11.4 + 0.15], [33.7, mix(mix(14.4, 17.5, mid), 12.9, left)], [29, mix(mix(16.2, 17.8, mid), 14.6, left)], [25.4, mix(mix(18.6, 18.6, mid), 17.4, left)], [24, mix(19.6, 20.6, mid) - left], [17, 21.2], [8, 22.8 + w * 0.5], [0, 23.2]];
  }
  if (side === 'SE') {
    const sc = smooth(33, 28, s) * smooth(-22, -17, s), up = 1 - 0.35 * smooth(-12, 40, s), heap = 0;   // (s = -z)
    return [[50, 5.7], [47, 6.2 + w * 0.5], [43, 7.7 + w * 0.6 + heap], [41.6, 8.6 + heap * 0.5], [40.7, 9.0], [40.0, 9.1], [39.2, 11.0], [35.6, 11.5], [34.3, 11.5 + 0.15], [33.4, 14.2], [28, 14.8 + (1 - sc) * 1.5], [26.6, mix(16.8, 17.9 + w * 0.6, sc)], [20, 19.5 * up + 20 * (1 - up)], [10, 23.4 - 2.0 * smooth(-5, 36, s)], [0, 23.4 - 2.0 * smooth(-5, 36, s)]];
  }
  if (side === 'NW') return [[50, 5.7], [46.5, 6.1 + w * 0.4], [43, 7.4 + w], [41.5, 9.4], [39.5, 10.6], [35.6, 11.0], [34.3, 11.0 + 0.15], [33.7, 13.6], [28.6, 14.6], [26.8, 18.4 - Math.abs(s) * 0.03], [24.5, 19.6], [14, 21.6], [0, 23.0]];
  return [[50, 5.5], [46, 6.0 + w * 0.5], [42, 7.6 + w * 1.2], [38.5, 9.8 + w], [35.6, 10.6], [34.3, 10.6 + 0.15], [33.5, 13.0], [27, 15.2 + w], [18, 19.0], [8, 22.0], [0, 22.8]];
}
const cache = new Map();
const prof = (side, s) => { const k = side + Math.round(s * 4); let p = cache.get(k); if (!p) cache.set(k, p = profile(side, Math.round(s * 4) / 4)); return p; };

// stairs and doorways cut into the core, in each side's frame: [side or null, d0, d1, half width, y at d1 (outer), y at d0]
export const SE_OFF = 1.0;   // the south-east gate stands a metre north-east of its side's middle (r27; the excavation plan agrees: NOTES.md#today)
export const CUTS = [
  { d0: 41.6, d1: 50.2, w: 1.75, y1: 1.15, y0: 5.9 },
  { side: 'SW', d0: 36.2, d1: 41.6, w: 1.75, y1: 5.9, y0: 11.2 },
  { side: 'SW', d0: 27.2, d1: 36.2, w: 1.6, y1: 11.2, y0: 17.3 },
];

// the mound over the walls of the third stage: the stump of the temple on the south-west and, over a saddle behind it, a second top, from which the crest runs along the
// north-east side and sinks gently to the east corner, ending in a low torn edge; on the north-west an arched wall of coursed core brick. The second top is placed where the lines
// of sight of f70 (from the west), r27 (from the south) and w40 (from the south-west; it must be printed the wrong way round, as w35 and f70 have the top on the other side) meet:
// NOTES.md#today. [x, z, height, reach]
const FORM = [[-4, 15, 24.0, 5], [3, 11, 22.0, 5], [-7, 7, 24.4, 3.6], [-9, 2, 22.4, 4], [-15, -4, 24.7, 4.5], [-11, -11, 24.8, 5], [-3, -17, 24.7, 5], [6, -20, 23.7, 5], [15, -21, 22.2, 5], [23, -22, 19.9, 5], [27, -26, 17.2, 4], [0, -3, 21.0, 6], [9, -4, 19.6, 7], [17, -6, 19.4, 6], [16, 10, 18.4, 7], [25, 3, 18.0, 5], [25, 14, 17.2, 4], [22, 20, 16.4, 6], [-21, -2, 22.2, 4], [-25.5, -6, 22.2, 4], [-25.5, 9, 20.0, 5], [-25.5, -17, 20.4, 5], [-20, 14, 20.2, 5], [-25, 25, 17.0, 5], [-25, -25, 16.8, 5], [8, -29, 17.6, 4], [-8, -28, 17.8, 4.5], [22, -28, 16.8, 4], [4, 30, 16.0, 6], [33, -33, 14.4, 5], [33, 0, 14.6, 5], [33, 30, 14.4, 5], [0, -33.5, 14.6, 3], [-33, -33, 14, 5], [-33, 33, 14, 5]];
// the outline against the sky in r27, in pixels of that photo, and its camera (solved from nineteen edges of buttresses and corners, NOTES.md#today): nothing of the mound may stand above that line
const R27 = [152.93,3.2,153.59,-0.78823,0.09175,1126.48], SKY = [[-20, 296], [10, 290], [35, 273], [62, 269], [73, 258], [89, 250], [125, 247], [136, 237], [145, 233], [152, 227], [172, 220], [182, 207], [194, 199], [226, 197], [235, 180], [265, 178], [275, 180], [285, 187], [292, 189], [300, 190], [305, 186], [315, 180], [325, 182], [350, 181], [375, 183], [400, 186], [425, 192], [440, 194], [460, 192], [480, 195], [500, 199], [525, 206], [550, 215], [560, 220], [575, 232]];
const under = (x, z, h) => {
  const [cx, cy, cz, yaw, pit, f] = R27, sy = Math.sin(yaw), wy = Math.cos(yaw), d = -(z - cz) * wy + (x - cx) * sy, u = 350 + f * ((x - cx) * wy + (z - cz) * sy) / (d * Math.cos(pit)); if (u < -20 || u > 575) return h;
  let i = 1; while (i < SKY.length - 1 && SKY[i][0] < u) i++; const [a, b] = SKY[i - 1], [e, g] = SKY[i], t = Math.max(0, Math.min(1, (u - a) / (e - a))), v = b + (g - b) * t, lim = cy + d * Math.tan(pit + Math.atan((196 - v) / f)) + 0.15, q = h - lim + 0.5;
  return q <= 0 ? h : q >= 1 ? lim - (q - 1) * 0.02 : h - q * q * 0.5;
};
const PEAKS = [[-15, -4], [-4, 15]];
const CREST = [[-15, -4, 25.2], [-11, -11, 26.8], [-6, -15, 26.0], [3, -19, 25.0], [8, -20.5, 24.2], [15, -21, 23.0], [19, -21.5, 21.8], [23, -22, 20.6]];
function whole(x, z) {
  let back = 0;
  let a0 = 0, b0 = 1e-9; for (const [px, pz, y, r] of FORM) { const d2 = ((x - px) ** 2 + (z - pz) ** 2) / (r * r), w = 1 / (d2 * d2 + 0.12); a0 += w * y; b0 += w; } let h = a0 / b0;
  // the crest: one broad back from the second top to the east corner, sinking steadily (r27, r28)
  { let b = 1e9, y = 0; for (let i = 0; i + 1 < CREST.length; i++) { const [ax, az, ah] = CREST[i], [bx, bz, bh] = CREST[i + 1], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))), d = Math.hypot(x - ax - dx * t, z - az - dz * t); if (d < b) { b = d; y = ah + (bh - ah) * t; } } const k = smooth(9, 2, b); h = mix(h, y - 0.012 * b * b, k); back = smooth(8, 3, b); }
  const [d1, d2] = PEAKS.map(([px, pz]) => Math.hypot(x - px, z - pz)), [cx, cz] = PEAKS[d1 < d2 ? 0 : 1], near = Math.min(d1, d2), v = Math.min(1, Math.max(0, (25 - h) / 10));
  const a = Math.atan2(z - cz, x - cx) * 1.9 + fbm2(n1, x * 0.05, z * 0.05, 2) * 1.1;   // rain runs off each of the two tops on all sides
  const g = ridged(n4, a, near * 0.05, 2), g2 = ridged(n3, a * 3.1 + 5, near * 0.08, 2), s = smooth(1.5, 7, near) * smooth(1, 0.7, v) * smooth(0, 4, Math.abs(d1 - d2));
  h += fbm2(n2, x * 0.07, z * 0.07, 2) * 0.45 - s * (g * g * 0.62 + g ** 7 * 0.75 + g2 ** 3 * 0.10) + s * 0.3 + back * s * (g * g * 0.36 + g ** 7 * 0.42) + fbm2(n1, x * 0.24, z * 0.24, 2) * 0.05 + fbm2(n1, x * 0.9, z * 0.9, 2) * 0.02;
  h += (0.35 + 0.65 * v) * (1 - 0.6 * back) * 0.03 * (0.30 * (Math.abs(n3(x * 0.42 + 3, z * 0.42)) - 0.4) + 0.17 * (Math.abs(n2(x * 1.05, z * 1.05 + 8)) - 0.4));   // clods and sharp small runnels, no smooth dune (w36)
  return h;
}
// the crust lies whole on most of the slopes; it is broken only in some bands (1 there, near 0 elsewhere: w36, r42)
const BR = (x, z) => 0.10 + 0.90 * smooth(0.12, 0.42, n1(x * 0.055 + 11, z * 0.055) + 0.35 * n3(x * 0.17, z * 0.17));
let rained; const mound = (x, z) => {
  let h = (rained ??= eroded(whole, { drops: 42000 }))(x, z);
  // where the rain has cut into it the courses of mud brick stand out as broken ledges, with holes under them (photos w36, r42)
  const bed = h + n3(x * 0.16, z * 0.16) * 0.7, S = 1.25, fr = bed / S - Math.floor(bed / S), led = (smooth(0.66, 0.96, fr) - fr) * S, v = Math.min(1, Math.max(0, (25 - h) / 10)), back = smooth(23.5, 25.5, h), rough = smooth(-0.12, 0.12, fbm2(n2, x * 0.06 + 7, z * 0.06, 3) + 0.25 * n1(x * 0.3, z * 0.3)) * smooth(0.06, 0.2, v);
  h += rough * (1 - 0.35 * back) * mix(0.7, 0.08, smooth(-12, 2, x * 0.75 + z * 0.65)) * BR(x, z) * (led * 1.0 - 0.22 * smooth(0.6, 0.9, n4(x * 0.5, z * 0.5)) + n1(x * 1.3, z * 1.3) * 0.08);
  // steep-sided runnels straight down the slope, a step apart, each breaking off in a small lip above (r42)
  { const [p, q] = Math.hypot(x + 15, z + 4) < Math.hypot(x + 4, z - 15) ? [-15, -4] : [-4, 15], r = Math.hypot(x - p, z - q), t = Math.atan2(z - q, x - p) * Math.max(6, Math.round(r / 6) * 6), k = smooth(0.26, 0.55, v) * smooth(4, 9, r), c = 1 - Math.abs(n4(t * 1.15 + 0.5 * n1(x * 0.3, z * 0.3), r * 0.09)), lip = r * 0.42 + 1.4 * n2(t * 0.8, r * 0.05), f = lip - Math.floor(lip);
    h -= k * BR(x, z) * mix(1, 0.3, smooth(-6, 6, x + z * 0.4)) * (0.34 * smooth(0.62, 0.97, c) + 0.26 * (smooth(0.0, 0.14, f) - f) * smooth(-0.1, 0.35, n3(x * 0.2, z * 0.2))); }
  // the crust breaks away in plates: small sharp scarps that run across the slope, the broken soil under them (r42, w36)
  { const q = n1(x * 0.16 + 3, z * 0.16) + 0.55 * n2(x * 0.5, z * 0.5) + 0.3 * n3(x * 1.3, z * 1.3), k = smooth(0.0, 0.18, v) * mix(1, 0.10, smooth(-8, 3, x + z * 0.4)) * BR(x, z); h -= k * (0.55 * smooth(0.1, 0.15, q) + 0.45 * smooth(0.55, 0.6, q) - 0.14 * smooth(-0.15, 0.1, q) * (1 - smooth(0.1, 0.15, q)) - 0.16 * smooth(0.3, 0.55, q) * (1 - smooth(0.55, 0.6, q))); }
  // the scarp: a face of core brick 3 m high, bitten into, with lumps at its foot
  const lip = 26.4 + n2(z * 0.13, 1) * 0.9 + n3(z * 0.45, 2) * 0.45, on = smooth(23, 19, z) * smooth(-33, -30, z);
  if (on > 0 && x > lip - 1) { const foot = 14.9 + Math.max(0, n4(x * 0.3, z * 0.3)) * 0.6; h = mix(h, Math.min(h, mix(h + 0.15, foot, smooth(lip - 0.15, lip + 0.3, x))), on); }
  return h;
};

// what lies on the south-east terrace (r27, r41, r42), read off r27 through its solved camera: a domed mass of torn core brick, clay humps before it and on both sides,
// and gullies between them. [s, distance, half length, half depth, height]
const DOME = [-24.0, 42.8, 6.6, 3.0, 1.9], HUMPS = [[-10.4, 43.4, 7.6, 3.0, 2.3], [-33.4, 43.6, 2.2, 2.6, 1.7], [-24.5, 46.6, 6.4, 2.0, 1.2], [-28.6, 45, 2.4, 2.4, 1.0], [8, 44, 5, 3, 1.1], [24, 44.5, 6, 2.6, 1.2]];
const lump = ([a, b, l, w, h], s, d) => { const q = Math.min(1, ((s - a) / l) ** 2 + ((d - b) / w) ** 2); return h * (1 - q * q) ** 0.8; };
export const inDome = (x, z) => x > 39 && x < 47 && lump(DOME, -z + 0.8 * n1(x * 0.6, z * 0.6), x + 0.4 * n2(x * 0.7, z * 0.7)) > 0.55;
function terraceSE(x, z) {
  if (x < 40.4 || x > 48.6 || Math.abs(z) > 40) return 0; const s = -z + 0.7 * n1(x * 0.3, z * 0.3), d = x + 0.5 * n2(x * 0.4, z * 0.4); let h = 0; for (const H of HUMPS) h = Math.max(h, lump(H, s, d));
  const t = lump(DOME, s, d); if (t > 0.2) h = Math.max(h, t + 0.26 * n3(x * 0.55, z * 0.55) + 0.22 * Math.abs(n2(x * 1.1, z * 1.1)) + 0.16 * n1(x * 2.1, z * 2.1));
  return h - 0.3 * Math.max(0, n2(z * 0.42, 7)) ** 2 * smooth(48, 45, x);
}
export function height(x, z) {
  const ax = Math.abs(x), az = Math.abs(z), d = Math.max(ax, az);
  const wob = fbm2(n2, x * 0.06, z * 0.06, 3) * 0.5 * (d < 34 ? 1 : 0.25);
  let h = Math.min(lerpP(prof(x > 0 ? 'SE' : 'NW', x > 0 ? -z : z), ax + wob), lerpP(prof(z > 0 ? 'SW' : 'NE', z > 0 ? x : -x), az + wob));
  const in1 = smooth(33.5, 26, d), slope = Math.max(in1, 0.45 * smooth(49, 47, d) * smooth(41, 44, d));
  const r = Math.hypot(x, z), g = ridged(n4, Math.atan2(z, x) * 13 + fbm2(n1, x * 0.05, z * 0.05, 2) * 0.8, r * 0.05, 3);
  h -= slope * g * g * mix(0.45, 1.1, smooth(28, 40, d)) * smooth(3, 14, r) * (x > 40 ? 1 - 0.75 * smooth(-1, 3, z) * smooth(35, 31, z) : 1);   // (the heap on the south-east terrace has only a few shallow gullies)
  h += fbm2(n1, x * 0.35, z * 0.35, 3) * 0.09 * (0.4 + slope) + fbm2(n3, x * 1.1, z * 1.1, 2) * 0.04;
  if (d < 34) { const o = Math.max(smooth(23, 25, z) * smooth(14, 9, x), smooth(-25.5, -27, x), smooth(32.5, 34, d)); h = mix(mound(x, z), h, o); }
  h += terraceSE(x, z);
  // the stump of the upper temple: a steep block of mud wall standing over everything
  const jag = fbm2(n2, x * 0.22, z * 0.22, 2) * 0.35, slump = 24.2 - 2.9 * smooth(-1.2, 6.5, x) - 0.6 * smooth(12, 9, z) + fbm2(n1, x * 0.2, z * 0.2, 2) * 0.35; if (x > -1.5 && x < 9 && z > 7 && z < 21) h = Math.max(h, mix(h, slump, smooth(7, 11, z) * smooth(20.5, 15, z) * smooth(9, 5, x)));   // (its far shoulder has melted into the mound)
  if (x > 3 && x < 17 && z > 16 && z < 30) h = Math.max(h, 22.9 - 0.62 * Math.max(0, x - 5.4) - 0.34 * Math.abs(z - 22.5) + jag * 1.6 + fbm2(n1, x * 0.6, z * 0.6, 2) * 0.4);   // washed clay leans against the plastered block (r27)
  const T = smooth(-9.4 + jag, -8.3 + jag, x) * smooth(1.2 + jag, -0.6 + jag, x) * smooth(9 + jag, 12, z) * smooth(22.3 + jag * 0.4, 21.7 + jag * 0.4, z);
  if (T > 0) h = Math.max(h, mix(h, 24.35 + fbm2(n1, x * 0.4, z * 0.4, 2) * 0.25, T));
  if (d < 34 || (z > 34 && x < -8 && d < 47)) h = under(x, z, h);
  for (const c of CUTS) for (const k of c.side ? [c.side] : ['SW', 'SE', 'NE', 'NW']) {
    const s = k === 'SW' ? x : k === 'SE' ? -z - SE_OFF : k === 'NE' ? -x : z, dd = k === 'SW' ? z : k === 'SE' ? x : k === 'NE' ? -z : -x;
    if (dd > c.d0 && dd < c.d1 && Math.abs(s) < (c.side || dd < 45.4 ? c.w : 3.4)) h = Math.min(h, c.y0 + (c.y1 - c.y0) * (dd - c.d0) / (c.d1 - c.d0) - 0.6, !c.side && dd > 45.4 && Math.abs(s) > 1.05 ? 0.9 : 99);
  }
  return h;
}

export function coreMesh(material, step = 0.31) {
  const E = 49.3, n = Math.round(2 * E / step), st = 2 * E / n, N = n + 1, H = new Float32Array(N * N), P = new Float32Array(N * N * 3), Nn = new Float32Array(N * N * 3), A = new Float32Array(N * N * 4), uv = new Float32Array(N * N * 2), ix = new Uint32Array(n * n * 6);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const d = E - Math.max(Math.abs(-E + i * st), Math.abs(-E + j * st)), h = height(-E + i * st, -E + j * st); H[j * N + i] = d < 0.01 ? 0 : Math.min(h, 4.7 + d * 1.1); }
  for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const q = j * N + i, l = H[j * N + Math.max(0, i - 1)], r = H[j * N + Math.min(n, i + 1)], u = H[Math.max(0, j - 1) * N + i], d = H[Math.min(n, j + 1) * N + i];
    const nx = (l - r) / (2 * st), nz = (u - d) / (2 * st), L = Math.hypot(nx, 1, nz), i4 = 5;
    P[q * 3] = -E + i * st; P[q * 3 + 1] = H[q]; P[q * 3 + 2] = -E + j * st; Nn[q * 3] = nx / L; Nn[q * 3 + 1] = 1 / L; Nn[q * 3 + 2] = nz / L;
    const g = (a, b) => H[Math.min(n, Math.max(0, b)) * N + Math.min(n, Math.max(0, a))], cav = (g(i - i4, j) + g(i + i4, j) + g(i, j - i4) + g(i, j + i4)) / 4 - H[q];   // hollows are darker
    A[q * 4] = inDome(P[q * 3], P[q * 3 + 2]) ? 10 : 14; A[q * 4 + 1] = Math.min(1, Math.max(0.5, 1 - cav * 0.28)); A[q * 4 + 2] = -99; uv[q * 2] = P[q * 3] + P[q * 3 + 2]; uv[q * 2 + 1] = P[q * 3 + 1];
    if (i < n && j < n) { ix[k++] = q; ix[k++] = q + N; ix[k++] = q + 1; ix[k++] = q + 1; ix[k++] = q + N; ix[k++] = q + N + 1; }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(Nn, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setAttribute('aM', new Float32BufferAttribute(A, 4)); g.setIndex(new Uint32BufferAttribute(ix, 1));
  const m = new Mesh(g, material); m.name = 'core-today'; m.castShadow = m.receiveShadow = true; return m;
}
export function build() { return coreMesh(masonry({ age: 1 })); }
export { S1 };
