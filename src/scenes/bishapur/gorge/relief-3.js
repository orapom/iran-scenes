// Relief III of Tang-e Chogan, N bank: five rows on a hollow face, horsemen on the left, bearers of tribute on the right, Shapur I and the
// emperors in the middle. Built so far: the hollow panel with its ledges and the channel's scar low across it (b130, b120, f164).
import { panel, alone, band, scar, channelAt, sm } from './panel.js';
import { f3, n3 } from './cliff.js';

export const meta = {
  id: 'bishapur/relief-3', name: { fa: 'نقش‌برجستهٔ سوم: پیروزی شاپور یکم در پنج ردیف', en: 'Relief III: triumph of Shapur I, five rows' },
  kind: 'relief', place: 'bishapur', made: 'code', size: { w: 9.2, d: 1, h: 6.8 },
  sources: ['places/bishapur/NOTES.md#tang-e-chogan', 'b130', 'b120', 'f150', 'f164'], budget: { tris: 40000 },
};
export const surface = (open) => (u, v, era) => {
  const today = era !== 'complete', soft = today ? 0.045 : 0.02, z = (a, b) => band(u, a, b, soft), L = (h, a, b, out = 0.13) => out * z(a, b) * band(v, h - 0.07, h + 0.07, soft);
  // the ledges the rows stand on: the lowest and the second stop at the middle field, which rises through both
  let d = Math.max(L(0.85, 0, 3.95), L(0.85, 5.4, 9.2), L(2.4, 0, 4.0), L(2.4, 5.4, 9.2), L(3.95, 0, 9.2, 0.15), L(5.35, 0, 9.2, 0.15));
  d = Math.max(d, 0.11 * z(3.93, 4.06) * sm(2.45, 2.4, v), 0.11 * z(5.34, 5.47) * sm(2.45, 2.4, v));
  if (!today) return { d };
  d += scar(u, v, channelAt(open), 0.2);
  const dark = sm(6.6, 5.4, u + (n3(v * 0.7, 2, 8) - 0.5) * 1.4) * sm(0.5, 1.6, u), run = sm(0.5, 0.66, n3(u * 1.6, v * 0.09, 5));
  return { d, c: [1.06 - 0.5 * dark + 0.4 * dark * run, 0.95 - 0.36 * dark + 0.26 * dark * run, 0.8 - 0.18 * dark + 0.12 * dark * run] };   // blue-grey seepage over the left and middle, orange on the right
};
export const mount = (open, mat, era) => panel(open, surface(open), mat, era);
export const build = (ctx = {}) => alone(3, surface, ctx);
