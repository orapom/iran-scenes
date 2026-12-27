// Inside the Apadana as built: the seat of state between the southernmost columns, carpets down the middle, hangings between the openings, a painted band under the ceiling and one over the floor, the beams'
// painted undersides. Attested: burnt fabrics and other goods all over this hall, bronze and gold fittings, greenish-grey walls and floor. Not attested: where anything stood (A).
import { apaComplete } from './apadana-stone.js';
import { APA, LINES, floorY, DOOR_SPEC, WIN_SPEC } from './apadana-plan.js';
import { HALL } from './apadana-hall.js';
import { terraceGroup } from './frame.js';
import { UNIT_Y } from './apadana-column.js';
import { SADDLE } from './apadana-capital.js';
import { Fit } from './hall-fit.js';
import { FURNITURE as F } from './harem-furniture.js';
import { drinkStand } from './hall-throne.js';
import { GOODS } from './store-goods.js';
import { whole } from './slices.js';

// the openings as frames: ax, c, t, half their stone's width, their span over the floor
const OPEN = [...DOOR_SPEC.map(([s, c, w, h]) => ({ s, c, half: w / 2 + 1.1, y: [0, h + 1.2] })), ...WIN_SPEC.map(([s, c, w, top, sill]) => ({ s, c, half: w / 2 + 0.6, y: [sill - 0.3, top + 1.0] }))].map((o) => ({ ...o, ax: o.s === 'n' || o.s === 's' ? 'u' : 'v', t: (o.s === 'n' || o.s === 'w' ? -1 : 1) * APA.half }));
export const apadanaInside = whole(function* apadanaInside(era = 'today') {
  const site = terraceGroup('apadana-inside'); if (era !== 'complete') return site;
  const y = floorY(0) - 0.043, H = APA.half, R = [-H, H, -H, H], fit = new Fit({ lit: (m) => apaComplete(m), fall: (u) => floorY(u) - floorY(0), y, seed: 3.1 }), half = (o) => o.half, span = (o) => o.y, up = HALL.bt - y;
  yield;
  fit.seat(0, 24.3, Math.PI, { w: 5.4, d: 4.6, h: 0.42, top: 4.0 });
  // carpets from the seat toward the northern doorways; the side aisles left bare
  for (let v = 18.6; v > -24; v -= 5.4) fit.rug(1, 2.6, 4.4, 0, v); for (const s of [-1, 1]) for (const v of [17.3, 0, -17.3]) fit.rug(0, 2.2, 3.6, s * 17.3, v, v ? 0 : Math.PI / 2);
  yield;
  for (const s of [-1, 1]) { fit.put(drinkStand(), s * 5.0, 26.6, 0, 0, [0.8, 0.8]); fit.put(F.stool(), s * 3.9, 21.2, s * 0.4, 0, [0.5, 0.5]); for (const [u, v, a] of [[28.6, 24.4, -1], [28.6, 14.6, -1], [28.9, -14.6, -1]]) { fit.put(F.chest(), s * u, v, s * a * Math.PI / 2, 0, [0.6, 1.1]); fit.put(F.jar(0, 1.25), s * (u + 0.2), v + 1.3, 0, 0, [0.7, 0.7]); } }
  for (const s of [-1, 1]) fit.put(GOODS.arms(2.0, 7 + s), s * 14.2, -29.3, 0, 0, [2, 0.9, 2]);
  const C = { n: [], s: [], e: [], w: [] }; for (const o of OPEN) C[o.s].push([o.c - o.half, o.c + o.half]);
  yield;
  fit.wallCloths(R, C, { y0: 1.0, h: 6.2, max: 4.2, min: 2.4, skip: 1 });
  yield;
  fit.band('frame', R, 0.42, 0.34, OPEN, half, span); yield; fit.band('lotus', R, 13.0, 0.95); yield; fit.band('frame', R, up - 0.95, 0.8);
  const by = floorY(0) - 0.1 + UNIT_Y('hall') + SADDLE - y; for (const u of LINES) fit.beam([u, -H], [u, H], by, 0.45, up - by);
  // the porticoes: benches of mud brick along the walls are the platform's; hangings beside the doorways
  for (const [x, z, a] of [[-13.9, -APA.outer - 0.03, Math.PI], [-3.4, -APA.outer - 0.03, Math.PI], [3.4, -APA.outer - 0.03, Math.PI], [13.9, -APA.outer - 0.03, Math.PI], [APA.outer + 0.03, -5.5, Math.PI / 2], [APA.outer + 0.03, 5.5, Math.PI / 2], [-APA.outer - 0.03, -5.5, -Math.PI / 2], [-APA.outer - 0.03, 5.5, -Math.PI / 2]]) fit.hang(1 + (Math.abs(Math.round(x + z)) % 2), 2.5, 5.6, x, 1.1, z, a);
  yield;
  const g = yield* fit.steps('apadana-inside', { far: 95 }); g.position.set(APA.cx, 0, APA.cz); site.add(g); return site;
});
export const meta = {
  id: 'persepolis-site/apadana-inside', name: { fa: 'درون آپادانا (کامل)', en: 'Inside the Apadana as built' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 72, d: 72, h: 20 }, sources: ['places/persepolis-site/NOTES.md#paint-furniture-and-people'], budget: { tris: 90000 },
};
export function build(ctx = {}) { return apadanaInside(ctx.era ?? 'complete'); }
