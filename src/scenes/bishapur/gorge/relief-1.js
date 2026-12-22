// Relief I of Tang-e Chogan, S bank: Shapur I invested by Ahura Mazda, two riders face to face, a kneeling emperor between them (AD 244-260).
// Built so far: the panel. Today its upper half has weathered back to raw rock (b073, b100, f160).
import { panel, alone, band, scar, channelAt, sm } from './panel.js';
import { f3, n3 } from './cliff.js';

export const meta = {
  id: 'bishapur/relief-1', name: { fa: 'نقش‌برجستهٔ یکم: تاج‌گیری شاپور یکم', en: 'Relief I: investiture of Shapur I' },
  kind: 'relief', place: 'bishapur', made: 'code', size: { w: 9.2, d: 1, h: 5.5 },
  sources: ['places/bishapur/NOTES.md#tang-e-chogan', 'b073', 'b100', 'f160'], budget: { tris: 40000 },
};
export const surface = () => (u, v, era) => {
  if (era === 'complete') return { d: 0 };
  const worn = sm(2.6, 3.6, v + (n3(u * 0.6, 3, 1) - 0.5) * 1.4), rough = f3(u * 1.1, v * 1.1, 11, 3) - 0.5, crack = 1 - Math.abs(n3(u * 0.5 + v * 0.35, v * 0.4, 13) * 2 - 1);
  return { d: rough * (0.1 + 0.42 * worn) - 0.09 * Math.pow(crack, 14) - 0.12 * worn, c: [1.05 - 0.12 * worn, 1.08 - 0.12 * worn, 1.14 - 0.1 * worn] };   // paler and greyer than the rest
};
export const mount = (open, mat, era) => panel(open, surface(open), mat, era);
export const build = (ctx = {}) => alone(1, surface, ctx);
