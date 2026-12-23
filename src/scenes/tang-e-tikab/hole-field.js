// «سوراخ حلال حروم», the hole through the west jamb of the big mouth, in numbers: where it runs, how wide it is, the recess outside it, the grooves and pits beside its
// inner end, and the way of the eye through it. Read off cave.jpg and the frames hh-a to hh-j by the size of the person in them; its place by three photos
// (NOTES.md "Halal-Haram Hole"). Used by field.js (the solid), the bake, parts.js (walking) and halal-haram-hole.js (its mesh).
import { MOUTH } from './site.js';
import { vn3, smooth, worley } from './noise.js';
export const holeXZ = (u, q) => [MOUTH.c[0] + u * MOUTH.u[0] + q * MOUTH.n[0], MOUTH.c[2] + u * MOUTH.u[1] + q * MOUTH.n[1]];
// the passage from the recess outside to the cave: [u along the mouth, y, q inward, half width, half height]; a body has to turn in it, for it bends and its slant changes
export const PASS = [[-18.7, 44.04, 3.88, 0.84, 0.42], [-17.9, 44.17, 4.23, 0.82, 0.42], [-17.1, 44.31, 4.60, 0.66, 0.36], [-16.3, 44.43, 4.97, 0.50, 0.26], [-15.5, 44.49, 5.33, 0.39, 0.19], [-14.9, 44.50, 5.50, 0.39, 0.19]];
// the hollow outside: a shallow scoop of paler rock under an overhang, running out into the slope below and to its sides: middle, half sizes along the face, up, down, depth
export const RECESS = { u: -18.5, q: 4.7, y: 45.0, r: [1.9, 1.35, 2.3], deep: 1.0, n: [0.6, 0.8] };
// what is worn into the wall beside the lens inside, in pixels of cave.jpg (1280 x 720; 3 mm each, the lens's middle at 690, 420): [x, y, x, y, half width and depth at the first end, at the second, metres]
const px = (x) => 5.40 + (x - 690) * 0.003, py = (y) => 44.5 - (y - 420) * 0.003;
const MARKS = [[478, 572, 524, 622, 0.024, 0.15, 0.03, 0.10], [730, 572, 832, 624, 0.022, 0.16, 0.026, 0.10], [690, 655, 765, 710, 0.028, 0.10, 0.042, 0.20], [540, 650, 555, 698, 0.038, 0.14, 0.028, 0.08], [250, 278, 308, 322, 0.026, 0.15, 0.022, 0.1], [330, 338, 356, 352, 0.03, 0.12, 0.024, 0.1],
  [160, 145, 216, 184, 0.012, 0.11, 0.016, 0.08], [92, 18, 160, 42, 0.03, 0.16, 0.02, 0.1], [104, 238, 166, 264, 0.046, 0.20, 0.036, 0.15], [112, 194, 142, 207, 0.018, 0.10, 0.014, 0.06], [52, 290, 78, 302, 0.022, 0.10, 0.018, 0.08], [370, 480, 388, 505, 0.036, 0.11, 0.03, 0.08], [436, 455, 464, 464, 0.016, 0.07, 0.014, 0.05],
  [58, 602, 110, 612, 0.036, 0.15, 0.028, 0.1], [1072, 430, 1095, 522, 0.022, 0.09, 0.028, 0.08], [1130, 495, 1152, 532, 0.018, 0.09, 0.022, 0.07], [702, 490, 708, 548, 0.018, 0.08, 0.022, 0.05], [408, 676, 506, 706, 0.03, 0.10, 0.024, 0.06], [905, 590, 940, 690, 0.10, 0.09, 0.13, 0.05], [610, 560, 642, 612, 0.034, 0.06, 0.03, 0.04],
  [492, 505, 478, 580, 0.05, 0.06, 0.04, 0.05], [850, 505, 892, 530, 0.03, 0.06, 0.03, 0.04], [1088, 192, 1094, 218, 0.06, 0.10, 0.05, 0.07], [480, 20, 502, 112, 0.03, 0.12, 0.05, 0.10], [1050, 332, 1130, 268, 0.02, 0.05, 0.03, 0.04], [1185, 440, 1282, 492, 0.014, 0.07, 0.018, 0.05], [1120, 598, 1128, 720, 0.03, 0.07, 0.03, 0.05], [640, 512, 690, 566, 0.022, 0.05, 0.026, 0.04], [900, 405, 985, 410, 0.016, 0.06, 0.014, 0.04], [265, 610, 300, 660, 0.05, 0.07, 0.06, 0.05]]
  .map((m) => [px(m[0]), py(m[1]), px(m[2]), py(m[3]), m[4], m[5], m[6], m[7]]);
