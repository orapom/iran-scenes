// The carved figures of the tombs that the palaces' friezes do not have, as solids for the shared relief sculptor (apadana-sculpt.js), drawn from the survey's plates: the king with his bow before the
// fire, one hand raised; the winged symbol with straight, square-ended wings; the bearers of the throne, arms linked; the mourners, a sleeve raised to the mouth; the bearer of the bow case and axe;
// the horned lion's head on the throne's legs; the lions of the frieze. The guards, their robes and heads are the Apadana's and the Tripylon's. No names, no text.
import { personSolids } from './apadana-figures.js';
import { draped } from './tripylon-figures.js';

const cap = (a, b, ra, rb, h, k = 0.004) => ({ t: 'cap', a, b, ra, rb, h, rd: Math.max(ra, rb) * 0.95, wf: 0.45, k }), ell = (c, r, h, k = 0.004) => ({ t: 'ell', c, r, h, rd: Math.min(r[0], r[1]) * 0.85, wf: 0.45, k });
const poly = (p, h, rd = 0.03, k = 0.003) => ({ t: 'poly', poly: p, h, rd, wf: 0.5, k }), seg = (a, b, w, h) => ({ t: 'seg', a, b, w, h }), ring = (c, R, w, h) => ({ t: 'ring', c, R, w, h });
const path = (P, w, h) => P.slice(1).map((p, i) => seg(P[i], p, w, h));
// the near arm of the shared figure starts at the shoulder; everything from there on is taken off to give these their own arms
const armless = (p) => { const i = p.L.findIndex((q) => q.t === 'cap' && q.a[0] === -0.008 && q.a[1] === 0.69); return i > 0 ? p.L.slice(0, i) : [...p.L]; };

