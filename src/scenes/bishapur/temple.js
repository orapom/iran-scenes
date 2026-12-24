// The Temple of Anahita: a square court 13.7 m a side whose floor lies 6.3 m under the ground, its walls 2.4 m thick, two faces of dry-laid ashlar with rubble in mortar between; a door in the
// middle of each side leads to passages under the ground outside the walls, a stair of 25 steps comes down to the SE door; the NW wall opposite it still rises in steps to the stumps of
// its bulls. Rebuilt 24 Dec 2026 after the heritage base's measured drawings (temple/plan.js). Both states from one plan: «امروز» the ruin, «کامل» as built under Shapur I (~270 AD):
// walls whole, four kneeling bulls on the NW and SE walls, the court's field a shallow pool. Turned with the palace grid.
// The parts, one per file in ./temple/: court-walls, corridor, outer-walls, wall-tops, floor, stair, carved, outside, plants, basin. The walls are one mesh and the passages and stair another (solids
// for explore mode), the walked-on floors a third (its ground).
import { Group } from 'three';
import { ANAHITA, GRID } from './site.js';
import { plan, mulberry } from './temple/plan.js';
import { makeBuf } from './temple/geom.js';
import * as courtWalls from './temple/court-walls.js';
import * as corridor from './temple/corridor.js';
import * as outerWalls from './temple/outer-walls.js';
import * as wallTops from './temple/wall-tops.js';
import * as floor from './temple/floor.js';
import * as stair from './temple/stair.js';
import * as outside from './temple/outside.js';
import * as carved from './temple/carved.js';
import * as plants from './temple/plants.js';
import * as basin from './temple/basin.js';

export const meta = {
  id: 'bishapur/temple', name: { fa: 'معبد آناهیتا', en: 'Temple of Anahita' },
  kind: 'building', place: 'bishapur', made: 'code',
  size: { w: 41, d: 36.9, h: 13.7 },
  sources: ['places/bishapur/NOTES.md#what-the-official-drawings-say', 'u-map-54', 'u-map-55', 'u-map-56', 'u-map-57', 'u-map-58', 'u-map-59', 'b081', 'f272', 'b009'],
  budget: { tris: 300000 },
};

export function temple(mat, era = 'today') {
  const P = plan(era), G = new Group(); G.name = 'temple';
  G.position.set(ANAHITA.x, ANAHITA.floor, ANAHITA.z); G.rotation.y = GRID;
  const walls = makeBuf(), inner = makeBuf(), ground = makeBuf(), path = makeBuf(), r = mulberry(9123);
  const ctx = { plan: P, buf: walls, ground, path, rnd: r, era };
  for (const part of [courtWalls, outerWalls, wallTops, outside]) part.lay(walls, P, r, ctx);
  // the corridor and the stair: seen only from close by (LOD: the scene hides them beyond ~90 m)
  for (const part of [corridor, stair]) part.lay(inner, P, r, { ...ctx, buf: inner });
  floor.lay(ground, P, r, ctx);
  const wm = walls.mesh(mat), im = inner.mesh(mat), gm = ground.mesh(mat);
  wm.name = 'temple-walls'; im.name = 'temple-inner'; gm.name = 'temple-ground';
  G.add(wm, im, gm, carved.build({ plan: P, mat }));
  // (the trodden path lies a finger over the land and over the passages: not a floor of its own)
  if (!P.complete) { const p = path.mesh(mat); p.name = 'temple-path'; p.userData.noCollide = true; G.add(p); } else G.add(floor.pool(), basin.build({ plan: P, mat }));
  const pl = plants.build({ plan: P }); if (pl) G.add(pl);
  return G;
}

export function build(ctx = {}) { return temple(ctx.mat, ctx.era); }
