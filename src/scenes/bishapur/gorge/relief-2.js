// Relief II of Tang-e Chogan, S bank: Shapur I on horseback over three Roman emperors, horsemen in two rows behind him, foot soldiers
// in framed fields before him. Built so far: the panel with its ledges, posts and the plain block under the middle scene (b095, b062).
import { panel, alone, band, scar, channelAt, sm } from './panel.js';
import { f3, n3 } from './cliff.js';

export const meta = {
  id: 'bishapur/relief-2', name: { fa: 'نقش‌برجستهٔ دوم: پیروزی شاپور یکم بر رومیان', en: 'Relief II: triumph of Shapur I' },
  kind: 'relief', place: 'bishapur', made: 'code', size: { w: 12.46, d: 1, h: 4.52 },
  sources: ['places/bishapur/NOTES.md#tang-e-chogan', 'b095', 'b062', 'b038', 'f159'], budget: { tris: 40000 },
};
const H = 4.52;
export const surface = () => (u, v, era) => {
  const today = era !== 'complete', soft = today ? 0.05 : 0.02, z = (a, b) => band(u, a, b, soft);
  let d = 0;
  d = Math.max(d, 0.2 * z(0.35, 3.1) * band(v, 2.12, 2.4, soft));                         // the ledge between the two rows of horsemen
  d = Math.max(d, 0.3 * z(3.25, 7.0) * sm(1.05 + soft, 1.05 - soft, v));                  // the plain block the middle scene stands on
  d = Math.max(d, 0.14 * z(3.25, 7.2) * band(v, H - 0.5, H - 0.24, soft));                // the strip over the king
  d = Math.max(d, 0.2 * z(7.0, 12.35) * band(v, 2.4, 2.68, soft));                        // the ledge of the right side
  d = Math.max(d, 0.18 * z(8.42, 8.7) * sm(0.35, 0.45, v), 0.16 * z(10.25, 10.52) * sm(0.35, 0.45, v) * sm(2.5, 2.4, v));   // the posts between the fields
  if (today) { const cut = u - 1.2 - (3.0 - v) * 1.35; d -= 0.12 * Math.exp(-((cut / 0.035) ** 2)) * sm(3.1, 2.6, v) * sm(5.6, 4.6, u) + 0.0; d += 0.12 * sm(0.7, 0.1, v) * n3(u * 1.2, 4, 4); }   // the long crack in the lower left (f159), the worn foot
  return { d, c: today ? [1.04, 0.99, 0.9] : [1, 1, 1] };
};
export const mount = (open, mat, era) => panel(open, surface(open), mat, era);
export const build = (ctx = {}) => alone(2, surface, ctx);
