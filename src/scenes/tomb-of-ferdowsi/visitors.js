// The visitors: families and pairs on the plaza, the terrace and its south stair, by the pool and the statue's pond, and
// a few in the hall (src/lib/people.js).
import { Group } from 'three';
import { makePeople } from '../../lib/people.js';
import { TER, STAIR_Z, FLOOR } from './plan.js';

export const meta = {
  id: 'tomb-of-ferdowsi/visitors', name: { fa: 'بازدیدکنندگان', en: 'Visitors' }, kind: 'person', place: 'tomb-of-ferdowsi', made: 'code', size: { w: 48, d: 100, h: 1.8 },
  sources: ['src/lib/people/README.md'], budget: { tris: 400000 },
};
const stepY = (z) => (z > STAIR_Z ? 0 : z < TER.half ? TER.h : Math.ceil((STAIR_Z - z) / TER.tread) * TER.rise);
export function visitors(ctx, where, camera) {
  const o = { palette: 'city', poses: { walk: 0.62, stand: 0.26, phone: 0.12 }, still: ctx.STILL, camera };
  if (where === 'hall') return [makePeople({ ...o, seed: 12, move: false, points: [[11.6, 2.2, Math.PI / 2], [11.9, 3.1, Math.PI / 2], [11.4, -3, Math.PI / 2], [2.4, -11.2, Math.PI], [3.3, -11.5, Math.PI], [-6, 11.4, 0], [-2.4, 0.4, Math.PI / 2]].map(([x, z, rot], i) => ({ x, y: FLOOR, z, rot, pose: i % 3 === 1 ? 'phone' : 'stand' })) })];
  const stand = [[-1.4, 16.2, Math.PI], [2.6, 17.3, 0.3], [3.3, 17.0, 0.1], [-4.2, 21.5, Math.PI], [-3.4, 21.9, Math.PI], [8.8, 23, 2.6], [28.8, 51.6, 1.5], [28.5, 52.5, 1.3], [28.7, 54.4, 1.7], [28.6, 55.2, 1.5], [28.8, 57.3, 1.4], [28.4, 58.0, 1.7], [-8, 34, 0.4]].map(([x, z, rot], i) => ({ x, y: stepY(z), z, rot, pose: i % 4 === 3 ? 'phone' : 'stand' }));
  return [makePeople({ ...o, seed: 3, points: stand }), makePeople({ ...o, seed: 8, count: 12, area: { x: [-22, 22], z: [18.6, 24.4] } }), makePeople({ ...o, seed: 21, count: 7, area: { x: [17.2, 22.6], z: [28, 88] }, flow: 0.05 }), makePeople({ ...o, seed: 34, count: 7, area: { x: [-22.6, -17.2], z: [28, 88] }, flow: 0.05 }), makePeople({ ...o, seed: 55, count: 6, area: { x: [-22, 22], z: [-25, -19.5] } })];
}
export function build(ctx) { const g = new Group(); for (const c of visitors(ctx, 'out', ctx.camera)) g.add(c.group); return g; }
