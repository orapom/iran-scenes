// The carved figures of the Hall of a Hundred Columns that the other friezes do not have, as solids for the shared relief sculptor
// (apadana-sculpt.js): the king enthroned (metres, true size, drawn from the report's 1:12 plate), the censers, the bearers of the
// throne with their arms raised, the bird-headed monster. The guards, attendants, the hero and the other beasts are the Tachara's and the
// Apadana's (tachara-figures.js, apadana-figures.js). No names, no text.
import { personSolids, HEAD_S } from './apadana-figures.js';

const cap = (a, b, ra, rb, h, k = 0.004) => ({ t: 'cap', a, b, ra, rb, h, rd: Math.max(ra, rb) * 0.95, wf: 0.45, k });
const ell = (c, r, h, k = 0.004) => ({ t: 'ell', c, r, h, rd: Math.min(r[0], r[1]) * 0.85, wf: 0.45, k });
const poly = (p, h, rd = 0.03, k = 0.003) => ({ t: 'poly', poly: p, h, rd, wf: 0.5, k });
const seg = (a, b, w, h) => ({ t: 'seg', a, b, w, h });
const ring = (c, R, w, h) => ({ t: 'ring', c, R, w, h });
const path = (P, w, h) => P.slice(1).map((p, i) => seg(P[i], p, w, h));

