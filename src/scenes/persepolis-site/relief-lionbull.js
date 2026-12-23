// The lion on the bull that fills the corner under each flight of the Apadana's stairs, as a height field for the second sculptor
// (relief-raster.js). It is our own construction, not a tracing: a skeleton of joints with a thickness at each, set out in lengths of
// the lion's face (H), the masses laid over the joints, the lion's face built in its own frame, one half mirrored into the other.
// Proportions and composition were judged by eye from openly licensed photographs (NOTES.md "Reliefs"; lion/lb-01 to lb-04 and
// lb-06, apa/cm-02): the pair 7.4 faces long and 3.8 high; the bull rears, its head turned back over its shoulder; the lion strides
// in from behind, bites the haunch, its face full to us, one foreleg over the bull's back, the other paw at its neck.
// Metres, +x the way they face, y up from the ground.
import { carve } from './relief-people.js';

const H = 0.585;                                                                   // the lion's face, brow of the ears to chin
const q = (...P) => P.map(([x, y, c]) => (c ? [x * H, y * H, c] : [x * H, y * H])), m = (...R) => R.map((r) => r * H);
// the outline of a strip along a line of joints, w to each side
const strip = (P, w) => { const L = [], R = []; P.forEach(([x, y], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * w, (b[0] - a[0]) / l * w]; L.push([x + n[0], y + n[1]]); R.unshift([x - n[0], y - n[1]]); }); return q(...L, ...R); };
// a limb whose thickness swells as smoothly as its line: joints P, thickness R at each
const J = (P, R) => { const O = [], n = P.length, at = (i) => [...P[Math.min(n - 1, Math.max(0, i))], R[Math.min(n - 1, Math.max(0, i))]]; for (let i = 0; i < n - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); for (let k = 0; k < 3; k++) { const t = k / 3; O.push([0, 1, 2].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t * t * t))); } } O.push(at(n - 1)); return O; };
const limb = (C, P, R, h, o) => { const j = J(P, R); C.limb(q(...j.map(([x, y]) => [x, y])), m(...j.map((v) => Math.max(0.01, v[2]))), h, o); };
const SOFT = { c: 0, k: 0.02, e: 0.3 }, OVER = { c: [0.02, 0.012], e: 0.3 }, FINE = { c: [0.01, 0.007], k: 0 };

// a clawed foot on the ground, the toes toward +x: the heel, the instep, three toes side by side with their claws
function lionFoot(C, x, h) {
  C.mass(q([x - 0.22, 0.03], [x - 0.23, 0.14], [x - 0.08, 0.3], [x + 0.1, 0.27], [x + 0.2, 0.12], [x + 0.18, 0.02], [x, 0.01]), h, 0.05, { c: 0, k: 0.008 });
  for (let i = 0; i < 3; i++) C.limb(q([x - 0.04 + i * 0.05, 0.2 - i * 0.02], [x + 0.08 + i * 0.085, 0.17 - i * 0.02], [x + 0.13 + i * 0.09, 0.075]), m(0.05, 0.075, 0.07), h + 0.003 - i * 0.001, { c: [0.008, 0.008], k: 0 });
  C.line(q([x - 0.2, 0.05], [x, 0.035], [x + 0.1, 0.03]), 0.007, -0.004);
}
function hoof(C, x, h) {
  C.mass(q([x - 0.14, 0.01, 1], [x - 0.09, 0.16], [x + 0.08, 0.17], [x + 0.17, 0.01, 1]), h, 0.03, OVER); C.line(q([x - 0.1, 0.16], [x, 0.14], [x + 0.09, 0.16]), 0.008, -0.006);
}
// leg: thigh, knee, hock, fetlock as joints; the sinew's groove beside the shank
function leg(C, P, R, h, o = OVER) { limb(C, P, R, h, o); const n = P.length, a = P[n - 3], b = P[n - 2], c = P[n - 1]; C.line(q([a[0] - 0.05, a[1]], [b[0] - 0.05, b[1]], [c[0] - 0.05, c[1] + 0.06]), 0.009, -0.005); }

