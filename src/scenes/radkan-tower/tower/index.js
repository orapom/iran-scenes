// Radkan Tower itself, outside and inside: only puts its parts together (one file each) and tells explore mode what is walked on.
import { Group } from 'three';
import { build as plinth } from './plinth.js';
import { build as columns } from './columns.js';
import { build as heads } from './column-heads.js';
import { build as band } from './inscription-band.js';
import { build as cone } from './cone.js';
import { build as walls } from './chamber-walls.js';
import { build as domeFoot } from './dome-foot.js';
import { build as coneInside } from './cone-inside.js';
import { build as windows } from './windows.js';
import { build as slits } from './slits.js';
import { build as stair, ledgeWalk } from './stair.js';
import { build as doors } from './doors.js';
import { build as floor } from './floor.js';
import { build as rods } from './tie-rods.js';
import { wallsWalk } from './walls-walk.js';
import { build as sunbeam } from './sunbeam.js';
import { through } from '../../../through.js';

export const meta = {
  id: 'radkan-tower/tower', name: { fa: 'برج رادکان', en: 'Radkan Tower' }, kind: 'building', place: 'radkan-tower', made: 'code',
  size: { w: 12.7, d: 12.7, h: 25.3 }, sources: ['places/radkan-tower/NOTES.md#size', 'photos c04, c05, c12, c24, c49'], budget: { tris: 450000 },
};
export function build(...a) { return through(buildSteps(...a)); }
export function* buildSteps(ctx) {
  const g = new Group(); yield; g.name = 'Radkan Tower'; yield; const P = {}, ms = {}; yield;
  for (const [k, f] of Object.entries({ plinth, columns, heads, band, cone, walls, domeFoot, coneInside, windows, slits, stair, doors, floor, rods, sunbeam })) { const t = performance.now(); g.add(P[k] = f(ctx)); ms[k] = Math.round(performance.now() - t);  yield; } yield;
  const beam = { ...P.sunbeam.userData }; yield; delete P.sunbeam.userData.update; yield; delete P.sunbeam.userData.applyColors; yield;   // called once, from here
  const ledge = ledgeWalk(); yield; const shut = wallsWalk(); yield; g.add(ledge, shut); yield;
  const ring = Array.from({ length: 16 }, (_, i) => [Math.cos(i * Math.PI / 8) * 7, Math.sin(i * Math.PI / 8) * 7]); yield; const walk = P.stair.userData.walk; yield;
  Object.assign(g.userData, {
    ms, beams: beam.beams, ground: [P.floor], solids: [shut, P.cone],
    // the stair is on both upper floors, so that the walk carries over by itself; it starts at its doorway, 3 m up, without steps
    levels: [{ id: 'stair', ground: [walk], solids: () => [], bounds: ring, cell: 0.08 }, { id: 'ring', ground: [ledge, walk], solids: () => [], bounds: ring, cell: 0.08 }],
    update(t, dt, cam) { beam.update(t, dt, cam); }, applyColors(col, night, sky) { beam.applyColors(col, night, sky); },
  }); yield;
  return g;
}
