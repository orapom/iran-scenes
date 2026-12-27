// The footings of the Treasury and the harem as they lie today (part 8): the excavated walls cut down to half a metre and covered by the restorers with rounded caps of earth, lime and
// chopped straw (the report; photographs), a coarse skin that weathers pale; the harem's service rooms north of its court, its west wing. On the plan traced from the report (treasury-plan.js).
// The harem's main wing from the portico south is not here: it was rebuilt whole and is the museum (treasury-museum.js).
import { Mesh, Group, LOD, MeshBasicMaterial } from 'three';
import { RELIEF, T_AT, T_OUT, T_ROOMS, T_COURTS, T_DOORS, T_RECESS, H_OUT, H_ROOMS, H_COURTS, H_DOORS, MUSEUM, floorY, treasuryGroup, yT, yW } from './treasury-plan.js';
import { SB } from './tachara-geo.js';
import { cells, capped, shell } from './treasury-mass.js';
import { mudCap, casts, hook } from './treasury-stone.js';
import { whole } from './slices.js';

const S = (r) => ({ r, y0: 0, y1: 1 }), C = (r) => ({ r, y0: -1, y1: 2 }), T = (r) => [r[0] + T_AT[0], r[1] + T_AT[0], r[2] + T_AT[1], r[3] + T_AT[1]];
// two flights that led to the roof: the ramp in the south, still 2 m high when dug, its low start today; the stair by the northern door, blocked in antiquity
export const STAIRS = [[57.68, 74.83, 77.04, 78.25], [57.68, 74.83, 75.0, 76.15], [55.7, 64.13, 2.5, 3.75], [54.4, 55.72, 2.5, 5.65], [54.4, 62.8, 4.4, 5.65]];
export const treasuryWalls = whole(function* treasuryWalls(era = 'today') {
  const { site, g } = treasuryGroup('treasury-walls'); if (era === 'complete') return site;
  const put = function* (grid, o, name) { const lod = new LOD(), c = [(grid.xs[0] + grid.xs[grid.xs.length - 1]) / 2, yT, (grid.zs[0] + grid.zs[grid.zs.length - 1]) / 2]; let n = 0;
    for (const [k, [step, inset, d]] of [[0.75, 0.16, 0], [2.4, 9, 130]].entries()) { yield; const b = new SB(); yield* capped.steps(b, grid, { ...o, step, inset }); yield; const m = new Mesh(b.build(), mat); m.name = name + (k ? '-far' : ''); m.userData.noCollide = true; if (!k) { casts(m); n = b.tris; } hook(m); const h = new Group(); m.position.set(-c[0], -c[1], -c[2]); h.add(m); lod.addLevel(h, d); } lod.position.set(...c); g.add(lod);
    { const b = new SB(), low = { ...grid, L: grid.L.map((l) => (l.length ? [yW - 0.4, yT + 0.75] : [])) }; shell(b, low, { skipUnder: 9 }); const q = new Mesh(b.build(), new MeshBasicMaterial({ visible: false })); q.name = name + '-solid'; g.add(q); } return n; };
  const mat = mudCap(), rec = T_RECESS.filter(([, k]) => k === 0 || k === 2).map(([r]) => C(T(r)));
  let tris = yield* put(cells([S(T(T_OUT))], [...[...T_ROOMS, ...T_COURTS, ...T_DOORS, ...STAIRS].map((r) => C(T(r))), ...rec, C([RELIEF.east.x - 0.1, RELIEF.east.x + 1.45, RELIEF.east.z - 3.8, RELIEF.east.z + 3.8])], { tol: 0.13 }), { h: 0.62, floor: floorY, seed: 3 }, 'treasury-footings');
  // the harem but for the museum's rectangle
  const out = H_OUT.map(S), gone = [[MUSEUM[0], MUSEUM[1], MUSEUM[2] - 0.4, MUSEUM[3]]];
  yield;
  tris += yield* put(cells(out, [...H_ROOMS, ...H_COURTS, ...H_DOORS, ...gone].map(C), { tol: 0.13 }), { h: 0.6, floor: floorY, seed: 11 }, 'harem-footings');
  site.userData.tris = tris; return site;
});
export const meta = {
  id: 'persepolis-site/treasury-walls', name: { fa: 'پی دیوارهای خزانه و حرم‌سرا', en: 'The footings of the Treasury and the harem' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 230, d: 147, h: 1.6 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-8-the-treasury-and-the-harem'], budget: { tris: 180000 },
};
export function build(ctx = {}) { return treasuryWalls(ctx.era); }