const uq = (x, z) => { const dx = x - MOUTH.c[0], dz = z - MOUTH.c[2]; return [dx * MOUTH.u[0] + dz * MOUTH.u[1], dx * MOUTH.n[0] + dz * MOUTH.n[1]]; };
const N = { d: 0, s: 0, l: 0, y: 0, w: 1, h: 1 };
// nearest point of the passage's middle line in plan
function near(u, q) { let m = 1e9; for (let i = 0; i < PASS.length - 1; i++) { const a = PASS[i], b = PASS[i + 1], du = b[0] - a[0], dq = b[2] - a[2], t = Math.min(1, Math.max(0, ((u - a[0]) * du + (q - a[2]) * dq) / (du * du + dq * dq))), eu = u - a[0] - t * du, eq = q - a[2] - t * dq, e = Math.hypot(eu, eq); if (e < m) { m = e; const g = (k) => a[k] + (b[k] - a[k]) * t; N.d = e; N.l = (du * eq - dq * eu) >= 0 ? e : -e; N.s = i + t; N.y = g(1); N.w = g(3); N.h = g(4); } } return N; }
export const holeDist = (x, y, z) => { const [u, q] = uq(x, z), n = near(u, q); return Math.hypot(n.d, (y - n.y) * 0.95); };   // metres from the middle line
// the wall of the cave round the lens, one broad scooped face: u of its surface at a height and a depth
const plain = (y, q) => -15.36 + 0.42 * smooth(5.4, 7.2, q) - 0.10 * smooth(45.0, 46.8, y) + 0.10 * vn3(q * 0.75, y * 0.8, 4) + 0.045 * vn3(q * 1.9, y * 2.3, 9) + 0.10 * smooth(0.75, 0.1, Math.abs(y - 44.1 + 0.3 * (q - 5.4))) * smooth(1.3, 0.3, Math.abs(q - 5.45));
// flakes: tilted planes that meet in small steps, drawn out along the bedding (down to the right)
const plate = (a, b, salt) => { const c = worley(a, b, 0.5, salt), t = c.id * 6.283; return (c.id2 - 0.5) * 0.7 + 0.9 * (c.dx * Math.cos(t) + c.dy * Math.sin(t)); };
const rough = (y, q) => { const wa = 0.05 * vn3(q * 4, y * 4, 21), a = 0.82 * (q - 5.4) - 0.57 * (y - 44.5) + wa, b = 0.57 * (q - 5.4) + 0.82 * (y - 44.5) + 0.05 * vn3(q * 3, y * 3, 22), bl = 0.45 + 0.55 * smooth(0.35, -0.5, y - 44.5 + 0.5 * (q - 5.4));
  return bl * (0.095 * plate(a / 0.52, b / 0.22, 31) + 0.045 * plate(a / 0.19, b / 0.10, 37) + 0.05 * plate(b / 0.9 + 3, a / 0.6, 39)) + 0.035 * vn3(a * 1.9, b * 4.2, 13) + 0.014 * vn3(a * 8, b * 15, 17) + 0.010 * vn3(q * 19, y * 19, 19); };
