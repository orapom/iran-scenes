// The king's statue between the votive columns (complete state): a distance field sculpted from the description of the one
// surviving round statue of Shapur I, the colossus in his cave 6 km off (NOTES.md, "The king's statue"), meshed by surface
// nets, simplified and written as a small GLB for convert.mjs. CONJECTURE: nothing of this statue was found; only its
// pedestal is. Metres, y up, the figure faces +z, its own left is +x. 2.5 m to the crown's rim as 6.7 m is in the cave, 3.0 m with the globe.
//   node gen-statue.mjs <out.glb> [triangles] && node convert.mjs <out.glb> statue-mesh.js
import { begin, ell, tube, curve, box, loft, band, vn, mix, ss, part, writeGLB } from './field.mjs';

const { sin, cos, PI, abs, atan2, max } = Math;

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
  ell([s * 0.043, 2.157, 0.124], [0.033, 0.021, 0.027], 0.01, { cut: true });     // eye socket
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
loft([[2.245, 0.117, 0.131], [2.3, 0.123, 0.136], [2.385, 0.136, 0.148]], 0.004);
for (let q = 0; q < 4; q++) { const a = q * PI / 2, L = 0.3, r = q % 2 ? 0.127 : 0.14; [[0.118, 2.325, 0.062], [0.082, 2.41, 0.045], [0.044, 2.468, 0.034]].forEach(([w, y, h]) => { const d = r + (y - 2.3) * L; box([sin(a) * d, y, cos(a) * d], [w, h, 0.0165], 0.002, { ry: a, rx: 0.29, r: 0.004 }); }); }
tube([[0, 2.38, 0, 0.085], [0, 2.47, 0, 0.07]], 0.01);
ell([0, 2.72, 0], [0.183, 0.275, 0.183], 0.012, { d: (x, y, z) => -0.007 * abs(sin(atan2(x, z) * 7 + (y - 2.7) * 1.5)) }); band([0.082, 0.082], 2.468, 0, 0.012, 0.012);

// the head counts for more: it is enlarged about its middle for the simplifier only, so more triangles stay there
writeGLB(process.argv[2], await part({ name: 'statue', lo: [-0.72, -0.03, -0.5], hi: [0.72, 3.05, 0.48], H: 0.005, tris: Number(process.argv[3]) || 30000,
  weight: (x, y, z) => 1 + 1.6 * ss(1.9, 2.0, y) * ss(2.42, 2.3, y) * ss(-0.12, 0.02, z) }));
