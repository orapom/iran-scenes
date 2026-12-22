// The pigeons of the two shrines, from the shared bird library's 'shrine' preset (src/lib/birds.js): some walking on the open
// paving away from the opening view, some along the top of the Husayn shrine's front, a small flock over each dome, a few
// swifts; bats at night. The engine's own flock is separate.
import { Group } from 'three';
import { makeBirdPreset } from '../../lib/birds.js';
import { uv } from './plaza-plan.js';
import { ABBAS_DOME, HUSAYN, HUSAYN_DOME } from './plan.js';

export const meta = {
  id: 'bayn-al-haramayn/birds', name: { fa: 'کبوترهای دو حرم', en: 'The shrines’ pigeons' },
  kind: 'animal', place: 'bayn-al-haramayn', made: 'code', size: { w: 400, d: 160, h: 45 },
  sources: ['src/lib/birds/README.md'], budget: { tris: 40000 },
};

export function build(ctx) {
  const Y = HUSAYN.wallH + 0.02, front = HUSAYN.p.filter(([x, z]) => x > -119 && z > -6 && z < 33).map(([x, z]) => [x - 0.5, z]).sort((a, b) => a[1] - b[1]);
  const perches = front.slice(1).map((b, i) => ({ a: [front[i][0], Y, front[i][1]], b: [b[0], Y, b[1]] }));
  const over = ([x, z], y0, y1) => ({ x: [x - 34, x + 44], y: [y0, y1], z: [z - 38, z + 38] });
  const [gx, gz] = uv(-48, 0), common = { still: ctx.STILL, camera: ctx.camera };
  const sets = [
    makeBirdPreset('shrine', { ...common, seed: 61, density: 0.55, sky: over(HUSAYN_DOME.c, 27, 44), ground: { area: { center: [gx, gz], r: 8 }, y: () => 0 }, perches, around: [[HUSAYN_DOME.c[0], 24, HUSAYN_DOME.c[1]]] }),
    makeBirdPreset('shrine', { ...common, seed: 62, density: 0.35, sky: over(ABBAS_DOME.c, 34, 50), around: [[ABBAS_DOME.c[0], 28, ABBAS_DOME.c[1]]] }),
  ];
  const G = new Group(); G.name = 'birds'; for (const s of sets) G.add(s.group);
  G.traverse((o) => { o.userData.noCollide = true; });
  G.userData.update = (t, dt, camera) => { for (const s of sets) s.update(t, dt, camera); };
  G.userData.applyColors = (col, night) => { for (const s of sets) s.applyColors(col, night); };
  G.userData.stats = () => sets.map((s) => s.stats());
  return G;
}
