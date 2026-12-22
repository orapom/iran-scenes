// A group before relief IV with its guide, a few people on the path and at relief II (f158, b101), from the shared people library. Today and by day only.
import { makePeople } from '../../../lib/people.js';
import { groundY } from '../site.js';
import { RELIEFS, along } from './plan.js';
export const meta = {
  id: 'bishapur/gorge-visitors', name: { fa: 'بازدیدکنندگان تنگ چوگان', en: 'Visitors in the gorge' },
  kind: 'person', place: 'bishapur', made: 'code', size: { w: 110, d: 240, h: 1.75 }, sources: ['f158', 'b101'], budget: { tris: 70000 },
};
// from the relief's middle: metres along it to the east, metres out from it, turn away from looking at it, pose
const AT = [[4, -0.6, 2.4, 3.1, 'stand'], [4, -5.5, 7.5, 0.1, 'stand'], [4, -4.6, 8.4, -0.1, 'stand'], [4, -3.7, 7.8, 0.2, 'stand'], [4, -2.6, 8.8, 0, 'phone'], [4, -6.7, 8.9, 0.3, 'stand'], [4, -1.5, 7.2, 0.1, 'stand'], [4, 0.9, 9.6, -0.2, 'phone'], [4, 2.2, 7.9, -0.3, 'stand'],
  [3, 3, 9, -0.2, 'phone'], [3, 4, 9.6, -0.4, 'stand'], [5, 1, 9.4, 0, 'stand'], [5, 2, 9.9, -0.2, 'phone'], [2, 3.2, 6.5, 0.2, 'stand'], [2, 2.2, 7.1, 0, 'stand'], [2, -2.5, 6, 0.1, 'phone']];
export function crowd(ctx = {}) {
  const points = AT.map(([i, u, d, a, pose]) => { const q = RELIEFS[i - 1], t = along(q), x = q.at[0] + t[0] * u + q.n[0] * d, z = q.at[1] + t[1] * u + q.n[1] * d; return { x, z, y: groundY(x, z), rot: Math.atan2(-q.n[0], -q.n[1]) + a, pose }; });
  const c = makePeople({ points, palette: 'city', seed: 37, lod: { near: 12, far: 40 }, still: ctx.still }); c.group.traverse((m) => { m.userData.noCollide = true; }); return c;
}
export const build = (ctx) => crowd(ctx).group;
