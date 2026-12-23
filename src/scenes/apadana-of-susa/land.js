// The land of Susa in both eras: the mounds as they are (heights from elevation data), and the land about 500 BC with the
// terrace's platform risen out of it. One height function each; the mesh is fine round the palace and coarse far off.
import { Group, Mesh, BufferGeometry, BufferAttribute, MeshStandardMaterial, Color } from 'three';
import { DEM } from './land-data.js';
import { ROADS, RIVER } from './osm-data.js';
import { TERRACE, COURTS, WALLS, inside, edgeDist } from './plan.js';
import { hash } from './tex.js';
import { scrubAt } from './scrub.js';
import { surf } from './materials.js';
import { torn, earthTint } from './relief.js';
import { bedAt } from './beds.js';
export const meta = { id: 'apadana-of-susa/land', name: { fa: 'تپه‌های شوش و دشت', en: 'The mounds of Susa and the plain' }, kind: 'terrain', place: 'apadana-of-susa', made: 'code', size: { w: 9000, d: 9000, h: 36 }, sources: ['NOTES.md#land', 'SOURCES.md#other-sources'], budget: { tris: 190000 } };

let H = null;
const dem = () => { if (!H) { const s = atob(DEM.data); H = new Float32Array(s.length); for (let k = 0; k < s.length; k++) H[k] = DEM.base + s.charCodeAt(k) * DEM.unit; } return H; };
const w = (t) => [(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t * t + 4) / 6, (-3 * t ** 3 + 3 * t * t + 3 * t + 1) / 6, t ** 3 / 6];
export function demAt(x, z) {   // cubic B-spline through the grid: smooth slopes
  const D = dem(), n = DEM.n, u = Math.max(1, Math.min(n - 2.001, (x - DEM.x0) / DEM.step)), v = Math.max(1, Math.min(n - 2.001, (z - DEM.z0) / DEM.step)), i = Math.floor(u), j = Math.floor(v), a = w(u - i), b = w(v - j);
  let s = 0; for (let q = 0; q < 4; q++) for (let p = 0; p < 4; p++) s += D[Math.min(n - 1, j - 1 + q) * n + Math.min(n - 1, i - 1 + p)] * a[p] * b[q]; return s;
}
const vn = (x, z, s) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hash(i, j, s) * (1 - a) + hash(i + 1, j, s) * a) * (1 - b) + (hash(i, j + 1, s) * (1 - a) + hash(i + 1, j + 1, s) * a) * b; };
export const fbm2 = (x, z, s = 1) => vn(x, z, s) * 0.5 + vn(x * 2.1, z * 2.1, s + 1) * 0.27 + vn(x * 4.3, z * 4.3, s + 2) * 0.15 + vn(x * 8.9, z * 8.9, s + 3) * 0.08;
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// the levelled ground of the excavated palace, and of its gate
const FLAT = [[-141, 60], [-129, 55], [-129, 22], [-90, 18], [-53.5, 12], [-54, -53], [57, -53], [58, 45], [103, 45], [104, 141], [150, 130], [188, 117], [189, 162], [150, 158], [104, 170], [96, 200], [-120, 206], [-142, 170]];
const PIT = [COURTS.west, COURTS.middle, COURTS.east], DEEP = [2.5, 2.2, 1.7];
// deeper hollows the excavators left, dark on the satellite view: [x, z, half width, half depth, how much deeper]
const HOLLOWS = [[-72.5, 103.5, 8.5, 9.5, 1.9]];
/** the east court today (satellite view): the ground falls from the north to the foot of two upright cuts, z 120 and 125, behind which it
 * stands as high as the walls; the court's south-west corner was not dug. The depth is judged from the shadows, 6 m or so. */
