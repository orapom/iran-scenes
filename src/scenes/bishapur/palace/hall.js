// The cruciform hall (f266, B): a square of 22.9 m with four arms 7 m deep, cut out of one mass of rubble and gypsum
// 42 m a side; 64 niches (four in each arm's end wall beside the door, three in each arm's side and in each flank of
// the square). Today the NE arm's end wall stands 7 m with its arched door (f110, f029), the rubble N of it 6 m, the
// rest 2.7-4 m (b014, b052, f219); complete, the arms are vaulted, the square domed (dome.js), the niches framed in
// painted stucco (stucco.js).
import { HALL } from './plan.js';
import { walls } from './part.js';

export const meta = {
  id: 'bishapur/palace-hall', name: { fa: 'تالار تشریفات شاپور', en: 'The cruciform hall of Shapur I' },
  kind: 'building', place: 'bishapur', made: 'code',
  size: { w: 41.8, d: 43.2, h: 12.6 },
  sources: ['f266', 'f110', 'f029', 'b014', 'b052', 'f219', 'f230', 'places/bishapur/NOTES.md#palace'],
  budget: { tris: 80000 },
};

export function build(ctx = {}) { return walls(ctx, HALL(), 'hall', 'palace-hall'); }