// ---------------------------------------------------------------- the enthroned king, facing +x: the throne's back post stands at x = 0
const P = (x, y) => [(x - 250) / 194, (648 - y) / 194], PP = (a) => a.map(([x, y]) => P(x, y));   // the plate's points -> metres
function turned(L, S, x, y0, y1, r) {   // a turned post: rings, bells and a paw
  L.push(cap([x, y0], [x, y1], r, r * 0.9, 0.028)); const n = Math.max(3, Math.round((y1 - y0) / 0.045));
  for (let i = 0; i <= n; i++) L.push(ell([x, y0 + (y1 - y0) * i / n], [r * (i % 3 ? 1.35 : 1.75), 0.013], 0.034, 0.001));
}
export function king() {
  const L = [], S = [];
  // the throne: tall back post, legs, seat, rails; the footstool
  turned(L, S, 0.02, 0.02, 1.08, 0.028); turned(L, S, 0.43, 0.02, 0.5, 0.028);
  L.push(poly(PP([[246, 562], [338, 562], [338, 548], [246, 548]]), 0.03, 0.01), poly(PP([[256, 606], [330, 606], [330, 598], [256, 598]]), 0.024, 0.008), poly(PP([[256, 625], [330, 625], [330, 619], [256, 619]]), 0.024, 0.008));
  L.push(poly(PP([[350, 642], [432, 642], [432, 630], [350, 630]]), 0.028, 0.01), ell(P(356, 645), [0.03, 0.02], 0.03), ell(P(426, 645), [0.03, 0.02], 0.03));
  // the robe over the knees, falling to the feet; the trunk; the wide sleeve
  L.push(poly(PP([[266, 548], [264, 500], [300, 486], [352, 482], [372, 496], [381, 540], [384, 606], [350, 614], [336, 560], [300, 550]]), 0.034, 0.06, 0.02));
  L.push(poly(PP([[266, 545], [259, 480], [264, 425], [282, 396], [316, 400], [332, 424], [334, 470], [344, 500], [320, 545]]), 0.036, 0.07, 0.03));
  L.push(ell(P(366, 622), [0.075, 0.03], 0.032), ell(P(392, 622), [0.05, 0.026], 0.026));
  L.push(cap(P(291, 420), P(312, 478), 0.085, 0.075, 0.042, 0.02), cap(P(312, 478), P(356, 446), 0.062, 0.032, 0.043, 0.01), ell(P(364, 440), [0.034, 0.036], 0.046));
  L.push(poly(PP([[300, 455], [330, 470], [322, 520], [300, 545], [282, 530], [288, 480]]), 0.04, 0.03, 0.01));   // the sleeve hanging
  L.push(cap(P(330, 470), P(352, 462), 0.04, 0.026, 0.036), ell(P(358, 460), [0.03, 0.03], 0.04), cap(P(359, 456), P(363, 420), 0.009, 0.008, 0.038), ell(P(364, 415), [0.022, 0.034], 0.04));   // the other hand with the flower
  L.push(cap(P(367, 392), P(414, 640), 0.0125, 0.0125, 0.034, 0.002), ell(P(366, 388), [0.024, 0.024], 0.036));   // the long staff
  // the head: the shared profile, 2.3 times the friezes' size; the tall crown, the square beard, the hair
  const s = HEAD_S * 2.3, [nx, ny] = P(331, 356); L.push({ t: 'hf', ox: nx - 204 * s, oy: ny + 170 * s, s, zs: 1.7, v: { crown: 'band', hair: true, beard: true, ear: true, earFront: true, seed: 41, wear: 0.2 }, k: 0.001 });
  L.push(ell(P(303, 352), [0.125, 0.115], 0.034, 0.02));
  L.push(poly(PP([[272, 337], [326, 339], [330, 302], [268, 299]]), 0.038, 0.02), poly(PP([[298, 372], [326, 374], [321, 416], [298, 414]]), 0.04, 0.02));
  for (let j = 0; j < 7; j++) for (let i = 0; i < 4; i++) S.push(ring(P(301 + i * 6.5, 379 + j * 5.4), 0.0125, 0.004, -0.004));
  S.push(seg(P(271, 334), P(327, 336), 0.008, 0.004));
  for (let i = 0; i < 9; i++) S.push(...path(PP([[345 + i * 4, 500], [350 + i * 3.8, 555], [352 + i * 3.6, 608]]), 0.007, -0.006));
  for (let i = 0; i < 6; i++) S.push(...path(PP([[270 + i * 9, 540], [276 + i * 11, 512], [292 + i * 12, 494]]), 0.007, -0.005), seg(P(294 + i * 5, 462 + i * 2), P(288 + i * 6, 532 - i * 2), 0.006, -0.005));
  for (const q of L) { if (q.h) q.h *= 0.7; if (q.zs) q.zs *= 0.7; }   // the workers' ceiling is 34 mm: the atlas gives the height back (its gain)
  return { L, S, box: [-0.06, -0.01, 0.98, 1.82] };
}
// one of the two censers: a stepped foot, a ribbed conical stand, the domed lid and its knob
export function censer() {
  const L = [poly([[-0.07, 0], [0.07, 0], [0.058, 0.05], [0.03, 0.36], [-0.03, 0.36], [-0.058, 0.05]], 0.026, 0.02), ell([0, 0.38], [0.062, 0.03], 0.032), poly([[-0.05, 0.39], [0.05, 0.39], [0.014, 0.53], [-0.014, 0.53]], 0.03, 0.015), ell([0, 0.55], [0.018, 0.022], 0.03)], S = [];
  for (let i = 0; i < 9; i++) { const y = 0.03 + i * 0.037, w = 0.06 - i * 0.0036; S.push(seg([-w, y], [w, y], 0.005, -0.006)); }
  return { L, S, box: [-0.09, -0.01, 0.09, 0.59] };
}
// a bearer of the throne, seen from the side, both arms raised to the rail over them (0.92 to the hat's top, the hands at 0.98)
export function bearer(hat, dress, v) {
  const p = personSolids({ hat, dress, hold: 'none', v }), i = p.L.findIndex((q) => q.t === 'cap' && q.a[0] === -0.008 && q.a[1] === 0.69), L = i > 0 ? p.L.slice(0, i) : [...p.L];
  for (const d of [-1, 1]) L.push(cap([d * 0.02, 0.69], [d * 0.115, 0.7], 0.034, 0.026, 0.0225), cap([d * 0.115, 0.7], [d * 0.12, 0.9], 0.024, 0.017, 0.0235), ell([d * 0.12, 0.93], [0.02, 0.034], 0.024));
  return { L, S: p.S, box: [-0.19, -0.01, 0.2, 0.985] };
}
// the monster of the western wall: a bird's head with a hooked beak, crest and upright ear, a lion's body and forelegs, a wing, a bird's hind legs, a fan of
// three rows of tail feathers. Same height and stance as the Tachara's beasts (0.98, facing +x, reared)
export function griffin() {
  const L = [], S = [], B = 0.019, N = 0.0215;
  L.push(poly([[-0.13, 0.27], [-0.1, 0.4], [-0.06, 0.55], [-0.02, 0.68], [0.05, 0.74], [0.11, 0.7], [0.12, 0.6], [0.085, 0.48], [0.06, 0.36], [0.03, 0.26], [-0.05, 0.2]], B, 0.024), ell([-0.05, 0.3], [0.078, 0.095], N, 0.006), ell([0.045, 0.6], [0.062, 0.078], N, 0.006));
  for (const [dx, h] of [[0.1, 0.0165], [0, N]]) { L.push(cap([-0.045 + dx, 0.26], [0.0 + dx, 0.15], 0.046, 0.024, h), cap([0.0 + dx, 0.15], [-0.03 + dx, 0.05], 0.016, 0.012, h)); for (const [tx, ty] of [[0.045, 0.012], [0.02, 0.006], [-0.075, 0.012]]) L.push(cap([-0.03 + dx, 0.045], [tx - 0.01 + dx, ty], 0.011, 0.006, h)); }
  L.push(cap([0.07, 0.63], [0.165, 0.6], 0.03, 0.02, N), cap([0.165, 0.6], [0.225, 0.66], 0.019, 0.015, N), ell([0.235, 0.675], [0.02, 0.018], N), cap([0.07, 0.55], [0.15, 0.46], 0.026, 0.018, 0.0175), cap([0.15, 0.46], [0.225, 0.47], 0.017, 0.014, 0.0175), ell([0.238, 0.47], [0.02, 0.016], 0.018));
  // the neck's feathers, the head, the beak open a little
  L.push(cap([0.045, 0.7], [0.075, 0.83], 0.062, 0.046, N, 0.008), ell([0.09, 0.85], [0.052, 0.045], 0.024), poly([[0.115, 0.885], [0.16, 0.88], [0.19, 0.85], [0.195, 0.81], [0.18, 0.825], [0.15, 0.845], [0.115, 0.845]], 0.025, 0.012), poly([[0.11, 0.84], [0.15, 0.832], [0.17, 0.815], [0.14, 0.812], [0.105, 0.82]], 0.022, 0.008), cap([0.06, 0.885], [0.045, 0.955], 0.014, 0.005, 0.023), cap([0.095, 0.89], [0.13, 0.965], 0.009, 0.006, 0.022));
  S.push(ring([0.108, 0.862], 0.01, 0.0028, -0.003), ring([0.108, 0.862], 0.018, 0.003, 0.0014)); for (let i = 0; i < 9; i++) L.push(ell([0.055 - i * 0.012, 0.895 - i * 0.026], [0.013, 0.013], 0.023, 0.001));   // the crest's knobs
  for (let j = 0; j < 7; j++) for (let i = 0; i < 4; i++) S.push(ring([0.02 + i * 0.026 + (j % 2) * 0.012, 0.67 + j * 0.023], 0.0125, 0.0025, -0.0024));
  // the wing in two sweeps, the fan tail
  L.push(poly([[0.05, 0.64], [-0.07, 0.68], [-0.15, 0.62], [-0.205, 0.46], [-0.22, 0.3], [-0.17, 0.32], [-0.08, 0.42], [0.0, 0.5]], 0.0205, 0.012), poly([[-0.1, 0.26], [-0.17, 0.27], [-0.25, 0.2], [-0.27, 0.1], [-0.2, 0.06], [-0.13, 0.12]], 0.0175, 0.01));
  for (let i = 0; i < 8; i++) { const t = i / 7; S.push(...path([[0.03 - t * 0.1, 0.62 - t * 0.02], [-0.06 - t * 0.08, 0.54 - t * 0.02], [-0.1 - t * 0.115, 0.38 - t * 0.06]], 0.0032, -0.0032)); }
  S.push(...path([[0.02, 0.6], [-0.06, 0.57], [-0.14, 0.5]], 0.004, 0.002)); for (let i = 0; i < 6; i++) S.push(seg([-0.115, 0.235 - i * 0.012], [-0.25 + i * 0.012, 0.21 - i * 0.028], 0.003, -0.003));
  for (const q of [0.33, 0.66]) S.push(...path([[-0.13 - q * 0.07, 0.27 - q * 0.02], [-0.14 - q * 0.06, 0.19 - q * 0.02], [-0.13 - q * 0.04, 0.12 - q * 0.04]], 0.0035, -0.003));
  for (let j = 0; j < 6; j++) for (let i = 0; i < 2; i++) S.push(seg([0.03 + i * 0.03, 0.52 - j * 0.04], [0.045 + i * 0.028, 0.495 - j * 0.04], 0.003, -0.0022));
  return { L, S, box: [-0.29, -0.01, 0.28, 0.985] };
}
export const meta = {
  id: 'persepolis-site/hundred-figures', name: { fa: 'نقش‌های تالار صدستون', en: 'The carved figures of the Hall of a Hundred Columns' }, kind: 'relief', place: 'persepolis-site', made: 'code',
  size: { w: 3.2, d: 0.05, h: 8.1 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-5-the-hall-of-a-hundred-columns'],
};
export async function build(ctx = {}) { const m = await import('./hundred-frames.js'); return m.build(ctx); }