export const CUTS = [[38.5, 119.9], [57.65, 119.9], [57.65, 124.9], [73.9, 124.9]];
function eastPit(x, z) {
  const q = 74 - x, F = x < 56.4 ? 121 : x < 58.7 ? 123.7 : 126; if (x < 15 || q < -2 || z < 69 || z >= F) return 0;
  const s = (-(x - 35) * 11 + (z - 119.5) * 10) / 14.9, n = (fbm2(x * 0.2, z * 0.2, 28) - 0.5);
  return (1.25 * smooth(-1, 8, Math.min(x - 17, z - 71) + n * 3) + 4.7 * smooth(104, 118.5, z + n * 5) * smooth(35.5, 41.5, x) * (1 - 0.45 * Math.exp(-(((x - 56) / 2.4) ** 2)) * smooth(110, 119, z)) + n * 0.5) * (1 - smooth(-2.5, 2.5, s)) * smooth(-1.95, -1.05, q);
}
// earth has slid down where the old doorways open on the courts: the way in
const SLIDES = []; for (const w of WALLS) if (w.door) PIT.forEach(([a, b, c, e], k) => { const x = (w.x0 + w.x1) / 2, z = (w.z0 + w.z1) / 2; if (x > a - 4 && x < c + 4 && z > b - 5 && z < e + 5) SLIDES.push([Math.max(a, Math.min(c, x)), Math.max(b, Math.min(e, z)), k, 4.6 + 2 * hash(Math.round(x), Math.round(z), 27)]); });
/** how far the ground of the dug-out courts lies under the floor of the rooms; the drop is inside the walls round them */
export function pitAt(x, z) {
  let h = 0; if (x < -92 || x > 80 || z < 66 || z > 139) return 0;
  PIT.forEach(([a, b, c, e], k) => { const q = Math.min(x - a, c - x, z - b, e - z); if (q < -2) return; if (k === 2) { h += Math.max(0, eastPit(x, z)); return; } let t = smooth(-1.95, -1.05, q); for (const [sx, sz, i, r] of SLIDES) if (i === k) { const d = Math.hypot(x - sx, z - sz); if (d < r) t *= smooth(0.4, r, d + (fbm2(x * 0.5, z * 0.5, 28) - 0.5) * 1.2); } h += DEEP[k] * t; });
  for (const [u, v, a, b, d] of HOLLOWS) { const q = Math.hypot((x - u) / a, (z - v) / b) + (fbm2(x * 0.25, z * 0.25, 29) - 0.5) * 0.5; if (q < 1.1) h += d * (1 - smooth(0.62, 1.05, q)); }
  return h;
}
/** today's ground as it would be without the pits: the level the walls' tops go by */
export const above = (x, z) => FT(x, z) + pitAt(x, z);
const castle = [-122, 338];
// the great pit of the Royal City (its floor carries the houses, dig.js) and the narrower cuts north of it: a gentle bank on the north-west, a cliff on the south-east
const DIGS = [[[[283, 166], [343, 109], [368, 116], [386, 120], [384, 139], [412, 152], [398, 170], [380, 154], [338, 190], [303, 229], [290, 229], [296, 200], [287, 184]], -11], [[[366, 60], [383, 60], [383, 112], [367, 116]], -9.5], [[[408, 118], [417, 118], [413, 150], [406, 148]], -3]];