// the hollow that begins up on the left and runs into the lens's left corner (cave.jpg): steep and sharp on its upper right side, where it is undercut, running out softly down to the left:
// [q, y, half width, depth], from the lens up
const GROOVE = [[590, 396, 0.13, 0.50], [545, 335, 0.18, 0.42], [505, 278, 0.22, 0.30], [455, 225, 0.21, 0.36], [412, 180, 0.16, 0.46]].map((g) => [px(g[0]), py(g[1]), g[2], g[3]]);
function groove(y, q) {
  let m = 9, D = 0; for (let i = 0; i < GROOVE.length - 1; i++) { const a = GROOVE[i], b = GROOVE[i + 1], dq = b[0] - a[0], dy = b[1] - a[1], L2 = dq * dq + dy * dy, t0 = ((q - a[0]) * dq + (y - a[1]) * dy) / L2, t = Math.min(1, Math.max(0, t0)), e = Math.hypot(q - a[0] - t * dq, y - a[1] - t * dy); if (e >= m) continue; m = e;
    const side = ((q - a[0]) * dy - (y - a[1]) * dq) >= 0 ? 1 : -1, w = (a[2] + (b[2] - a[2]) * t) * (1 + 0.45 * vn3(q * 6, y * 6, 51) + 0.22 * vn3(q * 15, y * 15, 52)), r = side * e / w; D = (a[3] + (b[3] - a[3]) * t) * (r > 0 ? smooth(1.05, 0.62, r) : smooth(-1.75, 0.35, r)); }
  return D > 0 ? D * (1 + 0.30 * vn3(q * 7, y * 8, 53) + 0.16 * vn3(q * 17, y * 19, 54)) : 0;
}
export function holeWall(y0_, q0_) { const y = y0_ + 0.028 * vn3(q0_ * 5, y0_ * 5, 1) + 0.012 * vn3(q0_ * 14, y0_ * 14, 6), q = q0_ + 0.028 * vn3(q0_ * 5, y0_ * 5, 11); let D = groove(y, q); for (const [q0, y0, q1, y1, w0, d0, w1, d1] of MARKS) { const dq = q1 - q0, dy = y1 - y0, t = Math.min(1, Math.max(0, ((q - q0) * dq + (y - y0) * dy) / (dq * dq + dy * dy))), e = Math.hypot(q - q0 - t * dq, y - y0 - t * dy), w = (w0 + (w1 - w0) * t) * (0.38 + 0.52 * Math.sin(Math.PI * Math.min(1, 0.1 + t * 0.85)) + 0.42 * vn3(q * 11, y * 11, 41)); if (e < w * 1.6) D = Math.max(D, (d0 + (d1 - d0) * t) * smooth(w * 1.5, w * 0.55, e)); } return plain(y, q) - D + rough(y, q); }
// the passage's cross-section at its two ends, upper and lower edge: [across / half width (+ to the right seen from the cave), metres over the middle]. Inside the pointed eye of cave.jpg,
// lying flat, its lower right end drawn out; outside a broken hollow, highest on the left, under a lip that slants down to the right, a ledge at half height on the right (hh-c)
const UP_IN = [[-1, 0], [-0.94, 0.165], [-0.55, 0.165], [-0.1, 0.13], [0.25, 0.09], [0.6, 0.03], [0.85, -0.05], [1, -0.115]], LO_IN = [[-1, -0.01], [-0.75, -0.065], [-0.35, -0.145], [0, -0.18], [0.4, -0.205], [0.75, -0.195], [0.92, -0.16], [1, -0.115]],
  UP_OUT = [[-1, -0.1], [-0.75, 0.10], [-0.3, 0.24], [0.1, 0.36], [0.35, 0.47], [0.55, 0.33], [0.85, 0.12], [1, -0.1]], LO_OUT = [[-1, -0.1], [-0.6, -0.17], [-0.3, -0.24], [-0.12, -0.40], [0.3, -0.44], [0.7, -0.40], [0.9, -0.25], [1, -0.1]];
