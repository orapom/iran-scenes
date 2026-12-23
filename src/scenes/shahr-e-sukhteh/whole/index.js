// The living city, about 2500 BC (era `complete`), put together: ground, water, plants, the town from afar and near, and how one walks in it.
// PLAN.md, "The city of 2500 BC"; what is known and what is ours: README.md.
import { Group } from 'three';
import { makeTown } from './town.js';
import { makeThen } from './ground.js';
import { makeShells } from './shells.js';
import { makeNear } from './near.js';
import { makeMaterials } from './materials.js';
import { makeWalk } from './walk.js';
import { waters, SKY } from './water.js';
import { square } from './square.js';
import { greens } from './greens.js';
export { SKY } from './water.js';
export const plan = () => { const town = makeTown(); return { town, G: makeThen(town) }; };
export function* city({ town, G }, mud, eye, { phone, warm } = {}) {
  const group = new Group(), mats = makeMaterials(mud); group.name = 'city'; yield; const shells = makeShells(town, mud, mats.stuff), near = makeNear(town, shells, mats), W = waters(), walk = makeWalk(town, G); yield* shells.start(eye); group.add(shells.group, near.group, W, square(G, mats)); yield;
  for (let i = 0; i < 400; i++) { near.update(eye, 0, 30, 16); if (!near.busy() && near.live.size > 1) break; yield; }
  let grow = greens(G, town, phone), wait = 40; void warm;   // plants come after the first picture, a slice at a time
  return { group, walk, near, shells, town,
    update(t, dt, cam) {
      const p = cam.position, up = p.y - G.height(p.x, p.z); if (grow && --wait < 0) { const s = grow.next(); if (s.done) { group.add(s.value); grow = null; return true; } }
      const a = shells.update(p, phone ? 180 : 300), b = near.update(p, Math.max(0, up), a ? 1 : 4, phone ? 24 : 38); return a || b;
    },
    applyColors(col, night, sky, sun) { SKY.top.value.copy(col.sky1); SKY.low.value.copy(col.sky3); SKY.sun.value.copy(sun.color).multiplyScalar(night > 0.5 ? 0.5 : 1); SKY.dir.value.copy(sun.position).sub(sun.target.position).normalize(); },
  };
}
