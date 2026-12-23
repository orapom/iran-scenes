// The carpet of the great halls at the shrine of Sayyid Ala al-Din Husayn, Shiraz (2.5 x 3.5 m), alone. A hall of them: carpets(ctx, { design, rows }).
import { carpets } from './carpets.js';
export const meta = {
  id: 'shared/carpet-fish-hall', name: { fa: 'فرش ماشینی با نقش ماهی، شبستان آستان علاءالدین حسین', en: 'Machine-woven hall carpet, fish design' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 2.62, d: 3.62, h: 0.02 }, sources: ['src/lib/carpets/README.md', 'src/lib/carpets/SOURCES.md'], budget: { tris: 1200 },
};
export function build(ctx) { return carpets(ctx, { design: 'fish-hall', at: [[0, 0, 0, 0]] }); }
