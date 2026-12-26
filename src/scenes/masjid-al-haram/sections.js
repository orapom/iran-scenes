// The sections of the Masjid al-Haram beyond the mataf ring, each in its own folder, each built on its own and
// assembled here. A section's build(env) gets env = { M (mats.js materials and the night uniform M.U.uLamp), ctx (the
// scene context), plan (plan.js) } and returns, in the site's local frame (plan.js: the Kaaba's centre at the origin,
// +x the door face's normal, turned 40 degrees into the world by the scene):
//   group      the Object3D to add
//   ground     meshes walked on at the ground level (read top-down by explore mode)
//   solids     objects that block walking (walls, columns, railings, closed doors)
//   levels     [{ id, name: { fa, en }, y, ground: [meshes], solids: [objects] }] for the floors above the ground
//              (explore.js `levels`); floors with the same id in several sections are one floor (mergeLevels)
//   update(t, dt, eyeLocal)        optional, every frame; eyeLocal is the visitor's eye in the local frame
//   applyColors(col, night, lamp)  optional, day and night (lamp: 0 by day, 1 when the lamps are on)
// A section that loads late or heavily may build lazily inside update() once the eye comes near.
import * as plan from './plan.js';
import { build as halls } from './halls/index.js';
import { build as gates, buildSteps as gatesSteps } from './gates/index.js';
import { build as masa } from './masa/index.js';
import { build as kaabaInside } from './kaaba-inside/index.js';

export const SECTIONS = { halls, gates, masa, kaabaInside };

export function* buildSectionsSteps(M, ctx) {
  const out = []; yield;
  for (const [key, build] of Object.entries(SECTIONS)) {
    const s = (key === 'gates' ? yield* gatesSteps({ M, ctx, plan }) : build({ M, ctx, plan })) || {};
    out.push({ key, group: s.group, ground: s.ground || [], solids: s.solids || [], levels: s.levels || [], update: s.update, applyColors: s.applyColors });
   yield; } yield;
  return out;
}

// one list of floors from every section's (and the scene's own), joined by id
export function mergeLevels(...lists) {
  const by = new Map();
  for (const l of lists.flat()) {
    if (!by.has(l.id)) by.set(l.id, { id: l.id, y: l.y, name: l.name, ground: [], parts: [] });
    const m = by.get(l.id); m.ground.push(...(l.ground || [])); m.parts.push(...(l.solids || []));
  }
  return [...by.values()].map(({ parts, ...m }) => ({ ...m, solids: () => parts }));
}