function bull(C) {
  // far side first: the hind leg back under the lion, the foreleg thrown up before the chest
  leg(C, [[4.78, 1.25], [4.52, 0.98], [4.24, 0.74], [4.24, 0.42], [4.28, 0.2], [4.31, 0.14]], [0.36, 0.22, 0.115, 0.075, 0.095, 0.08], 0.026); hoof(C, 4.3, 0.028);
  limb(C, [[6.95, 2.0], [7.2, 2.35], [7.2, 2.95], [7.26, 3.25], [7.27, 3.4]], [0.26, 0.15, 0.09, 0.1, 0.085], 0.026, OVER); C.mass(q([7.17, 3.36], [7.37, 3.38], [7.36, 3.52], [7.25, 3.74], [7.2, 3.6]), 0.027, 0.02, FINE);
  // the tail from under the lion's arm, its brush hanging
  limb(C, [[4.36, 1.4], [4.42, 1.08], [4.66, 0.82], [4.88, 0.62], [4.95, 0.4], [4.95, 0.1]], [0.05, 0.05, 0.055, 0.085, 0.095, 0.04], 0.03, OVER);
  C.locks(strip([[4.88, 0.62], [4.95, 0.4], [4.95, 0.1]], 0.1), 0.03, 0.005, 1.6);
  // the trunk from haunch to breast, the breast and the neck drawn into it
  limb(C, [[4.75, 1.42], [5.3, 1.6], [5.95, 1.84], [6.55, 2.04], [6.92, 2.18]], [0.4, 0.43, 0.46, 0.49, 0.42], 0.034, OVER);
  limb(C, [[6.88, 2.05], [6.86, 2.5], [6.72, 2.92], [6.46, 3.2], [6.2, 3.32]], [0.45, 0.4, 0.4, 0.36, 0.28], 0.035, SOFT);
  // the near hind leg, driven back under the weight
    leg(C, [[4.95, 1.38], [5.28, 1.12], [5.44, 0.88], [5.42, 0.68], [5.66, 0.4], [5.82, 0.22], [5.9, 0.15]], [0.4, 0.3, 0.17, 0.12, 0.078, 0.095, 0.08], 0.036, { c: [0.012, 0.004], k: 0.014, e: 0.3 }); hoof(C, 5.94, 0.037);
  // the near foreleg, folded: elbow, knee, the shank hanging
  limb(C, [[6.4, 1.95], [6.82, 1.79], [7.22, 1.83]], [0.4, 0.25, 0.14], 0.037, { c: 0, k: 0.012, e: 0.3 });
  limb(C, [[7.22, 1.84], [7.2, 1.5], [7.1, 1.24], [7.06, 1.16]], [0.14, 0.085, 0.1, 0.08], 0.0375, OVER); C.mass(q([7.14, 1.2], [6.95, 1.14], [6.9, 0.98], [7.04, 0.8, 1], [7.13, 1.02]), 0.038, 0.02, FINE);
  C.fold(q([6.15, 2.25], [6.22, 1.95], [6.35, 1.62]), 0.05, 0.007); C.line(q([6.62, 1.95], [6.95, 1.86], [7.16, 1.9]), 0.012, -0.005);
  for (let i = 0; i < 5; i++) C.fold(q([5.55 + i * 0.13, 1.98 + i * 0.045], [5.5 + i * 0.13, 1.78 + i * 0.045], [5.58 + i * 0.13, 1.6 + i * 0.03]), 0.045, 0.0055);
  // the coat in snail curls: breast patch, back, belly, haunch
  C.curls(q([6.8, 2.3], [6.5, 2.46], [6.24, 2.22], [6.54, 1.98]), 0.0145, 0.009); C.curls(strip([[6.3, 2.36], [5.95, 2.2], [5.6, 2.04]], 0.1), 0.0145, 0.009);
  C.curls(strip([[6.5, 1.66], [6.15, 1.48], [5.75, 1.36], [5.5, 1.34]], 0.12), 0.0145, 0.009); C.curls(strip([[5.3, 0.98], [4.95, 1.1], [4.66, 1.28]], 0.12), 0.0145, 0.009);
  // the head: a wedge from the poll to the muzzle, looking back and down
  limb(C, [[6.26, 3.3], [6.02, 3.08], [6.02, 2.78], [6.1, 2.5]], [0.32, 0.33, 0.235, 0.17], 0.043, { c: [0.022, 0.013], e: 0.4 });
  limb(C, [[5.78, 3.3], [5.52, 3.45], [5.28, 3.44], [5.08, 3.47], [5.02, 3.66]], [0.14, 0.12, 0.1, 0.075, 0.015], 0.045, OVER); C.line(q([5.62, 3.26], [5.66, 3.4], [5.74, 3.5]), 0.009, -0.006);
  C.mass(q([6.24, 3.36], [6.2, 3.58], [6.32, 3.84], [6.43, 3.66], [6.42, 3.42], [6.33, 3.3]), 0.046, 0.03, FINE); C.line(q([6.32, 3.72], [6.3, 3.52], [6.34, 3.4]), 0.014, -0.009);
  C.limb(q([5.7, 3.02], [5.76, 3.2], [5.92, 3.27], [6.06, 3.2]), m(0.02, 0.035, 0.035, 0.02), 0.047, FINE); C.limb(q([5.89, 3.06], [5.9, 3.07]), m(0.135, 0.135), 0.046, { c: [0.01, 0.009], k: 0, e: 0.6 }); C.limb(q([5.89, 3.06], [5.9, 3.07]), m(0.085, 0.085), 0.052, { c: [0.01, 0.011], k: 0 }); C.line(q([5.8, 2.98], [5.74, 2.9], [5.78, 2.8]), 0.008, -0.005);
  C.line(q([6.28, 2.74], [6.05, 2.82], [5.8, 2.76]), 0.01, -0.006); C.line(q([5.84, 2.9], [5.93, 2.7], [6.0, 2.5]), 0.009, -0.005);
  C.line(q([6.0, 2.46], [6.06, 2.52], [6.12, 2.46], [6.06, 2.42]), 0.009, -0.008); C.line(q([6.24, 2.52], [6.16, 2.42], [6.07, 2.37]), 0.008, -0.006);
  // what it wears: a double row of beads under the jaw, the crest's two rows down the neck, a band with a row of beads round it
  for (const d of [0, 0.07]) C.beads(q([6.38 + d, 3.3], [6.46 + d, 3.08], [6.42 + d, 2.8], [6.28 + d, 2.56]), 0.0145, 0.01);
  for (const d of [0, 0.075]) C.beads(q([7.2 - d, 2.35], [7.18 - d, 2.7], [7.02 - d, 3.08], [6.76 - d * 0.7, 3.4 - d], [6.5, 3.52 - d]), 0.0145, 0.01);
  C.line(q([7.2, 2.72], [6.85, 2.66], [6.5, 2.52]), 0.007, -0.006); C.line(q([7.22, 2.54], [6.87, 2.48], [6.5, 2.35]), 0.007, -0.006); C.beads(q([7.16, 2.63], [6.86, 2.57], [6.52, 2.44]), 0.017, 0.006, 2.4);
}

