// The guardians of the gates: a humped bull of glazed terracotta was found in pieces at the north-east gate, and parts of
// griffins (winged, beaked) at others (NOTES.md#guardians); their setting in pairs before all four gates is inferred. About
// 1.3 m high; the inscription along the bull's back is not drawn.
import { Mason, M } from './mason.js';
import { SIDES, PLINTH, LEAN, lean } from './ziggurat-measures.js';
import { leaning } from './footing.js';
import { skin } from './skin.js';
import { masonry } from './masonry-material.js';

export const meta = {
  id: 'chogha-zanbil/guardians', name: { fa: 'گاو و شیردال لعابی نگهبان', en: 'Glazed guardian bulls and griffins' }, kind: 'statue', place: 'chogha-zanbil', made: 'code',
  size: { w: 0.64, d: 1.6, h: 1.6 }, sources: ['NOTES.md#guardians'], budget: { tris: 60000 },
};
// a tube through stations [x, y, z, half-width, half-height], rounded, its direction from the first to the last
function tube(m, K, n = 14, o = {}) {
  // (the stations are joined by a smooth curve, and the ring's sideways axis stays the same all along: legs and horns do not twist)
  const S = [], R = K.map((k) => k.length < 5 ? [...k, k[3]] : k), r = (i) => R[Math.max(0, Math.min(R.length - 1, i))];
  for (let i = 0; i + 1 < K.length; i++) for (let q = 0; q < 2; q++) { const u = q / 2, a = r(i - 1), b = r(i), c = r(i + 1), d = r(i + 2); S.push(b.map((v, j) => { const w = 0.5 * (2 * v + (c[j] - a[j]) * u + (2 * a[j] - 5 * v + 4 * c[j] - d[j]) * u * u + (3 * v - a[j] - 3 * c[j] + d[j]) * u * u * u); return j > 2 ? Math.max(Math.min(v, c[j]) * 0.95, w) : w; })); }
  S.push(r(K.length - 1));
  const T = S.map((s, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1; return d.map((v) => v / l); });
  const X = T.every((t) => Math.abs(t[2]) < 0.93) ? [0, 0, 1] : [1, 0, 0];
  const ring = S.map((s, i) => { const t = T[i], k = X[0] * t[0] + X[2] * t[2], q0 = X.map((v, j) => v - t[j] * k), l0 = Math.hypot(...q0) || 1, side = q0.map((v) => v / l0), up = [t[1] * side[2] - t[2] * side[1], t[2] * side[0] - t[0] * side[2], t[0] * side[1] - t[1] * side[0]].map((v) => -v);
    const A = S[Math.max(0, i - 1)], B = S[Math.min(S.length - 1, i + 1)], len = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]) || 1, sl = (A[3] + A[4] - B[3] - B[4]) / 2 / len;   // (how fast it tapers: the normal leans that way)
    return Array.from({ length: n + 1 }, (_, h) => { const a = h / n * 6.28319, c = Math.cos(a), q = Math.sin(a), N = side.map((v, j) => v * c / Math.max(0.01, s[3]) + up[j] * q / Math.max(0.01, s[4])), l = Math.hypot(...N), M1 = N.map((v, j) => v / l + t[j] * sl), l1 = Math.hypot(...M1); return { p: [0, 1, 2].map((j) => s[j] + side[j] * c * s[3] + up[j] * q * s[4]), n: M1.map((v) => v / l1), u: h / n }; }); });
  let run = 0; for (let i = 0; i + 1 < S.length; i++) { const l = Math.hypot(S[i + 1][0] - S[i][0], S[i + 1][1] - S[i][1], S[i + 1][2] - S[i][2]); for (let k = 0; k < n; k++) { const a = ring[i][k], b = ring[i + 1][k], c = ring[i + 1][k + 1], d = ring[i][k + 1]; m.quad([a.p, b.p, c.p, d.p], [a.n, b.n, c.n, d.n], [[a.u, run], [b.u, run + l], [c.u, run + l], [d.u, run]], o); } run += l; }
}
// the bull, its outline measured on a photograph of the restored one (NOTES.md#guardians): level back, a round hump leaning
// back over the shoulders, a thick neck in folds, the head held up and forward, horns upright, lop ears, stout legs
export function bull(m) {
  const o = { mat: M.glazeG }, B = [], P = (x, y, z, w, h = w) => [(x - 490) * 0.00208, (660 - y) * 0.00208, z, w, h];   // (from the photograph's pixels; faces +x)
  B.push({ S: [P(199, 322, 0, 0.02), P(203, 322, 0, 0.09, 0.1), P(218, 326, 0, 0.14, 0.155), P(255, 330, 0, 0.18, 0.192), P(320, 330, 0, 0.198, 0.208), P(400, 333, 0, 0.205, 0.21), P(480, 338, 0, 0.215, 0.212), P(570, 338, 0, 0.222, 0.228), P(650, 330, 0, 0.225, 0.255), P(715, 318, 0, 0.21, 0.262), P(765, 305, 0, 0.175, 0.225), P(798, 300, 0, 0.12, 0.16), P(815, 298, 0, 0.02)], k: 0.05 });
  B.push({ S: [P(680, 285, 0, 0.14, 0.22), P(740, 250, 0, 0.19, 0.265), P(788, 220, 0, 0.188, 0.25), P(828, 190, 0, 0.17, 0.212), P(860, 163, 0, 0.14, 0.165), P(880, 142, 0, 0.09, 0.1)], k: 0.09 });
  B.push({ S: [P(845, 128, 0, 0.03), P(852, 130, 0, 0.1, 0.092), P(878, 137, 0, 0.115, 0.1), P(912, 150, 0, 0.098, 0.093), P(945, 170, 0, 0.084, 0.084), P(972, 184, 0, 0.082, 0.076), P(988, 192, 0, 0.07, 0.058), P(996, 197, 0, 0.03)], k: 0.05 });
  for (const g of [-1, 1]) {
    tube(m, [P(908, 126, g * 0.075, 0.03, 0.016), P(918, 129, g * 0.083, 0.032, 0.022), P(928, 135, g * 0.078, 0.02, 0.012)], 8, o); tube(m, [P(914, 134, g * 0.093, 0.004), P(919, 136, g * 0.097, 0.015), P(924, 138, g * 0.092, 0.004)], 8, { mat: M.bitumen });   // brow and eye
    tube(m, [P(978, 187, g * 0.045, 0.006), P(983, 188, g * 0.05, 0.011), P(987, 191, g * 0.042, 0.004)], 6, { mat: M.bitumen });
    tube(m, [P(868, 118, g * 0.06, 0.05), P(866, 88, g * 0.088, 0.044), P(874, 58, g * 0.112, 0.034), P(886, 32, g * 0.118, 0.021), P(893, 12, g * 0.108, 0.004)], 12, o);
    tube(m, [P(862, 138, g * 0.1, 0.02, 0.03), P(858, 154, g * 0.15, 0.018, 0.05), P(856, 176, g * 0.178, 0.014, 0.045), P(856, 194, g * 0.182, 0.004)], 10, o);   // lop ears
    B.push({ S: [P(705, 330, g * 0.13, 0.03), P(705, 352, g * 0.135, 0.085, 0.13), P(708, 400, g * 0.128, 0.088, 0.128), P(712, 450, g * 0.118, 0.078, 0.098), P(712, 500, g * 0.112, 0.068, 0.078), P(714, 536, g * 0.11, 0.07, 0.08), P(711, 575, g * 0.11, 0.056, 0.062), P(711, 616, g * 0.11, 0.056, 0.064), P(714, 634, g * 0.11, 0.066, 0.078), P(717, 660, g * 0.11, 0.074, 0.09)], k: 0.08 });   // shoulder, forearm, knee, shin, hoof
    B.push({ S: [P(268, 318, g * 0.1, 0.03), P(270, 340, g * 0.115, 0.09, 0.14), P(280, 395, g * 0.125, 0.09, 0.162), P(282, 445, g * 0.12, 0.078, 0.128), P(272, 495, g * 0.113, 0.062, 0.088), P(265, 530, g * 0.11, 0.054, 0.07), P(272, 575, g * 0.11, 0.05, 0.058), P(280, 616, g * 0.11, 0.053, 0.06), P(286, 634, g * 0.11, 0.064, 0.076), P(290, 660, g * 0.11, 0.072, 0.088)], k: 0.08 });
  }
  B.push({ S: [P(596, 232, 0, 0.03), P(606, 196, 0, 0.085, 0.075), P(622, 168, 0, 0.112, 0.098), P(652, 160, 0, 0.122, 0.11), P(690, 178, 0, 0.12, 0.115), P(728, 205, 0, 0.09, 0.09), P(770, 218, 0, 0.05)], k: 0.12 });   // the hump, running out into the neck
  B.push({ S: [P(585, 250, 0, 0.04), P(620, 226, 0, 0.1, 0.075), P(665, 212, 0, 0.125, 0.1), P(720, 226, 0, 0.14, 0.13), P(760, 250, 0, 0.05)], k: 0.06 });   // its root on the withers
  B.push({ S: [P(842, 232, 0, 0.012, 0.03), P(828, 276, 0, 0.03, 0.06), P(812, 325, 0, 0.036, 0.07), P(790, 380, 0, 0.034, 0.065), P(764, 424, 0, 0.012, 0.02)], k: 0.05 });   // dewlap
  tube(m, [P(208, 268, 0, 0.034), P(199, 330, 0, 0.03), P(212, 400, 0, 0.027), P(228, 470, 0, 0.026), P(236, 520, 0, 0.034), P(240, 575, 0, 0.03), P(242, 600, 0, 0.005)], 10, o);
  // the folds run round the neck, deepest under the throat
  const [nx, ny] = P(800, 214, 0, 0), D = [0.72, 0.69]; skin(m, B, { ...o, relief: (x, y) => { const t = (x - nx) * D[0] + (y - ny) * D[1], u = (x - nx) * D[1] - (y - ny) * D[0]; return 0.0075 * Math.sin(t * 95) * Math.max(0, 1 - (t / 0.17) ** 2) * Math.max(0.15, Math.min(1, 0.45 + u * 3)); } });
  m.box(-0.62, 0.56, -0.03, 0.03, -0.24, 0.24, { mat: M.glazeG, solid: false }); m.box(-0.8, 0.8, -0.24, 0, -0.32, 0.32, { mat: M.brick, solid: false });
}
// the griffin: only pieces were found, so its build is inferred: a lion's lean body, hooked beak, upright ears, a crest of curls
// down the neck, folded wings in three rows of feathers, talons in front and paws behind, the tail raised
// a lion's body with heavy paws, an eagle's head and a pair of wings that grow out of the shoulders and lie back along the flanks: its pieces were
// found before two of the gates, too few to give its shape, which is therefore inferred (NOTES.md#guardians)
export function griffin(m) {
  const o = { mat: M.glazeB }, w = { mat: M.glazeG }, B = [], W = [], T = (S, n, q = o) => tube(m, S, n, q);
  // trunk: deep chest, drawn-in belly, strong loins
  B.push({ S: [[-0.66, 0.68, 0, 0.02], [-0.64, 0.68, 0, 0.1, 0.12], [-0.54, 0.69, 0, 0.16, 0.175], [-0.36, 0.69, 0, 0.165, 0.165], [-0.12, 0.69, 0, 0.15, 0.145], [0.1, 0.69, 0, 0.16, 0.18], [0.28, 0.71, 0, 0.165, 0.205], [0.4, 0.75, 0, 0.135, 0.17], [0.48, 0.77, 0, 0.06, 0.1], [0.5, 0.77, 0, 0.003]], k: 0.05 });
  // a short thick neck with a mane, the head
  B.push({ S: [[0.18, 0.8, 0, 0.12, 0.165], [0.28, 0.94, 0, 0.128, 0.16], [0.35, 1.08, 0, 0.112, 0.135], [0.4, 1.2, 0, 0.102, 0.118], [0.42, 1.28, 0, 0.07, 0.08]], k: 0.08 });
  B.push({ S: [[0.28, 1.27, 0, 0.03], [0.32, 1.28, 0, 0.105, 0.11], [0.42, 1.3, 0, 0.13, 0.125], [0.52, 1.29, 0, 0.11, 0.105], [0.59, 1.275, 0, 0.075, 0.08]], k: 0.05 });
  B.push({ S: [[0.52, 1.285, 0, 0.07, 0.06], [0.6, 1.285, 0, 0.058, 0.06], [0.67, 1.262, 0, 0.044, 0.05], [0.715, 1.215, 0, 0.028, 0.034], [0.722, 1.165, 0, 0.012], [0.718, 1.145, 0, 0.003]], k: 0.03 });   // the upper beak, short and hooked
  B.push({ S: [[0.5, 1.21, 0, 0.055, 0.035], [0.6, 1.195, 0, 0.038, 0.024], [0.665, 1.185, 0, 0.008]], k: 0.012 });
  for (const g of [-1, 1]) {
    T([[0.525, 1.33, g * 0.094, 0.006], [0.55, 1.33, g * 0.099, 0.021], [0.576, 1.325, g * 0.092, 0.006]], 8, { mat: M.bitumen });
    B.push({ S: [[0.47, 1.355, g * 0.085, 0.012], [0.54, 1.37, g * 0.095, 0.03, 0.018], [0.61, 1.335, g * 0.07, 0.01]], k: 0.02 });
    T([[0.36, 1.36, g * 0.07, 0.04], [0.335, 1.43, g * 0.092, 0.036, 0.046], [0.33, 1.5, g * 0.1, 0.022, 0.03], [0.345, 1.545, g * 0.098, 0.004]], 10);
    // fore leg: shoulder, elbow, a thick forearm, wrist, paw
    B.push({ S: [[0.26, 0.82, g * 0.11, 0.03], [0.26, 0.74, g * 0.13, 0.085, 0.14], [0.25, 0.6, g * 0.135, 0.08, 0.115], [0.27, 0.47, g * 0.13, 0.068, 0.082], [0.3, 0.34, g * 0.13, 0.06, 0.066], [0.305, 0.2, g * 0.13, 0.054, 0.058], [0.31, 0.11, g * 0.13, 0.06, 0.06]], k: 0.07 });
    // hind leg: a broad thigh, the knee forward, the hock back
    B.push({ S: [[-0.5, 0.76, g * 0.1, 0.04], [-0.48, 0.68, g * 0.13, 0.09, 0.17], [-0.41, 0.54, g * 0.14, 0.085, 0.145], [-0.4, 0.44, g * 0.135, 0.068, 0.095], [-0.49, 0.32, g * 0.13, 0.05, 0.06], [-0.555, 0.24, g * 0.13, 0.046, 0.056], [-0.535, 0.14, g * 0.13, 0.05, 0.052], [-0.52, 0.09, g * 0.13, 0.055, 0.055]], k: 0.07 });
    for (const x of [0.33, -0.5]) {
      B.push({ S: [[x - 0.06, 0.055, g * 0.13, 0.05, 0.05], [x + 0.0, 0.07, g * 0.13, 0.078, 0.07], [x + 0.06, 0.062, g * 0.13, 0.084, 0.06], [x + 0.095, 0.045, g * 0.13, 0.066, 0.042]], k: 0.05 });
      for (const e of [-1.5, -0.5, 0.5, 1.5]) B.push({ S: [[x + 0.05, 0.07, g * 0.13 + e * 0.038, 0.022, 0.034], [x + 0.085, 0.055, g * 0.13 + e * 0.04, 0.025, 0.044], [x + 0.115, 0.034, g * 0.13 + e * 0.039, 0.018, 0.028]], k: 0.014 });
    }
    // the wing: a rounded shoulder of small feathers that melts into the body, then long ones in three rows, lying back and a little up
    // one bent sheet: thick and round at the shoulder, thin towards the tip, which rises behind the loins; the feathers are cut into it (relief below)
    W.push({ S: [[0.33, 0.8, g * 0.165, 0.03, 0.09], [0.24, 0.91, g * 0.19, 0.04, 0.16], [0.08, 0.98, g * 0.2, 0.034, 0.19], [-0.14, 1.04, g * 0.2, 0.026, 0.18], [-0.36, 1.12, g * 0.19, 0.022, 0.145], [-0.54, 1.22, g * 0.172, 0.02, 0.095], [-0.66, 1.33, g * 0.155, 0.018, 0.04], [-0.7, 1.39, g * 0.15, 0.008]], k: 0.03 });
    // the ends of the long feathers stand out of its lower edge, each shorter than the one above it
    for (let i = 0; i < 6; i++) { const a = i / 5, x = -0.56 + a * 0.46, y = 1.17 - a * 0.23, l = 0.16 - a * 0.05; W.push({ S: [[x + 0.1, y - 0.01, g * 0.178, 0.016, 0.035], [x, y - 0.035, g * 0.18, 0.018, 0.034], [x - l * 0.7, y - 0.02, g * 0.176, 0.015, 0.028], [x - l, y + 0.0, g * 0.172, 0.006, 0.012]], k: 0.012 }); }
  }
  // locks of the mane down the neck
  for (let i = 0; i < 8; i++) { const a = i / 7, x = 0.3 - 0.2 * a - 0.03 * Math.sin(a * 3.1), y = 1.36 - 0.44 * a; T([[x + 0.05, y - 0.03, 0, 0.035], [x - 0.01, y + 0.012, 0, 0.036, 0.036], [x - 0.052, y - 0.02, 0, 0.028, 0.028], [x - 0.045, y - 0.06, 0, 0.005]], 8, w); }
  T([[-0.62, 0.76, 0, 0.04], [-0.72, 0.74, 0, 0.032], [-0.79, 0.62, 0, 0.028], [-0.79, 0.46, 0, 0.027], [-0.76, 0.33, 0, 0.028], [-0.7, 0.25, 0, 0.04], [-0.64, 0.22, 0, 0.03], [-0.6, 0.225, 0, 0.004]], 10);
  // scale-like feathers on breast and neck, muscles of the flank
  skin(m, B, { ...o, cell: 0.02, relief: (x, y, z) => { const n = Math.max(0, Math.min(1, (x - 0.16) * 6)) * Math.max(0, Math.min(1, (y - 0.62) * 8)) * Math.max(0, Math.min(1, (1.2 - y) * 8)); return n * 0.0055 * Math.sin(y * 74 + Math.cos(Math.atan2(z, x - 0.2) * 14) * 1.4) + (x > -0.4 && x < 0.1 && y < 0.85 ? 0.003 * Math.sin((x + y * 0.35) * 62) * Math.max(0, 1 - Math.abs(y - 0.7) * 7) : 0); } });
  skin(m, W, { ...w, cell: 0.02, relief: (x, y) => { const t = Math.max(0, 0.08 - x), v = y - 0.98 - 0.24 * t - 0.42 * t * t, sc = x > 0.02 ? 1 : 0;   // v: across the wing; scales on the shoulder, two rows of long feathers behind
    return sc ? 0.006 * Math.sin((x * 0.7 - y) * 88) * Math.sin((x + y * 0.7) * 88) : 0.0085 * Math.abs(Math.sin(v * 74)) - 0.004 + 0.007 * Math.max(0, 1 - Math.abs(x + 0.2 + 0.03 * Math.sin(v * 148)) * 45); } });
  m.box(-0.66, 0.6, -0.03, 0.03, -0.25, 0.25, { mat: M.glazeB, solid: false }); m.box(-0.84, 0.84, -0.24, 0, -0.33, 0.33, { mat: M.brick, solid: false });
}
export function makeGuardians(c) {
  const m = new Mason(leaning(c.feet, LEAN), 9);
  for (const [k, deg] of Object.entries(SIDES)) for (const g of [-1, 1]) { m.at(0, 0, deg); m.at(g * 3.35, PLINTH.half + 1.42, 90); m.dy = 1.9 + 0.24; (k === 'NE' || k === 'SW' ? bull : griffin)(m); m.back(); m.back(); }
  m.dy = 0; return lean(m.mesh(c.brick, 'guardians'));
}
export function build() { const m = new Mason({}); m.dy = 0.24; bull(m); m.at(0, 1.6); griffin(m); return m.mesh(masonry({ age: 0 })); }
