// The north iwan of the Nasir al-Mulk Mosque (the «طاق مروارید»), facing south across the courtyard: the tallest
// pishtaq, faced in rose-pink tiles, its arch opening onto a cross-shaped chamber (a shah-neshin with half-domed
// niches in its side walls and a doorway niche at the back), roofed by the rose-pink muqarnas hood (r19, r34, r35,
// r37); four ghorfeh on its face. Height ~8 m to the hood (NOTES.md#north-iwan).
import * as iwan from './iwan.js';
import { SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/north-iwan', name: { fa: 'ایوان شمالی (طاق مروارید)', en: 'North iwan (Morvarid arch)' }, kind: 'building',
  place: 'nasir-al-mulk', made: 'code', size: { w: 14, d: 9, h: 11.6 },
  sources: ['NOTES.md#north-iwan', 'SOURCES.md p01 r19 r34 r35 r37'], budget: { tris: 45000 },
};
export function build(ctx = {}) {
  const N = SITE.NI;
  const g = iwan.build(ctx, { x: SITE.CY.x1, z: SITE.CY.zc, dd: [1, 0], w: N.w, h: N.h, ow: N.ow, spring: N.spring, crown: N.crown, depth: N.depth,
    T: 1.2, face: 'pink', niches: true, muq: { tiers: 8, cell: 0.6, palette: 'pink' } });
  g.name = 'north-iwan';
  return g;
}
