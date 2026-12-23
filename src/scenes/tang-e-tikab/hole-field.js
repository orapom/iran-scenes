// «سوراخ حلال حروم», the hole through the west jamb of the big mouth, in numbers: where it runs, how wide it is, the recess outside it, the grooves and pits beside its
// inner end, and the way of the eye through it. Read off cave.jpg and the frames hh-a to hh-j by the size of the person in them; its place by three photos
// (NOTES.md "Halal-Haram Hole"). Used by field.js (the solid), the bake, parts.js (walking) and halal-haram-hole.js (its mesh).
import { MOUTH } from './site.js';
import { vn3, smooth } from './noise.js';
export const holeXZ = (u, q) => [MOUTH.c[0] + u * MOUTH.u[0] + q * MOUTH.n[0], MOUTH.c[2] + u * MOUTH.u[1] + q * MOUTH.n[1]];
// the passage from the recess outside to the cave: [u along the mouth, y, q inward, half width, half height]; a body has to turn in it, for it bends and its slant changes
export const PASS = [[-18.7, 44.14, 4.40, 1.05, 0.52], [-17.9, 44.24, 4.78, 0.90, 0.48], [-17.1, 44.35, 5.10, 0.70, 0.40], [-16.3, 44.45, 5.29, 0.47, 0.28], [-15.5, 44.50, 5.39, 0.37, 0.21], [-14.9, 44.50, 5.45, 0.38, 0.21]];
// the hollow outside: a shallow scoop of paler rock under an overhang, running out into the slope below and to its sides: middle, half sizes along the face, up, down, depth
export const RECESS = { u: -18.7, q: 4.95, y: 45.15, r: [2.3, 1.55, 2.5], deep: 1.15, n: [0.6, 0.8] };
// what is worn into the wall beside the lens inside, in pixels of cave.jpg (1280 x 720; 3 mm each, the lens's middle at 690, 420): [x, y, x, y, half width and depth at the first end, at the second, metres]
const px = (x) => 5.40 + (x - 690) * 0.003, py = (y) => 44.5 - (y - 420) * 0.003;
const MARKS = [[606, 392, 520, 285, 0.10, 0.26, 0.15, 0.40], [520, 285, 432, 182, 0.15, 0.40, 0.17, 0.62], [478, 575, 522, 622, 0.036, 0.13, 0.03, 0.08], [735, 575, 830, 622, 0.036, 0.15, 0.03, 0.08], [690, 655, 762, 708, 0.036, 0.08, 0.045, 0.18], [545, 650, 552, 700, 0.045, 0.13, 0.035, 0.09],
  [250, 278, 306, 322, 0.034, 0.13, 0.034, 0.1], [330, 340, 354, 350, 0.034, 0.12, 0.03, 0.1], [158, 146, 215, 185, 0.03, 0.12, 0.03, 0.08], [92, 20, 160, 42, 0.036, 0.14, 0.03, 0.1], [112, 245, 160, 262, 0.05, 0.18, 0.05, 0.14], [372, 485, 384, 500, 0.045, 0.12, 0.04, 0.1], [62, 605, 108, 612, 0.05, 0.14, 0.04, 0.1],
  [1072, 430, 1092, 522, 0.035, 0.09, 0.035, 0.09], [1130, 495, 1152, 530, 0.035, 0.1, 0.03, 0.08], [703, 497, 706, 550, 0.03, 0.07, 0.03, 0.05], [400, 682, 500, 705, 0.036, 0.09, 0.034, 0.07], [905, 600, 960, 680, 0.13, 0.08, 0.13, 0.06], [600, 575, 660, 630, 0.05, 0.05, 0.05, 0.04], [820, 500, 870, 530, 0.05, 0.05, 0.04, 0.04], [1085, 205, 1090, 210, 0.08, 0.09, 0.07, 0.08], [490, 80, 505, 120, 0.05, 0.12, 0.04, 0.08]]
  .map((m) => [px(m[0]), py(m[1]), px(m[2]), py(m[3]), m[4], m[5], m[6], m[7]]);
