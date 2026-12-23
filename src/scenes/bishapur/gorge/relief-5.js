// Relief V of Tang-e Chogan, N bank: Ahura Mazda, on the left, hands the ring to Bahram I, both on horseback; a fallen enemy added later under
// the king's horse. Built so far: the panel, its lower edge worn by the old water channel (b118, f153, f161), and Narseh's text (../letters/narseh-text.js).
import { panel, alone, band, scar, channelAt, sm } from './panel.js';
import { f3, n3 } from './cliff.js';
import { stone as narseh } from '../letters/narseh-text.js';

export const meta = {
  id: 'bishapur/relief-5', name: { fa: 'نقش‌برجستهٔ پنجم: تاج‌گیری بهرام یکم', en: 'Relief V: investiture of Bahram I' },
  kind: 'relief', place: 'bishapur', made: 'code', size: { w: 9.4, d: 1, h: 5.0 },
  sources: ['places/bishapur/NOTES.md#tang-e-chogan', 'b118', 'f152', 'f153', 'f154', 'f161'], budget: { tris: 40000 },
};
export const surface = (open) => (u, v, era) => {
  if (era === 'complete') return { d: 0 };
  const pink = sm(0.4, 0.65, n3(u * 0.5, v * 0.16, 31)), grey = sm(1.6, 0.4, u) * 0.4 + sm(8.2, 9.2, u) * 0.3;
  return { d: scar(u, v, channelAt(open), 0.16), c: [1.06 - 0.35 * grey, 0.98 - 0.06 * pink - 0.25 * grey, 0.94 - 0.14 * pink - 0.12 * grey] };
};
export const mount = (open, mat, era) => panel(open, surface(open), era === 'complete' ? mat : narseh(mat, { at: open.r.at, t: open.t, y0: open.y0, w: open.r.w, h: open.r.h }).material, era);   // (the text of 293 and later, today only)
export const build = (ctx = {}) => alone(5, surface, ctx);
