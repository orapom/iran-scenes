// The Temple of Anahita: a square court 14 m a side sunk ~6 m into the ground, walled in dry-laid ashlar of pale
// limestone, the double wall 3.2 m thick with a vaulted corridor all round between its skins (f266, b081), a door in
// the middle of each side, a stair corridor leaving the SE side towards the cruciform hall (f266, f038, f111), the SW
// wall's stepped gable with what is left of its bull capital (b081, f272, b009). Both states from one plan
// (temple/plan.js): «امروز» the ruin as it stands, «کامل» as built under Shapur I (~270 AD): whole walls, gables on the
// SW and NE walls with their double-bull capitals, the court's field a shallow pool. Turned with the palace grid.
// The parts, one per file in ./temple/: court-walls, corridor, outer-walls, wall-tops, floor, stair, carved, outside,
// plants. The walls are one mesh and the corridor and stair another (solids for explore mode), the walked-on floors
// a third (its ground).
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

export const meta = {
  id: 'bishapur/temple', name: { fa: 'معبد آناهیتا', en: 'Temple of Anahita' },
  kind: 'building', place: 'bishapur', made: 'code',
  size: { w: 20.4, d: 20.4, h: 9.7 },
  sources: ['places/bishapur/NOTES.md#temple', 'f266', 'b081', 'f272', 'b009'],
  budget: { tris: 300000 },
};

export function temple(mat, era = 'today') {
  const P = plan(era), G = new Group(); G.name = 'temple';
  G.position.set(ANAHITA.x, ANAHITA.floor, ANAHITA.z); G.rotation.y = GRID;
  const walls = makeBuf(), inner = makeBuf(), ground = makeBuf(), r = mulberry(9123);
  const ctx = { plan: P, buf: walls, ground, rnd: r, era };
  for (const part of [courtWalls, outerWalls, wallTops, outside]) part.lay(walls, P, r, ctx);
  // the corridor and the stair: seen only from close by (LOD: the scene hides them beyond ~90 m)
  for (const part of [corridor, stair]) part.lay(inner, P, r, { ...ctx, buf: inner });
  floor.lay(ground, P, r, ctx);
  const wm = walls.mesh(mat), im = inner.mesh(mat), gm = ground.mesh(mat);
  wm.name = 'temple-walls'; im.name = 'temple-inner'; gm.name = 'temple-ground';
  G.add(wm, im, gm, carved.build({ plan: P, mat }));
  if (P.complete) G.add(floor.pool());
  const pl = plants.build({ plan: P }); if (pl) G.add(pl);
  return G;
}

export function build(ctx = {}) { return temple(ctx.mat, ctx.era); }
