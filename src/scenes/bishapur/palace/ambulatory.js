// The ambulatory: the 1.9 m wide vaulted passage all round the hall, its outer walls and the shallow rooms on its NW side
// (f266). Today its walls stand 2-2.7 m, open to the sky (f183, b008); complete it is vaulted and roofed at 6.4 m.
import { RING } from './plan.js';
import { walls } from './part.js';

export const meta = {
  id: 'bishapur/palace-ambulatory', name: { fa: 'غلام‌گردش تالار', en: 'The ambulatory round the hall' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 51, d: 57, h: 6.4 },
  sources: ['f266', 'f183', 'b008', 'places/bishapur/NOTES.md#palace'],
  budget: { tris: 40000 },
};

export function build(ctx = {}) { return walls(ctx, RING(), 'ring', 'palace-ambulatory'); }
