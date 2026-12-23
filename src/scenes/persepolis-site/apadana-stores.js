// The Apadana's mud-brick walls as they lie today: the hall's four walls, the two eastern towers with their rooms and stair, the storerooms in the south, set up again as low footings under caps of straw-tempered mud (the satellite;
// photographs from the mountain). West of them nothing is marked on the ground now. Plan: apadana-stores-plan.js. As built they are part of apadana-hall.js.
import { terraceGroup } from './frame.js';
import { cells } from './treasury-mass.js';
import { capLook } from './treasury-stone.js';
import { WEST } from './edge-light.js';
import { SB } from './tachara-geo.js';
import { dryEarth, floors, footings, put } from './mudworks.js';
import { APA, floorY } from './apadana-plan.js';
import { ROOMS, TODAY } from './apadana-stores-plan.js';

const Y = (x) => floorY(x - APA.cx);
export function apadanaStores(which, era = 'today') {
  const site = terraceGroup('apadana-stores-' + which); if (era === 'complete') return site;
  const mat = (WEST.mud ??= capLook(WEST.ground('mud'), 2.6)); let n = 0;
  for (const k of which === 'hall' ? ['hall'] : ['ne', 'south']) { const [a, c] = TODAY[k]; n += footings(site, WEST, mat, cells(a, c, { tol: 0.09 }), { name: 'apadana-footings-' + k, y: Y, h: k === 'hall' ? 0.5 : 0.62, seed: k.length * 2.3, step: k === 'hall' ? 1.5 : 1.0, half: k === 'hall' ? 1.0 : 0.7, rise: 0.22 }); }
  if (which !== 'hall') { const b = new SB(); floors(b, ROOMS, (x) => Y(x) + 0.12, { s: 2.2 }); put(site, WEST, b, dryEarth(WEST, { grass: 0.35, red: 0.75 }), 'apadana-stores-floors', { casts: false }); }
  site.userData.tris = n; return site;
}
export const meta = {
  id: 'persepolis-site/apadana-stores', name: { fa: 'پی دیوارها، برج‌ها و انبارهای آپادانا', en: 'The footings of the Apadana\'s walls, towers and storerooms' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 92, d: 112, h: 1 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace'], budget: { tris: 90000 },
};
export function build(ctx = {}) { return apadanaStores('south', ctx.era); }
