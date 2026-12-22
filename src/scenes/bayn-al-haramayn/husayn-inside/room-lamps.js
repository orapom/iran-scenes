// The chandeliers of the rooms (hi05, hi13, hi22, hi23, hi81): the court's crystal tree at a smaller size over the riwaqs, and the great one under the dome, a wide
// mass of candle tiers about 5 m across. Places in the riwaqs: every second or third bay, as far as seen (C / assumed).
import { hang } from './chandelier.js';
import { LIGHTS } from './rooms.js';

export const meta = { id: 'bayn-al-haramayn/inside-room-lamps', name: { fa: 'لوسترهای رواق و گنبدخانه', en: 'Chandeliers of the rooms' }, kind: 'prop', place: 'bayn-al-haramayn', made: 'code', size: { w: 5.2, d: 5.2, h: 5.3 }, sources: ['refs hi05, hi13, hi22, hi81, hi82'], budget: { tris: 40000 } };

export function* steps(ctx) { const g = yield* hang(ctx, LIGHTS); g.name = 'sanct-lamps'; return g; }
export function build(ctx) { let r; const s = steps(ctx); do r = s.next(); while (!r.done); return r.value; }