function lionBody(C) {
  // tail in a long S, tufted
  limb(C, [[1.5, 1.74], [1.14, 1.5], [0.94, 1.14], [0.84, 0.64], [0.62, 0.24], [0.36, 0.17], [0.2, 0.36], [0.19, 0.6]], [0.11, 0.09, 0.075, 0.065, 0.062, 0.06, 0.055, 0.05], 0.033, OVER);
  C.mass(q([0.1, 0.55], [0.08, 0.74], [0.18, 0.96], [0.3, 0.76], [0.28, 0.56]), 0.036, 0.04, FINE); C.locks(q([0.06, 0.52], [0.06, 0.96], [0.32, 0.96], [0.32, 0.52]), 0.03, 0.005, 1.57);
  // the far hind leg behind, then the trunk: haunch, loin, ribs, withers
  leg(C, [[1.85, 1.2], [1.5, 0.93], [1.14, 0.72], [1.16, 0.42], [1.22, 0.2]], [0.42, 0.27, 0.15, 0.115, 0.13], 0.029); lionFoot(C, 1.3, 0.031);
  limb(C, [[1.9, 1.56], [2.35, 1.67], [2.85, 1.76], [3.4, 1.96], [3.8, 2.16]], [0.57, 0.54, 0.51, 0.6, 0.66], 0.0385, OVER);
  C.line(q([2.42, 2.0], [2.56, 1.75], [2.5, 1.45]), 0.06, -0.003); C.line(q([1.62, 1.85], [1.9, 1.55], [1.86, 1.2]), 0.06, -0.0025);
  // the mane: a great hump over withers and nape
  limb(C, [[2.55, 1.86], [3.1, 2.08], [3.5, 2.27], [3.92, 2.38], [4.4, 2.36], [4.82, 2.28]], [0.33, 0.44, 0.53, 0.64, 0.74, 0.62], 0.0415, SOFT);
  C.locks(q([2.8, 2.3], [3.2, 2.75], [3.9, 3.2], [4.5, 3.3], [5.05, 3.1], [5.4, 2.6], [5.3, 1.85], [4.7, 1.55], [4.0, 1.55], [3.6, 2.0], [3.25, 2.2]), 0.072, 0.0085, 2.8);
  C.locks(q([3.72, 1.42], [3.3, 1.66], [2.85, 1.74], [2.48, 1.76], [2.4, 1.58], [2.62, 1.38], [3.1, 1.28], [3.6, 1.3]), 0.068, 0.0075, 3.05); C.line(q([3.62, 1.58], [3.1, 1.75], [2.52, 1.8], [2.38, 1.6]), 0.009, -0.006);
  // the near hind leg striding: haunch, stifle, hock, long foot
    leg(C, [[1.92, 1.52], [2.16, 1.18], [2.31, 0.9], [2.2, 0.66], [2.44, 0.4], [2.7, 0.2]], [0.56, 0.42, 0.24, 0.155, 0.115, 0.13], 0.0405, { c: 0, k: 0.02, e: 0.3 }); lionFoot(C, 2.8, 0.0415);
  C.line(q([2.46, 0.92], [2.36, 0.66], [2.62, 0.34]), 0.011, -0.006);
}

