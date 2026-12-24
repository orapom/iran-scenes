// The wing SW of the mosaic court (west-plan.js): the hall with half-round niches, the pillared yard and room, the long room, the rooms on the court. Today rubble walls of 1 to 2.5 m (sections of 2017, b111, f190 right); in 270
// whole, under vaults that are assumed.
import { WROOMS } from './plan.js';
import { walls } from './part.js';

export const meta = {
  id: 'bishapur/palace-west-rooms', name: { fa: 'بال جنوب غربی کاخ، با تالار تاقچه‌دار', en: 'The palace\'s SW wing with its niched hall' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 24.2, d: 65, h: 9.2 },
  sources: ['u-map-50', 'u-map-51', 'u-map-52', 'b111', 'f190', 'places/bishapur/NOTES.md#the-wing-sw-of-the-mosaic-court'],
  budget: { tris: 40000 },
};

export function build(ctx = {}) { return walls(ctx, WROOMS(), 'wrooms', 'palace-west-rooms', ctx.era === 'complete' ? { round: false } : {}); }
