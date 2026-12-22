// The park's visitors: families and friends on the terrace, the promenade, the water garden's walks and the square,
// a few on the benches, from the shared people library in its city clothes.
import { Group, Vector3 } from 'three';
import { makePeople } from '../../lib/people.js';
import { axis, TERRACE, PROMENADE, offset, KIOSK, gardenAt } from './site.js';
import { groundY } from './relief.js';

export function visitors(ctx, eye) {
  const group = new Group(), cam = new Vector3(...eye), base = { palette: 'city', still: ctx.STILL, camera: cam, ground: (x, z) => groundY(x, z) + 0.07 };
  const rect = (u0, u1, v0, v1) => [axis(u0, v0), axis(u1, v0), axis(u1, v1), axis(u0, v1)];
  const pt = (u, v, rot, pose = 'stand') => { const [x, z] = axis(u, v); return { x, z, y: groundY(x, z) + 0.07, rot, pose }; };
  const sets = [
    { ...base, count: 16, seed: 5, area: { poly: offset(TERRACE.filter(([x, z]) => z > -150 || x > 340), -3.2) }, minGap: 1.6 },
    { ...base, count: 26, seed: 9, area: { poly: offset(PROMENADE, -1.6) } },
    { ...base, count: 7, seed: 12, area: { poly: rect(13, 55, 7, 9.2) } }, { ...base, count: 7, seed: 13, area: { poly: rect(13, 55, -9.2, -7) } },
    { ...base, count: 12, seed: 14, area: { poly: rect(58, 84, -5.5, 5.5) } },
    { ...base, seed: 15, points: [pt(-7.5, 3, 0.8), pt(-7.2, 4, 0.5), pt(-3, 7.6, -1.2, 'phone'), pt(9.6, 5, 0.7), ...[[-3, -6.4], [-3.4, -5.4]].map(([u, v]) => { const [x, z] = gardenAt(u, v); return { x, z, y: groundY(x, z) + 0.07, rot: Math.PI + 0.5, pose: 'stand' }; }), { x: 283, z: -141, y: groundY(283, -141) + 0.08, rot: 0.9, pose: 'phone' }] },
  ].map((o) => makePeople(o));
  for (const s of sets) group.add(s.group);
  return { group, update(t, dt, c) { for (const s of sets) s.update(t, dt, c); }, applyColors(col, n) { for (const s of sets) s.applyColors(col, n); } };
}
