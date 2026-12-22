// The mosaic court SW of the hall (f266, C; b061): a court ~20 m wide and 48 m long between the ambulatory's wall and a
// wall with five doors, closed at its SE end by a portico of piers round three sides and a long passage behind; mosaics
// lay in the portico. Today the walls stand ~2 m, the piers under the modern shed 3.3 m with their plaster (f190).
import { Group } from 'three';
import { COURT } from './plan.js';
import { walls } from './part.js';
import { ruinColour } from './masonry.js';

export const meta = {
  id: 'bishapur/palace-mosaic-court', name: { fa: 'حیاط موزاییک', en: 'The mosaic court' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 23.6, d: 57.5, h: 6 },
  sources: ['f266', 'b061', 'f190', 'f183', 'places/bishapur/NOTES.md#palace'],
  budget: { tris: 25000 },
};

export function build(ctx = {}) {
  const c = COURT(), G = new Group(); G.name = 'palace-mosaic-court';
  // the piers keep their gypsum coat: they go to the plaster material, without face stones
  G.add(walls(ctx, c.walls, 'court', 'palace-court'), walls({ ...ctx, walls: ctx.plaster, faces: null, tops: ctx.tops }, c.piers, 'piers', 'palace-court-piers', { step: 0.35, row: 0.35, ...(ctx.era === 'complete' ? {} : { colour: (p, n, d, kind) => ruinColour(p, n, d, kind === 'top' ? 'top' : 'coat') }) }));
  return G;
}