const line = (L, x) => { if (x <= -1) return L[0][1]; for (let i = 1; i < L.length; i++) if (x <= L[i][0]) { const a = L[i - 1], b = L[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return L[L.length - 1][1]; };
// how far inside the passage (< 0 in the rock)
export function holeAir(x, y, z) {
  const [u, q] = uq(x, z), n = near(u, q), l = n.l, inn = smooth(-17.3, -15.9, u), r = l / n.w, dy = y - n.y, s = plain(y, q) - u, ragged = 1 - inn;
  let top = line(UP_OUT, r) * ragged + line(UP_IN, r) * inn, low = line(LO_OUT, r) * ragged + line(LO_IN, r) * inn;
  if (inn > 0.5) {
    top += 0.080 - 0.021 * Math.min(4, Math.max(0, Math.floor((s + 0.16 * l + 0.03 * vn3(l * 5, 1, 61)) / 0.062 + 1)));   // four thin layers, each a little lower than the one before it
    const R = 0.17 + 0.09 * vn3(l * 4, 2, 62); if (s < R) low -= R - Math.sqrt(Math.max(0, R * R - (R - Math.max(0, s)) ** 2));                                          // the lower lip: rounded, by all who crept over it
  }
  top += 0.02 * vn3(l * 7, u * 5, 63) + ragged * (0.07 * vn3(x * 3.4, y, z * 3.4) + 0.045 * vn3(x * 8, y * 3, z * 8)); low += 0.012 * vn3(l * 9, u * 7, 64) + ragged * (0.08 * vn3(x * 3.1 + 5, y, z * 3.1) + 0.04 * vn3(x * 7, y * 3, z * 7));
  return Math.min((top - dy) * 0.85, (dy - low) * 0.85, n.w - Math.abs(l) + 0.02) + 0.010 * vn3(x * 8, y * 9, z * 8);
}
// the recess is broken, not scooped: plates that slant with the lip, small holes, and below the hollow ledges to kneel on (hh-b, hh-c)
function outRough(f, y) {
  const a = 0.93 * f + 0.36 * y, b = -0.36 * f + 0.93 * y, w = 0.12 * vn3(f * 2.2, y * 2.2, 71), c = worley(f / 0.17, y / 0.15, 0.5, 73), e = c.dx * c.dx + c.dy * c.dy, low = smooth(43.75, 43.45, y + 0.12 * vn3(f * 1.7, 0, 74)), t = (y + 0.10 * vn3(f * 2.3, 3, 75) + 0.10 * f) / 0.36, k = t - Math.floor(t);
  return 0.17 * plate(a / 0.55 + w, b / 0.30, 76) + 0.07 * plate(a / 0.2 + w, b / 0.13, 77) + 0.03 * vn3(f * 11, y * 13, 78) + (c.id > 0.72 ? 0.09 * smooth(0.10, 0.02, e) : 0) + low * 0.30 * (smooth(0, 0.12, k) * (1 - k) - 0.35);
}
// the solid of the jamb with the hole in it, from the solid without: d > 0 in the rock, about metres
export function holeShape(d, x, y, z) {
  if (x < 4 || x > 17 || z < -33 || z > -16 || y < 42 || y > 48.6) return d; const [u, q] = uq(x, z);
  { const r = Math.hypot(y - 44.5, q - 5.4), k = smooth(3.3, 2.2, r) * smooth(-16.7, -16.0, u) * smooth(-11.6, -12.6, u) * smooth(0.05, 0.4, y - 42.62 - 0.42 * Math.max(0, q - 4.9)); if (k > 0) d += (Math.max(-2, Math.min(2, holeWall(y, q) - u)) - d) * k; }
  if (u < -16.2) { const R = RECESS, a = u - R.u, b = q - R.q, f = a * R.n[1] - b * R.n[0], v = y - R.y + 0.12 * f; const k = smooth(2.2, 1.5, a * R.n[0] + b * R.n[1]) * smooth(1, 0.12, Math.abs(f + 0.25 * vn3(y, 2, 7)) / R.r[0]) * (v > 0 ? smooth(1, 0.55, v / R.r[1]) : smooth(1, 0.05, -v / R.r[2])) * smooth(-16.2, -16.9, u); if (k > 0) d -= k * (R.deep + 0.16 * vn3(x * 1.1, y * 1.2, z * 1.1) + 0.07 * vn3(x * 2.9, y * 3.2, z * 2.9) + 0.16 * smooth(0.25, 0.5, vn3(x * 2.1 + 7, y * 2.4, z * 2.1)) + outRough(a * R.n[1] - b * R.n[0], y)); }
  return Math.min(d, -holeAir(x, y, z));
}
// the way of a person through it, bent low: where the ground must lie for the eye (1.6 m over it) to run along the passage's middle [u, q, y, half width]
export const WAY = [[-20.6, 2.2, 42.3, 0.9], [-19.6, 3.2, 42.45, 0.8], [-18.7, 3.88, 42.50, 0.7], [-17.9, 4.23, 42.62, 0.6], [-17.1, 4.60, 42.75, 0.55], [-16.3, 4.97, 42.84, 0.55], [-15.5, 5.33, 42.89, 0.55], [-14.9, 5.50, 42.90, 0.6], [-14.0, 5.7, 42.92, 0.8], [-13.0, 5.95, 42.95, 0.9]];
export function holeWay(x, z) { if (x < 5 || x > 17 || z < -31 || z > -17) return; const [u, q] = uq(x, z); let m = 1e9, y, w; for (let i = 0; i < WAY.length - 1; i++) { const a = WAY[i], b = WAY[i + 1], du = b[0] - a[0], dq = b[1] - a[1], t = Math.min(1, Math.max(0, ((u - a[0]) * du + (q - a[1]) * dq) / (du * du + dq * dq))), e = Math.hypot(u - a[0] - t * du, q - a[1] - t * dq); if (e < m) { m = e; y = a[2] + (b[2] - a[2]) * t; w = a[3] + (b[3] - a[3]) * t; } } return m < w ? y : undefined; }
export const HOLE_IN = 2.15, HOLE_OUT = 2.45;   // the main mesh leaves out what is nearer than the first, the fine mesh reaches to the second
