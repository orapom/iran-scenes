// Passers-by on the square, from the shared people library: a dozen between the wall and the lawns, a few on the walks behind and along the
// south wall, and some sitting on the stone seats (about as many as in 051, 021, 071). They keep out of the line from the street view to the tower.
import { Group } from 'three';
import { makePeople } from '../../../lib/people.js';
import { SEAT } from './square-furniture.js';
import { SEATS } from '../square-layout.js';

export const meta = {
  id: 'arg-karim-khan/square-people', name: { fa: 'رهگذران میدان', en: 'People on the square' },
  kind: 'person', place: 'arg-karim-khan', made: 'code', size: { w: 90, d: 40, h: 1.8 },
  sources: ['pass 2 photos 051, 021, 071, 020 (number, places, clothes)'], budget: { tris: 60000 },
};
const MIX = { manteau: .3, chador: .18, shirt: .24, jacket: .16, boy: .05, girlScarf: .04, coatW: .03 };
export function build(ctx, all = true) {
  const root = new Group(); root.name = 'People on the square'; const common = { palette: 'city', camera: ctx?.camera?.position, still: ctx?.STILL, mix: MIX, lod: { near: 10, far: 38 } };
  const walk = { walk: .64, stand: .26, phone: .1 };
  const crowds = all ? [
    makePeople({ ...common, count: 13, seed: 23, poses: walk, area: { poly: [[-33, 64.8], [30, 64.8], [30, 69], [9.6, 69], [9.6, 72], [-9.6, 72], [-9.6, 69], [-21.8, 69], [-21.8, 78.6], [-36, 78.6], [-33, 70]] } }),
    makePeople({ ...common, count: 6, seed: 61, poses: walk, area: { x: [-38, 40], z: [88.7, 90.7] }, flow: Math.PI / 2 }),
    makePeople({ ...common, count: 5, seed: 87, poses: walk, area: { x: [-50.4, -48.5], z: [-44, 44] }, flow: 0 }),
  ] : [makePeople({ ...common, count: 3, seed: 23, poses: walk, area: { x: [-2, 2], z: [-2, 2] } })];
  if (all) {
    // two together, the others alone; they look across the walk, their backs to the lawn
    const pick = [[2, 1], [2, -1], [5, 1], [8, -1], [12, 1], [15, -1]], points = pick.map(([i, s], k) => { const q = SEATS[i], a = q.along === 'z', at = s * (SEAT.w / 2 + .03); return { x: q.x + (a ? 0 : at), y: SEAT.h, z: q.z + (a ? at : 0), rot: a ? (q.x < -55 ? -Math.PI / 2 : Math.PI / 2) : q.z > 85 ? Math.PI : Math.PI, pose: 'sitLedge', outfit: ['manteau', 'shirt', 'jacket', 'shirt', 'robe', 'manteau'][k] }; });
    crowds.push(makePeople({ ...common, points, seed: 5 }));
  }
  for (const c of crowds) { root.add(c.group); c.group.traverse((o) => { o.userData.noCollide = true; }); }
  root.userData.update = (t, dt, camera) => { for (const c of crowds) c.update(t, dt, camera); };
  root.userData.applyColors = (col, n) => { for (const c of crowds) { c.applyColors(col, n); c.setFill?.(.3 * n, .22 * n, .14 * n); } };
  return root;
}
