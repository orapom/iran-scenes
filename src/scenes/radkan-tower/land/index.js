// The land round the tower: puts its parts together (one file each) and passes on what moves, what changes with the light, what is walked on.
import { Group } from 'three';
import { build as yard } from './yard.js';
import { build as apron } from './apron.js';
import { build as plain } from './plain.js';
import { build as ranges } from './ranges.js';
import { build as wall } from './wall.js';
import { build as fence } from './fence.js';
import { build as gate } from './gate.js';
import { build as crescent } from './crescent.js';
import { build as road } from './road.js';
import { build as ponds } from './ponds.js';
import { build as farm } from './farm.js';
import { build as villages } from './villages.js';
import { build as trees } from './trees.js';
import { build as weeds } from './weeds.js';
import { build as stones } from './stones.js';
import { build as glow } from './town-glow.js';
import { setSeason } from './season.js';
import { through } from '../../../through.js';

export const meta = {
  id: 'radkan-tower/land', name: { fa: 'زمین و دشت پیرامون برج', en: 'The land round the tower' }, kind: 'terrain', place: 'radkan-tower', made: 'code',
  size: { w: 250000, d: 250000, h: 3970 }, sources: ['places/radkan-tower/NOTES.md', 'places/radkan-tower/SOURCES.md'], budget: { tris: 700000 },
};
export function build(...a) { return through(buildSteps(...a)); }
export function* buildSteps(ctx) {
  const g = new Group(); const P = {}; const ms = {}; yield; g.name = 'land'; yield;
  for (const [k, f] of Object.entries({ yard, apron, plain, ranges, wall, fence, gate, crescent, road, ponds, farm, villages, trees, weeds, stones, glow })) { const t = performance.now(); g.add(P[k] = f(ctx)); ms[k] = Math.round(performance.now() - t);  yield; } yield;
  const all = Object.values(P); yield; const hooks = (n) => all.map((o) => o.userData[n]).filter(Boolean); const U = hooks('update'); yield; const C = hooks('applyColors'); yield; const L = hooks('lamps'); yield; for (const o of all) { delete o.userData.update; delete o.userData.applyColors;  yield; } yield;
  Object.assign(g.userData, { ms, parts: P, ground: [P.plain, P.yard, P.apron, P.road], solids: [P.wall, P.gate, P.crescent, P.fence.children[1]], posts: [...P.fence.userData.posts, ...P.trees.userData.posts],
    update(t, dt, cam) { for (const f of U) f(t, dt, cam); }, applyColors(col, night, sky, lamps = night) { setSeason(sky?.date); for (const f of C) f(col, night, sky); for (const f of L) f(lamps, night); } }); yield;
  return g;
}
