// A rug of the Qashqai of Fars, 1.55 x 2.57 m, about 31 knots to 10 cm, with its fringe.
import { carpets } from './carpets.js';
export const meta = {
  id: 'shared/carpet-qashqai', name: { fa: 'قالیچهٔ قشقایی فارس با ترنج لوزی', en: 'Rug of the Qashqai of Fars with a lozenge medallion' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 1.6, d: 2.75, h: 0.02 }, sources: ['src/lib/carpets/README.md', 'src/lib/carpets/SOURCES.md'], budget: { tris: 1100 },
};
export function build(ctx) { return carpets(ctx, { design: 'qashqai', at: [[0, 0, 0, 0]] }); }