function lionArm(C) {
  // the shoulder's muscle, the upper arm to the elbow, the forearm across the bull, the paw spread on its flank
  limb(C, [[3.46, 2.24], [3.66, 1.92], [3.86, 1.6], [4.24, 1.53], [4.72, 1.47], [5.08, 1.46]], [0.4, 0.37, 0.265, 0.23, 0.165, 0.15], 0.0495, { c: [0.025, 0.01], k: 0.004, e: 0.72 });
  C.limb(q([3.78, 1.42], [3.88, 1.36]), m(0.09, 0.07), 0.05, { c: 0, k: 0.006 });
  C.mass(q([4.95, 1.62], [5.16, 1.68], [5.3, 1.6], [5.3, 1.3], [5.14, 1.24], [4.96, 1.32]), 0.0475, 0.05, { c: 0, k: 0.006 });
  for (let i = 0; i < 4; i++) { const y = 1.63 - i * 0.115, e = [0.5, 0.58, 0.56, 0.44][i]; C.limb(q([5.14, y - 0.01], [5.14 + e * 0.5, y + 0.03 - i * 0.012], [5.12 + e, y - 0.02 - i * 0.02]), m(0.062, 0.066, 0.05), 0.049, { c: [0.009, 0.01], k: 0 }); C.line(q([5.05 + e, y + 0.02 - i * 0.02], [5.14 + e, y - 0.02 - i * 0.02]), 0.006, -0.007); }
  C.mass(q([4.72, 1.32], [4.86, 1.34], [4.96, 1.24], [4.86, 1.16], [4.74, 1.22]), 0.048, 0.02, FINE);   // the thumb's claw
  C.fold(q([3.16, 2.18], [3.36, 1.98], [3.62, 1.94]), 0.05, 0.006); C.line(q([3.5, 1.72], [3.7, 1.86], [3.9, 1.84]), 0.013, -0.006); C.line(q([4.1, 1.62], [4.5, 1.56], [4.86, 1.55]), 0.011, -0.006); C.line(q([4.2, 1.4], [4.55, 1.38], [4.82, 1.4]), 0.01, -0.005);
  // the other paw, over the bull's back at the neck
  C.mass(q([5.34, 2.0], [5.4, 2.2], [5.56, 2.27], [5.74, 2.16], [5.76, 1.98], [5.6, 1.92]), 0.043, 0.05, OVER); for (let i = 0; i < 3; i++) C.line(q([5.48 + i * 0.09, 2.14 - i * 0.01], [5.53 + i * 0.09, 2.04], [5.52 + i * 0.09, 1.93]), 0.008, -0.008);
}