// 0.98 to the crown's top (0.92 a man's height without it). crown: how tall its cylinder stands over the brow
export function king(crown = 0.12, bare = false) {
  const p = draped({ hat: 'fluted', dress: 'robe', hold: 'none', quiver: false }, true), L = armless(p), S = [...p.S];
  if (!bare) { L.push(poly([[-0.066, 0.838], [0.074, 0.838], [0.084, 0.838 + crown], [-0.078, 0.838 + crown]], 0.0225, 0.01)); S.push(seg([-0.07, 0.852], [0.077, 0.852], 0.004, 0.0022), seg([-0.074, 0.822 + crown], [0.081, 0.822 + crown], 0.004, -0.003)); }
  L.push(poly([[0.012, 0.725], [0.088, 0.722], [0.084, 0.605], [0.03, 0.6]], 0.022, 0.012)); for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) S.push(ring([0.034 + i * 0.015, 0.615 + j * 0.018], 0.0055, 0.0022, -0.002));   // the long square beard
  // the wide sleeve hanging from the raised arm, the forearm and the open hand; the other hand at the belt round the bow's end
  L.push(cap([-0.008, 0.69], [0.055, 0.575], 0.038, 0.03, 0.0225), poly([[-0.03, 0.66], [0.06, 0.6], [0.13, 0.585], [0.1, 0.5], [0.04, 0.43], [-0.03, 0.46]], 0.0215, 0.02), cap([0.055, 0.575], [0.155, 0.63], 0.026, 0.017, 0.0245), cap([0.155, 0.632], [0.21, 0.668], 0.014, 0.009, 0.0255), cap([0.165, 0.64], [0.185, 0.672], 0.007, 0.005, 0.0255));
  for (let i = 0; i < 6; i++) S.push(seg([0.0 + i * 0.019, 0.6 - i * 0.008], [-0.012 + i * 0.018, 0.465 + i * 0.008], 0.0045, -0.0045));
  L.push(cap([0.06, 0.52], [0.13, 0.535], 0.022, 0.018, 0.022), ell([0.145, 0.54], [0.02, 0.022], 0.025)); for (let i = 0; i < 3; i++) S.push(seg([0.132, 0.53 + i * 0.01], [0.164, 0.531 + i * 0.01], 0.0016, -0.002));
  // the bow: from the hand down to his foot, its string
  const B = [[0.148, 0.535], [0.196, 0.47], [0.226, 0.37], [0.232, 0.27], [0.212, 0.16], [0.17, 0.075], [0.152, 0.055]]; for (let i = 1; i < B.length; i++) L.push(cap(B[i - 1], B[i], 0.0095, 0.0095, 0.0185, 0.001)); S.push(seg([0.147, 0.51], [0.154, 0.06], 0.0026, 0.0035));
  L.push(cap([0.147, 0.51], [0.154, 0.06], 0.004, 0.004, 0.006, 0.001));
  return { L, S, box: [-0.2, -0.01, 0.27, 0.86 + crown] };
}
// the winged ring with its figure, 2.2 across, 1.72 high, looking toward -x: the wings straight, their ends square, waved bands; the ribbons end in three prongs
export function symbol() {
  const L = [], S = [], h = 0.018;
  for (const d of [-1, 1]) { L.push(poly([[d * 0.12, 1.06], [d * 1.12, 1.05], [d * 1.12, 0.59], [d * 0.12, 0.6]], h, 0.012));
    for (let j = 0; j < 4; j++) for (let i = 0; i < 15; i++) { const x = 0.2 + i * 0.062, y = 0.645 + j * 0.115; L.push(cap([d * x, y], [d * (x + 0.03), y + 0.012], 0.032, 0.03, h + 0.007, 0.001)); }
    for (let j = 1; j < 4; j++) S.push(seg([d * 0.14, 0.592 + j * 0.115], [d * 1.12, 0.588 + j * 0.115], 0.007, -0.007));
    const R = [[d * 0.13, 0.62], [d * 0.27, 0.47], [d * 0.42, 0.4], [d * 0.6, 0.345], [d * 0.74, 0.29]]; for (let i = 1; i < R.length; i++) L.push(cap(R[i - 1], R[i], 0.038, 0.034, 0.024, 0.002)); for (const [a, b] of [[0.86, 0.305], [0.87, 0.255], [0.83, 0.21]]) L.push(cap([d * 0.74, 0.285], [d * a, b], 0.02, 0.013, 0.023, 0.001)); }
  L.push(poly([[-0.12, 0.68], [0.12, 0.68], [0.25, 0.23], [-0.25, 0.23]], h + 0.002, 0.012)); for (const [y0, w, n] of [[0.46, 0.16, 7], [0.25, 0.23, 9]]) for (let i = 0; i < n; i++) { const x = -w + 2 * w * (i + 0.5) / n; L.push(cap([x * 0.72, y0 + 0.17], [x, y0], w / n * 0.78, w / n * 0.9, h + 0.009, 0.001)); }
  L.push(ell([0, 0.83], [0.245, 0.245], 0.013)); for (let i = 0; i < 26; i++) { const a = i * 0.24166; L.push(cap([Math.cos(a) * 0.215, 0.83 + Math.sin(a) * 0.215], [Math.cos(a + 0.26) * 0.215, 0.83 + Math.sin(a + 0.26) * 0.215], 0.026, 0.026, 0.027, 0.001)); }
  // the figure: the king's likeness, facing him; one hand raised, the other with a ring
  L.push(poly([[0.13, 0.75], [-0.13, 0.75], [-0.14, 1.15], [-0.1, 1.29], [0.08, 1.29], [0.15, 1.14]], 0.026, 0.04), cap([-0.02, 1.2], [-0.22, 1.18], 0.05, 0.034, 0.029), cap([-0.22, 1.18], [-0.27, 1.27], 0.028, 0.018, 0.03), ell([-0.275, 1.3], [0.02, 0.045], 0.03), cap([0.0, 1.08], [-0.2, 1.05], 0.045, 0.026, 0.031), ell([-0.215, 1.055], [0.03, 0.03], 0.032));
  for (let i = 0; i < 10; i++) { const a = i * 0.6283, c = a + 0.65; L.push(cap([-0.28 + Math.cos(a) * 0.05, 1.06 + Math.sin(a) * 0.05], [-0.28 + Math.cos(c) * 0.05, 1.06 + Math.sin(c) * 0.05], 0.013, 0.013, 0.029, 0.001)); }
  for (let i = 0; i < 6; i++) S.push(seg([0.1 - i * 0.035, 1.14], [0.08 - i * 0.032, 0.82], 0.007, -0.006));
  L.push(ell([-0.012, 1.4], [0.088, 0.1], 0.029), poly([[-0.01, 1.4], [-0.112, 1.4], [-0.12, 1.21], [-0.04, 1.18]], 0.031, 0.016), ell([0.075, 1.35], [0.068, 0.07], 0.03), poly([[0.075, 1.46], [-0.082, 1.46], [-0.1, 1.68], [0.09, 1.68]], 0.031, 0.013), cap([-0.088, 1.41], [-0.118, 1.385], 0.015, 0.012, 0.029));
  S.push(ring([-0.056, 1.415], 0.016, 0.005, -0.007), seg([0.075, 1.478], [-0.086, 1.478], 0.009, -0.007)); for (let j = 0; j < 7; j++) for (let i = 0; i < 4; i++) S.push(ring([-0.045 - i * 0.02, 1.345 - j * 0.022], 0.0095, 0.0036, -0.004)); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) S.push(ring([0.115 - i * 0.03, 1.395 - j * 0.03], 0.013, 0.0045, -0.005));
  return { L, S, box: [-1.16, 0.12, 1.16, 1.72] };
}
// a bearer of the throne: the feet apart, the arms out sideways to his neighbours', the forearms up, the hands flat under the rail (0.92 to the hat, the palms at 0.975)
export function bearer(hat, dress, v = 0, blade = 0) {
  const p = personSolids({ hat, dress, hold: 'none', v }), L = armless(p), S = [...p.S];
  for (const d of [-1, 1]) L.push(cap([d * 0.03, 0.69], [d * 0.15, 0.735], 0.045, 0.034, 0.0245), cap([d * 0.15, 0.735], [d * 0.163, 0.87], 0.032, 0.021, 0.026), poly([[d * 0.143, 0.865], [d * 0.183, 0.865], [d * 0.198, 0.915], [d * 0.19, 0.975], [d * 0.168, 0.975], [d * 0.142, 0.92]], 0.026, 0.01), cap([d * 0.147, 0.89], [d * 0.128, 0.925], 0.008, 0.007, 0.025));
  for (const d of [-1, 1]) { S.push(seg([d * 0.137, 0.865], [d * 0.186, 0.865], 0.0035, 0.002)); for (let i = 0; i < 3; i++) S.push(seg([d * (0.158 + i * 0.009), 0.92], [d * (0.163 + i * 0.009), 0.97], 0.0016, -0.0024)); }
  if (dress !== 'robe' && dress !== 'long') { L.push(cap([-0.085, 0.49], [0.085, 0.49], 0.014, 0.014, 0.0225, 0.002)); S.push(...path([[0.0, 0.47], [0.05, 0.36], [0.07, 0.3]], 0.004, -0.004), ...path([[-0.05, 0.44], [0.02, 0.35], [0.09, 0.33]], 0.003, -0.003)); }
  // a sword slung at the hip, its hilt behind him, or the short dagger on the thigh
  if (blade === 1) L.push(cap([-0.2, 0.4], [0.17, 0.55], 0.017, 0.013, 0.0235, 0.001), cap([0.17, 0.55], [0.21, 0.566], 0.02, 0.022, 0.0245, 0.001)); if (blade === 2) L.push(cap([-0.02, 0.5], [0.055, 0.3], 0.017, 0.01, 0.0245, 0.001), ell([0.06, 0.29], [0.017, 0.015], 0.025));
  return { L, S, box: [-0.225, -0.01, 0.225, 0.99] };
}
// a courtier in mourning: the right hand hanging before the thigh, the left sleeve raised to the mouth
export function mourner() {
  const p = draped({ hat: 'bare', dress: 'robe', hold: 'none', quiver: false }, true), L = armless(p);
  L.push(cap([-0.008, 0.69], [0.05, 0.56], 0.038, 0.03, 0.0225), poly([[-0.03, 0.62], [0.055, 0.6], [0.085, 0.7], [0.095, 0.745], [0.12, 0.735], [0.12, 0.62], [0.085, 0.49], [0.02, 0.44], [-0.04, 0.5]], 0.023, 0.018), cap([0.055, 0.6], [0.1, 0.72], 0.022, 0.017, 0.0255), ell([0.104, 0.75], [0.018, 0.026], 0.027), cap([0.05, 0.47], [0.085, 0.38], 0.018, 0.014, 0.0225), ell([0.09, 0.355], [0.014, 0.026], 0.0235));
  return fillet({ L, S: [...p.S, ...[0, 1, 2, 3, 4].map((i) => seg([0.07 + i * 0.01, 0.66 - i * 0.02], [0.03 + i * 0.012, 0.5 - i * 0.005], 0.0045, -0.0045))], box: p.box });
}
// the low open fillet of the guards and mourners: a smooth band standing over the hair
const fillet = (p) => ({ ...p, L: [...p.L, poly([[-0.066, 0.836], [0.071, 0.836], [0.079, 0.902], [-0.075, 0.902]], 0.0205, 0.01)], S: [...p.S, seg([-0.068, 0.846], [0.073, 0.846], 0.0035, 0.002)] });
export const guard = () => fillet(draped({ hat: 'bare', dress: 'robe', hold: 'spear', quiver: false }, true));
export const guardFlat = () => draped({ hat: 'fluted', dress: 'robe', hold: 'spear', quiver: false }, true);
export const spearBearer = () => fillet(draped({ hat: 'bare', dress: 'robe', hold: 'spear', quiver: true }, true));
// the bearer of the king's axe and bow case, in the riding dress
export function axeBearer() { const p = personSolids({ hat: 'cap', dress: 'tunic', hold: 'none', gorytos: true }), L = armless(p), S = p.S;
  L.push(cap([-0.008, 0.69], [0.055, 0.57], 0.038, 0.029, 0.0225), cap([0.055, 0.57], [0.125, 0.54], 0.024, 0.018, 0.024), ell([0.14, 0.54], [0.021, 0.022], 0.0255), cap([0.12, 0.44], [0.2, 0.75], 0.009, 0.008, 0.0225, 0.001), cap([0.15, 0.765], [0.245, 0.745], 0.014, 0.009, 0.024, 0.001), poly([[-0.17, 0.62], [-0.05, 0.55], [-0.04, 0.42], [-0.12, 0.3], [-0.2, 0.36], [-0.21, 0.5]], 0.021, 0.014));
  return { L, S: [...S, ...path([[-0.17, 0.6], [-0.08, 0.52], [-0.08, 0.42], [-0.13, 0.33]], 0.004, -0.004)], box: [-0.23, -0.01, 0.3, 0.985] }; }
