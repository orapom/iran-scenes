// A hand-knotted rug of Tabriz, 1.45 x 2.05 m, with its fringe.
import { carpets } from './carpets.js';
export const meta = {
  id: 'shared/carpet-mahi-tabriz', name: { fa: 'قالیچهٔ دستباف تبریز، ماهی با ترنج', en: 'Hand-knotted rug of Tabriz, fish design with medallion' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 1.48, d: 2.18, h: 0.02 }, sources: ['src/lib/carpets/README.md', 'src/lib/carpets/SOURCES.md'], budget: { tris: 1000 },
};
export function build(ctx) { return carpets(ctx, { design: 'mahi-tabriz', at: [[0, 0, 0, 0]] }); }
