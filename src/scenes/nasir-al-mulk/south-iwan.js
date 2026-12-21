// The south iwan of the Nasir al-Mulk Mosque, facing north up the pool: a pishtaq faced in blue-ground haft-rangi
// panels, a shallower chamber under a muqarnas hood, four ghorfeh, and on its top corners the two turrets (r17, r20,
// r22, r23, r36, r38). Built for symmetry with the north iwan; one of its side doors leads to the turrets' stair
// (NOTES.md#south-iwan).
import { Group } from 'three';
import * as iwan from './iwan.js';
import * as turret from './turret.js';
import { SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/south-iwan', name: { fa: 'ایوان جنوبی با دو گلدسته', en: 'South iwan with its two turrets' }, kind: 'building',
  place: 'nasir-al-mulk', made: 'code', size: { w: 10.5, d: 5.2, h: 17.7 },
  sources: ['NOTES.md#south-iwan', 'SOURCES.md r17 r20 r22 r23 r26 r36 r38'], budget: { tris: 30000 },
};
export function build(ctx = {}) {
  const S = SITE.SI, g = new Group(); g.name = 'south-iwan';
  g.add(iwan.build(ctx, { x: SITE.CY.x0, z: SITE.CY.zc, dd: [-1, 0], w: S.w, h: S.h, ow: S.ow, spring: S.spring, crown: S.crown, depth: S.depth,
    T: 1.2, face: 'haft', muq: { tiers: 6, cell: 0.5, palette: 'blue' } }));
  // the turrets stand on the pishtaq's top corners, set in from its face
  const tz = S.w / 2 - 1.1;
  g.userData.turrets = [-1, 1].map((s) => { const t = turret.build(ctx, { x: SITE.CY.x0 - 1.15, y: S.h + 0.15, z: SITE.CY.zc + s * tz }); g.add(t); return t; });
  return g;
}