const uq = (x, z) => { const dx = x - MOUTH.c[0], dz = z - MOUTH.c[2]; return [dx * MOUTH.u[0] + dz * MOUTH.u[1], dx * MOUTH.n[0] + dz * MOUTH.n[1]]; };
const N = { d: 0, s: 0, l: 0, y: 0, w: 1, h: 1 };
// nearest point of the passage's middle line in plan
function near(u, q) { let m = 1e9; for (let i = 0; i < PASS.length - 1; i++) { const a = PASS[i], b = PASS[i + 1], du = b[0] - a[0], dq = b[2] - a[2], t = Math.min(1, Math.max(0, ((u - a[0]) * du + (q - a[2]) * dq) / (du * du + dq * dq))), eu = u - a[0] - t * du, eq = q - a[2] - t * dq, e = Math.hypot(eu, eq); if (e < m) { m = e; const g = (k) => a[k] + (b[k] - a[k]) * t; N.d = e; N.l = (du * eq - dq * eu) >= 0 ? e : -e; N.s = i + t; N.y = g(1); N.w = g(3); N.h = g(4); } } return N; }
export const holeDist = (x, y, z) => { const [u, q] = uq(x, z), n = near(u, q); return Math.hypot(n.d, (y - n.y) * 0.95); };   // metres from the middle line
// the wall of the cave round the lens, one broad scooped face: u of its surface at a height and a depth
const plain = (y, q) => -15.36 + 0.42 * smooth(5.4, 7.2, q) - 0.10 * smooth(45.0, 46.8, y) + 0.10 * vn3(q * 0.75, y * 0.8, 4) + 0.045 * vn3(q * 1.9, y * 2.3, 9) + 0.10 * smooth(0.75, 0.1, Math.abs(y - 44.1 + 0.3 * (q - 5.4))) * smooth(1.3, 0.3, Math.abs(q - 5.45));
// its grain: ridges and hollows drawn out down to the right like the slots, scales broken off with a sharp edge, thumb-deep dents
const rough = (y, q) => { const a = 0.86 * (q - 5.4) - 0.5 * (y - 44.5), b = 0.5 * (q - 5.4) + 0.86 * (y - 44.5) + 0.05 * vn3(q * 2, y * 2, 21), s1 = vn3(a * 1.7, b * 2.6, 31), s2 = vn3(a * 4.2 + 7, b * 7.5, 37);
  return 0.045 * (0.35 - Math.abs(vn3(a * 1.6, b * 5.5, 13))) + 0.022 * vn3(a * 6, b * 11, 17) + 0.012 * vn3(q * 17, y * 17, 19) + 0.035 * smooth(0.06, 0.12, s1) + 0.018 * smooth(0.05, 0.12, s2) - 0.045 * smooth(0.36, 0.58, vn3(a * 4.4, b * 6, 23)); };