// the lion's face, full to us, in its own frame: u across, v up from between the eyes' line and the muzzle, leaning a little toward its prey
function lionFace(C) {
  const O = [4.88, 2.27], a = -0.1, ca = Math.cos(a), sa = Math.sin(a), f = (...P) => q(...P.map(([u, v, c]) => [O[0] + u * ca + v * sa, O[1] - u * sa + v * ca, c])), both = (g) => { g(1); g(-1); };
  // the ruff of short straight hairs round it
  C.limb(f([-0.02, -0.02], [0.0, 0.1]), m(0.6, 0.6), 0.0425, { c: 0, k: 0.004, e: 0.55 });
  for (let i = 0; i < 34; i++) { const t = -0.6 + i * (Math.PI + 1.2) / 33, c = Math.cos(t), s = Math.sin(t); C.line(f([c * 0.46, s * 0.47 + 0.02], [c * 0.54, s * 0.54 + 0.02], [c * 0.62, s * 0.61 + 0.02]), 0.006, -0.0055); }
  both((d) => { C.mass(f([d * 0.24, 0.36], [d * 0.27, 0.56], [d * 0.38, 0.62], [d * 0.48, 0.5], [d * 0.45, 0.32], [d * 0.34, 0.27]), 0.05, 0.03, FINE); C.line(f([d * 0.36, 0.55], [d * 0.36, 0.44], [d * 0.38, 0.34]), 0.014, -0.009); });
  // skull and cheeks: broad at the eyes, narrowing to the chin
  C.mass(f([0, 0.42], [0.22, 0.4], [0.39, 0.24], [0.43, 0.02], [0.36, -0.2], [0.2, -0.4], [0, -0.47], [-0.2, -0.4], [-0.36, -0.2], [-0.43, 0.02], [-0.39, 0.24], [-0.22, 0.4]), 0.049, 0.07, { c: [0.012, 0.007] });
  both((d) => {
    C.limb(f([d * 0.13, 0.21], [d * 0.25, 0.27], [d * 0.38, 0.17]), m(0.055, 0.085, 0.05), 0.0555, { c: 0, k: 0.004 });   // brow
    C.limb(f([d * 0.2, -0.08], [d * 0.33, -0.06]), m(0.075, 0.07), 0.0515, { c: 0, k: 0.006 });                           // cheekbone
    C.mass(f([d * 0.12, 0.0], [d * 0.15, 0.09], [d * 0.24, 0.125], [d * 0.33, 0.085], [d * 0.42, 0.045], [d * 0.3, 0.02], [d * 0.2, -0.015]), 0.0505, 0.022, { c: [0.014, 0.015], k: 0 }); C.limb(f([d * 0.225, 0.055], [d * 0.235, 0.055]), m(0.058, 0.058), 0.053, { c: 0, k: 0 });   // eye, long-cornered
    C.line(f([d * 0.11, -0.05], [d * 0.115, 0.1], [d * 0.23, 0.175], [d * 0.36, 0.13], [d * 0.46, 0.06]), 0.008, -0.008);
  });
  // the nose: a ridge between two grooves, spreading to the nostrils
  C.mass(f([-0.16, 0.34], [0.16, 0.34], [0.115, 0.1], [0.1, -0.06], [0.15, -0.17], [0.07, -0.25], [-0.07, -0.25], [-0.15, -0.17], [-0.1, -0.06], [-0.115, 0.1]), 0.0545, 0.05, { c: [0.012, 0.006], k: 0.003 });
  both((d) => { C.line(f([d * 0.05, 0.3], [d * 0.09, 0.2], [d * 0.03, 0.17]), 0.008, -0.004); C.line(f([d * 0.05, -0.05], [d * 0.035, -0.16], [d * 0.09, -0.19]), 0.008, -0.006); });
  // the whiskered lips in flutes, drawn up, and the jaw between them
  C.mass(f([-0.12, -0.3], [0.12, -0.3], [0.13, -0.46], [0, -0.52], [-0.13, -0.46]), 0.051, 0.03, FINE);
  both((d) => { for (let i = 0; i < 5; i++) { const x = 0.15 + i * 0.066; C.limb(f([d * (x + 0.005), -0.16 - i * 0.004], [d * (x + 0.035), -0.29 + i * 0.012], [d * (x - 0.015 - i * 0.02), -0.43 + i * 0.035]), m(0.036, 0.047, 0.03), 0.057 - i * 0.0008, { c: [0.007, 0.007], k: 0 }); } C.line(f([d * 0.03, -0.22], [d * 0.07, -0.27], [d * 0.1, -0.22]), 0.009, -0.009); });
  C.line(f([-0.11, -0.33], [0, -0.3], [0.11, -0.33]), 0.01, -0.01);
}

export function lionBull() {
  const C = carve(); C.ink = 'ox';
  bull(C); C.ink = 'beast'; lionBody(C); lionFace(C); lionArm(C);
  return { R: { ops: C.ops }, L: [], S: [], box: [-0.02, -0.02, 4.42, 2.3] };
}
export const meta = {
  id: 'persepolis-site/relief-lionbull', name: { fa: 'شیر و گاو، نقش‌برجستهٔ گوشهٔ پلکان', en: 'The lion on the bull, the stair corner\'s relief' }, kind: 'relief', place: 'persepolis-site', made: 'code',
  size: { w: 4.35, d: 0.055, h: 2.25 }, sources: ['places/persepolis-site/NOTES.md#reliefs'],
};
