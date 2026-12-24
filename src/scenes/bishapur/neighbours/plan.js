// What stands round the palace: the plan and measurements of the postern and the dressed (the madrasa: madrasa-plan.js)
// blocks laid out by the paths, for both states. Read off the satellite picture (corners, 6 cm a pixel after enlarging), the published site plan
// b061 (rooms) and the photos f099 and b087, whose cameras were solved on both (places/bishapur/NOTES.md#round-the-palace).
import { groundY, fbm, FINE, PPATCH } from '../site.js';
import { STATE } from '../outline.js';

import { frame, lerp, cl, ss, along } from './frame.js';
import { MAD, inMad, FLOOR, footAt, floorAt, outside, WELL, HEAP, DOOR } from './madrasa-plan.js';
export { lerp, cl, ss, along, MAD, FLOOR };

// ---- the land as it is drawn round here: the 10 m triangles, 0.3 m under the true ground
const N = new Map(), node = (i, j) => { const k = i * 10007 + j + (STATE.complete ? 1e8 : 0); let v = N.get(k); if (v === undefined) N.set(k, v = groundY(i * 10, j * 10) - 0.3); return v; };
export const drawn = (x, z) => { const i = Math.floor(x / 10), j = Math.floor(z / 10), u = x / 10 - i, w = z / 10 - j; return u + w < 1 ? node(i, j) * (1 - u - w) + node(i + 1, j) * u + node(i, j + 1) * w : node(i + 1, j + 1) * (u + w - 1) + node(i, j + 1) * (1 - u) + node(i + 1, j) * (1 - w); };

// the height a thing stands on: the fine ground round the palace, else those triangles
export const landY = (x, z) => ([FINE, PPATCH[2]].some((B) => x > B[0] + 7.6 && x < B[1] - 7.6 && z > B[2] + 7.6 && z < B[3] - 7.6) ? groundY(x, z) : drawn(x, z));

// the madrasa's floor and the earth round its walls (u, v): [height, inside]
export function madGround(u, v) {
  const n = fbm(u * 0.35 + 5, v * 0.35, 3) - 0.5;
  if (inMad(u, v, -0.35)) {
    // (earth and stones washed down to the walls' feet; a little hollow at the well)
    const e = Math.min(u - 0.76, 27.1 - u, v - 0.76, 25.02 - v), w = Math.hypot(u - WELL[0], v - WELL[1]);
    return [FLOOR + floorAt(u, v) + n * 0.1 + (fbm(u * 1.7, v * 1.7, 2) - 0.5) * 0.05 + 0.1 * (1 - ss(0, 1.1, e)) - 0.26 * (1 - ss(0.15, 0.6, w)), true];
  }
  if (v > 20 && v < 26.72 && u > DOOR.u0 - 0.2 && u < DOOR.u1 + 0.2) return [FLOOR - 0.12, true];   // (earth under the door's sill)
  const d = outside(u, v), [x, z] = MAD.at(u, v), land = drawn(x, z), hp = HEAP[3] * ss(HEAP[2] + 0.4, 0.4, Math.hypot(u - HEAP[0], (v - HEAP[1]) * 0.85)), rim = FLOOR + footAt(u, v) + hp;
  return [lerp(Math.max(rim, Math.min(land + 0.02, rim + 0.12)) + n * 0.16 * ss(0.3, 2, d), land - 0.3, ss(4, 8 + n, d)), false];
}

// ---- the triumphal arch (arch/): only its frame, for what must keep off it: u from SW to NE (bearing 53.5), v to the SE
export const BLK = frame([480.75, -324.05], [Math.sin(53.5 * Math.PI / 180), -Math.cos(53.5 * Math.PI / 180)]);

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
  // SE of the madrasa: the long row on the satellite picture (440.6, -200.5) to (443.6, -185.3), seen from the air on u-map-62-air; loose ones before the SE front (places to 2 m)
  ...row(440.6, -200.5, 443.6, -185.3, [[1.1, 0.6, 0.55, 0.1], [0.9, 0.55, 0.6, 0.05], [1.2, 0.6, 0.5, 0.25], [0.8, 0.6, 0.6, 0.05], [1.0, 0.7, 0.55, 0.05], [1.0, 0.6, 0.6, 0.2, 0.1], [0.9, 0.6, 0.5, 0.05], [1.3, 0.55, 0.55, 0.05], [0.8, 0.6, 0.65, 0.3], [1.0, 0.6, 0.55, 0.05, -0.08, 0.05], [1.1, 0.6, 0.6, 0.1], [0.9, 0.6, 0.5, 0.05], [1.0, 0.6, 0.55]], 160),
  ...[[11.4, 31.3, 1.05, 0.95, 0.8, 0.7], [10.6, 32.7, 1.15, 0.7, 0.42, 2.1], [6.5, 30.6, 1.0, 0.8, 0.62, 1.2], [6.0, 28.9, 0.95, 0.8, 0.7, 2.6], [3.9, 28.7, 0.8, 0.7, 0.5, 0.4], [16.4, 33.4, 1.2, 0.5, 0.4, 1.0], [21.4, 32.4, 0.9, 0.6, 0.5, 1.9], [25.4, 31.6, 1.1, 0.55, 0.35, 0.9]].map(([u, v, l, w, h, b], i) => [...MAD.at(u, v), l, w, h, b, (i * 5 % 7 - 3) * 0.03, 180 + i]),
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
  if (x < 380 || x > 612 || z < -352 || z > -172) return false;
  if (x > 408 - m && x < 455 + m && z > -346 - m && z < -317 + m) return true;   // (the gravel before the museum)
  const [u, v] = MAD.to(x, z); if (inMad(u, v, -1.8 - m) || (u > -3 && u < 31 && v > 20 && v < 53)) return true;   // (and the open ground before its SE front: u-nom-75-madrasa-se)
  const [p, q] = BLK.to(x, z); if (p > -9 - m && p < 28 + m && q > -22 - m && q < 17 + m) return true;
  const [a, b] = POST.to(x, z); if (Math.abs(a) < 5.5 + m && b > -5 - m && b < 9 + m) return true;
  for (const s of LAID) if (Math.hypot(s[0] - x, s[1] - z) < 1.1 + m) return true; return false;
}
// the middles of the four places: when the eye is near one of them its stones and shadows are drawn
export const PLACES = [[410.5, -218.5], [485, -333], [595, -291], [484, -220], [582, -210], [448, -328]];
