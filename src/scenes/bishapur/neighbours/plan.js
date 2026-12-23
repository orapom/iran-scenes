// What stands round the palace: the plan and measurements of the madrasa, the block building outside the rampart, the postern and the dressed
// blocks laid out by the paths, for both states. Read off the satellite picture (corners, 6 cm a pixel after enlarging), the published site plan
// b061 (rooms, blocks) and the photos f099 and b087, whose cameras were solved on both (places/bishapur/NOTES.md#round-the-palace).
import { groundY, fbm, FINE, PPATCH } from '../site.js';
import { STATE } from '../outline.js';

export const lerp = (a, b, t) => a + (b - a) * t, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const along = (pts, u) => { if (u <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (u <= pts[i][0]) { const [a, p] = pts[i - 1], [b, q] = pts[i]; return p + (q - p) * (u - a) / (b - a); } return pts[pts.length - 1][1]; };
// a frame on the ground: origin, the way of its first axis (unit x, z); the second axis lies 90 degrees clockwise of it (seen from above, north up)
const frame = (O, a) => { const l = Math.hypot(...a), c = a[0] / l, s = a[1] / l; return { O, c, s, at: (u, v) => [O[0] + c * u - s * v, O[1] + s * u + c * v], to: (x, z) => [(x - O[0]) * c + (z - O[1]) * s, -(x - O[0]) * s + (z - O[1]) * c] }; };

// ---- the madrasa: u from the W corner to the N one, v from the W corner to the S one; its corners are not square (satellite: 91.9 degrees at W)
export const MAD = frame([391.9, -220.7], [22.7, -16.3]), FLOOR = 6.0;
export const CORNERS = { w: [0, 0], n: [27.95, 0], e: [27.1, 25.86], s: [-0.87, 25.72] };
// outer walls: from, to, height over the floor along them (f099 measured on the SW and NW ones; NE and SE by the satellite picture's shadow), the ground outside
export const OUTER = [
  { id: 'sw', a: CORNERS.w, b: CORNERS.s, top: [[0, 0.6], [2.4, 0.62], [4.2, 1.1], [5.2, 1.42], [6.4, 1.0], [8.5, 0.78], [11, 0.85], [12.3, 0.55], [13.9, 0.9], [17, 0.75], [25.7, 0.95]], out: 0.42, door: [11.6, 13.1] },
  { id: 'nw', a: CORNERS.w, b: CORNERS.n, top: [[0, 0.6], [3, 0.75], [4.9, 0.98], [7, 1.05], [8.9, 1.28], [11.4, 0.8], [13, 1.26], [15.4, 1.0], [17.5, 0.78], [21, 1.1], [24.5, 1.45], [28, 1.35]], out: -0.42, door: [22.2, 23.0] },
  { id: 'ne', a: CORNERS.n, b: CORNERS.e, top: [[0, 1.35], [6, 1.0], [12, 1.25], [18, 1.5], [26, 1.65]], out: 0.85 },
  { id: 'se', a: CORNERS.s, b: CORNERS.e, top: [[0, 1.0], [6, 1.35], [12, 1.6], [20, 1.7], [28, 1.65]], out: 1.35, door: [16.2, 17.0] },
];
export const OUT_T = 0.9;
// inner walls: [u0, v0, u1, v1, thickness, height, kind]; kind l: a low stump under its lime coat, r: rubble, f: a mere line of stones
export const INNER = [
  // the small room on the SW side and the two walls of the SW iwan
  [0.4, 8.0, 4.1, 8.05, 0.6, 0.16, 'l'], [0.4, 10.15, 3.8, 10.3, 0.6, 0.18, 'l'], [3.75, 8.0, 3.8, 9.2, 0.45, 0.1, 'l'], [0.4, 14.6, 3.2, 14.7, 0.95, 0.2, 'l'], [0.4, 16.8, 4.9, 16.7, 0.55, 0.18, 'l'],
  // the rooms along the NW side, the iwan between them
  [4.95, 0.45, 4.6, 6.4, 0.5, 0.2, 'l'], [4.4, 6.45, 6.2, 6.4, 0.5, 0.16, 'l'], [6.9, 6.35, 8.3, 6.3, 0.5, 0.16, 'l'], [8.7, 0.45, 8.0, 6.3, 0.5, 0.22, 'l'],
  [13.1, 0.45, 13.0, 6.1, 0.5, 0.3, 'l'], [12.4, 6.15, 14.3, 6.1, 0.5, 0.18, 'l'], [15.1, 6.2, 17.3, 6.35, 0.5, 0.24, 'l'], [17.1, 0.45, 17.15, 6.2, 0.55, 0.3, 'l'],
  [17.4, 4.3, 20.7, 4.55, 0.5, 0.25, 'l'], [20.7, 0.45, 20.7, 4.5, 0.5, 0.4, 'r'], [23.9, 0.45, 24.0, 4.4, 0.55, 0.7, 'r'], [24.0, 4.4, 27.2, 4.3, 0.55, 0.7, 'r'],
  // the lump with a hollow under its end, before the NE rooms
  [15.9, 7.95, 18.35, 8.95, 0.75, 0.42, 'r'],
  // the two rooms in the foreground of f099: lime-coated stumps, the outer one long and broad
  [16.7, 17.0, 17.05, 14.35, 0.62, 0.26, 'l'], [16.8, 14.35, 20.2, 14.1, 0.62, 0.24, 'l'], [20.42, 16.85, 20.55, 9.75, 0.72, 0.3, 'l'], [16.2, 10.35, 20.7, 10.0, 0.4, 0.14, 'l'], [16.05, 13.2, 16.3, 10.4, 0.4, 0.1, 'f'],
  // NE corridor, SE rooms
  [23.45, 10.5, 26.6, 10.4, 0.6, 1.0, 'r'], [23.45, 10.5, 23.5, 18.6, 0.6, 1.15, 'r'], [15.3, 19.0, 26.7, 18.65, 0.75, 0.16, 'l'], [18.5, 21.2, 18.5, 23.7, 0.5, 0.5, 'r'],
  [2.7, 18.8, 6.7, 18.7, 0.5, 0.35, 'r'], [4.65, 19.0, 4.7, 25.2, 0.5, 0.5, 'r'], [8.4, 18.6, 8.4, 25.1, 0.55, 0.6, 'r'], [12.8, 19.0, 12.8, 25.0, 0.55, 0.7, 'r'], [12.8, 18.95, 14.1, 18.9, 0.5, 0.35, 'r'],
];
// the round stone bases: u, v, plinth's side (0.88 the best kept, f113), turn, how worn, seed. Eight are seen in f099; six is what the guides count
export const BASES = [[7.38, 16.65, 0.82, 0.06, 0.4, 3], [11.81, 16.71, 0.88, 0.02, 0.12, 5], [14.06, 16.56, 0.78, -0.2, 1, 7], [6.04, 13.02, 0.72, 0.1, 0.55, 11], [8.67, 8.5, 0.78, 0.0, 0.3, 13], [12.58, 8.36, 0.78, 0.05, 0.3, 17], [14.72, 12.65, 0.82, 0.12, 0.65, 19], [19.09, 7.3, 0.66, -0.35, 0.7, 23]];
export const WELL = [11.0, 12.74], LID = [[21.14, 16.12], [21.15, 15.3], [22.0, 15.35], [22.0, 16.15]], HOLE = [20.95, 15.75], FLAGS = [19.4, 6.7, 22.6, 9.2];
export const inMad = (u, v, m = 0) => { const s = v / 25.8; return u > lerp(0, -0.87, s) + m && u < lerp(27.95, 27.1, s) - m && v > m && v < 25.8 - m; };

// ---- the land as it is drawn round here: the 10 m triangles, 0.3 m under the true ground
const N = new Map(), node = (i, j) => { const k = i * 10007 + j + (STATE.complete ? 1e8 : 0); let v = N.get(k); if (v === undefined) N.set(k, v = groundY(i * 10, j * 10) - 0.3); return v; };
export const drawn = (x, z) => { const i = Math.floor(x / 10), j = Math.floor(z / 10), u = x / 10 - i, w = z / 10 - j; return u + w < 1 ? node(i, j) * (1 - u - w) + node(i + 1, j) * u + node(i, j + 1) * w : node(i + 1, j + 1) * (u + w - 1) + node(i, j + 1) * (1 - u) + node(i + 1, j) * (1 - w); };

// the height a thing stands on: the fine ground round the palace, else those triangles
export const landY = (x, z) => ([FINE, PPATCH[2]].some((B) => x > B[0] + 7.6 && x < B[1] - 7.6 && z > B[2] + 7.6 && z < B[3] - 7.6) ? groundY(x, z) : drawn(x, z));

// the floor and the earth heaped against the walls outside (u, v): [height, inside]
export function madGround(u, v) {
  const n = fbm(u * 0.35 + 5, v * 0.35, 3) - 0.5;
  if (inMad(u, v)) {
    // (earth and stones washed down to the walls' feet; a little hollow at the well)
    const e = Math.min(u, 27.5 - u, v, 25.8 - v), w = Math.hypot(u - WELL[0], v - WELL[1]), ne = ss(20.9, 23.3, u) * ss(9.4, 11, v) * (1 - ss(17.4, 18.6, v)) * 0.12;
    return [FLOOR + n * 0.12 + (fbm(u * 1.7, v * 1.7, 2) - 0.5) * 0.05 + 0.14 * (1 - ss(0.4, 1.5, e)) - 0.3 * (1 - ss(0.15, 0.55, w)) + ne + 0.95 * ss(23.0, 24.2, u) * ss(18.6, 20, v), true];
  }
  const s = v / 25.8, du = Math.max(lerp(0, -0.87, s) - u, u - lerp(27.95, 27.1, s), 0), dv = Math.max(-v, v - 25.8, 0), d = Math.hypot(du, dv), [x, z] = MAD.at(u, v), land = drawn(x, z);
  const lo = u < 0 ? OUTER[0].out : u > 27 ? OUTER[2].out : 0, k = v < 0 ? OUTER[1].out : v > 25.8 ? OUTER[3].out : null, rim = FLOOR + (k === null ? lo : du > 0 ? lerp(k, lo, du / (du + dv + 1e-6)) : k) - (v < 0 && u > 24 ? -0.5 * ss(24, 28, u) : 0);
  const reach = rim > land + 0.6 ? 7.5 : 3.5; return [lerp(rim + n * 0.25 * ss(0.3, 2, d), land - 0.3, ss(0.7, reach + n * 2, d)), false];
}

// ---- the block building: u from SW to NE (bearing 53.5), v to the SE, origin at the third SW block's S corner. Rectangles of b061 (13.6 of its enlarged pixels a metre)
// set on the satellite picture; tops over the ground from b087: h(u, v) with u, v from 0 to 1 over the rectangle
export const BLK = frame([481, -324.3], [Math.sin(53.5 * Math.PI / 180), -Math.cos(53.5 * Math.PI / 180)]);
const R = (x0, y0, x1, y1) => [(x0 - 232) / 13.6, (y0 - 1368) / 13.6, (x1 - 232) / 13.6, (y1 - 1368) / 13.6];
export const BLOCKS = [
  { id: 'w1', style: 'neat', parts: [{ r: R(262, 1160, 328, 1190), h: (u) => 1.12 + 0.75 * ss(0.35, 1, u) }, { r: R(230, 1182, 297, 1217), h: (u) => 1.34 + 0.3 * u, rib: 0 }] },
  { id: 'w2', style: 'mixed', parts: [{ r: R(230, 1236, 328, 1252), h: (u) => 1.3 + 0.1 * u, low: 1 }, { r: R(228, 1250, 328, 1286), h: (u, v) => 2.0 + 0.6 * ss(0.1, 0.5, u) - 0.25 * ss(0.6, 1, v), rib: 0.42 }] },
  { id: 'w3', style: 'poly', parts: [{ r: R(232, 1325, 328, 1368), h: (u) => 2.2 + 0.25 * ss(0, 0.6, u), rib: 0.55 }] },
  { id: 'w4', style: 'poly', parts: [{ r: R(268, 1395, 350, 1465), h: (u, v) => 2.25 - 0.9 * ss(0.45, 0.8, v) - 0.3 * u }, { r: R(233, 1393, 270, 1425), h: () => 2.2 }] },
  { id: 'e1', style: 'neat', parts: [{ r: R(383, 1160, 497, 1199), h: (u) => 0.92 + 0.12 * u }, { r: R(445, 1190, 515, 1217), h: () => 1.05 }] },
  { id: 'e2', style: 'neat', parts: [{ r: R(383, 1238, 513, 1282), h: (u) => 1.45 + 1.4 * ss(0.1, 0.95, u) }] },
  { id: 'e3', style: 'mixed', parts: [{ r: R(383, 1325, 512, 1380), h: (u) => 2.75 + 0.2 * ss(0, 0.8, u) }] },
  { id: 'e4', style: 'mixed', parts: [{ r: R(367, 1395, 512, 1467), h: (u, v) => 2.95 - 1.5 * ss(0.34, 0.4, v) * (1 - ss(0.48, 0.54, v)) - 0.5 * ss(0.8, 1, v) }] },
];
export const BLK_WHOLE = 3.6;   // how high they stand in 270: a little over their highest remains; the building's use and roof are not known

// ---- the postern: the first round tower E of the rampart's bend; a from E to W along the wall, b outwards (bearing 28), origin on the wall's middle line
export const POST = frame([594.5, -290.1], [-33, -17.5]), TOWER = { r: 4.7, half: 3.4 }, PDOOR = { w: 0.8, spring: 2.33, rise: 0.62, deep: 1.7 };
export const POST_Y = () => drawn(...POST.at(0, 3)) + 0.03;
export const towerTop = (a, b) => 3.75 + (fbm(a * 0.3 + 4, b * 0.3, 2) - 0.5) * 0.7 - 0.3 * ss(1.5, -2.5, b);

// ---- the dressed blocks lying about: x, z, length, depth, height, bearing of the length, tilt, seed (f278 by the temple, f249 NE of the iwan, b087 W of the block building)
const row = (x0, z0, x1, z1, L, seed) => { const l = Math.hypot(x1 - x0, z1 - z0), t = L.reduce((s, q) => s + q[0] + (q[3] ?? 0.12), 0), b = Math.atan2(x1 - x0, -(z1 - z0)); let u = 0; return L.map(([w, d, h, gap = 0.12, off = 0, turn = 0], i) => { const c = (u + w / 2) / t * l; u += w + gap; const s = Math.sin(b), k = -Math.cos(b); return [x0 + s * c - k * off, z0 + k * c + s * off, w, d, h, b + turn, 0, seed + i]; }); };
const G278 = [105, 474.6, -225], pol = (deg, d) => [G278[1] + Math.sin(deg * Math.PI / 180) * d, G278[2] - Math.cos(deg * Math.PI / 180) * d];
export const LAID = [
  // the hollow by the path N of the temple: long blocks and cubes laid side by side (f278: bearing and distance from its camera)
  ...[[106, 9.3, 1.25, 0.5, 0.35, 62], [110, 8.5, 1.25, 0.55, 0.4, 48], [114.5, 7.9, 1.3, 0.55, 0.42, 45], [119, 7.6, 1.4, 0.62, 0.62, 42], [113.5, 10.2, 0.95, 0.75, 0.7, 70], [119.5, 9.6, 0.7, 0.6, 0.55, 20], [121, 12.2, 1.7, 0.5, 0.45, 118], [122.5, 11.2, 1.7, 0.5, 0.45, 120], [126, 13.4, 1.2, 0.7, 0.6, 105], [131, 12.8, 1.1, 0.55, 0.45, 122], [130.5, 9.0, 2.2, 0.55, 0.62, 124], [128, 8.0, 0.85, 0.72, 0.66, 130], [125.5, 9.1, 0.65, 0.5, 0.6, 20], [134, 12.0, 1.2, 0.85, 0.5, 120], [127, 6.9, 0.8, 0.55, 0.35, 95], [136, 7.4, 0.8, 0.6, 0.6, 140], [138, 9.7, 1.3, 0.8, 0.45, 118], [139, 10.9, 1.1, 0.6, 0.4, 128], [135, 14.2, 1.0, 0.5, 0.4, 110], [131, 14.6, 0.9, 0.5, 0.35, 118], [118, 17.5, 0.9, 0.7, 0.6, 60], [121, 17.2, 0.8, 0.6, 0.35, 90], [122, 18.6, 0.6, 0.5, 0.35, 30], [94, 11.5, 1.0, 0.75, 0.78, 100]].map(([g, d, l, w, h, b], i) => [...pol(g, d), l, w, h, b * Math.PI / 180, (i * 7 % 11 - 5) * 0.03, 40 + i]),
  // the row along the path's edge beyond them
  ...row(488.8, -222.6, 489.9, -217.9, [[0.6, 0.6, 0.55], [0.85, 0.7, 0.72, 0.05], [0.7, 0.7, 0.75, 0.05], [0.6, 0.7, 0.95, 0.5], [0.85, 0.7, 0.6, 0.05], [0.6, 0.6, 0.6]], 80),
  // by the path NE of the mosaic iwan
  ...row(585.3, -207.6, 580.1, -211.6, [[1.0, 0.7, 0.62, 0.35], [0.85, 0.6, 0.6, 0.2, 0.5], [0.9, 0.8, 0.72, 0.15], [1.0, 0.75, 0.7, 0.05], [0.9, 0.8, 0.8, 0.25, 0.1, 0.2], [0.75, 0.6, 0.55, 0.3], [0.85, 0.6, 0.5, 0.1], [0.85, 0.75, 0.6]], 90), [583.8, -213.3, 1.15, 0.95, 0.72, 2.2, 0.14, 99],
  // the double row on the gravel W of the block building
  ...row(447.4, -333.2, 447.9, -321.6, [[0.95, 0.35, 0.74, 0.25, 0, 0.03], [0.8, 0.35, 0.76, 0.15, 0, -0.05], [0.85, 0.35, 0.82, 0.2], [1.3, 0.4, 0.86, 0.75], [0.72, 0.4, 0.68, 0.2, 0, 0.06], [0.7, 0.35, 0.6, 0.35], [0.9, 0.35, 0.68, 0.45], [1.3, 0.45, 0.84, 1.3], [0.7, 0.6, 0.66, 0.1, 0, 0.3]], 110),
  ...row(448.9, -334.2, 449.5, -321.0, [[1.2, 0.8, 0.95, 0.9], [1.0, 0.7, 0.9, 1.6], [1.0, 0.6, 0.8, 0.5], [1.0, 0.7, 0.95, 0.4], [0.9, 0.7, 0.98, 0.7], [0.8, 0.8, 0.9, 1.5], [1.15, 0.8, 0.84, 0.6], [1.0, 0.8, 0.95, 0.1]], 130),
];
// (the group read off one photo: whatever still overlaps is moved apart until a hand's breadth lies between)
{
  const box = ([x, z, l, w, , b]) => { const s = Math.sin(b), c = -Math.cos(b), h = l / 2 + 0.05, k = w / 2 + 0.05; return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([p, q]) => [x + s * h * p - c * k * q, z + c * h * p + s * k * q]); };
  const meet = (A, B) => { for (const P of [A, B]) for (const i of [0, 1]) { const nx = P[i + 1][0] - P[i][0], nz = P[i + 1][1] - P[i][1], d = (Q) => Q.map((p) => p[0] * nx + p[1] * nz), a = d(A), b = d(B); if (Math.max(...a) < Math.min(...b) || Math.max(...b) < Math.min(...a)) return false; } return true; };
  for (let n = 0; n < 160; n++) { let any = false; for (let i = 0; i < LAID.length; i++) for (let j = i + 1; j < LAID.length; j++) { const a = LAID[i], b = LAID[j], dx = b[0] - a[0], dz = b[1] - a[1], d = Math.hypot(dx, dz); if (d > 2.4 || !meet(box(a), box(b))) continue; any = true; const k = 0.03 / (d || 1); a[0] -= dx * k; a[1] -= dz * k; b[0] += dx * k; b[1] += dz * k; } if (!any) break; }
}
// clamp holes in the upper face (f027: three slots across the block's middle line)
export const CLAMPED = { 48: 3, 49: 2, 100: 0, 83: 2 };

// where nothing of the ruin field's random walls, plants and stones may stand (city.js, landscape.js)
export function taken(x, z, m = 0) {
  if (x < 380 || x > 612 || z < -352 || z > -186) return false;
  if (x > 408 - m && x < 455 + m && z > -346 - m && z < -317 + m) return true;   // (the gravel before the museum)
  const [u, v] = MAD.to(x, z); if (inMad(u, v, -1.2 - m)) return true;
  const [p, q] = BLK.to(x, z); if (p > -1.5 - m && p < 22 + m && q > -17 - m && q < 9 + m) return true;
  const [a, b] = POST.to(x, z); if (Math.abs(a) < 5.5 + m && b > -5 - m && b < 9 + m) return true;
  for (const s of LAID) if (Math.hypot(s[0] - x, s[1] - z) < 1.1 + m) return true; return false;
}
// the middles of the four places: when the eye is near one of them its stones and shadows are drawn
export const PLACES = [[410.5, -218.5], [485, -333], [595, -291], [484, -220], [582, -210], [448, -328]];
