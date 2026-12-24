// Tehran's street taxi: the Samand in plain bright yellow (some green: paint 'taxiGreen') with a sign on the roof, lit by night, without writing.
// After photographs taxi-88424519, taxi-88424006 (SOURCES.md).
import * as modern from './modern.js';
import { sign } from './taxi.js';
import { one } from './show.js';

export const meta = {
  id: 'shared/car-taxi-modern', name: { fa: 'تاکسی تهران', en: 'Taxi of Tehran' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 1.98, d: 4.5, h: 1.6 }, sources: ['src/lib/cars/SOURCES.md, rows taxi-*, samand-*'], budget: { tris: 36000 },
};
export const spec = { ...modern.spec, paint: '#f0b800', plate: 'taxi', solid: 1 }, paints = { taxi: 7, taxiGreen: 1 };
export const model = (m) => sign(modern.model(m, false), 1.475, -0.1);
export const build = () => one('taxiModern', { paint: 'taxi' });
