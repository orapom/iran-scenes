// Who is about: a dozen visitors of the town (the shared people library) and the birds of a rocky gorge with a grove: rock doves on the
// cliffs, house sparrows on the plaza. Rock nuthatch, wheatear and laughing dove are not in the bird library yet.
import { Group } from 'three';
import { makePeople } from '../../lib/people.js';
import { makeBirds } from '../../lib/birds.js';
import { groundAt } from './parts.js';
import { EYE } from './site.js';
// [x, z, pose, outfit, turn]
const P = [[16.4, -33.4, 'stand', 'jacket', 0.5], [14.9, -32.2, 'stand', 'shirt', 2.4], [64.6, -9.4, 'stand', 'jacket', 2.2], [55.8, -1.9, 'stand', 'manteau', 0.3], [54.9, -2.1, 'stand', 'jacket', -0.4], [33.2, 9.2, 'stand', 'manteau', 2.6], [-26.4, 41, 'walk', 'chador', 0.8], [-34, 27, 'stand', 'manteau', 2.2], [-33, 27.4, 'stand', 'boy', -2], [-68, 32, 'phone', 'shirt', 1.2], [-120, 71, 'walk', 'jacket', 1.1], [-119, 71.8, 'walk', 'manteau', 1.1], [56.3, 27.4, 'stand', 'shirt', 2.8]];
export function build(ctx) {
  const g = new Group(), near = { near: 11, far: 38 }, L = [];
  // those who stand under the lamps, and the others: the crowd's own light by night is one for each group (applyColors)
  const lit = (p) => p[0] > 30 || (p[0] > -40 && p[0] < -25), crowd = (Q, seed) => L.push(makePeople({ points: Q.map(([x, z, pose, outfit, rot]) => ({ x, y: groundAt(x, z), z, pose, outfit, rot })), palette: 'city', seed, camera: ctx.camera, still: ctx.STILL, lod: near, move: false })); crowd(P.filter(lit), 9); crowd(P.filter((p) => !lit(p)), 10);
  L.push(makePeople({ count: 5, area: { poly: [[52, -9], [66, -13], [66, -7], [54, -3]] }, palette: 'city', seed: 21, ground: groundAt, camera: ctx.camera, still: ctx.STILL, lod: near, minGap: 2 }));
  L.push(makeBirds({ species: 'rockPigeon', mode: 'flock', count: 11, area: { x: [20, 130], y: [66, 100], z: [-30, 55] }, seed: 3, still: ctx.STILL }));
  L.push(makeBirds({ species: 'houseSparrow', mode: 'ground', count: 14, area: { center: [53, -10], r: 7 }, ground: groundAt, seed: 8, still: ctx.STILL }));
  for (const s of L) g.add(s.group); g.userData.update = (t, dt, cam) => { for (const s of L) s.update(t, dt, cam); }; g.userData.applyColors = (col, n) => { for (const s of L) s.applyColors(col, n); L[0].setFill?.(0.42 * n, 0.36 * n, 0.27 * n); L[1].setFill?.(0.13 * n, 0.14 * n, 0.18 * n); L[2].setFill?.(0.42 * n, 0.37 * n, 0.29 * n); }; return g;
}
