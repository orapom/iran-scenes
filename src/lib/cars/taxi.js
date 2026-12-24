// The street taxi of Shiraz and the south: the 405 in bright yellow with a thin chequered band along the whole side under the windows, a sign on the roof, lit by night, without
// writing (green: paint 'taxiGreen'). After photographs taxi-77565111, taxi-77565114, taxi-27243791 (SOURCES.md). Tehran's: taxi-modern.js.
import { MAT, rect } from './model.js';
import * as s405 from './s405.js';
import { one } from './show.js';

export const meta = {
  id: 'shared/car-taxi', name: { fa: 'تاکسی', en: 'Taxi' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 1.95, d: 4.41, h: 1.54 }, sources: ['src/lib/cars/SOURCES.md, rows taxi-*, p405-*'], budget: { tris: 36000 },
};
export const spec = { ...s405.spec, paint: '#f0b800', plate: 'taxi', solid: 1 }, paints = { taxi: 6, taxiGreen: 1 };
export const sign = (m, y, z) => { if (m.q) { m.box([0, y, z], [0.4, 0.02, 0.14], MAT.black); m.box([0, y + 0.055, z], [0.42, 0.095, 0.13], MAT.sign, { topd: 0.55, top: 0.94 }); } return m; };
export const model = (m) => sign(s405.model(m, () => m.q && m.cut('side', rect(-2.1, 0.8, 0.98, 0.85), MAT.checker, { on: [MAT.paint] })), 1.415, -0.15);
export const build = () => one('taxi', { paint: 'taxi' });