export function holeWall(y0_, q0_) { const y = y0_ + 0.028 * vn3(q0_ * 5, y0_ * 5, 1) + 0.012 * vn3(q0_ * 14, y0_ * 14, 6), q = q0_ + 0.028 * vn3(q0_ * 5, y0_ * 5, 11); let D = 0; for (const [q0, y0, q1, y1, w0, d0, w1, d1] of MARKS) { const dq = q1 - q0, dy = y1 - y0, t = Math.min(1, Math.max(0, ((q - q0) * dq + (y - y0) * dy) / (dq * dq + dy * dy))), e = Math.hypot(q - q0 - t * dq, y - y0 - t * dy), w = (w0 + (w1 - w0) * t) * (w0 > 0.09 ? 1 + 0.25 * vn3(q * 5, y * 5, 41) : 0.40 + 0.70 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.85))); if (e < w * 1.5) D = Math.max(D, (d0 + (d1 - d0) * t) * smooth(w * 1.5, w * 0.45, e)); } return plain(y, q) - D + rough(y, q); }
// how far inside the passage (< 0 in the rock)
export function holeAir(x, y, z) {
  const [u, q] = uq(x, z), n = near(u, q), l = n.l, W = plain(y, q), inn = smooth(-16.6, -15.6, u), sl = (-0.36 * inn - 0.12 * (1 - inn)) * l, dy = y - n.y - sl, sill = smooth(W - 0.40, W + 0.04, u);
  const lam = (u + 0.25 * l) / 0.13, saw = lam - Math.floor(lam), h = dy > 0 ? n.h * (1 - 0.22 * inn * Math.max(-1, Math.min(1, l / n.w))) + 0.030 * inn * (saw - 0.5) : n.h * (1 + 0.40 * sill), w = n.w * (1 + 0.10 * sill * (dy < 0 ? 1 : 0)), p = 2 + 0.5 * inn;
  return (1 - (Math.abs(l / w) ** p + Math.abs(dy / h) ** p) ** (1 / p)) * Math.min(w, h) + 0.020 * vn3(x * 3.1, y * 3.6, z * 3.1) + 0.010 * vn3(x * 8, y * 9, z * 8);
}
// the solid of the jamb with the hole in it, from the solid without: d > 0 in the rock, about metres
export function holeShape(d, x, y, z) {
  if (x < 4 || x > 17 || z < -33 || z > -16 || y < 42 || y > 48.6) return d; const [u, q] = uq(x, z);
  { const r = Math.hypot(y - 44.5, q - 5.4), k = smooth(3.3, 2.2, r) * smooth(-16.7, -16.0, u) * smooth(-11.6, -12.6, u) * smooth(0.05, 0.4, y - 42.62 - 0.42 * Math.max(0, q - 4.9)); if (k > 0) d += (Math.max(-2, Math.min(2, holeWall(y, q) - u)) - d) * k; }
  if (u < -16.2) { const R = RECESS, a = u - R.u, b = q - R.q, f = a * R.n[1] - b * R.n[0], v = y - R.y + 0.12 * f; const k = smooth(2.2, 1.5, a * R.n[0] + b * R.n[1]) * smooth(1, 0.12, Math.abs(f + 0.25 * vn3(y, 2, 7)) / R.r[0]) * (v > 0 ? smooth(1, 0.55, v / R.r[1]) : smooth(1, 0.05, -v / R.r[2])) * smooth(-16.2, -16.9, u); if (k > 0) d -= k * (R.deep + 0.16 * vn3(x * 1.1, y * 1.2, z * 1.1) + 0.07 * vn3(x * 2.9, y * 3.2, z * 2.9) + 0.16 * smooth(0.25, 0.5, vn3(x * 2.1 + 7, y * 2.4, z * 2.1))); }
  return Math.min(d, -holeAir(x, y, z));
}
// the way of a person through it, bent low: where the ground must lie for the eye (1.6 m over it) to run along the passage's middle [u, q, y, half width]
export const WAY = [[-20.6, 2.6, 42.3, 0.9], [-19.6, 3.6, 42.55, 0.8], [-18.7, 4.40, 42.62, 0.7], [-17.9, 4.78, 42.70, 0.6], [-17.1, 5.10, 42.79, 0.55], [-16.3, 5.29, 42.87, 0.55], [-15.5, 5.39, 42.91, 0.55], [-14.9, 5.45, 42.91, 0.6], [-14.0, 5.55, 42.92, 0.8], [-13.0, 5.6, 42.95, 0.9]];
export function holeWay(x, z) { if (x < 5 || x > 17 || z < -31 || z > -17) return; const [u, q] = uq(x, z); let m = 1e9, y, w; for (let i = 0; i < WAY.length - 1; i++) { const a = WAY[i], b = WAY[i + 1], du = b[0] - a[0], dq = b[1] - a[1], t = Math.min(1, Math.max(0, ((u - a[0]) * du + (q - a[1]) * dq) / (du * du + dq * dq))), e = Math.hypot(u - a[0] - t * du, q - a[1] - t * dq); if (e < m) { m = e; y = a[2] + (b[2] - a[2]) * t; w = a[3] + (b[3] - a[3]) * t; } } return m < w ? y : undefined; }
export const HOLE_IN = 2.15, HOLE_OUT = 2.45;   // the main mesh leaves out what is nearer than the first, the fine mesh reaches to the second
