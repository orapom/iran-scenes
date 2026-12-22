// Visitors, small and far, on the paved ways (none within 25 m of the opening view), and a few pigeons on the ground.
import { Group } from 'three';
import { makePeople } from '../../lib/people.js';
import { makeBirds } from '../../lib/birds.js';
import { MEDINA } from '../prophets-mosque/life.js';
import { height } from './plan.js';
export const meta = {
  id: 'baqi/life', name: { fa: 'زائران و کبوترها', en: 'Visitors and pigeons' }, kind: 'person', place: 'baqi', made: 'code', size: { w: 300, d: 60, h: 2 },
  sources: ['src/lib/people/README.md', 'src/lib/birds/README.md'], budget: { tris: 60000 },
};
export function build(ctx, cam) {
  const G = new Group(), still = ctx.STILL, camera = cam || ctx.camera.position, ground = (x, z) => height(x, z) + 0.05, mk = (count, seed, area) => makePeople({ count, palette: MEDINA, seed, area, ground, camera, still, lod: { near: 12, far: 45 } });
  const all = [mk(9, 3, { x: [543, 549], z: [-34, -31] }), mk(20, 4, { poly: [[452, -39.5], [538, -44.3], [538, -41.8], [452, -36.8]] }), mk(10, 5, { poly: [[482, 29], [528, -19], [530, -17], [484, 31]] }), mk(12, 6, { x: [262, 276], z: [-5, -1] }), mk(12, 7, { poly: [[272, 5], [278, 7], [281.3, 20], [281.3, 31], [278, 22]] }),
    makeBirds({ species: 'rockPigeon', mode: 'ground', count: 16, area: { center: [548, -58], r: 7 }, ground: height, camera, still, seed: 5 })];
  for (const a of all) G.add(a.group);
  G.userData.update = (t, dt, c) => all.forEach((a) => a.update(t, dt, c)); G.userData.applyColors = (col, night) => all.forEach((a) => a.applyColors && a.applyColors(col, night)); return G;
}
