// The field's plan (from satellite, see sitemap.js): a long strip slightly turned from the view, so rows are laid along
// xs = x + k (z0 - z); split by low earth banks. Lengths in metres.
import { vnoise } from './shade.js';

export const meta = {
  id: 'saffron-fields/plan', name: { fa: 'نقشهٔ کرت‌ها', en: 'Plan of the plots' }, kind: 'terrain', place: 'saffron-fields',
  made: 'code', size: { w: 78, d: 285, h: 0.26 }, sources: ['SOURCES.md', 'NOTES.md'], budget: { tris: 0 },
};
export const SKEW = { k: 0.15, z0: 30 };
export const FIELD = { x: [-55, 23], z: [-240, 45] };
export const across = (x, z) => x + SKEW.k * (SKEW.z0 - z);
// 1 on the track's packed earth, 0 off it
export const onTrack = (x, z) => Math.min(1, Math.max(0, (2.1 - trackAt(x, z)) / 0.5));
// metres from the middle of the nearest track (9 or more: none near), and how its packed earth lies: two ruts and a crown between
export const trackAt = (x, z) => Math.min(Math.abs(across(x, z) - TRACK.x + 0.5 * (vnoise(z * 0.11, 2, 37) - 0.5)), z < -205 ? offNE(x, z) : 9);
export const rut = (d) => Math.exp(-(((d - 0.8) / 0.2) ** 2));
// the dirt track past the field's far end: the map's line, moved up to 6 m out where the two outlines, both traced by eye, cross
export const NE = [[-708, -84], [-541, -122], [-282, -192], [-179, -226], [-104, -243], [-36, -251], [153, -243]];
function offNE(x, z) {
  let d = 9; for (let i = 1; i < NE.length; i++) { const [a, b] = NE[i - 1], u = NE[i][0] - a, v = NE[i][1] - b, t = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * v) / (u * u + v * v))); d = Math.min(d, Math.hypot(x - a - u * t, z - b - v * t)); }
  return d;
}
export const TRACK = { x: 26 };   // the middle of the dirt track beside the field, across the rows
export const XS = [-55, -31, -9, 23], ZS = [-240, -190, -141, -92, -44, 7, 45];
const GAP = 0.6;
const edge = (v, a) => { let d = 1e9; for (const q of a) d = Math.min(d, Math.abs(v - q)); return d; };
// where the pickers, their buckets, the sack and the jacket are, x, z, radius: nothing stands up through them (pickers.js fills it);
// WORK: the clumps, row * 65536 + step, that the pickers have a hand in, always there
export const LAID = [], WORK = new Set(), HANDS = [];   // HANDS: x, z of those clumps; round them nothing is picked yet
// is something planted here?
export function planted(x, z) {
  const xs = across(x, z); return xs > FIELD.x[0] && xs < FIELD.x[1] && z > FIELD.z[0] && z < FIELD.z[1] && Math.min(edge(xs, XS), edge(z, ZS)) > GAP * (0.65 + 1.5 * vnoise(x * 0.6, z * 0.6, 36)) && !LAID.some(([a, b, r]) => (x - a) ** 2 + (z - b) ** 2 < r * r);
}
// height of the earth banks between plots
export function bank(x, z) {
  const xs = across(x, z); if (xs < FIELD.x[0] - 1 || xs > FIELD.x[1] + 1 || z < FIELD.z[0] - 1 || z > FIELD.z[1] + 1) return 0;
  const e = Math.min(edge(xs, XS), edge(z, ZS)); if (e > 0.95) return 0;
  // never the same width or height for long; here and there a heap thrown up by the spade (photo 10)
  const heap = Math.max(0, vnoise(x * 0.45, z * 0.45, 35) - 0.55) * 2.2, d = e / (0.42 + 0.3 * vnoise(x * 0.7, z * 0.7, 34) + 0.23 * Math.min(1, heap)); return d < 1 ? (0.17 + 0.2 * Math.min(1, heap)) * (1 - d * d) ** 1.3 * (0.6 + 0.8 * vnoise(x * 1.4, z * 1.4, 31)) : 0;
}
// Which plots are already picked: a row per ZS span, a column per XS span; 1 picked, 0 in flower. HOME, the plot of the
// set view, is half done: along each row the pickers have come from the far end as far as DONE says ([across, z]).
export const PICKED = [[0, 0, 1], [0, 1, 0], [1, 0, 0], [0, 0, 1], [0, 0, 0], [0, 1, 0]], HOME = [4, 2];
export const DONE = [[-3.4, -44], [-0.6, -26], [1.0, -15], [3.9, -19], [4.9, -17.6], [5.15, -7.5], [5.5, -5.2], [6.3, -4.9], [6.9, -5.8], [7.7, -6.1], [8.8, -7.2], [10.0, -9.7], [11.6, -9.9], [23, -8]];
export function doneTo(xs) {
  if (xs <= DONE[0][0]) return -1e3; let i = 1; while (i < DONE.length - 1 && xs > DONE[i][0]) i++;
  const [a, p] = DONE[i - 1], [b, q] = DONE[i]; return p + (q - p) * Math.min(1, (xs - a) / (b - a));
}
export function picked(x, z, jitter = 0) {
  for (const [a, b] of HANDS) if (Math.abs(x - a) < 0.4 && z > b - 0.1 && z < b + 1.2) return false;
  const xs = across(x, z); let i = 0, j = 0; while (i < 2 && xs > XS[i + 1]) i++; while (j < 5 && z > ZS[j + 1]) j++;
  return j === HOME[0] && i === HOME[1] ? z < doneTo(xs) + jitter : PICKED[j][i] > 0;
}
