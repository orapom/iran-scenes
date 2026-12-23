// The garrison's rooms, the rooms east of the Unfinished Gate and the walls of the Hall of Thirty-two Columns as they lie today: low footings the restorers set up again on the lines found, under rounded
// caps of straw-tempered mud, the square piers that stood in rows across four of the rooms among them (the satellite; photographs from the mountain). Plan: garrison-plan.js.
import { terraceGroup } from './frame.js';
import { cells } from './treasury-mass.js';
import { EAST } from './edge-light.js';
import { footings } from './mudworks.js';
import { capLook } from './treasury-stone.js';
import { TODAY, yG } from './garrison-plan.js';
import { groundH } from './hundred-ground.js';

// which: 'north' | 'hall' | 'garrison'
export function garrisonWalls(which, era = 'today') {
  const site = terraceGroup('garrison-walls-' + which); if (era === 'complete') return site;
  const q = TODAY[which], mat = (EAST.mud ??= capLook(EAST.ground('mud'), yG)), grid = cells([...q.adds], q.cuts, { tol: 0.12 });
  site.userData.tris = footings(site, EAST, mat, grid, { name: 'garrison-' + which, y: groundH, h: 0.6, seed: which.length * 3.1, step: 1.0 });
  if (q.back.length) site.userData.tris += footings(site, EAST, mat, cells(q.back, [], { tol: 0.05 }), { name: 'garrison-piers-' + which, y: groundH, h: 0.5, seed: 7.7, rise: 0.12, half: 0.4, step: 0.6 });
  return site;
}
export const meta = {
  id: 'persepolis-site/garrison-walls', name: { fa: 'پی دیوارهای پادگان', en: 'The footings of the garrison' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 39, d: 195, h: 1 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace'], budget: { tris: 160000 },
};
export function build(ctx = {}) { return garrisonWalls('garrison', ctx.era); }
