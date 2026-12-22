// Relief IV of Tang-e Chogan, N bank: Bahram II on horseback before Arab envoys with horses and dromedaries. Built so far: the panel,
// cut through its middle by the old water channel (b108, f155, f158).
import { panel, alone, band, scar, channelAt, sm } from './panel.js';
import { f3, n3 } from './cliff.js';

export const meta = {
  id: 'bishapur/relief-4', name: { fa: 'نقش‌برجستهٔ چهارم: بهرام دوم و فرستادگان عرب', en: 'Relief IV: Bahram II and the Arab envoys' },
  kind: 'relief', place: 'bishapur', made: 'code', size: { w: 7.45, d: 1, h: 3.4 },
  sources: ['places/bishapur/NOTES.md#tang-e-chogan', 'b108', 'b068', 'f155', 'f158', 'f165'], budget: { tris: 40000 },
};
export const surface = (open) => (u, v, era) => {
  if (era === 'complete') return { d: 0 };
  const run = sm(0.52, 0.66, n3(u * 1.3, v * 0.12, 21)), pink = sm(0.45, 0.7, n3(u * 0.7, v * 0.1, 23));
  return { d: scar(u, v, channelAt(open), 0.42), c: [1.02 + 0.12 * run, 0.95 + 0.2 * run - 0.04 * pink, 0.92 + 0.26 * run - 0.12 * pink] };
};
export const mount = (open, mat, era) => panel(open, surface(open), mat, era);
export const build = (ctx = {}) => alone(4, surface, ctx);
