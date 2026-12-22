// The rooms SW of the mosaic court (b061 and the satellite picture): the long room with its corner piers and the row of
// cells against the court's wall. Today low rubble walls 1-1.7 m (b111, f190 right).
import { WROOMS } from './plan.js';
import { walls } from './part.js';

export const meta = {
  id: 'bishapur/palace-west-rooms', name: { fa: 'اتاق‌های جنوب غربی حیاط', en: 'Rooms SW of the mosaic court' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 17, d: 45, h: 4.6 },
  sources: ['b061', 'b111', 'satellite picture z18', 'places/bishapur/NOTES.md#palace'],
  budget: { tris: 12000 },
};

export function build(ctx = {}) { return walls(ctx, WROOMS(), 'wrooms', 'palace-west-rooms'); }
