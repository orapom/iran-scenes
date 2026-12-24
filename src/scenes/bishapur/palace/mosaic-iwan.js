// The mosaic iwan (f266, D; g2-plan3, g2-plan4). Today: a square of 14.8 m, four piers on its NW side before a passage along the great wall, two doors to the SW, one to the NE, its front open to
// the SE between two wide jambs, all of it rebuilt after Shapur I, partly at the end of the Sasanian time; 2.5-4 m high (b105). In 270 (plan.js IWAN_270): the first hall, a deep vaulted iwan with stepped
// niches along both sides, closed at the back, whose outline the edges of the mosaics give; its floor is in mosaic-floor.js. What is assumed of it is said in plan.js.
import { Group } from 'three';
import { IWAN, IWAN_270 } from './plan.js';
import { walls } from './part.js';
import * as mosaicFloor from './mosaic-floor.js';
import * as stucco from './iwan-stucco.js';

export const meta = {
  id: 'bishapur/palace-mosaic-iwan', name: { fa: 'ایوان موزاییک', en: 'The mosaic iwan' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 38, d: 24.5, h: 13.1 },
  sources: ['g2-plan3', 'g2-plan4', 'f266', 'b105', 'b061', 'places/bishapur/NOTES.md#palace'],
  budget: { tris: 30000 },
};

export function build(ctx = {}) {
  if (ctx.era !== 'complete') return walls(ctx, IWAN(), 'iwan', 'palace-mosaic-iwan');
  const G = new Group(); G.name = 'palace-mosaic-iwan'; G.add(walls(ctx, IWAN(true), 'iwan', 'palace-mosaic-iwan-rooms'), walls(ctx, IWAN_270(), 'iwan270', 'palace-mosaic-iwan-hall', { step: 0.5, round: true }), mosaicFloor.build(ctx), stucco.build(ctx)); return G;
}
