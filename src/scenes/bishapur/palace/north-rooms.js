// The rooms at the palace's N corner (f266): two linked rooms with recesses, the small cross-shaped chamber up its own
// narrow stair, and the vestibule between the ambulatory and the mosaic iwan. Today 3.5-4 m high (b105).
import { NROOMS } from './plan.js';
import { walls } from './part.js';

export const meta = {
  id: 'bishapur/palace-north-rooms', name: { fa: 'اتاق‌های گوشهٔ شمالی کاخ', en: 'Rooms at the N corner' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 15.4, d: 26.4, h: 6 },
  sources: ['f266', 'b105', 'b008', 'places/bishapur/NOTES.md#palace'],
  budget: { tris: 25000 },
};

export function build(ctx = {}) { return walls(ctx, NROOMS(), 'nrooms', 'palace-north-rooms'); }
