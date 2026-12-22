// The carved figures of the Tachara that the Apadana's friezes do not have, as solids for the shared relief sculptor
// (apadana-sculpt.js: outlines raised to a height, rounded at the edge, strokes cut in): the king in his tall crown with the
// staff and the flower, his attendants with parasol, fly whisk and towel, the royal hero with dagger or lion cub, the rampant
// lion, bull and winged monster he fights, the servants of the stairs, the lion on the bull. No names, no text.
// A standing figure is 0.92 high here (as personSolids), placed at its true size by tachara-atlas.js. Drawn from the photographs
// (records in the work folder) and the report's plates described in its text.
import { personSolids } from './apadana-figures.js';

const cap = (a, b, ra, rb, h, k = 0.003) => ({ t: 'cap', a, b, ra, rb, h, rd: Math.max(ra, rb) * 0.95, wf: 0.45, k });
const ell = (c, r, h, k = 0.003) => ({ t: 'ell', c, r, h, rd: Math.min(r[0], r[1]) * 0.85, wf: 0.45, k });
const poly = (p, h, rd = 0.015, k = 0.002) => ({ t: 'poly', poly: p, h, rd, wf: 0.5, k });
const seg = (a, b, w, h) => ({ t: 'seg', a, b, w, h });
const ring = (c, R, w, h) => ({ t: 'ring', c, R, w, h });
const path = (P, w, h) => P.slice(1).map((p, i) => seg(P[i], p, w, h));
const more = (sol, L = [], S = [], box = sol.box) => ({ ...sol, L: [...sol.L, ...L], S: [...sol.S, ...S], box });
const head = { hat: 'bare', dress: 'robe' };

// the robe's long falling folds, cut deeper than on the small friezes (the jambs' figures are over life size)
const folds = [...Array.from({ length: 6 }, (_, i) => path([[-0.05 + i * 0.012, 0.46], [-0.09 + i * 0.022, 0.25], [-0.115 + i * 0.03, 0.05]], 0.0035, -0.003)), path([[0.09, 0.44], [0.12, 0.26], [0.14, 0.06]], 0.004, 0.002)].flat();

