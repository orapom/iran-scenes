// The people of the town, from the shared people library: shoppers walking the bazaar's lanes, people on the roofs and the
// stairs, visitors in the shrine's yard, guests on the teahouse's benches.
import { Group } from 'three';
import { peopleSteps } from '../../lib/people.js';
import { COURT } from './plan.js';

export function* visitors({ T, folk, seats, camera, still }) {
  const g = new Group(), z = (P) => P.map(([x, n]) => [x, -n]), ground = (x, zz) => T.heightAt(x, zz), sets = [];
  const add = function* (o) { const p = yield* peopleSteps({ palette: 'village', camera, still, lod: { near: 11, far: 38 }, variants: 1, ...o }); g.add(p.group); sets.push(p); yield; };
  yield* add({ seed: 61, count: 22, area: { poly: z([[-50, 14.5], [-26, 16.5], [-8, 14], [-8, 17.5], [-26, 20], [-50, 19]]) }, ground, poses: { walk: 0.6, stand: 0.32, phone: 0.08 } });
  yield* add({ seed: 62, count: 16, area: { poly: z([[-48, 0.8], [-20, 2.2], [0, 0], [14, -1], [14, 2.5], [-6, 5], [-40, 5.2]]) }, ground, poses: { walk: 0.6, stand: 0.32, phone: 0.08 } });
  yield* add({ seed: 63, count: 9, area: { poly: z(COURT) }, ground, poses: { walk: 0.35, stand: 0.65 } });
  yield* add({ seed: 64, points: folk.map((f, i) => ({ x: f.x, y: f.y, z: f.z, rot: i * 2.4, pose: i % 9 === 4 ? 'phone' : 'stand' })), move: false });
  yield* add({ seed: 65, points: seats.map((s) => ({ x: s.p[0], y: s.p[1], z: s.p[2], rot: Math.atan2(s.dir[0], s.dir[1]), pose: 'sitLedge' })), move: false, shadow: false });
  return { group: g, update: (t, dt, c) => { for (const s of sets) s.update(t, dt, c); }, applyColors: (col, n) => { for (const s of sets) s.applyColors(col, n); } };
}
