// The king's statue between the votive columns (complete state): a distance field sculpted from the description of the one
// surviving round statue of Shapur I, the colossus in his cave 6 km off (NOTES.md, "The king's statue"), meshed by surface
// nets, simplified and written as a small GLB for convert.mjs. CONJECTURE: nothing of this statue was found; only its
// pedestal is. Metres, y up, the figure faces +z, its own left is +x. 2.5 m to the crown's rim as 6.7 m is in the cave, 3.0 m with the globe.
//   node gen-statue.mjs <out.glb> [triangles] && node convert.mjs <out.glb> statue-mesh.js
import { writeFileSync } from 'node:fs';
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js';

const { min, max, abs, hypot, sin, cos, PI, floor, sqrt, exp, atan2 } = Math;
const clamp = (v, a, b) => max(a, min(b, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hash = (x, y, z) => { let h = (x * 374761393 + y * 668265263 + z * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
const vn = (x, y, z) => { const i = floor(x), j = floor(y), k = floor(z), u = ss(0, 1, x - i), v = ss(0, 1, y - j), w = ss(0, 1, z - k), c = (a, b, e) => hash(i + a, j + b, k + e); return mix(mix(mix(c(0, 0, 0), c(1, 0, 0), u), mix(c(0, 1, 0), c(1, 1, 0), u), v), mix(mix(c(0, 0, 1), c(1, 0, 1), u), mix(c(0, 1, 1), c(1, 1, 1), u), v), w); };

// ---- the shapes, in order: [box, distance, blend radius, cut]
const S = [];
const put = (lo, hi, f, k = 0.01, cut = false) => S.push({ lo: lo.map((v) => v - 0.03 - k), hi: hi.map((v) => v + 0.03 + k), f, k, cut });
const ell = (c, r, k, o = {}) => { const m = max(...r); put(c.map((v) => v - m), c.map((v) => v + m), (x, y, z) => { let a = x - c[0], b = y - c[1], e = z - c[2]; if (o.rz) { const q = cos(o.rz), s = sin(o.rz); [a, b] = [q * a + s * b, q * b - s * a]; } if (o.rx) { const q = cos(o.rx), s = sin(o.rx); [b, e] = [q * b + s * e, q * e - s * b]; } const k0 = hypot(a / r[0], b / r[1], e / r[2]), k1 = hypot(a / r[0] ** 2, b / r[1] ** 2, e / r[2] ** 2); return (k0 < 1e-5 ? -min(...r) : k0 * (k0 - 1) / k1) + (o.d ? o.d(x, y, z) : 0); }, k, o.cut); };
// a swept round shape through points [x, y, z, r], straight between them; d: relief(x, y, z, t along)
const tube = (P, k, o = {}) => { const R = max(...P.map((p) => p[3])), I = [0, 1, 2]; put(I.map((a) => min(...P.map((p) => p[a])) - R), I.map((a) => max(...P.map((p) => p[a])) + R), (x, y, z) => { let b = 9; for (let i = 0; i < P.length - 1; i++) { const p = P[i], q = P[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], t = clamp(((x - p[0]) * dx + (y - p[1]) * dy + (z - p[2]) * dz) / (dx * dx + dy * dy + dz * dz), 0, 1), d = hypot(x - p[0] - t * dx, y - p[1] - t * dy, z - p[2] - t * dz) - mix(p[3], q[3], t) + (o.d ? o.d(x, y, z, (i + t) / (P.length - 1)) : 0); if (d < b) b = d; } return b; }, k, o.cut); };
const curve = (P, n) => { const o = [], m = P.length, at = (i) => (i < 0 ? P[0].map((v, a) => 2 * v - P[1][a]) : i >= m ? P[m - 1].map((v, a) => 2 * v - P[m - 2][a]) : P[i]); for (let j = 0; j <= n; j++) { const s = j / n * (m - 1), i = min(m - 2, floor(s)), t = s - i, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; o.push(b.map((_, q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3))); } return o; };
// a rounded box, turned about x then z then y
const box = (c, h, k, o = {}) => { const m = hypot(...h), r = o.r ?? 0.006, [cx, sx, cz, sz, cy, sy] = [cos(o.rx || 0), sin(o.rx || 0), cos(o.rz || 0), sin(o.rz || 0), cos(o.ry || 0), sin(o.ry || 0)]; put(c.map((v) => v - m), c.map((v) => v + m), (x, y, z) => { let a = x - c[0], b = y - c[1], e = z - c[2]; [a, e] = [cy * a - sy * e, sy * a + cy * e]; [a, b] = [cz * a + sz * b, cz * b - sz * a]; [b, e] = [cx * b + sx * e, cx * e - sx * b]; const p = abs(a) - h[0] + r, q = abs(b) - h[1] + r, s = abs(e) - h[2] + r; return hypot(max(p, 0), max(q, 0), max(s, 0)) + min(max(p, q, s), 0) - r + (o.d ? o.d(a, b, e) : 0); }, k, o.cut); };
// a body of level ellipses: rows [y, half width, half depth, centre x, centre z]; d: relief(angle, y)
const loft = (R, k, d) => { const y0 = R[0][0], y1 = R[R.length - 1][0], W = max(...R.map((r) => r[1] + abs(r[3] || 0))), D = max(...R.map((r) => r[2] + abs(r[4] || 0))); put([-W, y0, -D], [W, y1, D], (x, y, z) => { const v = clamp(y, y0, y1); let i = 0; while (i < R.length - 2 && v > R[i + 1][0]) i++; const p = R[i], q = R[i + 1], t = ss(0, 1, (v - p[0]) / (q[0] - p[0])) * 0.5 + (v - p[0]) / (q[0] - p[0]) * 0.5, a = mix(p[1], q[1], t), b = mix(p[2], q[2], t), X = x - mix(p[3] || 0, q[3] || 0, t), Z = z - mix(p[4] || 0, q[4] || 0, t), k0 = hypot(X / a, Z / b), k1 = hypot(X / a / a, Z / b / b); const e = (k0 < 1e-4 ? -min(a, b) : k0 * (k0 - 1) / k1) + (d ? d(atan2(X / a, Z / b), y) : 0); return max(e, y0 - y, y - y1); }, k); };

// ---- plinth, shoes with their long laces, the fluted trousers that reach the ground
box([0, 0.04, 0.03], [0.47, 0.05, 0.4], 0.004, { r: 0.012 });
for (const s of [-1, 1]) {
  const fx = s * 0.175, fz = s > 0 ? 0.075 : 0.02;   // the left foot a little ahead
  tube([[fx, 0.14, fz, 0.075], [fx + s * 0.022, 0.13, fz + 0.14, 0.064], [fx + s * 0.035, 0.12, fz + 0.24, 0.058]], 0.012);
  for (const q of [-1, 1]) tube(curve([[fx + q * 0.01, 0.198, fz + 0.13, 0.014], [fx + q * 0.055, 0.175, fz + 0.15, 0.016], [fx + q * 0.092, 0.105, fz + 0.18, 0.016], [fx + q * 0.082, 0.098, fz + 0.24, 0.016], [fx + q * 0.108, 0.096, fz + 0.29, 0.015]], 14), 0.004);
  tube([[s * 0.115, 1.0, -0.005, 0.135], [s * 0.145, 0.62, 0.015, 0.128], [fx, 0.3, fz - 0.03, 0.122], [fx, 0.13, fz - 0.03, 0.138]], 0.015, { d: (x, y, z) => { const a = atan2(x - s * 0.15, z), w = 0.35 * sin(y * 5 + s) + 0.8 * vn(y * 3, s * 7, 1); return -0.021 * (1 - abs(cos(a * 5.5 + w)) ** 0.7) - 0.009 * sin(a * 3 - y * 4) * ss(0.7, 0.2, y); } });
}
// ---- the tunic: thin cloth close on the body, the skirt flaring over the thighs, its hem dipping at the sides
const flame = (a, y) => { const w = 1.5 * vn(a * 1.3 + 4, y * 5, 3), r = abs(sin(a * 6.5 + w * 2.4 + sin(y * 9) * 0.5)), q = abs(sin(a * 11 - w * 3 + y * 6)); return -0.016 * (1 - r) ** 1.5 - 0.009 * (1 - q) * vn(a * 3, y * 11, 8); };
loft([[0.8, 0.325, 0.24, 0, 0.005], [0.95, 0.3, 0.225], [1.1, 0.268, 0.2], [1.22, 0.238, 0.175], [1.31, 0.214, 0.155]], 0.012, (a, y) => { const o = ss(1.28, 0.85, y), w = vn(a * 2 + 9, y * 3, 5); return -0.036 * o * (1 - abs(cos(a * 5 + w * 2)) ** 0.7) - 0.009 * o * sin(a * 13 + w * 3) + max(0, 0.835 + 0.035 * cos(a * 2) + 0.012 * sin(a * 9) - y) * 0.8; });
loft([[1.27, 0.213, 0.153], [1.4, 0.228, 0.158, 0, 0.004], [1.55, 0.262, 0.172, 0, 0.012], [1.68, 0.292, 0.176, 0, 0.012], [1.79, 0.285, 0.152], [1.87, 0.2, 0.115], [1.92, 0.1, 0.09]], 0.03, flame);
for (const s of [-1, 1]) { ell([s * 0.115, 1.66, 0.105], [0.135, 0.095, 0.075], 0.04, { d: (x, y) => flame(x * 4, y) }); ell([s * 0.325, 1.765, 0], [0.115, 0.115, 0.105], 0.05); ell([s * 0.1, 1.64, -0.12], [0.13, 0.17, 0.05], 0.05); }
// the belt with its round clasp and knotted ends, the loose sword belt over the hips
const band = (r, y0, tilt, h, th) => { const [a, b] = r; put([-a - 0.03, y0 - h - abs(tilt) * a, -b - 0.03], [a + 0.03, y0 + h + abs(tilt) * a, b + 0.03], (x, y, z) => { const k0 = hypot(x / a, z / b), k1 = hypot(x / a / a, z / b / b), e = k0 < 0.1 ? -0.1 : k0 * (k0 - 1) / k1, v = y - y0 - tilt * x; return hypot(max(abs(e) - th, 0), max(abs(v) - h, 0)) + min(max(abs(e) - th, abs(v) - h), 0) - 0.004; }, 0.003); };
band([0.224, 0.166], 1.315, 0, 0.022, 0.012); band([0.278, 0.212], 1.115, -0.13, 0.018, 0.012);
ell([0, 1.315, 0.178], [0.038, 0.034, 0.018], 0.003); for (const q of [-1, 1]) tube(curve([[q * 0.02, 1.3, 0.182, 0.011], [q * 0.045, 1.2, 0.2, 0.013], [q * 0.035, 1.08, 0.225, 0.015], [q * 0.06, 0.98, 0.238, 0.017]], 10), 0.004);
// ---- arms: the right hand on the hip, the left on the sword's hilt; thin sleeves gathered in cross folds
const sleeve = (x, y, z, t) => -0.013 * (1 - abs(sin(t * 19 + 1.6 * sin(atan2(z, x) * 2)))) * ss(0, 0.12, t) * ss(1, 0.9, t);
tube(curve([[-0.34, 1.785, -0.005, 0.098], [-0.455, 1.62, -0.03, 0.084], [-0.545, 1.465, -0.03, 0.068], [-0.45, 1.375, 0.055, 0.058], [-0.325, 1.325, 0.13, 0.046]], 14), 0.03, { d: sleeve });
tube(curve([[0.34, 1.785, -0.005, 0.098], [0.45, 1.62, -0.03, 0.084], [0.53, 1.47, -0.01, 0.068], [0.47, 1.38, 0.1, 0.057], [0.375, 1.345, 0.205, 0.045]], 14), 0.03, { d: sleeve });
ell([-0.262, 1.3, 0.155], [0.062, 0.05, 0.036], 0.012, { rz: 0.3 }); for (let i = 0; i < 4; i++) tube([[-0.255, 1.328 - i * 0.022, 0.182, 0.0135], [-0.205, 1.32 - i * 0.022, 0.185, 0.0125], [-0.165, 1.316 - i * 0.022, 0.176, 0.011]], 0.003); tube([[-0.28, 1.335, 0.16, 0.015], [-0.235, 1.372, 0.165, 0.012]], 0.005);
for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI; ell([-0.33 + 0.02 * cos(a), 1.325 + 0.05 * sin(a), 0.128 + 0.046 * cos(a)], [0.012, 0.012, 0.012], 0.003); }   // the armlet of pearls on the right wrist
// the sword: a long straight blade in its scabbard at the left hip, the hand closed on the hilt
tube([[0.325, 1.42, 0.262, 0.022], [0.33, 1.4, 0.262, 0.016], [0.345, 1.275, 0.258, 0.016]], 0.003); box([0.348, 1.262, 0.258], [0.055, 0.012, 0.02], 0.003, { rz: 0.11 });
box([0.392, 0.835, 0.25], [0.033, 0.42, 0.016], 0.003, { rz: 0.105, r: 0.012, d: (a) => -0.004 * ss(0.012, 0.004, abs(a)) }); box([0.366, 1.07, 0.253], [0.04, 0.02, 0.022], 0.003, { rz: 0.105 });
ell([0.355, 1.345, 0.245], [0.042, 0.047, 0.034], 0.01); for (let i = 0; i < 4; i++) tube([[0.37, 1.375 - i * 0.021, 0.272, 0.0125], [0.338, 1.376 - i * 0.021, 0.287, 0.013], [0.308, 1.373 - i * 0.021, 0.27, 0.011]], 0.003);
// ---- neck, necklace of large pearls, head
tube([[0, 1.84, -0.01, 0.1], [0, 1.95, 0, 0.083], [0, 2.04, 0, 0.082]], 0.03);
for (let i = 0; i < 26; i++) { const a = i / 26 * 2 * PI; ell([0.135 * sin(a), 1.898 - 0.034 * cos(a), 0.012 + 0.13 * cos(a)], [0.0185, 0.0185, 0.0185], 0.002); }
ell([0, 2.15, -0.005], [0.105, 0.135, 0.12], 0.02); ell([0, 2.075, 0.03], [0.09, 0.105, 0.09], 0.03);
for (const s of [-1, 1]) {
  ell([s * 0.054, 2.105, 0.085], [0.036, 0.028, 0.03], 0.02);                      // cheekbone
  ell([s * 0.043, 2.157, 0.122], [0.029, 0.017, 0.024], 0.012, { cut: true });     // eye socket
  ell([s * 0.043, 2.154, 0.1], [0.022, 0.0155, 0.0155], 0.003);                     // eyeball
  tube(curve([[s * 0.019, 2.152, 0.112, 0.0045], [s * 0.042, 2.171, 0.1165, 0.0055], [s * 0.067, 2.154, 0.099, 0.0035]], 8), 0.002);   // lids
  tube(curve([[s * 0.02, 2.15, 0.112, 0.004], [s * 0.043, 2.139, 0.113, 0.005], [s * 0.065, 2.152, 0.099, 0.004]], 8), 0.002);
  tube(curve([[s * 0.014, 2.18, 0.12, 0.008], [s * 0.045, 2.193, 0.115, 0.0085], [s * 0.078, 2.177, 0.09, 0.006]], 8), 0.007);         // brow
  ell([s * 0.0155, 2.092, 0.128], [0.0115, 0.01, 0.012], 0.006);                   // nostril
  tube(curve([[0, 2.071, 0.129, 0.0085], [s * 0.028, 2.066, 0.122, 0.009], [s * 0.055, 2.057, 0.104, 0.0065], [s * 0.07, 2.066, 0.092, 0.0035]], 10), 0.003);   // moustache
  ell([s * 0.107, 2.12, 0.006], [0.014, 0.034, 0.022], 0.006); ell([s * 0.116, 2.073, 0.014], [0.0165, 0.019, 0.0165], 0.002);         // ear and its big pearl
}
tube([[0, 2.178, 0.118, 0.0115], [0, 2.13, 0.135, 0.0135], [0, 2.098, 0.142, 0.016]], 0.012);   // nose
tube([[-0.02, 2.048, 0.117, 0.0065], [0, 2.047, 0.122, 0.0085], [0.02, 2.048, 0.117, 0.0065]], 0.003);   // under lip
// the short full beard in small curls along the jaw
ell([0, 2.018, 0.062], [0.082, 0.058, 0.062], 0.012, { d: (x, y, z) => -0.006 * abs(sin(atan2(x, z) * 15 + sin(y * 160) * 0.7) * sin(y * 120)) }); ell([0, 1.972, 0.082], [0.036, 0.034, 0.034], 0.02, { d: (x, y) => -0.004 * abs(sin(x * 170 + sin(y * 130))) });
for (const s of [-1, 1]) ell([s * 0.082, 2.06, 0.04], [0.026, 0.05, 0.045], 0.012, { d: (x, y, z) => -0.005 * abs(sin(z * 130) * sin(y * 120)) });
// ---- the hair: four rows of waved strands billowing out over the shoulders, each rolled up at its end like a snail
ell([0, 2.05, -0.085], [0.19, 0.15, 0.075], 0.02, { d: (x, y) => -0.012 * abs(sin(x * 42 + 1.3 * sin(y * 38))) });
for (const s of [-1, 1]) ell([s * 0.17, 2.05, -0.02], [0.095, 0.125, 0.055], 0.02, { rz: s * 0.25, d: (x, y) => -0.012 * abs(sin(y * 55 + 1.5 * sin(x * 40))) });
for (const s of [-1, 1]) for (let r = 0; r < 4; r++) for (let q = 0; q < 2; q++) {
  const y0 = 2.2 - r * 0.052, out = [0.235, 0.285, 0.28, 0.215][r] - q * 0.02, y1 = [2.165, 2.095, 2.015, 1.95][r] + q * 0.02, z0 = 0.035 - q * 0.07, z1 = 0.05 - q * 0.1, P = [];
  for (let i = 0; i <= 16; i++) { const t = i / 16; P.push([s * mix(0.098, out, t), mix(y0, y1, t * t * 0.7 + t * 0.3) + 0.016 * sin(t * 15 + r * 1.3) + 0.03 * sin(t * PI), mix(z0, z1, t) + 0.01 * cos(t * 15 + r), mix(0.021, 0.0255, t)]); }
  tube(P, 0.004, { d: (x, y, z) => -0.0025 * abs(sin((y - x * s * 0.6) * 420)) });
  const [cx, cy, cz] = P[16], K = []; for (let i = 0; i <= 20; i++) { const t = i / 20, a = -PI / 2 + t * 9.5, R = 0.04 * (1 - t * 0.85); K.push([cx + s * (0.012 + R * cos(a)), cy - 0.03 + R * -sin(a) - 0.01, cz + t * 0.026, 0.019 - 0.005 * t]); } tube(K, 0.004);
}
// ---- the diadem, its two ribbons down the back to the waist, widening, furrowed across
band([0.119, 0.133], 2.232, 0, 0.022, 0.012); ell([0, 2.232, -0.142], [0.035, 0.025, 0.02], 0.006);
for (const s of [-1, 1]) for (let i = 0; i < 10; i++) { const t = (i + 0.5) / 10, y = mix(2.21, 1.36, t), z = -0.165 - 0.035 * sin(t * PI) - 0.012 * sin(t * 9); box([s * mix(0.028, 0.085, t), y, z], [mix(0.022, 0.05, t), 0.047, 0.014], 0.006, { rz: s * 0.065, d: (a, b) => -0.005 * abs(sin((b + i * 0.085) * 74)) }); }
// ---- the crown: a round cap and four stepped merlons leaning outward, on it the great globe (in the cave it was of metal)
loft([[2.24, 0.116, 0.13], [2.3, 0.118, 0.132], [2.4, 0.124, 0.136]], 0.004);
for (let q = 0; q < 4; q++) { const a = q * PI / 2, L = 0.3, r = q % 2 ? 0.118 : 0.131; [[0.098, 2.315, 0.06], [0.066, 2.4, 0.05], [0.034, 2.462, 0.034]].forEach(([w, y, h]) => { const d = r + (y - 2.3) * L; box([sin(a) * d, y, cos(a) * d], [w, h, 0.0165], 0.002, { ry: a, rx: 0.29, r: 0.004 }); }); }
tube([[0, 2.38, 0, 0.085], [0, 2.47, 0, 0.07]], 0.01);
ell([0, 2.72, 0], [0.183, 0.275, 0.183], 0.012, { d: (x, y, z) => -0.007 * abs(sin(atan2(x, z) * 7 + (y - 2.7) * 1.5)) }); band([0.082, 0.082], 2.468, 0, 0.012, 0.012);

// ---- the field and its mesh
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k / 4; };
const H = 0.005, B = 8, lo = [-0.72, -0.03, -0.5], N = [288, 616, 196].map((n) => Math.ceil(n / B) * B), val = new Float32Array((N[0] + 1) * (N[1] + 1) * (N[2] + 1)).fill(1), id = (i, j, k) => i + (N[0] + 1) * (j + (N[1] + 1) * k);
const evalAt = (L, x, y, z) => { let d = 1; for (const s of L) { if (x < s.lo[0] || x > s.hi[0] || y < s.lo[1] || y > s.hi[1] || z < s.lo[2] || z > s.hi[2]) continue; const e = s.f(x, y, z); d = s.cut ? -smin(-d, e, s.k) : smin(d, e, s.k); } return d; };
for (let bk = 0; bk < N[2]; bk += B) for (let bj = 0; bj < N[1]; bj += B) for (let bi = 0; bi < N[0]; bi += B) {
  const a = [bi, bj, bk].map((v, q) => lo[q] + v * H), b = a.map((v) => v + B * H), L = S.filter((s) => s.lo.every((v, q) => v <= b[q]) && s.hi.every((v, q) => v >= a[q])); if (!L.length) continue;
  for (let k = 0; k <= B; k++) for (let j = 0; j <= B; j++) for (let i = 0; i <= B; i++) { const x = a[0] + i * H, y = a[1] + j * H, z = a[2] + k * H; val[id(bi + i, bj + j, bk + k)] = evalAt(L, x, y, z) + 0.0018 * (vn(x * 60, y * 60, z * 60) - 0.5); }
}
const cell = new Map(), P = [], I = [];
for (let k = 0; k < N[2]; k++) for (let j = 0; j < N[1]; j++) for (let i = 0; i < N[0]; i++) {
  let m = 0, c = 0, sx = 0, sy = 0, sz = 0; const v = []; for (let q = 0; q < 8; q++) { v[q] = val[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; if (v[q] < 0) m |= 1 << q; } if (!m || m === 255) continue;
  for (const [a, b] of [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); c++; sx += mix(a & 1, b & 1, t); sy += mix(a >> 1 & 1, b >> 1 & 1, t); sz += mix(a >> 2, b >> 2, t); }
  cell.set(id(i, j, k), P.length / 3); P.push(lo[0] + (i + sx / c) * H, lo[1] + (j + sy / c) * H, lo[2] + (k + sz / c) * H);
}
for (let k = 1; k < N[2]; k++) for (let j = 1; j < N[1]; j++) for (let i = 1; i < N[0]; i++) { const s = val[id(i, j, k)] < 0; for (const [q, u, w] of [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]]]) { if (s === val[id(i + q[0], j + q[1], k + q[2])] < 0) continue; const c = (a, b) => cell.get(id(i - a * u[0] - b * w[0], j - a * u[1] - b * w[1], k - a * u[2] - b * w[2])), [a, b, d, e] = [c(0, 0), c(1, 0), c(1, 1), c(0, 1)]; if ([a, b, d, e].some((v) => v === undefined)) continue; s ? I.push(a, b, d, a, d, e) : I.push(a, d, b, a, e, d); } }
// keep the one big piece (stray crumbs of the field go)
{ const up = Int32Array.from({ length: P.length / 3 }, (_, i) => i), f = (a) => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; }; for (let t = 0; t < I.length; t += 3) { up[f(I[t])] = f(I[t + 1]); up[f(I[t + 1])] = f(I[t + 2]); } const n = new Map(); for (let t = 0; t < I.length; t += 3) n.set(f(I[t]), (n.get(f(I[t])) || 0) + 1); const big = [...n].sort((a, b) => b[1] - a[1]); console.log('pieces', big.slice(0, 5).map((b) => b[1]).join(' ')); const J = []; for (let t = 0; t < I.length; t += 3) if (f(I[t]) === big[0][0]) J.push(I[t], I[t + 1], I[t + 2]); I.length = 0; for (const v of J) I.push(v); }
await MeshoptSimplifier.ready;
// the head counts for more: it is enlarged about its middle for the simplifier only, so more triangles stay there
const Q = Float32Array.from(P); for (let i = 0; i < Q.length; i += 3) { const w = 1 + 1.6 * ss(1.9, 2.0, Q[i + 1]) * ss(2.42, 2.3, Q[i + 1]) * ss(-0.12, 0.02, Q[i + 2]); Q[i] *= w; Q[i + 2] *= w; }
const [idx, err] = MeshoptSimplifier.simplify(Uint32Array.from(I), Q, 3, (Number(process.argv[3]) || 30000) * 3, 0.02);
const re = new Map(), pos = [], ind = []; for (const v of idx) { if (!re.has(v)) { re.set(v, pos.length / 3); pos.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); } ind.push(re.get(v)); }
const nrm = new Float32Array(pos.length); for (let t = 0; t < ind.length; t += 3) { const [a, b, c] = [ind[t] * 3, ind[t + 1] * 3, ind[t + 2] * 3], e = [0, 1, 2].map((q) => pos[b + q] - pos[a + q]), f = [0, 1, 2].map((q) => pos[c + q] - pos[a + q]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; for (const v of [a, b, c]) for (let q = 0; q < 3; q++) nrm[v + q] += n[q]; }
let flip = 0; for (let i = 0; i < nrm.length; i += 3) { const l = hypot(nrm[i], nrm[i + 1], nrm[i + 2]) || 1; for (let q = 0; q < 3; q++) nrm[i + q] /= l; flip += nrm[i + 1] * (pos[i + 1] > 2.9 ? 1 : 0); }
console.log(`${I.length / 3} -> ${ind.length / 3} triangles, error ${err.toFixed(5)}, top normals ${flip > 0 ? 'outward' : 'INWARD'}`);
const pb = Buffer.from(Float32Array.from(pos).buffer), nb = Buffer.from(nrm.buffer), ib = Buffer.from(Uint32Array.from(ind).buffer), bin = Buffer.concat([pb, nb, ib]);
let js = JSON.stringify({ asset: { version: '2.0' }, nodes: [{ name: 'statue', mesh: 0 }], scenes: [{ nodes: [0] }], meshes: [{ primitives: [{ attributes: { POSITION: 0, NORMAL: 1 }, indices: 2 }] }], buffers: [{ byteLength: bin.length }], bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: pb.length }, { buffer: 0, byteOffset: pb.length, byteLength: nb.length }, { buffer: 0, byteOffset: pb.length + nb.length, byteLength: ib.length }], accessors: [{ bufferView: 0, componentType: 5126, count: pos.length / 3, type: 'VEC3' }, { bufferView: 1, componentType: 5126, count: pos.length / 3, type: 'VEC3' }, { bufferView: 2, componentType: 5125, count: ind.length, type: 'SCALAR' }] }); while (js.length % 4) js += ' ';
const hd = Buffer.alloc(20); hd.write('glTF', 0); hd.writeUInt32LE(2, 4); hd.writeUInt32LE(28 + js.length + bin.length, 8); hd.writeUInt32LE(js.length, 12); hd.write('JSON', 16); const h2 = Buffer.alloc(8); h2.writeUInt32LE(bin.length, 0); h2.write('BIN\0', 4);
writeFileSync(process.argv[2], Buffer.concat([hd, Buffer.from(js), h2, bin]));