// the head on the throne's legs: a snarling lion with a bull's horn and ear, the neck in feathers, a paw thrust out below; looking toward +x; metres, 1.36 high from the paw's plate to the horn
export function monster() {
  const L = [], S = [];
  L.push(poly([[-0.32, 0.12], [-0.3, 0.62], [-0.22, 0.86], [-0.02, 0.98], [0.12, 0.9], [0.13, 0.62], [0.08, 0.34], [0.02, 0.12]], 0.027, 0.08), ell([0.08, 0.86], [0.16, 0.13], 0.03, 0.01), cap([0.12, 0.88], [0.28, 0.85], 0.095, 0.075, 0.032, 0.008), cap([0.1, 0.72], [0.26, 0.7], 0.05, 0.04, 0.03, 0.004), ell([0.325, 0.885], [0.035, 0.035], 0.0335));
  L.push(cap([0.02, 0.97], [-0.14, 1.09], 0.055, 0.02, 0.03), cap([0.1, 0.98], [0.12, 1.1], 0.034, 0.028, 0.03), cap([0.12, 1.1], [0.2, 1.17], 0.028, 0.021, 0.029), cap([0.2, 1.17], [0.22, 1.27], 0.021, 0.013, 0.028));
  L.push(poly([[-0.1, 0.02], [0.24, 0.04], [0.3, 0.1], [0.28, 0.19], [0.1, 0.22], [-0.1, 0.2]], 0.031, 0.03)); for (let i = 0; i < 4; i++) L.push(cap([0.2, 0.07 + i * 0.035], [0.345, 0.075 + i * 0.032], 0.02, 0.018, 0.033, 0.001));
  S.push(seg([0.14, 0.775], [0.32, 0.775], 0.018, -0.02), ring([0.14, 0.93], 0.026, 0.008, -0.008), seg([0.2, 0.89], [0.29, 0.93], 0.007, -0.006), seg([0.19, 0.85], [0.3, 0.86], 0.006, -0.006)); for (let i = 0; i < 5; i++) S.push(seg([0.16 + i * 0.032, 0.8], [0.165 + i * 0.032, 0.76], 0.006, 0.008));
  for (let j = 0; j < 9; j++) for (let i = 0; i < 5; i++) { const x = -0.27 + i * 0.066 + (j % 2) * 0.033, y = 0.27 + j * 0.073; if (x > 0.02 && y > 0.7) continue; S.push(...path([[x - 0.03, y + 0.02], [x, y - 0.02], [x + 0.03, y + 0.02]], 0.006, -0.006)); }
  for (let j = 0; j < 9; j++) L.push(ell([-0.3 + Math.max(0, j - 5) * 0.045, 0.3 + j * 0.076], [0.034, 0.034], 0.029, 0.001));   // the crest's knobs down the nape
  return { L, S, box: [-0.36, 0, 0.38, 1.3] };
}
// a lion of the frieze, 0.92 long, 0.42 high, walking toward +x: head low, jaws open, the shoulder drawn as a loop, the tail up and curled forward (the plates, a close photograph of the pair)
export function lion() {
  const L = [], S = [], h = 0.02;
  L.push(poly([[-0.33, 0.27], [-0.3, 0.17], [-0.12, 0.145], [0.08, 0.13], [0.2, 0.16], [0.22, 0.3], [0.14, 0.385], [0.02, 0.32], [-0.14, 0.3], [-0.27, 0.31]], h, 0.045), poly([[0.05, 0.3], [0.13, 0.41], [0.22, 0.43], [0.3, 0.4], [0.31, 0.3], [0.25, 0.2], [0.16, 0.16]], h + 0.003, 0.03), ell([-0.28, 0.24], [0.085, 0.1], h + 0.003, 0.006));
  L.push(ell([0.31, 0.365], [0.062, 0.058], h + 0.006), cap([0.33, 0.37], [0.385, 0.345], 0.036, 0.028, h + 0.008), cap([0.315, 0.315], [0.36, 0.29], 0.022, 0.016, h + 0.006), cap([0.26, 0.405], [0.225, 0.42], 0.017, 0.01, h + 0.007), ell([0.4, 0.36], [0.013, 0.013], h + 0.009));
  // legs: the near fore reaching, the far one back; the near hind forward, the far one behind
  const leg = (P, r, k) => { for (let i = 1; i < P.length; i++) L.push(cap(P[i - 1], P[i], r[i - 1], r[i], h + k, 0.002)); const e = P[P.length - 1]; L.push(ell([e[0] + 0.024, 0.014], [0.036, 0.014], h + k)); for (let i = 0; i < 3; i++) S.push(seg([e[0] + 0.012 + i * 0.013, 0.018], [e[0] + 0.02 + i * 0.013, 0.002], 0.003, -0.004)); };
  leg([[0.14, 0.2], [0.05, 0.13], [0.035, 0.025]], [0.042, 0.026, 0.02], -0.006); leg([[0.19, 0.22], [0.245, 0.12], [0.285, 0.025]], [0.05, 0.028, 0.021], 0.003); leg([[-0.32, 0.2], [-0.36, 0.13], [-0.4, 0.08], [-0.385, 0.022]], [0.045, 0.028, 0.02, 0.018], -0.006); leg([[-0.26, 0.2], [-0.185, 0.13], [-0.22, 0.08], [-0.18, 0.022]], [0.055, 0.034, 0.021, 0.019], 0.003);
  const T = [[-0.35, 0.285], [-0.42, 0.28], [-0.465, 0.32], [-0.46, 0.385], [-0.415, 0.42], [-0.365, 0.405]]; for (let i = 1; i < T.length; i++) L.push(cap(T[i - 1], T[i], 0.0115, 0.0115, h - 0.002, 0.001)); L.push(ell([-0.355, 0.39], [0.022, 0.016], h));
  // the shoulder's loop, the ribs, the haunch, the jaw's open line, the eye, the mane's edge
  S.push(...path([[0.2, 0.17], [0.12, 0.25], [0.12, 0.3], [0.17, 0.315], [0.2, 0.26], [0.16, 0.19]], 0.006, -0.006), ...path([[-0.2, 0.16], [-0.17, 0.24], [-0.21, 0.31]], 0.006, -0.005), seg([0.325, 0.33], [0.4, 0.31], 0.008, -0.012), ring([0.325, 0.385], 0.01, 0.0035, -0.004), ...path([[0.27, 0.41], [0.265, 0.34], [0.285, 0.27], [0.27, 0.2]], 0.005, -0.004)); for (let i = 0; i < 4; i++) S.push(seg([-0.02 - i * 0.035, 0.28], [-0.03 - i * 0.035, 0.19], 0.004, -0.0025)); for (let i = 0; i < 3; i++) S.push(seg([0.35 + i * 0.014, 0.352 - i * 0.006], [0.345 + i * 0.014, 0.33 - i * 0.006], 0.003, 0.004));
  return { L, S, box: [-0.5, -0.01, 0.44, 0.46] };
}
export const meta = {
  id: 'persepolis-site/tomb-figures', name: { fa: 'نقش‌های آرامگاه‌های کوه', en: 'The carved figures of the tombs' }, kind: 'relief', place: 'persepolis-site', made: 'code',
  size: { w: 10.9, d: 0.13, h: 8.5 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-9-the-tombs-on-the-mountain'],
};
export async function build(ctx = {}) { const m = await import('./tomb-atlas.js'); return m.build(ctx); }
