// Relief VI of Tang-e Chogan, N bank, the highest and the youngest: a king, commonly read as Shapur II, enthroned in the middle of the upper row,
// courtiers on the left, soldiers with prisoners on the right. Built so far: the panel with its ledge and the block under the throne (b110, f151, f162).
import { panel, alone, band, scar, channelAt, sm } from './panel.js';

export const meta = {
  id: 'bishapur/relief-6', name: { fa: 'نقش‌برجستهٔ ششم: شاپور دوم بر تخت', en: 'Relief VI: Shapur II enthroned' },
  kind: 'relief', place: 'bishapur', made: 'code', size: { w: 11, d: 1, h: 4.5 },
  sources: ['places/bishapur/NOTES.md#tang-e-chogan', 'b110', 'b109', 'f151', 'f162', 'b058'], budget: { tris: 40000 },
};
export const surface = () => (u, v, era) => {
  const today = era !== 'complete', soft = today ? 0.05 : 0.02;
  let d = Math.max(0.16 * band(v, 2.0, 2.28, soft), 0.2 * band(u, 5.15, 6.0, soft) * sm(2.2, 2.1, v));
  if (!today) return { d };
  d -= 0.1 * Math.exp(-(((u - 5.9 - (4.5 - v) * 0.42) / 0.03) ** 2)) * sm(1.9, 2.4, v);   // the crack right of the king (f162)
  const grey = band(u, 3.4, 5.2, 0.12) * 0.42, white = band(u, 2.5, 3.35, 0.15) * 0.16;
  return { d, c: [1.03 - grey + white, 0.94 - 0.8 * grey + 1.4 * white, 0.84 - 0.55 * grey + 1.8 * white] };
};
export const mount = (open, mat, era) => panel(open, surface(open), mat, era);
export const build = (ctx = {}) => alone(6, surface, ctx);
