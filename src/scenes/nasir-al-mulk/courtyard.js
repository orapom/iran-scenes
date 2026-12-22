// The courtyard of the Nasir al-Mulk Mosque (33 x 24.1 m, NOTES.md#site): paved in large pale limestone slabs, 0.35 m
// below the floors of the hall and the ranges round it (a stone walk along each side, r14, r24); round the pool a low
// planted strip, potted geraniums and a few clipped round shrubs (./plants/, NOTES.md#planting).
import { Mesh, Group, Shape, Path, ShapeGeometry } from 'three';
import * as paving from './mat/paving.js';
import * as geranium from './plants/geranium.js';
import * as hedge from './plants/hedge.js';
import * as shrub from './plants/shrub.js';
import { SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/courtyard', name: { fa: 'حیاط و سنگفرش', en: 'Courtyard and paving' }, kind: 'building-part', place: 'nasir-al-mulk',
  made: 'code', size: { w: 33, d: 24.1, h: 0.4 }, sources: ['NOTES.md#site', 'SOURCES.md p01 p02 r14 r17 r20 r24 r28 r36'], budget: { tris: 9000 },
};

export function build(ctx = {}) {
  const C = SITE.CY, Pl = SITE.POOL, g = new Group(); g.name = 'courtyard';
  // the paving, with the pool's opening (the coping and basin are ../pool.js)
  const s = new Shape(); s.moveTo(C.x0, -C.z1); s.lineTo(C.x1, -C.z1); s.lineTo(C.x1, -C.z0); s.lineTo(C.x0, -C.z0); s.closePath();
  const h = new Path(), px = Pl.len / 2 + 0.12, pz = Pl.w / 2 + 0.12, X = C.xc;   // (its edge lies under the kerb, whose corners are round)
  h.moveTo(X - px, -C.zc - pz); h.lineTo(X - px, -C.zc + pz); h.lineTo(X + px, -C.zc + pz); h.lineTo(X + px, -C.zc - pz); h.closePath(); s.holes.push(h);
  const pg = new ShapeGeometry(s); pg.rotateX(-Math.PI / 2); pg.translate(0, C.y, 0);
  const pave = new Mesh(pg, paving.build()); pave.receiveShadow = true; pave.name = 'paving';
  g.add(pave);
  // the planting (r14, r17, r23, r27, r28): on the hall's side of the pool a low planted strip along its rim; on the
  // other side and round the ends rows of potted geraniums; two clipped shrubs in tall pots by the strip and
  // one at each corner of the pool's surround
  const rimZ = Pl.w / 2 + Pl.rim;
  g.add(hedge.build(ctx, { x0: X - Pl.len / 2, x1: X + Pl.len / 2, z: C.zc + rimZ + 0.3, y: C.y, w: 0.45 }));
  const ger = [];
  for (let k = 0; k < 26; k++) ger.push([X - Pl.len / 2 + 0.3 + k * (Pl.len - 0.6) / 25, C.y, C.zc - rimZ - 0.26, 0.95 + (k % 3) * 0.05]);
  for (const sx of [-1, 1]) for (let k = 0; k < 9; k++) ger.push([X + sx * (Pl.len / 2 + Pl.rim + 0.26), C.y, C.zc - rimZ + 0.1 + k * (2 * rimZ - 0.2) / 8, 1]);
  g.add(geranium.build(ctx, ger));
  g.add(shrub.build(ctx, [[X - 2.6, C.y, C.zc + rimZ + 0.95, 0.9], [X + 3.4, C.y, C.zc + rimZ + 0.95, 0.95],
    ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => [X + sx * (Pl.len / 2 + 1.1), C.y, C.zc + sz * (rimZ + 0.9), 1.05]))]));
  g.userData.ground = pave;
  return g;
}
