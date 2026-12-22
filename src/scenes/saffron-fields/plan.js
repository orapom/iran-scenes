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
export const onTrack = (x, z) => Math.min(1, Math.max(0, (2.1 - Math.abs(across(x, z) - TRACK.x)) / 0.5));
export const TRACK = { x: 26 };   // the middle of the dirt track beside the field, across the rows
export const XS = [-55, -31, -9, 23], ZS = [-240, -190, -141, -92, -44, 7, 45];
const GAP = 0.6;
const edge = (v, a) => { let d = 1e9; for (const q of a) d = Math.min(d, Math.abs(v - q)); return d; };
// is something planted here?
export function planted(x, z) {
  const xs = across(x, z); return xs > FIELD.x[0] && xs < FIELD.x[1] && z > FIELD.z[0] && z < FIELD.z[1] && edge(xs, XS) > GAP && edge(z, ZS) > GAP;
}
// height of the earth banks between plots
export function bank(x, z) {
  const xs = across(x, z); if (xs < FIELD.x[0] - 1 || xs > FIELD.x[1] + 1 || z < FIELD.z[0] - 1 || z > FIELD.z[1] + 1) return 0;
  const d = Math.min(edge(xs, XS), edge(z, ZS)) / 0.62; return d < 1 ? 0.19 * (1 - d * d) ** 1.5 * (0.65 + 0.75 * vnoise(x * 1.4, z * 1.4, 31)) : 0;
}
// Which plots are already picked: a row per ZS span, a column per XS span; 1 picked, 0 in flower. HOME, the plot of the
// set view, is half done: along each row the pickers have come from the far end as far as DONE says ([across, z]).
export const PICKED = [[0, 0, 1], [0, 1, 0], [1, 0, 0], [0, 0, 1], [0, 0, 0], [0, 1, 0]], HOME = [4, 2];
export const DONE = [[-3.4, -44], [-0.6, -26], [1.0, -15], [5.0, -18], [7.2, -17], [7.9, -7.0], [10.2, -6.2], [11.6, -9.6], [23, -8]];
export function doneTo(xs) {
  if (xs <= DONE[0][0]) return -1e3; let i = 1; while (i < DONE.length - 1 && xs > DONE[i][0]) i++;
  const [a, p] = DONE[i - 1], [b, q] = DONE[i]; return p + (q - p) * Math.min(1, (xs - a) / (b - a));
}
export function picked(x, z, jitter = 0) {
  const xs = across(x, z); let i = 0, j = 0; while (i < 2 && xs > XS[i + 1]) i++; while (j < 5 && z > ZS[j + 1]) j++;
  return j === HOME[0] && i === HOME[1] ? z < doneTo(xs) + jitter : PICKED[j][i] > 0;
}
