// Visitors and birds: people in the clothes of a small Kurdish and Azeri town's visitors walking the lake path, sitting
// on the far rim, in twos and threes before the iwan and in the fire temple; swallows low over the water, choughs round
// the iwan, larks on the ground.
import { Group } from 'three';
import { makePeople } from '../../lib/people.js';
import { makeBirds } from '../../lib/birds.js';
import { uv, toWorld, toSite, groundY, FLOOR } from './geo.js';
import { through } from '../../through.js';

export function life(...a) { return through(lifeSteps(...a)); }
export function* lifeSteps({ still, camera }) {
  const g = new Group(); const P = []; yield;
  const at = (u, v, pose, face = 0, y) => { const [x, z] = uv(u, v), [X, Z] = toWorld(x, z); P.push({ x: X, y: y ?? groundY(x, z) + 0.02, z: Z, pose, rot: face }); }; yield;
  at(-42.5, 60, 'stand', 0.4); yield; at(-41.6, 60.4, 'phone', 0.1); yield; at(-42.8, 76, 'walk', 0.5); yield; at(-44, 77.2, 'walk', 0.45); yield; at(-38, 38, 'stand', 2.6); yield; at(-14, 40, 'walk', 1.7); yield; at(-13, 41, 'walk', 1.7); yield;
  at(-6, 44, 'stand', 0.3); yield; at(-45.5, 88, 'walk', 0.4); yield; at(1, 27, 'walk', 3.0, FLOOR + 0.06); yield; at(-0.6, 25.6, 'walk', 3.0, FLOOR + 0.06); yield; at(2.4, 1.5, 'stand', 1.5, FLOOR + 0.06); yield; at(-30, 24, 'stand', 0.8); yield; at(56, 84, 'walk', 0.2); yield; at(57, 85.2, 'walk', 0.2); yield;
  at(-52, 128, 'stand', 1.2); yield; at(-53, 150, 'phone', 1.0); yield; at(10, 176, 'walk', 1.6); yield;
  const people = makePeople({ points: P, palette: 'village', seed: 12, move: false, still, camera, lod: { near: 14, far: 45 } }); yield;
  g.add(people.group); yield;
  const y = (x, z) => { const s = toSite(x, z); return groundY(...s); }; const [ix, iz] = toWorld(...uv(-56, 43)); yield; const [cx, cz] = toWorld(0, 0); yield; const [fx, fz] = toWorld(...uv(0, 120)); yield;
  const birds = [
    makeBirds({ species: 'barnSwallow', mode: 'single', count: 7, seed: 3, area: { x: [cx - 38, cx + 38], y: [0.8, 7], z: [cz - 42, cz + 42] }, still, camera }),
    makeBirds({ species: 'redBilledChough', mode: 'flock', count: 9, seed: 5, area: { x: [ix - 45, ix + 45], y: [16, 36], z: [iz - 30, iz + 45] }, still, camera }),
    makeBirds({ species: 'crestedLark', mode: 'ground', count: 5, seed: 8, area: { center: [fx + 14, fz], r: 9 }, ground: y, still, camera }),
  ]; yield;
  for (const b of birds) { g.add(b.group); yield; } yield;
  const all = [people, ...birds]; yield;
  return { group: g, update(t, dt, cam) { for (const a of all) a.update(t, dt, cam); }, applyColors(col, night) { for (const a of all) a.applyColors(col, night); people.group.visible = night < 0.75; } };
}
