// The mosaic iwan (f266, D): a square of ~14 m whose floor border was laid in mosaic, four piers on its NW side before a
// passage along the great wall, two doors to the SW, one to the NE, its front open to the SE between two wide jambs.
// Today 2.5-4 m (b105: the SW wall with its two doors, the passage running NE). Its cover is not known: complete, the
// walls are whole and level, the piers joined by plain arches, the passage vaulted, the square left open to the sky.
import { IWAN } from './plan.js';
import { walls } from './part.js';

export const meta = {
  id: 'bishapur/palace-mosaic-iwan', name: { fa: 'ایوان موزاییک', en: 'The mosaic iwan' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 38, d: 24, h: 6 },
  sources: ['f266', 'b105', 'b061', 'places/bishapur/NOTES.md#palace'],
  budget: { tris: 20000 },
};

export function build(ctx = {}) { return walls(ctx, IWAN(), 'iwan', 'palace-mosaic-iwan'); }
