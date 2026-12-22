// The city round the shrines, put together: streets and pavements, the houses on their blocks, and the far skyline with its palm groves. What is known
// and what is assumed stands in each part (./city/) and in make-town.py.
import { Group } from 'three';
import * as houses from './city/houses.js';
import { pairs } from './city/mesh.js';
import * as skyline from './city/skyline.js';
import * as lamps from './city/street-lamps.js';
import * as streets from './city/streets.js';
import { WALK } from './city/town-data.js';

export const meta = {
  id: 'bayn-al-haramayn/massing', name: { fa: 'شهر پیرامون', en: 'The city around' }, kind: 'building', place: 'bayn-al-haramayn', made: 'code', size: { w: 3100, d: 3100, h: 27 },
  sources: ['city/make-town.py', 'NOTES.md#buildings-behind-the-palm-rows'], budget: { tris: 120000, textures: 2 },
};
export function build(ctx) {
  const g = new Group(); g.name = 'massing'; for (const m of [streets, lamps, houses, skyline]) g.add(m.build(ctx));
  g.userData.tris = g.children.reduce((s, c) => s + (c.userData.tris || 0), 0)
  // for explore mode: the walls a walker meets, the floors to walk on, and how far (the plaza and the ring roads round both shrines)
  for (const c of g.children) { if (c.userData.solids) g.userData.solids = c.userData.solids; if (c.userData.posts) g.userData.posts = c.userData.posts; if (c.userData.applyColors) g.userData.applyColors = c.userData.applyColors; if (c.userData.floors) g.userData.floors = c.userData.floors; }
  g.userData.bounds = pairs(WALK); return g;
}
