// The 206's later sister, the 207 as built in Iran, for years the car made most there: the same body with one big mouth of a grille under a thick dark bar, the plate on its lip, and longer dark lamps;
// no black bumpers. After photographs (SOURCES.md, p207-*); 3.87 x 1.65 x 1.45 m, wheels 2.44 m apart.
import * as hatch from './hatch.js';
import { one } from './show.js';

export const meta = {
  id: 'shared/car-h207', name: { fa: 'سواری ۲۰۷', en: 'Newer small hatchback' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 1.9, d: 3.84, h: 1.44 }, sources: ['src/lib/cars/SOURCES.md, rows p207-*, 206sd-*'], budget: { tris: 38000 },
};
export const spec = { ...hatch.spec };
export const model = (m) => hatch.model(m, true);
export const build = () => one('h207', { paint: 'white' });