const RAMP = [288, 174];
/** the floor of the great pit: its west end climbs, so that one can walk down into it */
export const pitFloor = (x, z) => -11 + 10.2 * (1 - smooth(4, 38, Math.hypot(x - RAMP[0], z - RAMP[1]))) + (fbm2(x * 0.08, z * 0.08, 18) - 0.5) * 0.5;
export const PIT_EDGE = DIGS[0][0], CUT_EDGES = [DIGS[1][0], DIGS[2][0]];
function today(x, z) {
  const d = demAt(x, z), out = inside(FLAT, x, z) ? 0 : edgeDist(FLAT, x, z);
  const sx = demAt(x + 9, z) - d, sz = demAt(x, z + 9) - d, slope = Math.min(1, Math.hypot(sx, sz) / 5);
  // gullies run down the slopes: noise drawn out along the fall line
  const l = Math.hypot(sx, sz) || 1, along = (x * sx + z * sz) / l, across = (x * -sz + z * sx) / l, g = Math.abs(vn(across * 0.11 + 7, along * 0.018, 5) - 0.5) * 2, rim = smooth(-13, -8, d);
  let h = d + (fbm2(x * 0.045, z * 0.045, 9) - 0.5) * (1.1 + 2.6 * slope) * rim - (1 - g) ** 2.2 * 3.4 * slope * rim;
  h = h * smooth(0, 16, out) + (fbm2(x * 0.09, z * 0.09, 3) - 0.5) * 0.24 * (1 - smooth(0, 16, out));
  if (out > 0) h += torn(x, z) * smooth(0, 7, out);
  h -= pitAt(x, z);
  if (x > 270 && x < 430 && z > 50 && z < 240) for (const [P, f] of DIGS) if (inside(P, x, z)) { const e = edgeDist(P, x, z), nw = (x - 283) * 0.69 + (z - 166) * 0.73 < 14, t = smooth(0, nw ? 5.5 : 2.6, e + (fbm2(x * 0.2, z * 0.2, 17) - 0.5) * 1.6); h += (Math.min(h, f < -10.5 ? pitFloor(x, z) : f + (fbm2(x * 0.08, z * 0.08, 18) - 0.5) * 0.5) - h) * t; }
  if (out > 0 && ((z < -50 && x < 62) || (x < -53 && z < 62))) h -= 4.2 * smooth(0.3, 3.4, out) * (1 - smooth(14, 60, out));   // the excavated floor ends in a steep edge on the north and north-west
  const cd = Math.hypot((x - castle[0]) / 58, (z - castle[1]) / 66); if (cd < 1.3) h += (9.2 - h) * (1 - smooth(0.78, 1.3, cd));   // the castle's levelled hilltop
  return h;
}
function ancient(x, z) {
  const d = demAt(x, z); let h = Math.max(-14.5, d * 0.8 - 1.2);
  const out = inside(TERRACE, x, z) ? 0 : edgeDist(TERRACE, x, z);
  if (x < 200) h += (-13.4 - h) * (1 - smooth(60, 190, out)) * (1 - smooth(215, 290, z));   // the cut and levelled strip round the platform
  if (out > 0 && out < 27) h += (-6.6 - h) * (1 - smooth(1, 26, out)) * 0.96;   // the sloping foot of the platform, up to 25 m wide
  if (x > 150) h += (-9.5 - h) * smooth(150, 192, x + 10 * (fbm2(x * 0.02, z * 0.02, 24) - 0.5)) * (1 - smooth(20, 62, x - 190)) * (1 - smooth(230, 330, z));   // the ravine before the Royal City
  const p = Math.hypot((x - 271) / 26, (z - 160) / 40); if (p < 1.5) h += (0 - h) * (1 - smooth(1, 1.5, p));   // the levelled ground of the outer gate
  const ac = Math.hypot((x + 90) / 135, (z - 500) / 195); if (ac < 1.25) h += (7.5 - h) * (1 - smooth(0.86, 1.25, ac));   // the Acropolis levelled for the citadel
  { const u = Math.abs(x + 82) - 34, v = Math.abs(z - 562) - 30, e = Math.max(u, v) + (fbm2(x * 0.07, z * 0.07, 23) - 0.5) * 9; if (e < 16) h += 9 * (1 - smooth(-5, 15, e)); }   // the worn high terrace of the older city (inferred)
  return h + (fbm2(x * 0.03, z * 0.03, 9) - 0.5) * 0.7;
}
const RV = []; for (let k = 0; k + 3 < RIVER.length; k += 2) RV.push(RIVER.slice(k, k + 4));
const riverDist = (x, z) => { let d = 1e9; for (const [ax, az, bx, bz] of RV) { const ux = bx - ax, uz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz))); d = Math.min(d, Math.hypot(x - ax - ux * t, z - az - uz * t)); } return d; };
/** the river's bed cut into the plain */
const cut = (f, a, b, bed) => (x, z) => { const h = f(x, z); if (x > -180 && z < 900) return h; const d = riverDist(x, z); return d > b ? h : bed + (h - bed) * smooth(a, b, d); };
const FT = cut(today, 9, 19, -18.5), FC = cut(ancient, 13, 38, -17.5);
export const heightAt = (era) => (era === 'complete' ? FC : FT);
const cacheH = {};
/** the same height from a table 2 m a cell (for scattering plants, houses and people) */
export function quick(era) { const f = heightAt(era), M = cacheH[era] || (cacheH[era] = new Map()); return (x, z) => { const i = Math.round(x / 2), j = Math.round(z / 2), k = i * 8192 + j; let v = M.get(k); if (v === undefined) { v = f(i * 2, j * 2); M.set(k, v); } return v; }; }

