// The wing SE of the ambulatory (b061): a long narrow passage between thick walls and the broken rooms beside it. Today
// ~1.5-2.3 m, half in the slope (b105 far left). What stood over it is not known: complete, its walls are level.
import { SEWING } from './plan.js';
import { walls } from './part.js';

export const meta = {
  id: 'bishapur/palace-se-wing', name: { fa: 'بال جنوب شرقی کاخ', en: 'The SE wing' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 21, d: 25, h: 5.2 },
  sources: ['b061', 'b105', 'satellite picture z18', 'places/bishapur/NOTES.md#palace'],
  budget: { tris: 8000 },
};

export function build(ctx = {}) { return walls(ctx, SEWING(), 'sewing', 'palace-se-wing'); }
