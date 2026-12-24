// The street taxi: the plain make of the long saloon in yellow (or green: paint 'taxiGreen'), dark bumpers, a chequered band on the doors, a sign on the roof, lit by
// night, without writing. After photographs modern-204458290 and moto-94878804 (SOURCES.md).
import * as saloon from './saloon.js';
import { one } from './show.js';

export const meta = {
  id: 'shared/car-taxi', name: { fa: 'تاکسی', en: 'Taxi' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 1.95, d: 4.41, h: 1.54 }, sources: ['src/lib/cars/SOURCES.md, modern-204458290, moto-94878804'], budget: { tris: 36000 },
};
export const spec = { l: 4.41, w: 1.7, h: 1.41, wheelbase: 2.67, track: 0.73, lamp: [0.6, 0.62], tail: [0.62, 0.73], paint: '#e0a30e', plate: 'taxi', solid: 1 }, paints = { taxi: 5, taxiGreen: 2 };
export const model = (m) => saloon.model(m, { taxi: true });
export const build = () => one('taxi', { paint: 'taxi' });
