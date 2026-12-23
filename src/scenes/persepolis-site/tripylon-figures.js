// The carved figures of the Tripylon that the other friezes do not have, as solids for the shared relief sculptor (apadana-sculpt.js), drawn from the report's plates: the great winged
// symbol of the doorways (its bearded figure, ring, three rows of feathers, tail and two curled ribbons), the crown prince behind the throne, the guards and nobles of the stairs (relief-people.js, relief-royal.js),
// and the walking lions of the canopy. The beasts are in tripylon-beasts.js; the rest comes from tachara-, hundred- and apadana-figures.js. No names, no text.
import { personSolids } from './apadana-figures.js';
import { FIG } from './tachara-figures.js';
import { kingWalking } from './relief-royal.js';
import { wingedInk } from './relief-paint.js';

const cap = (a, b, ra, rb, h, k = 0.004) => ({ t: 'cap', a, b, ra, rb, h, rd: Math.max(ra, rb) * 0.95, wf: 0.45, k }), ell = (c, r, h, k = 0.004) => ({ t: 'ell', c, r, h, rd: Math.min(r[0], r[1]) * 0.85, wf: 0.45, k });
const poly = (p, h, rd = 0.03, k = 0.003) => ({ t: 'poly', poly: p, h, rd, wf: 0.5, k }), seg = (a, b, w, h) => ({ t: 'seg', a, b, w, h }), ring = (c, R, w, h) => ({ t: 'ring', c, R, w, h });
// 2.3 m across, 1.28 m high, looking to +x; the heights are the sculptor's (34 mm at most), given back when stamped
export function winged() {
  const L = [], S = [], h = 0.015;
  for (const d of [-1, 1]) {
    L.push(poly([[d * 0.1, 0.8], [d * 1.1, 0.8], [d * 1.13, 0.74], [d * 1.06, 0.62], [d * 0.86, 0.5], [d * 0.12, 0.47]], h, 0.02));
    // three rows of feathers, each row's tips rounded and lapping the next
    for (const [y1, y0, r, n] of [[0.795, 0.705, 1.1, 22], [0.7, 0.6, 1.05, 19], [0.6, 0.485, 0.93, 16]]) for (let i = 0; i < n; i++) { const x = 0.13 + (r - 0.13) * (i + 0.5) / n, w = (r - 0.13) / n * 0.44, sl = 0.1 * (x / 1.1); L.push(cap([d * x, y1 - 0.015], [d * (x + sl * 0.5), y0 + w + (x > 0.8 ? (x - 0.8) * 0.22 : 0)], w, w, h + 0.006, 0.001)); }
    // the ribbons, ending in a coil
    L.push(cap([d * 0.12, 0.5], [d * 0.22, 0.38], 0.022, 0.024, 0.024), cap([d * 0.22, 0.38], [d * 0.36, 0.26], 0.024, 0.026, 0.024), ell([d * 0.38, 0.25], [0.07, 0.066], 0.026)); S.push(ring([d * 0.38, 0.25], 0.044, 0.009, -0.007), ring([d * 0.38, 0.25], 0.018, 0.008, -0.006));
  }
  // the tail, two rows of feathers
  L.push(poly([[-0.1, 0.5], [0.1, 0.5], [0.22, 0.16], [-0.22, 0.16]], h, 0.015)); for (const [y0, w, n] of [[0.34, 0.15, 7], [0.18, 0.21, 9]]) for (let i = 0; i < n; i++) { const x = -w + 2 * w * (i + 0.5) / n; L.push(cap([x * 0.75, y0 + 0.12], [x, y0], w / n * 0.8, w / n * 0.9, h + 0.007, 0.001)); }
  // the ring; the figure's body inside and over it, his hand raised, the other with a smaller ring
  L.push(ell([0, 0.62], [0.165, 0.165], 0.012)); for (let i = 0; i < 20; i++) { const a = i * 0.31416; L.push(cap([Math.cos(a) * 0.142, 0.62 + Math.sin(a) * 0.142], [Math.cos(a + 0.33) * 0.142, 0.62 + Math.sin(a + 0.33) * 0.142], 0.02, 0.02, 0.024, 0.002)); }
  L.push(poly([[-0.09, 0.6], [0.09, 0.6], [0.105, 0.86], [0.07, 0.95], [-0.06, 0.95], [-0.11, 0.85]], 0.022, 0.03), cap([0.02, 0.88], [0.17, 0.87], 0.036, 0.024, 0.026), ell([0.2, 0.93], [0.022, 0.05], 0.026), cap([0.0, 0.8], [0.15, 0.79], 0.034, 0.02, 0.027));
  for (let i = 0; i < 10; i++) { const a = i * 0.6283, c = a + 0.65; L.push(cap([0.21 + Math.cos(a) * 0.046, 0.8 + Math.sin(a) * 0.046], [0.21 + Math.cos(c) * 0.046, 0.8 + Math.sin(c) * 0.046], 0.0125, 0.0125, 0.026, 0.001)); }
  for (let i = 0; i < 6; i++) S.push(seg([-0.07 + i * 0.026, 0.86], [-0.055 + i * 0.024, 0.64], 0.006, -0.005));
  L.push(ell([0.01, 1.03], [0.066, 0.075], 0.025), poly([[0.01, 1.03], [0.085, 1.03], [0.09, 0.9], [0.03, 0.87]], 0.027, 0.012), ell([-0.055, 0.99], [0.05, 0.052], 0.026), poly([[-0.055, 1.07], [0.062, 1.07], [0.075, 1.2], [-0.068, 1.2]], 0.027, 0.01), cap([0.066, 1.035], [0.088, 1.018], 0.011, 0.009, 0.025));
  S.push(ring([0.042, 1.04], 0.012, 0.004, -0.006), seg([-0.055, 1.085], [0.066, 1.085], 0.007, -0.006)); for (let j = 0; j < 6; j++) for (let i = 0; i < 3; i++) S.push(ring([0.034 + i * 0.019, 0.99 - j * 0.018], 0.008, 0.003, -0.004)); for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) S.push(ring([-0.085 + i * 0.026, 1.015 - j * 0.026], 0.011, 0.004, -0.004));
  return { L, S, inkAt: wingedInk(0.48), box: [-1.17, 0.12, 1.17, 1.24] };
}
// the crown prince: the king's tall crown, long beard and robe, one hand raised toward the throne, no staff
export const prince = () => kingWalking(false);
// the nobles, as they stand and turn on the stairs: Persians in the fluted tiara, Medes in the domed cap, some with the coat hung on the shoulders
const N = {
  P: [{ hold: 'flower', quiver: false }, { hold: 'flower', v: 1, gorytos: true }, { lead: true, gorytos: true }, { back: true }, { hold: 'flower', lead: true, v: 1 }, { hold: 'none', gorytos: true, v: 1 }],
  M: [{ hold: 'flower', gorytos: true }, { hold: 'flower', kandys: true, v: 1 }, { lead: true, gorytos: true, v: 1 }, { hold: 'bowl', kandys: true }, { back: true, gorytos: true }, { hold: 'flower', lead: true, gorytos: true, v: 1 }],
};
export const noble = (k, i) => (k === 'P' ? draped({ hat: 'fluted', dress: 'robe', ...N.P[i % 6] }) : draped({ hat: 'cap', dress: 'tunic', ...N.M[i % 6] }));
export const draped = (o) => personSolids(o);
// the over-life-size people of the doorways are the Tachara's
export const jamb = (name) => FIG[name]();
// a walking lion of the canopy's rows (0.62 long, 0.42 high)
export function lionS() {
  const h = 0.02, L = [ell([-0.02, 0.24], [0.2, 0.075], h, 0.01), ell([0.16, 0.27], [0.085, 0.1], h + 0.003, 0.008), ell([-0.17, 0.24], [0.075, 0.085], h + 0.002, 0.008), ell([0.22, 0.32], [0.075, 0.075], h + 0.006), cap([0.24, 0.32], [0.31, 0.3], 0.042, 0.03, h + 0.008), cap([-0.23, 0.27], [-0.29, 0.36], 0.013, 0.012, h), cap([-0.29, 0.36], [-0.24, 0.42], 0.012, 0.014, h)], S = [];
  for (const [x, y, b, k] of [[0.2, 0.2, 0.29, 0], [0.13, 0.2, 0.1, 0.004], [-0.15, 0.2, -0.08, 0], [-0.2, 0.2, -0.27, 0.004]]) L.push(cap([x, y], [b, 0.03], 0.034, 0.02, h - 0.006 + k), ell([b + 0.02, 0.018], [0.034, 0.018], h - 0.006 + k));
  for (let i = 0; i < 9; i++) S.push(seg([0.17 + Math.cos(i * 0.6 + 1) * 0.05, 0.31 + Math.sin(i * 0.6 + 1) * 0.05], [0.17 + Math.cos(i * 0.6 + 1.2) * 0.085, 0.31 + Math.sin(i * 0.6 + 1.2) * 0.085], 0.008, -0.004)); S.push(seg([0.28, 0.285], [0.335, 0.285], 0.006, -0.006));
  return { L, S, ink: 'beast', box: [-0.32, -0.01, 0.36, 0.45] };
}
export const meta = {
  id: 'persepolis-site/tripylon-figures', name: { fa: 'نقش‌های کاخ سه‌دروازه', en: 'The carved figures of the Tripylon' }, kind: 'relief', place: 'persepolis-site', made: 'code',
  size: { w: 2.4, d: 0.05, h: 6.3 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-7-the-tripylon'],
};
export async function build(ctx = {}) { const m = await import('./tripylon-atlas.js'); return m.build(ctx); }
