// The mosaic court SW of the hall, 48.49 x 19.64 m in the measured plan of 2017 (u-map-50). Its NE side is the ambulatory's wall, with shallow bays between half-columns, its SW side the wing of west-plan.js, whose rooms open on
// it; at the SE a portico of piers with stepped inner corners round three sides, a wall with three bays and a long passage behind. (The first excavator stopped at a later cross wall and gave 34.40 x 19.75 m: report II p. 78.)
// Half-columns: court-columns.js; the mosaic, in 270 only: court-mosaic.js. Today the walls stand 1.5 to 3.3 m, the piers under the modern shed 3.3 m with their plaster (f190, section B-B).
import { Group } from 'three';
import { walls } from './part.js';
import * as columns from './court-columns.js';
import * as mosaic from './court-mosaic.js';

export const meta = {
  id: 'bishapur/palace-mosaic-court', name: { fa: 'حیاط موزاییک', en: 'The mosaic court' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 23.6, d: 57.5, h: 6 },
  sources: ['u-map-50', 'u-map-52', 'g2-plan5-court', 'g2-pl16-court', 'f190', 'f183', 'places/bishapur/NOTES.md#the-main-dig-reports-against-the-scene'],
  budget: { tris: 30000 },
};

export function build(ctx = {}) {
  const G = new Group(); G.name = 'palace-mosaic-court';
  for (const k of ['palace-court', 'palace-court-piers', ...(ctx.era === 'complete' ? [] : ['palace-court-side-piers'])]) G.add(walls(ctx, k));   // (wall-list.js)
  G.add(columns.build(ctx)); if (ctx.era === 'complete') G.add(mosaic.build(ctx)); return G;
}
