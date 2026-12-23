// The torn ground of the mound today: spoil heaps, scarps, trenches and rain furrows, each traced from the satellite view,
// and the colours of the earth there (pale where it is bare and steep, orange where burnt brick washes out, a green hollow).
// Places are measured; heights are judged from shadows and photographs (NOTES.md#relief).
import { inside, edgeDist } from './plan.js';
import { hash } from './tex.js';
export const meta = { id: 'apadana-of-susa/relief', name: { fa: 'فرسایش تپه‌ها', en: 'Erosion of the mounds' }, kind: 'terrain', place: 'apadana-of-susa', made: 'code', size: { w: 640, d: 620, h: 6 }, sources: ['NOTES.md#relief'], budget: { tris: 0 } };
const vn = (x, z, s) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hash(i, j, s) * (1 - a) + hash(i + 1, j, s) * a) * (1 - b) + (hash(i, j + 1, s) * (1 - a) + hash(i + 1, j + 1, s) * a) * b; };
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// heaps and spurs: [line, height, half width]
const HEAPS = [
  [[[177, -88], [185, -63], [181, -34], [160, -13], [135, 3]], 3.4, 6], [[[229, -76], [222, -51], [202, -30], [186, -20]], 2.6, 5], [[[239, 3], [231, 20], [210, 41], [196, 58]], 2.8, 5.5], [[[160, 28], [178, 38], [197, 45]], 2.2, 5], [[[146, 58], [160, 72], [178, 78]], 1.8, 4.5],
  [[[222, 34], [247, 28], [272, 41], [297, 59], [314, 72]], 3.6, 8], [[[128, 176], [146, 168], [160, 172], [150, 186]], 2.2, 6], [[[244, 40], [244, 100], [247, 150]], 1.0, 3], [[[292, 78], [296, 104], [294, 124]], 1.1, 3.5],
  [[[404, 78], [430, 84], [452, 76]], 2.6, 7], [[[410, 108], [436, 112], [456, 100]], 2.2, 6], [[[136, 366], [134, 348], [156, 334], [174, 333], [177, 350], [170, 366]], 2.4, 5], [[[84, 372], [104, 392], [100, 416]], 2.2, 6], [[[186, 392], [204, 402], [226, 398]], 1.8, 5],
];
// scarps, the last number where a worn way leads down (metres along; its place is inferred): [line, drop, on which side the ground is low (+1 right of the way the line runs, x east z south), reach of the drop]
const SCARPS = [
  [[[-96, 222], [-40, 219], [20, 214], [62, 215], [102, 214], [142, 208]], 4.2, 1, 34, 186], [[[252, 187], [274, 187], [288, 182]], 3.0, 1, 16], [[[314, 70], [297, 57], [272, 39], [247, 26], [222, 31]], 2.6, 1, 22], [[[104, 172], [124, 160], [152, 158]], 2.0, 1, 18],
];
// trenches and test pits: [outline, depth]
const PITS = [
  [[[386, 248], [398, 226], [412, 214], [430, 206], [446, 198], [440, 218], [424, 222], [408, 232], [394, 250]], 5.5], [[[445, 238], [453, 238], [452, 294], [444, 294]], 2.6], [[[352, 304], [364, 303], [366, 314], [354, 316]], 2.2], [[[381, 317], [393, 318], [392, 328], [380, 327]], 2.2], [[[409, 331], [419, 332], [418, 342], [408, 341]], 1.8], [[[433, 345], [445, 346], [444, 356], [432, 355]], 1.6], [[[143, 388], [176, 387], [177, 424], [145, 424]], 4.0], [[[142, 344], [168, 342], [168, 360], [144, 360]], 2.2],
];
// rain furrows: [outline, the way the water runs, metres from furrow to furrow, depth]
const FURROWS = [
  [[[-62, 372], [-20, 352], [30, 372], [36, 440], [-60, 446]], [0.62, 0.78], 8, 3.4], [[[-202, 40], [-150, 40], [-147, 172], [-190, 176]], [-0.96, 0.1], 9, 2.6], [[[-100, 209], [146, 201], [146, 224], [-96, 236]], [0.05, 1], 6.5, 1.5], [[[150, 14], [226, 0], [330, 40], [326, 84], [220, 70], [156, 60]], [0.35, 0.94], 9, 1.8], [[[96, 330], [205, 322], [292, 372], [290, 440], [96, 440]], [0.5, 0.86], 10, 2.0], [[[396, 60], [470, 60], [470, 130], [400, 128]], [0.7, 0.7], 10, 2.2], [[[-196, -160], [-140, -160], [-112, -60], [-150, 20], [-196, 20]], [-0.9, 0.3], 11, 2.0], [[[126, -90], [240, -100], [246, 10], [140, 10]], [0.8, 0.5], 12, 1.4],
];
const box = (P, m) => [Math.min(...P.map((p) => p[0])) - m, Math.min(...P.map((p) => p[1])) - m, Math.max(...P.map((p) => p[0])) + m, Math.max(...P.map((p) => p[1])) + m], within = (b, x, z) => x > b[0] && z > b[1] && x < b[2] && z < b[3];
for (const r of HEAPS) r.b = box(r[0], r[2] * 2.6); for (const r of SCARPS) r.b = box(r[0], r[3] + 6); for (const r of PITS) r.b = box(r[0], 5); for (const r of FURROWS) r.b = box(r[0], 0);
/** [distance to the line, signed side, metres along it] */
function near(L, x, z) { let d = 1e9, s = 0, t0 = 0, at = 0, end = 0; for (let k = 0; k + 1 < L.length; k++) { const [ax, az] = L[k], ux = L[k + 1][0] - ax, uz = L[k + 1][1] - az, l = Math.hypot(ux, uz), t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (l * l))), q = Math.hypot(x - ax - ux * t, z - az - uz * t); if (q < d) { d = q; s = Math.sign(ux * (z - az) - uz * (x - ax)); at = t0 + t * l; end = (k === 0 && t === 0) || (k + 2 === L.length && t === 1) ? 1 : 0; } t0 += l; } return [d, s, at, t0, end]; }
/** what the torn ground adds to the smooth mound at a spot, metres */
export function torn(x, z) {
  if (x < -205 || x > 480 || z < -165 || z > 450) return 0; let h = 0;
  for (const r of HEAPS) { if (!within(r.b, x, z)) continue; const [L, H, w] = r, [d, , at] = near(L, x, z), q = d / (w * (0.75 + 0.6 * vn(at * 0.09, 3, 71))); h += H * (0.62 + 0.6 * vn(at * 0.13, 1, 72)) * Math.exp(-q * q * 1.3) * (0.85 + 0.35 * vn(x * 0.35, z * 0.35, 73)); }
  for (const r of SCARPS) { if (!within(r.b, x, z)) continue; const [d, s, at, len, end] = near(r[0], x, z); if (end) continue; const e = s * r[2] * d + (vn(at * 0.17, 2, 74) - 0.5) * 6 + (vn(at * 0.45, 5, 75) - 0.5) * 2.4; const way = r[4] ? 1 - smooth(5, 11, Math.abs(at - r[4])) : 0, dr = smooth(-0.6, 3.2, e); h -= r[1] * (dr + (smooth(-22, 15, e) - dr) * way) * (1 - smooth(r[3] * 0.3, r[3], e)) * smooth(0, 12, at) * smooth(0, 12, len - at); }
  for (const r of PITS) { if (!within(r.b, x, z)) continue; const a = x + (vn(x * 0.2, z * 0.2, 76) - 0.5) * 2.4, c = z + (vn(x * 0.2 + 9, z * 0.2, 77) - 0.5) * 2.4, e = edgeDist(r[0], a, c); h += inside(r[0], a, c) ? -r[1] * smooth(0, Math.min(3, r[1] * 0.8), e) : 0.45 * Math.exp(-((e - 1.6) ** 2)); }
  for (const r of FURROWS) { if (!within(r.b, x, z) || !inside(r[0], x, z)) continue; const [, [dx, dz], p, D] = r, u = x * dx + z * dz, v = (-x * dz + z * dx) / p + (vn(u * 0.05, 4, 78) - 0.5) * 1.6, a = Math.abs(vn(v * 1.0, u * 0.02, 79) - 0.5) * 2, c = Math.abs(vn(v * 2.3, u * 0.05, 80) - 0.5) * 2; h -= D * ((1 - a) ** 1.8 * 0.75 + (1 - c) ** 2.2 * 0.3 - 0.3) * smooth(0, 9, edgeDist(r[0], x, z)); }
  return h;
}
/** the edges of the scarps as they are torn, a point about every 1.2 m, and on which side the ground is low: for the upright faces (dig.js) */
export const scarpEdges = () => SCARPS.flatMap((r) => (r[4] ? [[-1e9, r[4] - 7], [r[4] + 7, 1e9]] : [[-1e9, 1e9]]).map(([lo, hi]) => { const L = r[0], P = []; let t0 = 0; const len = L.reduce((s, p, k) => s + (k ? Math.hypot(p[0] - L[k - 1][0], p[1] - L[k - 1][1]) : 0), 0); for (let k = 0; k + 1 < L.length; k++) { const ux = L[k + 1][0] - L[k][0], uz = L[k + 1][1] - L[k][1], l = Math.hypot(ux, uz); for (let t = 0; t < l; t += 1.2) { const at = t0 + t; if (at < 4 || at > len - 4 || at < lo || at > hi) continue; const o = -r[2] * ((vn(at * 0.17, 2, 74) - 0.5) * 6 + (vn(at * 0.45, 5, 75) - 0.5) * 2.4); P.push([L[k][0] + (ux * t - uz * o) / l, L[k][1] + (uz * t + ux * o) / l]); } t0 += l; } return { line: P, low: (x, z) => near(L, x, z)[1] * r[2] > 0, side: r[2] }; }));
// the colours: [outline, red, green, blue, greenness added]
const TINT = [
  [[[24, 73], [72, 73], [72, 128], [24, 128]], 1.10, 0.90, 0.70, -0.3], [[[-140, 176], [-20, 184], [120, 172], [118, 210], [-90, 218]], 1.06, 0.94, 0.78, -0.1], [[[-196, 46], [-150, 40], [-146, 168], [-184, 168]], 1.08, 0.90, 0.72, -0.12], [[[-126, 24], [-76, 26], [-74, 50], [-124, 52]], 1.05, 0.89, 0.74, 0],
  [[[-32, 268], [20, 268], [74, 288], [78, 330], [52, 372], [18, 408], [-8, 366], [-30, 320]], 0.94, 0.96, 0.86, 0.7], [[[156, -70], [240, -90], [244, 40], [196, 62], [160, 40], [132, 8]], 1.10, 1.09, 1.04, -0.3], [[[-64, 362], [-16, 350], [32, 372], [36, 440], [-60, 446]], 1.14, 1.12, 1.06, -0.5], [[[140, 164], [186, 166], [196, 196], [120, 212], [106, 190]], 1.09, 1.07, 1.0, -0.2], [[[150, 60], [250, 60], [250, 118], [120, 130]], 1.03, 1.02, 0.98, -0.15], [[[288, 52], [330, 72], [380, 60], [470, 60], [470, 150], [420, 150], [340, 100]], 1.10, 1.07, 1.0, -0.35], [[[286, 180], [340, 112], [386, 118], [412, 152], [338, 192], [300, 232]], 1.08, 1.06, 1.0, -0.3],
  [[[290, -160], [400, -190], [460, -140], [440, -80], [380, -84], [296, -110]], 1.10, 1.09, 1.04, -0.5], [[[230, -110], [330, -100], [400, -10], [350, 60], [300, 30], [250, -20]], 1.0, 0.94, 0.78, 0.1], [[[350, 0], [440, -20], [480, 40], [380, 70]], 0.82, 0.80, 0.72, 0.1],
];
for (const t of TINT) t.b = box(t[0], 12);
/** the earth's tint at a spot: [r, g, b, greenness to add] */
export function earthTint(x, z, out = [1, 1, 1, 0]) {
  out[0] = out[1] = out[2] = 1; out[3] = 0; if (x < -205 || x > 490 || z < -200 || z > 450) return out; const a = x + (vn(x * 0.07, z * 0.07, 81) - 0.5) * 20, c = z + (vn(x * 0.07, z * 0.07 + 40, 82) - 0.5) * 20;
  for (const t of TINT) { if (!within(t.b, x, z)) continue; const e = edgeDist(t[0], a, c) * (inside(t[0], a, c) ? 1 : -1), k = smooth(-5, 5, e); if (k > 0) { for (let i = 0; i < 3; i++) out[i] += (t[i + 1] - out[i]) * k; out[3] += t[4] * k; } } return out;
}
