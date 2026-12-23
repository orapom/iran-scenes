// The dress and arms of the men on the reliefs, for the second sculptor (relief-raster.js): the court robe with its fan of a sleeve and
// its swinging skirt, the belted tunic over trousers, the laced shoes, the quiver and bow of the one guard, the bow case of the other.
// Our own construction, no outline taken off an image. A man is eight heads tall to the top of his hat (H = 0.92 / 8); a body is a column
// of stations (height, how far to the back, how far to the front), a leg, case or quiver an axis with a half width at each joint, a
// foot a last of one length, and the drapery comes from rules: pleats fan from one line to another, folds hang between a pleat and the
// hem. What the parts are, and how they lie over each other, was learnt by looking at photographs (NOTES.md "Reliefs").
import { loop, inked } from './relief-carve.js';

export const H = 0.115;
const LAND = { ankle: 0.5, knee: 2.1, hem: 2.45, hip: 3.6, belt: 4.55, elbow: 4.75, shoulder: 6.1 };   // the landmarks, in heads from the sole
const q = (...P) => P.map(([x, y, c]) => (c ? [x * H, y * H, c] : [x * H, y * H])), m = (...R) => R.map((r) => r * H);
const mix = (a, b, t) => a + (b - a) * t, mid = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const wider = (P, w) => P.map(([x, y, c]) => [x * w, y, c]);
// a body from its stations, foot to top: [height, back, front], both measured from the axis
const column = (S, foot = [], top = []) => [...foot, ...S.map(([y, , f]) => [f, y]), ...top, ...S.slice().reverse().map(([y, b]) => [-b, y])];
// a smooth run through joints [x, y, half width], and the outline (or one side of it, s of the half width out) round it
const run = (J, n = 4) => { const O = [], N = J.length, at = (i) => J[Math.min(N - 1, Math.max(0, i))]; for (let i = 0; i < N - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); for (let k = 0; k < n; k++) { const t = k / n; O.push([0, 1, 2].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t * t * t))); } } O.push(at(N - 1)); return O; };
const side = (J, s) => { const R = run(J); return R.map((p, i) => { const a = R[Math.max(0, i - 1)], b = R[Math.min(R.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / l * p[2] * s, p[1] + (b[0] - a[0]) / l * p[2] * s]; }); };
const round = (J) => [...side(J, 1), ...side(J, -1).reverse()];
const limb = (C, J, h, o) => { const R = run(J, 3); C.limb(q(...R.map(([x, y]) => [x, y])), m(...R.map((p) => p[2])), h, o); };

// ---------------------------------------------------------------- shoes
// one foot on its last: the heel at x, 1.24 heads long, the instep falling to the toe; laced: three straps over the instep and their knot
const shoe = inked('shoe', (C, x, h, laced) => {
  const L = 1.24, up = (t) => 0.07 + 0.5 * (1 - t) ** 1.35;
  C.mass(q([x - 0.05, 0, 1], [x - 0.1, 0.2], [x - 0.06, 0.4], [x + 0.02, 0.56], [x + 0.4, 0.56], ...[0.46, 0.6, 0.75, 0.9].map((t) => [x + L * t, up(t) + 0.04]), [x + L, 0.075], [x + L * 0.985, 0, 1]), h, 0.017);
  C.line(q([x - 0.05, 0.075], [x + 0.5, 0.085], [x + L * 0.94, 0.06]), 0.0022, -0.0018);
  if (!laced) return;
  for (let i = 0; i < 3; i++) { const t = 0.4 + i * 0.115; C.line(q([x + L * t + 0.03, up(t) + 0.02], [x + L * t - 0.05, up(t) * 0.55], [x + L * t - 0.17, 0.09]), 0.0024, -0.0024); }
  C.line(q([x + 0.0, 0.43], [x + 0.22, 0.35], [x + 0.44, 0.42]), 0.0024, -0.0022); C.beads(q([x + 0.44, 0.42], [x + 0.45, 0.42]), 0.0052, 0.0026);
});
export function shoes(C, dv = 0, laces = true) { shoe(C, -0.83 - 0.08 * dv, 0.0165, laces); shoe(C, 0.32 + 0.06 * dv, 0.0212, laces); }

// ---------------------------------------------------------------- the court robe
const PLEATS = 5, BUNDLE = [0.02, 0.31];   // the skirt's bundle of pleats: its middle and half width
// the skirt: a hem lifted over the instep between two low corners; the pleats fall straight in the middle, from them folds swing to either side
export function robe(C, w = 1) {
  const [bx, bw] = BUNDLE, top = 3.75, lift = 0.92, low = 0.5;
  const S = [[0.9, 0.93, 0.94], [1.6, 0.9, 0.91], [2.4, 0.84, 0.86], [3.1, 0.77, 0.8], [top, 0.7, 0.74]];
  const p = q(...wider(column(S, [[-0.95, low, 1], [-0.62, 0.62], [bx - bw, lift, 1], [bx + bw, lift, 1], [0.64, 0.62], [0.96, low, 1]]), w)), Q = loop(p);
  C.mass(p, 0.0215, 0.04, { e: 0.4 });
  for (const d of [1, -1]) for (let i = 0; i < 9; i++) {   // each hangs from the bundle's edge and swings out to the side, the lower ones to the hem's corner
    const a = [bx + d * bw * 0.9, 3.42 - i * 0.235], b = [d * (0.8 + 0.012 * i), 2.55 - i * 0.25], P = [0, 0.3, 0.62, 0.85, 1].map((t) => [mix(a[0], b[0], t ** 1.35), mix(a[1], b[1], t) - 0.13 * Math.sin(Math.PI * t)]);
    if (b[1] > low) C.fold(q(...wider(d > 0 ? P : P.reverse(), w)), 0.02, d > 0 ? 0.0062 : 0.005, Q);
  }
  // the bundle, every pleat lying over the next and ending in its own small step
  const foot = []; for (let i = 0; i < PLEATS; i++) { const u = bx - bw + 2 * bw * i / PLEATS, v = bx - bw + 2 * bw * (i + 1) / PLEATS; foot.push([u, lift - 0.02, 1], [v - 0.015, lift - 0.12, 1]); }
  C.mass(q(...wider([...foot, [bx + bw, lift, 1], [bx + bw * 1.04, 2.2], [bx + bw * 0.95, 3.4], [bx - bw * 0.95, 3.4], [bx - bw * 1.04, 2.2]], w)), 0.0248, 0.011, { e: 0.6, c: [0.006, 0.005] });
  for (let i = 1; i < PLEATS; i++) { const x = bx - bw + 2 * bw * i / PLEATS; C.fold(q(...wider([[x, lift - 0.1], [x, 2.1], [x * 0.95, 3.4]], w)), 0.0105, 0.0056); }
}
// the upper part: cut so wide that it is its own sleeve. Below the elbow it hangs as a fan of pleats, gathered at the back and
// opening forward; their ends step down from the front to a point behind; before them the cloth sags in deep curves over the girdle
const FAN = { from: [[-0.12, 4.75], [-0.7, 4.3]], to: [[0.42, 3.98], [-0.3, 3.2]], n: 7 };
export function robeTop(C, w = 1, far = true) {
  const Z = (P) => q(...wider(P, w));
  if (far) limb(C, [[-0.5, 5.0, 0.2], [-0.66, 4.5, 0.24], [-0.72, 3.9, 0.2], [-0.62, 3.25, 0.1]].map(([x, y, r]) => [x * w, y, r]), 0.019, { e: 0.45 });
  const S = [[3.95, 0.8, 0.88], [4.4, 0.8, 0.86], [4.9, 0.79, 0.77], [5.4, 0.74, 0.66], [5.8, 0.62, 0.52]];
  const p = Z(column(S, [[-0.74, 3.55], [-0.4, 3.34], [0.02, 3.36], [0.46, 3.28], [0.8, 3.5]], [[0.3, 6.2], [-0.08, 6.36], [-0.42, 6.2]])), Q = loop(p);
  C.mass(p, 0.0262, 0.05, { e: 0.36, c: [0.008, 0.007] });
  // the sagging curves, from the front edge down and back to the pleats' ends
  for (let i = 0; i < 4; i++) { const a = [0.8, 4.62 - i * 0.3], b = mid([0.36, 3.92], [-0.12, 3.44], i / 3); C.fold(Z([b, [mix(b[0], a[0], 0.38), b[1] - 0.07], [mix(b[0], a[0], 0.8), mix(b[1], a[1], 0.36)], a]), 0.017, 0.0044, Q); }
  // the fan: its lower edge a flight of steps, one for each pleat
  const end = (t) => mid(FAN.to[0], FAN.to[1], t), org = (t) => mid(FAN.from[0], FAN.from[1], t), edge = [];
  for (let i = 0; i < FAN.n; i++) { const a = end(i / FAN.n), b = end((i + 1) / FAN.n); edge.push([a[0] + 0.05, a[1] + 0.03, 1], [mix(a[0], b[0], 0.7) + 0.035, mix(a[1], b[1], 0.7) - 0.1, 1]); }
  const was = C.ink; C.ink = 'fan'; C.mass(Z([[-0.1, 4.85], ...edge, [FAN.to[1][0] - 0.12, FAN.to[1][1] - 0.02], [-0.55, 3.6], [-0.74, 4.1], [-0.72, 4.75]]), 0.0288, 0.016, { e: 0.62, c: [0.006, 0.006], k: 0.003 });
  for (let i = 1; i < FAN.n; i++) { const t = i / FAN.n, a = org(t), b = end(t); C.fold(Z([[b[0] + 0.02, b[1] - 0.02], [mix(a[0], b[0], 0.55) - 0.06, mix(a[1], b[1], 0.55)], a]), 0.0125, 0.0056); }
  C.ink = was;
}

// ---------------------------------------------------------------- tunic and trousers
export function tunic(C, w, dv, bare) {
  const s = 0.1 * dv, { ankle, knee, hem, belt } = LAND, calf = bare ? 0.3 : 0.36, was = C.ink; C.ink = bare ? 'skin' : 'legs';
  limb(C, [[-0.3, hem + 0.6, 0.5], [-0.42 - s * 0.5, knee, bare ? 0.3 : 0.37], [-0.6 - s, 1.5, calf], [-0.62 - s, 0.95, bare ? 0.19 : 0.27], [-0.62 - s, ankle, bare ? 0.17 : 0.24]], 0.0185, { e: 0.35 });
  limb(C, [[0.2, hem + 0.6, 0.55], [0.34 + s * 0.4, knee, bare ? 0.33 : 0.41], [0.38 + s * 0.7, 1.5, calf + 0.02], [0.5 + s * 0.8, 0.95, bare ? 0.2 : 0.28], [0.55 + s * 0.8, ankle, bare ? 0.175 : 0.25]], 0.0232, { e: 0.35 });
  if (bare) for (const x of [-0.5, 0.42]) { C.line(q([x + 0.14, 1.95], [x + 0.1, 1.5], [x + 0.12, 1.05]), 0.004, -0.002); C.line(q([x - 0.1, 2.08], [x + 0.08, 2.0], [x + 0.24, 2.1]), 0.0036, -0.0018); }   // shin and knee
  else {   // the trousers' long crease, and the cloth gathered where it goes into the shoe
    C.line(q([0.46 + s * 0.4, 2.2], [0.56 + s * 0.6, 1.5], [0.62 + s * 0.8, 0.85]), 0.0028, -0.0017);
    for (const [x, d] of [[0.55 + s * 0.8, 1], [-0.62 - s, 1]]) for (let i = 0; i < 2; i++) C.fold(q([x - 0.24, 0.8 + i * 0.13], [x, 0.74 + i * 0.13], [x + 0.24, 0.83 + i * 0.13]), 0.007, 0.0018 * d);
  }
  C.ink = was; const S = [[2.9, 0.84, 0.88], [3.5, 0.79, 0.84], [4.1, 0.69, 0.75], [belt + 0.1, 0.61, 0.66]], sag = (x) => hem - 0.05 * Math.cos(x * 1.6);
  const p = q(...wider(column(S, [[-0.88, sag(-0.88), 1], [0, sag(0)], [0.93, sag(0.93), 1]]), w)), Q = loop(p);
  C.mass(p, 0.0245, 0.04, { e: 0.4 });
  C.line(q(...wider([-0.86, -0.3, 0.3, 0.91].map((x) => [x, sag(x) + 0.12]), w)), 0.0026, -0.002, Q);
  for (const [x, y, l] of [[-0.5, hem + 0.2, 0.9], [0.62, hem + 0.2, 0.7]]) C.fold(q(...wider([[x, y], [x * 0.94, y + l * 0.5], [x * 0.8, y + l]], w)), 0.012, 0.0016, Q);   // the cloth's slight stand over the thighs
}
export function torso(C, w = 1, neckline = true) {
  const { belt } = LAND, S = [[belt - 0.1, 0.62, 0.66], [4.95, 0.68, 0.72], [5.4, 0.7, 0.7], [5.8, 0.6, 0.56]];
  C.mass(q(...wider(column(S, [], [[0.3, 6.18], [-0.06, 6.34], [-0.42, 6.16]]), w)), 0.0262, 0.048, { e: 0.36 });
  if (neckline) C.line(q(...wider([[0.5, 5.86], [0.22, 5.66], [-0.1, 5.8]], w)), 0.003, -0.0018);
}
export const belt = inked('belt', (C, w = 1, ends = true) => {
  const line = (d) => [-0.66, -0.2, 0.3, 0.7].map((x) => [x, LAND.belt - 0.045 * x + d - 0.05 * Math.cos(x * 2)]), t = 0.1;
  C.mass(q(...wider([...line(-t), ...line(t).reverse()], w)), 0.0282, 0.007, { c: [0.004, 0.0035] });
  if (ends) { C.limb(q(...wider([[0.5, 4.45], [0.56, 4.0], [0.5, 3.5]], w)), m(0.065, 0.06, 0.08), 0.0288, { c: [0.004, 0.003] }); C.mass(q(...wider([[0.4, 4.64], [0.6, 4.62], [0.61, 4.38], [0.41, 4.36]], w)), 0.0303, 0.008); }
  for (const d of [-0.035, 0.035]) C.line(q(...wider(line(d), w)), 0.0018, -0.0014);
});

// ---------------------------------------------------------------- arms: the quiver with the bow over the shoulder; the bow case at the hip
export const quiver = inked('leather', (C) => {
  const J = [[-0.72, 4.2, 0.2], [-0.92, 5.1, 0.29], [-1.12, 6.0, 0.36], [-1.29, 6.95, 0.4]], at = (t, s) => { const L = side(J, s), i = Math.round(t * (L.length - 1)); return L[i]; };
  C.mass(q(...side(J, 1).map((p, i, A) => (i === A.length - 1 ? [...p, 1] : p)), ...side(J, -1).reverse().map((p, i) => (i ? p : [...p, 1]))), 0.018, 0.02);
  for (const d of [0.12, 0.2]) { const a = at(1, 0.94), b = at(1, -0.94); C.line(q([a[0] + 0.02, a[1] - d], [b[0] + 0.02, b[1] - d]), 0.0024, -0.0018); }   // the lid
  const s = [-1.42, 6.05];   // the strap from the shoulder to its stud, two tasselled cords below it
  C.limb(q([-0.2, 6.2], [-0.8, 6.18], s), m(0.058, 0.058, 0.058), 0.0205, { c: [0.003, 0.003] }); C.limb(q(s, [s[0] - 0.01, s[1]]), m(0.1, 0.1), 0.0225, { c: [0.003, 0.003] });
  for (let i = 0; i < 3; i++) { const x = s[0] + 0.12 + (i - 1) * 0.13; C.limb(q([s[0] + 0.12, 5.35], [x, 4.85], [x + (i - 1) * 0.03, 4.5]), m(0.016, 0.026, 0.055), 0.0155, { c: 0 }); }
  C.limb(q([s[0] + 0.03, 5.9], [s[0] + 0.12, 5.35]), m(0.018, 0.018), 0.0155, { c: 0 });
});
export const bowOver = inked('wood', (C) => {
  // below the arm: the lower limb down the back of the robe, its end curled forward
  limb(C, [[-0.5, 4.3, 0.045], [-0.56, 3.5, 0.062], [-0.53, 2.85, 0.07], [-0.4, 2.42, 0.064], [-0.2, 2.36, 0.055], [-0.14, 2.52, 0.03]], 0.0288, { c: [0.004, 0.004] });
  // above it: from behind the hat, round the neck and down over the breast under the arm, the tip a duck's head turned back
  limb(C, [[-0.94, 7.1, 0.04], [-0.92, 7.28, 0.07], [-0.78, 7.33, 0.07], [-0.7, 7.1, 0.072], [-0.5, 6.6, 0.08], [0.02, 6.1, 0.08], [0.32, 5.6, 0.07], [0.42, 5.05, 0.05]], 0.0345, { c: [0.005, 0.007], k: 0 });
  C.limb(q([-0.8, 7.2], [-0.74, 6.2], [-0.62, 5.0], [-0.6, 3.9]), m(0.018, 0.018, 0.018, 0.018), 0.031, { c: [0.003, 0.003] });
});
// the case: a leather bag along an axis from its blunt foot before the thigh to its narrow mouth behind the back
export const gorytos = inked('leather', (C, w = 1) => {
  const J = [[1.04, 2.2, 0.05], [0.98, 2.27, 0.25], [0.86, 2.42, 0.42], [0.66, 2.72, 0.58], [0.3, 3.24, 0.7], [-0.2, 3.86, 0.7], [-0.72, 4.46, 0.54], [-1.08, 4.92, 0.26], [-1.24, 5.14, 0.17]].map(([x, y, r]) => [x * w, y, r]);
  const rim = (s, a, b) => side(J, s).slice(a, b), n = side(J, 1).length;
  C.limb(q([-0.25 * w, 2.6], [-0.55 * w, 2.36], [-0.86 * w, 2.4]), m(0.09, 0.075, 0.03), 0.026, { c: [0.003, 0.003] });   // the tie's end, hanging behind it
  C.mass(q(...round(J)), 0.0318, 0.034, { e: 0.42, c: [0.009, 0.0085] });
  C.line(q(...rim(-0.82, 2, Math.round(n * 0.6))), 0.0036, -0.0042); C.line(q(...rim(-0.64, 3, Math.round(n * 0.6))), 0.0026, -0.0028);   // the flap's doubled border
  const k = Math.round(n * 0.6), a = side(J, -0.62)[k], b = side(J, 0.86)[Math.round(n * 0.36)]; C.line(q(a, mid(a, b, 0.5), b), 0.0026, -0.0022);   // its seam
  C.mass(q([a[0] - 0.13, a[1] + 0.2], [a[0] + 0.15, a[1] + 0.2], [a[0] + 0.15, a[1] - 0.26], [a[0] - 0.13, a[1] - 0.26]), 0.0328, 0.012, { c: 0 });
  for (let i = 0; i < 3; i++) for (const d of [-0.055, 0.075]) C.beads(q([a[0] + d, a[1] + 0.12 - i * 0.15], [a[0] + d + 0.001, a[1] + 0.12 - i * 0.15]), 0.0058, 0.0034);
  // the bow's end out of the mouth: a bird's head, the beak curled in under it
  const e = [-1.45 * w, 5.02]; limb(C, [[-1.2 * w, 5.1, 0.17], [-1.32 * w, 5.24, 0.18], [e[0], e[1] + 0.1, 0.21], [e[0] + 0.01, e[1] - 0.02, 0.21]], 0.0326, { c: [0.005, 0.006], k: 0.003 });
  C.line(q([e[0] + 0.2, e[1] + 0.06], [e[0] + 0.1, e[1] - 0.1], [e[0] - 0.07, e[1] - 0.09], [e[0] - 0.09, e[1] + 0.06], [e[0] + 0.02, e[1] + 0.1]), 0.0032, -0.0042); C.beads(q([e[0], e[1] + 0.01], [e[0] + 0.001, e[1] + 0.01]), 0.0055, 0.0034);
});
export const meta = {
  id: 'persepolis-site/relief-dress', name: { fa: 'جامه و سلاح مردان نقش‌برجسته‌ها', en: 'Dress and arms of the men of the reliefs' }, kind: 'relief', place: 'persepolis-site', made: 'code',
  size: { w: 0.4, d: 0.035, h: 0.8 }, sources: ['places/persepolis-site/NOTES.md#reliefs'],
};