function axis(a, b, step, lo, hi) { const o = []; for (let v = a; v <= b + 1e-6; v += step) o.push(v); let s = step, v = b; while (v < hi) { s = Math.min(s * 1.13, 700); v += s; o.push(v); } s = step; v = a; while (v > lo) { s = Math.min(s * 1.13, 700); v -= s; o.unshift(v); } return o; }
/** greenness 0..1 of a spot today: the overgrown flanks and the damp north, the weeds in the pits, bare where people walk */
function green(x, z, h, era) {
  const n = fbm2(x * 0.021, z * 0.021, 40);
  if (era === 'complete' && x > 283 && x < 645 && z > -150 && z < 900) return Math.max(0, 0.12 + (n - 0.5) * 0.5);   // the trodden lanes of the city
  if (era === 'complete' && Math.hypot((x + 95) / 108, (z - 505) / 172) < 1.02) return Math.max(0, 0.16 + (n - 0.5) * 0.9);   // lanes and yards of the citadel
  if (era === 'complete') return Math.max(0, Math.min(1, 0.55 + (n - 0.5) * 1.6 + (h < -12 ? 0.25 : -0.1)));
  const bd = bedAt(x, z); let g = (x > 258 && x < 292 && z > 150 && z < 192 ? -0.25 : 0.30) + bd * 0.34 + (n - 0.5) * 1.3 + (fbm2(x * 0.13, z * 0.13, 44) - 0.5) * 0.7; if (h < -9) g += 0.18; g += 0.34 * smooth(-54, -66, z) * smooth(-235, -215, z) * smooth(-212, -190, x) * smooth(150, 110, x);
  for (const [a, b, c, e] of PIT.slice(0, 2)) if (x > a && x < c && z > b && z < e) g += 0.45; const [a, b, c, e] = PIT[2]; if (x > a && x < c && z > b && z < e) g += z > 106 && x > 36 && pitAt(x, z) > 2.4 ? 0.35 : -0.5;
  if (x > 280 && x < 414 && z > 107 && z < 231) g = g * 0.5 - 0.12;   // the pit's floor is bare, pale earth (satellite view)
  if (inside(FLAT, x, z)) g += (Math.abs(x) > 1.8 || Math.abs(z) > 26 ? 0.02 : -0.4); return Math.max(0, Math.min(1, g));
}
/** the earth tracks over the mound: worn pale into the ground, no weeds on them */
// visitors' gravel ways read off the satellite view: past the residence's north-west corner, and out by the gap in the south wall
export const FOOTWAYS = [[3, 47.4, 134, 47.4, 172, 40, 186], [3, -99, 77, -114, 79, -127, 93, -136, 103, -136.5, 122], [3, -98, 175, -113, 181, -119, 192, -121, 202, -127, 214, -134, 224]];
let TR = null; export function trackDist(x, z) { if (x < -190 || x > 300 || z < 70 || z > 440) return 99; if (!TR) { TR = []; for (const [, ...l] of [...FOOTWAYS, ...ROADS.filter(([, ...l]) => onMound(l))]) for (let k = 0; k + 3 < l.length; k += 2) TR.push(l.slice(k, k + 4)); } let d = 99; for (const [ax, az, bx, bz] of TR) { const ux = bx - ax, uz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1))); d = Math.min(d, Math.hypot(x - ax - ux * t, z - az - uz * t)); } return d; }
const ET = [1, 1, 1, 0];
// about 500 BC the land between the platform and the towns was tilled: plots of 58 x 34 m with a path every third one (inferred)
const field0 = (x, z) => x > 200 || (inside(TERRACE, x, z) || edgeDist(TERRACE, x, z) < 34) || Math.hypot((x + 95) / 135, (z - 505) / 205) < 1.12 || x > 620 || z < -300;
const plot = (x, z) => { const u = (x * 0.97 + z * 0.24) + 6 * (vn(x * 0.01, z * 0.01, 91) - 0.5), v = (z * 0.97 - x * 0.24) + 6 * (vn(x * 0.01, z * 0.01, 92) - 0.5), i = Math.floor(u / 58), j = Math.floor((v + (i % 2) * 11) / 34), a = u - i * 58; return [i, j, i % 3 === 0 && a < 4 ? 0 : 1]; };
export function* build(env) {
  const era = env.era, f = heightAt(era), G = new Group(); G.name = 'land';
  const X = axis(-160, era === 'complete' ? 300 : 420, 2.5, -5200, 5200), Z = axis(-150, 420, 2.5, -5200, 5200), nx = X.length, nz = Z.length, P = new Float32Array(nx * nz * 3), N = new Float32Array(nx * nz * 3), C = new Float32Array(nx * nz * 3).fill(1), M = new Float32Array(nx * nz * 4);
  for (let j = 0, k = 0; j < nz; j++) { for (let i = 0; i < nx; i++, k++) { const x = X[i], z = Z[j], far = Math.max(Math.abs(x) - 1100, Math.abs(z) - 1100, 0), h = f(x, z) * 1 + (far > 0 ? -Math.min(1, far / 900) * (f(x, z) + 15) : 0); P[k * 3] = x; P[k * 3 + 1] = h; P[k * 3 + 2] = z; const g = green(x, z, h, era); M[k * 4] = g; if (era !== 'complete') { const tr = 1 - smooth(1.2, 3.6, trackDist(x, z)); M[k * 4] *= 1 - tr; const q = 1 - 0.38 * scrubAt(x, z) * (1 - tr) + 0.14 * tr, e = earthTint(x, z, ET); C[k * 3] = q * e[0]; C[k * 3 + 1] = q * 0.99 * e[1]; C[k * 3 + 2] = q * 0.95 * e[2]; M[k * 4] = Math.max(0, Math.min(1, M[k * 4] + e[3] * (1 - tr))); } if (era !== 'complete') { const b = bedAt(x, z) * (1 - smooth(1.2, 3.6, 3.6 - Math.min(3.6, trackDist(x, z)))) ; C[k * 3] *= 1 - 0.30 * b; C[k * 3 + 1] *= 1 - 0.20 * b; C[k * 3 + 2] *= 1 - 0.32 * b; } if (era === 'complete' && !(field0(x, z))) { const [gu, gv, w] = plot(x, z), q = hash(gu, gv, 3), v = hash(gu, gv, 4); if (w > 0) { if (v < 0.42) { C[k * 3] = 0.80 + q * 0.2; C[k * 3 + 1] = 0.88 + q * 0.14; C[k * 3 + 2] = 0.72 + q * 0.2; M[k * 4] = 0.55 + 0.45 * v; } else { const t = 0.74 + 0.3 * q; C[k * 3] = t; C[k * 3 + 1] = t * 0.96; C[k * 3 + 2] = t * 0.88; M[k * 4] = 0.12 * v; } } else { M[k * 4] = 0.05; C[k * 3] = C[k * 3 + 1] = 1.12; C[k * 3 + 2] = 1.06; } } const cq = era === 'complete' ? 1 - smooth(0.92, 1.05, Math.hypot((x + 95) / 108, (z - 505) / 172)) : 0; if (cq > 0 || (era === 'complete' && x > 262 && x < 660 && z > -170 && z < 920)) { const e = cq > 0 ? cq : smooth(262, 290, x) * smooth(660, 630, x) * smooth(-170, -140, z) * smooth(920, 890, z), n = 0.90 + 0.34 * (fbm2(x * 0.05, z * 0.05, 45) - 0.5) + 0.22 * (fbm2(x * 0.22, z * 0.22, 46) - 0.5); C[k * 3] += (n - C[k * 3]) * e; C[k * 3 + 1] += (n * 0.89 - C[k * 3 + 1]) * e; C[k * 3 + 2] += (n * 0.77 - C[k * 3 + 2]) * e; }   // trodden brown earth, ash and straw in the lanes
 const field = far > 0 || (x > 620 || z < -300) ? 1 : 0; if (field) { const q = hash(Math.floor((x + z * 0.3) / 210), Math.floor((z - x * 0.3) / 160), 3); C[k * 3] = 0.8 + q * 0.3; C[k * 3 + 1] = 0.86 + q * 0.22; C[k * 3 + 2] = 0.74 + q * 0.24; M[k * 4] = 0.3 + 0.6 * hash(Math.floor((x + z * 0.3) / 210), Math.floor((z - x * 0.3) / 160), 4); } } if (j % 40 === 39) yield; }
  for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) { const l = Math.max(0, i - 1), r = Math.min(nx - 1, i + 1), u = Math.max(0, j - 1), d = Math.min(nz - 1, j + 1), ax = (P[(j * nx + r) * 3 + 1] - P[(j * nx + l) * 3 + 1]) / (X[r] - X[l]), az = (P[(d * nx + i) * 3 + 1] - P[(u * nx + i) * 3 + 1]) / (Z[d] - Z[u]), m = 1 / Math.hypot(ax, 1, az); N[k * 3] = -ax * m; N[k * 3 + 1] = m; N[k * 3 + 2] = -az * m; const st = Math.hypot(ax, az); if (era !== 'complete' && X[i] > 34 && X[i] < 76 && Z[j] > 120.5 && Z[j] < 131 && pitAt(X[i], Z[j]) < 0.05) { N[k * 3] = N[k * 3 + 2] = 0; N[k * 3 + 1] = 1; }   // the rim behind an upright cut stays level
    if (st > 0.35) M[k * 4] *= Math.max(0, 1 - (st - 0.35) * 2.4); }
  // hollows darker, crests paler: the furrows read from afar as they do in the photographs
  if (era !== 'complete') for (let j = 2; j < nz - 2; j++) for (let i = 2; i < nx - 2; i++) { if (X[i] < -210 || X[i] > 480 || Z[j] < -170 || Z[j] > 450) continue; const k = j * nx + i, l = (P[(k - 2) * 3 + 1] + P[(k + 2) * 3 + 1] + P[(k - 2 * nx) * 3 + 1] + P[(k + 2 * nx) * 3 + 1]) / 4 - P[k * 3 + 1], q = 1 - Math.max(-0.16, Math.min(0.34, l * 0.3)); C[k * 3] *= q; C[k * 3 + 1] *= q; C[k * 3 + 2] *= q; }
  yield;
  const mat = surf(env.u, { tex: 'earth', tile: [4.2, 4.2], tex2: 'weed', tile2: [3.1, 3.1], far: true, stain: 0.28, color: 0xffffff, bump: 1.1, land: era !== 'complete' });
  // in tiles, so that what is behind the eye is not drawn
  const T = 48, pos = new BufferAttribute(P, 3), nor = new BufferAttribute(N, 3), col = new BufferAttribute(C, 3), msk = new BufferAttribute(M, 4);
  for (let b = 0; b < nz - 1; b += T) for (let a = 0; a < nx - 1; a += T) {
    const I = []; let y0 = 1e9, y1 = -1e9; const i1 = Math.min(nx - 1, a + T), j1 = Math.min(nz - 1, b + T);
    for (let j = b; j < j1; j++) for (let i = a; i < i1; i++) { const k = j * nx + i; I.push(k, k + nx, k + 1, k + 1, k + nx, k + nx + 1); const y = P[k * 3 + 1]; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const g = new BufferGeometry(); g.setAttribute('position', pos); g.setAttribute('normal', nor); g.setAttribute('color', col); g.setAttribute('aMask', msk); g.setIndex(new BufferAttribute(new Uint32Array(I), 1));
    const cx = (X[a] + X[i1]) / 2, cz = (Z[b] + Z[j1]) / 2; g.computeBoundingSphere(); g.boundingSphere.center.set(cx, (y0 + y1) / 2, cz); g.boundingSphere.radius = Math.hypot((X[i1] - X[a]) / 2, (y1 - y0) / 2 + 6, (Z[j1] - Z[b]) / 2);
    g.boundingBox = null; const m = new Mesh(g, mat); m.receiveShadow = true; m.name = 'land-tile'; G.add(m);
  }
  yield; G.add(river(env, era)); if (era !== 'complete') G.add(roads(env, quick(era)));
  G.userData.material = mat; return G;
}
/** a strip of ground along a line of [x, z, x, z...] */
export function ribbon(line, width, yAt, lift, step = 8, out = { p: [], n: [], i: [] }) {
  const pts = []; for (let k = 0; k + 3 < line.length; k += 2) { const [ax, az, bx, bz] = line.slice(k, k + 4), L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / step)); for (let s = 0; s < n; s++) pts.push([ax + (bx - ax) * s / n, az + (bz - az) * s / n]); } pts.push(line.slice(-2));
  const b = out.p.length / 3; pts.forEach((p, k) => { const a = pts[Math.max(0, k - 1)], c = pts[Math.min(pts.length - 1, k + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, nx = -(c[1] - a[1]) / l * width / 2, nz = (c[0] - a[0]) / l * width / 2; for (const s of [-1, 1]) { const x = p[0] + nx * s, z = p[1] + nz * s; out.p.push(x, yAt(x, z) + lift, z); out.n.push(0, 1, 0); } if (k) { const q = b + k * 2; out.i.push(q - 2, q - 1, q, q, q - 1, q + 1); } });
  return out;
}
export function ribbonGeo(o) { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(o.p), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(o.n), 3)); g.setIndex(o.i); return g; }
const onMound = (l) => l.some((v, k) => k % 2 === 0 && v > -170 && l[k + 1] > 200 && l[k + 1] < 330 && v < 260);
function roads(env, y) {
  const G = new Group(), a = { p: [], n: [], i: [] }; G.name = 'roads';
  for (const [wd, ...l] of ROADS) { if (wd < 3 || onMound(l)) continue; ribbon(l, wd, y, 0.12, 9, a); }
  const m = new Mesh(ribbonGeo(a), surf(env.u, { tex: 'plaster', tile: [6, 6], vc: false, color: 0x6a6660, stain: 0.3 })); m.receiveShadow = true; G.add(m); return G;
}
function river(env, era) {   // the Shavur: a slow green river in a walled cut today; the same line, wider and reedy, then
  const o = ribbon(RIVER, era === 'complete' ? 34 : 22, () => 0, era === 'complete' ? -14.0 : -15.2, 14), m = new Mesh(ribbonGeo(o), new MeshStandardMaterial({ color: new Color(0x5f7a66), roughness: 0.12, metalness: 0.0 })); m.name = 'river'; m.receiveShadow = true; m.userData.noCollide = true; env.water = m.material; return m;
}
