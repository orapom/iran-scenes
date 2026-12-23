// The living city, about 2500 BC (era `complete`), put together: ground, water, plants, the town from afar and near, and how one walks in it.
// PLAN.md, "The city of 2500 BC"; what is known and what is ours: README.md.
import { Color, Group, PointLight } from 'three';
import { makeTown } from './town.js';
import { makeThen } from './ground.js';
import { makeShells } from './shells.js';
import { makeNear } from './near.js';
import { makeMaterials } from './materials.js';
import { makeWalk } from './walk.js';
import { waters, SKY } from './water.js';
import { square } from './square.js';
import { greens } from './greens.js';
import { makeFires } from './fire.js';
import { life } from './life/index.js';
import { FIRE_AT } from './life/cast.js';
import { crafts } from './craft/index.js';
import { cemetery } from './cemetery/index.js';
export { SKY } from './water.js';
const NIGHT = [new Color('#0b1018'), new Color('#1c232c')];   // what the water mirrors by night: the dark sky, not the blue of its colours
export { FIRE } from './fire-light.js';
export const plan = () => { const town = makeTown(); return { town, G: makeThen(town) }; };
export function* city({ town, G }, mud, eye, { phone, warm, still, night0 } = {}) {
  const group = new Group(), mats = makeMaterials(mud); group.name = 'city'; yield; const shells = makeShells(town, mud, mats.stuff), near = makeNear(town, shells, mats, G), W = waters(), walk = makeWalk(town, G); yield* shells.start(eye); group.add(shells.group, near.group, W, square(G, mats)); yield;
  for (let i = 0; i < 400; i++) { near.update(eye, 0, 30, 16); if (!near.busy() && near.live.size > 1) break; yield; }
  const fires = makeFires(town, G, near, phone); group.add(fires.group); yield* fires.start(); fires.out.push([FIRE_AT[0], G.height(...FIRE_AT) + 0.06, FIRE_AT[1], 1, 1, 1]);   // (the fire of the evening in the square)
  // two lights for people and animals by the nearest fires (walls and things have their own: fire-light.js); there from the start, as a light that comes later would have every shader made anew
  const lamps = [0, 1].map(() => { const l = new PointLight(0xffa860, 0, 9, 2); l.position.set(0, -50, 0); group.add(l); return l; });
  // people, animals and plants come after the first picture, a slice at a time
  const work = crafts((x, z) => G.height(x, z), mats); group.add(work.group); fires.out.push([work.fire[0], work.fire[2] + 0.12, work.fire[1], 0.8, 1, 0]); yield; const tombs = cemetery((x, z) => G.height(x, z), mats); group.add(tombs.group); yield;
  let green = null, dusk = night0 ? 1 : 0, folk = null, first = null, wait = 12, steps = [], more = (function* () { const L = yield* life({ town, G, walk, mats, fires, lamps, eye, phone, still, night0, work: [...work.folk, ...tombs.folk], stock: work.beasts }); L.group.visible = false; group.add(L.group); (warm ? warm(L.group) : Promise.resolve()).then(() => { L.group.visible = true; }); folk = L; yield; green = yield* greens(G, town, phone); green.colors(dusk); group.add(green.group); })();
  for (let i = 0; i < 200 && !first; i++) { first = more.next().value || null; yield; } group.add(first.group);
  return { group, walk, near, shells, town, fires, get life() { return folk; }, get ready() { return !more; }, steps,
    update(t, dt, cam) {
      const p = cam.position, up = p.y - G.height(p.x, p.z); let c = false; if (more && --wait < 0) { const t0 = performance.now(), end = more.next().done; steps.push(Math.round(performance.now() - t0)); if (end) { more = null; c = true; } }
      const a = shells.update(p, phone ? 150 : up > 25 ? 170 : 210), b = near.update(p, Math.max(0, up), a ? 1 : 4, phone ? 24 : 38); fires.update(t, p, up); if (tombs.update(p)) c = true; if (green?.follow(p)) c = true; if ((folk || first).update(t, dt, cam)) c = true; return a || b || c;
    },
    applyColors(col, night, sky, sun) { dusk = night; green?.colors(night); fires.colors(night, sun); (folk || first).colors(col, night, sky); SKY.dark.value = night; SKY.top.value.copy(col.sky1).lerp(NIGHT[0], night); SKY.low.value.copy(col.sky3).lerp(NIGHT[1], night); SKY.sun.value.copy(sun.color).multiplyScalar(night > 0.5 ? 0.5 : 1); SKY.dir.value.copy(sun.position).sub(sun.target.position).normalize(); },
  };
}