export const FIG = {
  guard: () => personSolids({ hat: 'fluted', dress: 'robe', hold: 'spear' }),
  guard2: () => personSolids({ hat: 'fluted', dress: 'robe', hold: 'spear', v: 1 }),
  // the guardrooms' guard behind a tall wicker shield
  shieldGuard: () => more(personSolids({ hat: 'bare', dress: 'robe', hold: 'spear', quiver: false }), [poly([[0.05, 0.03], [0.3, 0.03], [0.3, 0.58], [0.05, 0.58]], 0.026, 0.01)],
    [...Array.from({ length: 9 }, (_, i) => seg([0.065 + i * 0.027, 0.045], [0.065 + i * 0.027, 0.565], 0.0035, -0.0022)), ...[0.2, 0.4].map((y) => seg([0.055, y], [0.295, y], 0.006, 0.002))]),
  king: () => more(personSolids({ hat: 'fluted', dress: 'robe', hold: 'flower', quiver: false }),
    [poly([[-0.066, 0.838], [0.074, 0.838], [0.09, 0.972], [-0.084, 0.972]], 0.0215, 0.01),                      // the tall crown
      poly([[0.012, 0.725], [0.088, 0.722], [0.086, 0.592], [0.026, 0.592]], 0.0215, 0.012),                      // the long square beard
      cap([0.01, 0.64], [0.1, 0.5], 0.03, 0.022, 0.022), cap([0.1, 0.5], [0.205, 0.545], 0.021, 0.017, 0.0235), ell([0.215, 0.55], [0.019, 0.022], 0.025),
      cap([0.218, 0.012], [0.218, 0.78], 0.0075, 0.0075, 0.02, 0.001), ell([0.218, 0.785], [0.014, 0.013], 0.022)],   // the long staff
    [...folds, seg([-0.07, 0.852], [0.077, 0.852], 0.004, 0.0022), ...Array.from({ length: 7 }, (_, i) => seg([-0.068 + i * 0.022, 0.95], [-0.07 + i * 0.0225, 0.972], 0.003, -0.003)),
      ...Array.from({ length: 6 }, (_, j) => Array.from({ length: 4 }, (_, i) => ring([0.032 + i * 0.015, 0.605 + j * 0.018], 0.0055, 0.0022, -0.002))).flat()], [-0.2, -0.01, 0.36, 0.985]),
  attendant: () => more(personSolids({ ...head, hold: 'none', v: 1 }), [cap([0.02, 0.62], [0.12, 0.6], 0.024, 0.018, 0.022), ell([0.135, 0.605], [0.02, 0.018], 0.0235)], folds),
  // the towel over the arm, the fly whisk held up
  whisk: () => more(personSolids({ ...head, hold: 'none' }), [cap([0.02, 0.62], [0.13, 0.62], 0.024, 0.018, 0.022), cap([0.135, 0.6], [0.2, 0.9], 0.007, 0.006, 0.02), poly([[0.19, 0.88], [0.215, 0.885], [0.3, 0.975], [0.25, 0.98]], 0.018, 0.008),
    poly([[0.03, 0.46], [0.085, 0.46], [0.09, 0.27], [0.035, 0.27]], 0.024, 0.008)], [...folds, seg([0.06, 0.45], [0.062, 0.28], 0.003, -0.003), ...[0, 1, 2].map((i) => seg([0.21 + i * 0.012, 0.9], [0.255 + i * 0.016, 0.97], 0.002, -0.002))]),
  bottle: () => personSolids({ ...head, hold: 'jar' }),
  censer: () => more(personSolids({ ...head, hold: 'flower' }), [cap([0.02, 0.6], [0.08, 0.46], 0.024, 0.018, 0.022), poly([[0.055, 0.41], [0.135, 0.41], [0.122, 0.31], [0.068, 0.31]], 0.024, 0.012)], [...folds, ...path([[0.058, 0.41], [0.095, 0.47], [0.132, 0.41]], 0.0035, 0.002)]),
  hero: () => more(personSolids({ ...head, hold: 'none' }), [cap([0.02, 0.69], [0.13, 0.7], 0.026, 0.021, 0.022), cap([0.13, 0.7], [0.215, 0.79], 0.02, 0.016, 0.0225), ell([0.222, 0.8], [0.018, 0.02], 0.024),
    poly([[0.06, 0.435], [0.06, 0.405], [0.21, 0.4], [0.23, 0.418], [0.21, 0.432]], 0.022, 0.006)], folds),   // the far hand on the beast's brow, the dagger in its belly
  heroCub: () => more(personSolids({ ...head, hold: 'cub' }), [ell([0.235, 0.7], [0.036, 0.034], 0.024), cap([0.08, 0.62], [0.09, 0.45], 0.03, 0.018, 0.0225), cap([0.12, 0.6], [0.13, 0.46], 0.02, 0.012, 0.022), cap([0.06, 0.59], [0.19, 0.57], 0.02, 0.016, 0.0245)],
    [...folds, ...Array.from({ length: 9 }, (_, i) => { const a = i * 0.7; return seg([0.235 + Math.cos(a) * 0.018, 0.7 + Math.sin(a) * 0.018], [0.235 + Math.cos(a) * 0.036, 0.7 + Math.sin(a) * 0.034], 0.0025, -0.0025); })]),
  servantM: (h, v) => personSolids({ hat: 'cap', dress: 'tunic', hold: h, v }), servantP: (h, v) => personSolids({ hat: 'hood', dress: 'robe', hold: h, v }),
  lion: () => rampant('lion'), bull: () => rampant('bull'), monster: () => rampant('monster'),
  lionBull, sphinx, disc,
};
// a beast reared on its hind legs, facing +x: muscles as separate masses, their borders cut
function rampant(kind) {
  const L = [], S = [], B = 0.019, N = 0.0215, bull = kind === 'bull', mon = kind === 'monster';
  L.push(poly([[-0.13, 0.27], [-0.1, 0.4], [-0.06, 0.55], [-0.02, 0.68], [0.05, 0.74], [0.11, 0.7], [0.12, 0.6], [0.085, 0.48], [0.06, 0.36], [0.03, 0.26], [-0.05, 0.2]], B, 0.024));
  L.push(ell([-0.055, 0.29], [0.075, 0.09], N, 0.006), ell([0.045, 0.6], [0.062, 0.078], N, 0.006));   // haunch, shoulder
  // hind legs: the near one stepping, the far one back
  for (const [dx, h] of [[0.09, 0.0165], [0, N]]) { L.push(cap([-0.045 + dx, 0.25], [0.02 + dx, 0.17], 0.042, 0.028, h), cap([0.02 + dx, 0.17], [-0.03 + dx, 0.075], 0.024, 0.015, h), cap([-0.03 + dx, 0.075], [-0.005 + dx, 0.02], 0.015, 0.014, h), ell([0.018 + dx, 0.014], [0.034, 0.014], h));
    if (!bull) for (let i = 0; i < 3; i++) S.push(seg([0.022 + dx + i * 0.01, 0.024], [0.032 + dx + i * 0.01, 0.004], 0.002, -0.003)); }
  // forelegs: one on the man's arm, one pushing at his hip
  L.push(cap([0.07, 0.63], [0.165, 0.6], 0.03, 0.02, N), cap([0.165, 0.6], [0.225, 0.66], 0.019, 0.015, N), ell([0.235, 0.675], [0.02, 0.018], N));
  L.push(cap([0.07, 0.55], [0.15, 0.46], 0.026, 0.018, 0.0175), cap([0.15, 0.46], [0.225, 0.47], 0.017, 0.014, 0.0175), ell([0.238, 0.47], [0.02, 0.016], 0.018));
  L.push(cap([0.05, 0.7], [0.09, 0.8], 0.058, 0.042, N, 0.008));   // the neck
  if (bull) {
    L.push(cap([0.085, 0.825], [0.165, 0.775], 0.04, 0.024, 0.024), cap([0.09, 0.86], [0.12, 0.92], 0.011, 0.007, 0.022), cap([0.12, 0.92], [0.165, 0.935], 0.007, 0.004, 0.022), cap([0.06, 0.85], [0.02, 0.865], 0.013, 0.007, 0.021));
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) S.push(ring([0.09 - j * 0.017 - i * 0.004, 0.77 - i * 0.034 + j * 0.006], 0.0065, 0.0025, -0.0028));   // the dewlap's curls
    S.push(ring([0.108, 0.832], 0.008, 0.0025, -0.003), seg([0.16, 0.768], [0.182, 0.78], 0.002, -0.003));
  } else {
    L.push(ell([0.06, 0.79], [0.082, 0.085], 0.022, 0.004), cap([0.095, 0.825], [0.155, 0.81], 0.038, 0.026, 0.0245), cap([0.11, 0.775], [0.15, 0.765], 0.016, 0.012, 0.022), ell([0.075, 0.872], [0.017, 0.021], 0.024));   // mane, face, jaw, ear
    for (let i = 0; i < 22; i++) { const a = 0.9 + i * 0.235, r0 = 0.045, r1 = 0.078; S.push(seg([0.06 + Math.cos(a) * r0, 0.79 + Math.sin(a) * r0], [0.06 + Math.cos(a + 0.18) * r1, 0.79 + Math.sin(a + 0.18) * r1], 0.0032, -0.0032)); }
    S.push(ring([0.122, 0.835], 0.0075, 0.0025, -0.003), seg([0.12, 0.79], [0.172, 0.79], 0.004, -0.007), seg([0.13, 0.81], [0.165, 0.82], 0.002, -0.0025));
    if (mon) L.push(cap([0.075, 0.87], [0.12, 0.965], 0.01, 0.006, 0.022));   // the horn
  }
  if (mon) {   // the wing over the back, feather by feather; the scorpion's tail
    L.push(poly([[0.03, 0.62], [-0.08, 0.66], [-0.17, 0.78], [-0.225, 0.9], [-0.215, 0.965], [-0.16, 0.95], [-0.09, 0.86], [0.0, 0.74]], 0.0195, 0.01));
    for (let i = 0; i < 7; i++) { const t = i / 7; S.push(...path([[0.0 - t * 0.05, 0.63 + t * 0.07], [-0.1 - t * 0.02, 0.7 + t * 0.09], [-0.21 + t * 0.02, 0.89 + t * 0.06]], 0.003, -0.003)); }
    const T = [[-0.12, 0.27], [-0.18, 0.24], [-0.225, 0.29], [-0.235, 0.36], [-0.21, 0.42], [-0.17, 0.43]]; T.slice(1).forEach((p, i) => L.push(cap(T[i], p, 0.019 - i * 0.002, 0.017 - i * 0.002, 0.018, 0.001)));
  } else L.push(cap([-0.11, 0.25], [-0.17, 0.17], 0.012, 0.009, 0.017), cap([-0.17, 0.17], [-0.2, 0.26], 0.009, 0.008, 0.017), ell([-0.2, 0.29], [0.014, 0.03], 0.018));
  S.push(...path([[-0.115, 0.36], [-0.02, 0.385], [0.02, 0.33], [0.01, 0.24]], 0.003, -0.0026), ...path([[-0.02, 0.63], [0.0, 0.53], [0.07, 0.52], [0.1, 0.57]], 0.003, -0.0026));   // the haunch's and the shoulder's borders
  for (let i = 0; i < 4; i++) S.push(seg([-0.05 + i * 0.02, 0.5 - i * 0.03], [0.0 + i * 0.018, 0.47 - i * 0.03], 0.003, -0.0016));   // the ribs
  return { L, S, box: [-0.27, -0.01, 0.28, 0.985] };
}
// the lion that has leapt on the bull's haunch, metres, +x up the stair's slope toward the middle: origin at the ground under the group's
// low end, 2.75 long, 1.55 high (cm-09)
function lionBull() {
  const L = [], S = [], B = 0.024, N = 0.029;
  // the bull: reared, its head turned back over its shoulder to the lion
  L.push(poly([[1.18, 0.38], [1.24, 0.66], [1.5, 0.84], [1.85, 1.02], [2.12, 1.16], [2.36, 1.12], [2.45, 0.92], [2.36, 0.7], [2.1, 0.55], [1.8, 0.45], [1.5, 0.32]], B, 0.06));
  L.push(ell([1.4, 0.56], [0.2, 0.25], N, 0.01), ell([2.2, 0.9], [0.18, 0.23], N, 0.01), cap([2.18, 1.02], [2.19, 1.31], 0.21, 0.135, N, 0.03));
  L.push(cap([1.38, 0.42], [1.55, 0.24], 0.1, 0.06, N), cap([1.55, 0.24], [1.42, 0.08], 0.05, 0.038, N), ell([1.46, 0.035], [0.075, 0.035], N), cap([1.62, 0.42], [1.86, 0.22], 0.085, 0.052, 0.02), cap([1.86, 0.22], [1.78, 0.07], 0.045, 0.036, 0.02), ell([1.82, 0.035], [0.07, 0.035], 0.02));
  L.push(cap([2.32, 0.8], [2.56, 0.88], 0.075, 0.05, N), cap([2.56, 0.88], [2.5, 0.66], 0.045, 0.036, N), ell([2.5, 0.62], [0.04, 0.05], N), cap([2.28, 0.68], [2.5, 0.52], 0.065, 0.045, 0.021), cap([2.5, 0.52], [2.4, 0.34], 0.04, 0.032, 0.021));
  L.push(cap([2.17, 1.35], [1.9, 1.19], 0.11, 0.066, 0.0325, 0.01), cap([2.1, 1.44], [1.99, 1.5], 0.027, 0.022, 0.029), cap([1.99, 1.5], [1.97, 1.58], 0.022, 0.011, 0.029), cap([2.23, 1.44], [2.32, 1.5], 0.032, 0.012, 0.027));   // the head, horn, ear
  S.push(ring([2.06, 1.33], 0.021, 0.007, -0.007), seg([1.85, 1.17], [1.93, 1.14], 0.006, -0.007), ring([1.87, 1.22], 0.008, 0.005, -0.005));
  for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) S.push(ring([2.33 - j * 0.045 - i * 0.004, 1.24 - i * 0.055], 0.017, 0.006, -0.006));   // the chest's rows of curls
  for (let i = 0; i < 10; i++) S.push(ring([1.42 + i * 0.075, 0.79 + i * 0.04], 0.015, 0.0055, -0.005));
  S.push(...path([[1.58, 0.78], [1.62, 0.55], [1.5, 0.36]], 0.009, -0.006), ...path([[2.02, 1.02], [2.03, 0.8], [2.16, 0.66]], 0.009, -0.006));
  // the lion: low and long, its mane and face full to us, the forepaws on the bull's back
  L.push(poly([[0.1, 0.42], [0.2, 0.62], [0.5, 0.68], [0.85, 0.78], [1.15, 0.86], [1.22, 0.62], [1.05, 0.45], [0.7, 0.4], [0.35, 0.28]], N, 0.06));
  L.push(ell([0.3, 0.46], [0.19, 0.2], 0.031, 0.01), ell([1.12, 0.74], [0.24, 0.235], 0.0315, 0.01), cap([1.16, 0.74], [1.3, 0.7], 0.12, 0.085, 0.0335, 0.012), ell([1.02, 0.9], [0.04, 0.045], 0.032), ell([1.24, 0.9], [0.04, 0.045], 0.032));
  L.push(cap([0.26, 0.36], [0.42, 0.2], 0.09, 0.055, 0.031), cap([0.42, 0.2], [0.24, 0.07], 0.05, 0.036, 0.031), ell([0.3, 0.035], [0.09, 0.035], 0.031), cap([0.5, 0.36], [0.72, 0.18], 0.07, 0.046, 0.021), cap([0.72, 0.18], [0.6, 0.06], 0.042, 0.034, 0.021), ell([0.66, 0.035], [0.08, 0.035], 0.021));
  L.push(cap([1.2, 0.6], [1.5, 0.56], 0.07, 0.05, 0.033), ell([1.56, 0.55], [0.07, 0.05], 0.0335), cap([1.18, 0.88], [1.46, 0.98], 0.06, 0.045, 0.031), ell([1.52, 0.99], [0.065, 0.045], 0.0325));
  L.push(cap([0.12, 0.5], [-0.02, 0.36], 0.03, 0.024, 0.022), cap([-0.02, 0.36], [-0.12, 0.44], 0.022, 0.02, 0.022), ell([-0.14, 0.49], [0.035, 0.06], 0.023));
  for (let r = 0; r < 3; r++) for (let i = 0; i < 20; i++) { const a = i * 0.314 + r * 0.15, q = 0.12 + r * 0.045; S.push(seg([1.12 + Math.cos(a) * q, 0.74 + Math.sin(a) * q], [1.12 + Math.cos(a + 0.14) * (q + 0.05), 0.74 + Math.sin(a + 0.14) * (q + 0.05)], 0.008, -0.006)); }
  S.push(ring([1.12, 0.79], 0.02, 0.007, -0.006), ring([1.26, 0.78], 0.018, 0.006, -0.006), ...path([[1.19, 0.8], [1.2, 0.71], [1.24, 0.69]], 0.007, -0.005), ...path([[1.12, 0.65], [1.22, 0.62], [1.32, 0.65]], 0.009, -0.008));
  for (const [x, y] of [[1.56, 0.55], [1.52, 0.99], [0.3, 0.035]]) for (let i = 0; i < 3; i++) S.push(seg([x + 0.01, y - 0.024 + i * 0.024], [x + 0.065, y - 0.028 + i * 0.024], 0.005, -0.007));
  S.push(...path([[0.46, 0.62], [0.5, 0.44], [0.4, 0.3]], 0.009, -0.006)); for (let i = 0; i < 5; i++) S.push(seg([0.6 + i * 0.075, 0.64], [0.63 + i * 0.075, 0.48], 0.008, -0.0035));
  return { L, S, box: [-0.2, -0.01, 2.66, 1.58] };
}
// a seated sphinx (0.62 high), its near paw raised, and the winged ring they face (1.5 wide), for the portico's parapet as built
function sphinx() {
  const s = personSolids({ hat: 'fluted', dress: 'robe', hold: 'none' }), L = s.L.filter((p) => p.t === 'hf').map((p) => ({ ...p, ox: p.ox + 0.12, oy: p.oy - 0.32 })), S = [];
  L.push(poly([[-0.3, 0.02], [-0.32, 0.17], [-0.22, 0.27], [0.0, 0.33], [0.1, 0.42], [0.2, 0.4], [0.21, 0.24], [0.12, 0.14], [-0.02, 0.02]], 0.019, 0.02), ell([-0.18, 0.13], [0.11, 0.11], 0.021, 0.005), cap([0.14, 0.26], [0.15, 0.04], 0.03, 0.022, 0.02), ell([0.175, 0.018], [0.04, 0.018], 0.02), cap([0.17, 0.27], [0.3, 0.3], 0.028, 0.02, 0.0215), ell([0.32, 0.31], [0.028, 0.02], 0.022));
  L.push(poly([[0.1, 0.3], [-0.06, 0.33], [-0.2, 0.46], [-0.25, 0.6], [-0.17, 0.61], [-0.04, 0.53], [0.09, 0.42]], 0.0205, 0.01), cap([-0.31, 0.08], [-0.39, 0.16], 0.012, 0.01, 0.017), cap([-0.39, 0.16], [-0.36, 0.3], 0.01, 0.008, 0.017));
  for (let i = 0; i < 6; i++) { const t = i / 6; S.push(...path([[0.06, 0.32 + t * 0.09], [-0.08 + t * 0.03, 0.36 + t * 0.13], [-0.22 + t * 0.08, 0.55 + t * 0.05]], 0.003, -0.003)); }
  return { L, S, box: [-0.42, -0.01, 0.36, 0.68] };
}
function disc() {
  const L = [ell([0, 0.36], [0.1, 0.1], 0.024), poly([[-0.09, 0.27], [0.09, 0.27], [0.15, 0.06], [-0.15, 0.06]], 0.02, 0.012)], S = [ring([0, 0.36], 0.068, 0.012, -0.009)];
  for (const d of [-1, 1]) { L.push(poly([[d * 0.08, 0.44], [d * 0.72, 0.47], [d * 0.75, 0.4], [d * 0.6, 0.3], [d * 0.09, 0.28]], 0.02, 0.012)); for (let i = 0; i < 3; i++) S.push(seg([d * 0.09, 0.4 - i * 0.04], [d * (0.7 - i * 0.05), 0.42 - i * 0.045], 0.004, -0.004)); for (let i = 0; i < 9; i++) S.push(seg([d * (0.15 + i * 0.065), 0.46], [d * (0.13 + i * 0.06), 0.3], 0.003, -0.0025)); }
  for (let i = 0; i < 6; i++) S.push(seg([-0.075 + i * 0.03, 0.26], [-0.12 + i * 0.048, 0.07], 0.003, -0.003));
  return { L, S, box: [-0.78, 0, 0.78, 0.5] };
}
