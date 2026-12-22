// The two shrines from outside as plain masses on their true outlines: the ring of the wall and the roof over the
// inner court. The walls and gates themselves: husayn-front.js, facade.js.
import { Group, Mesh } from 'three';
import { materials } from './mats.js';
import { prism } from './shapes.js';
import { ABBAS, HUSAYN, behind } from './plan.js';
import { inset } from './wall-line.js';
import { BLK, LANTERNS, OUT, toWorld } from './husayn-inside/plan.js';

export const meta = {
  id: 'bayn-al-haramayn/shrine-shell', name: { fa: 'دیوار بیرونی دو حرم', en: 'Outer walls of the two shrines' },
  kind: 'building', place: 'bayn-al-haramayn', made: 'code', size: { w: 502, d: 300, h: 14 }, sources: ['plan.js', 'make-plan.mjs'], budget: { tris: 3000 },
};

export function build(ctx) {
  const { M } = materials(ctx), g = new Group(); g.name = 'shrine-shell';
  for (const [name, S] of [['husayn', HUSAYN], ['abbas', ABBAS]]) {
    const add = (geo, mats, part) => { const m = new Mesh(geo, mats); m.name = `${name}-${part}`; m.castShadow = m.receiveShadow = true; g.add(m); };
    const wall = M[`${name}Wall`], roof = M[`${name}Roof`];      // a prism's groups: 0 its top and bottom, 1 its sides
    // the plain mass stands behind the detailed walls (husayn-front.js, facade.js); a thin roof reaches out to them
    if (name === 'husayn') {      // its court is built inside (husayn-inside/): only roofs, open over the sanctuary and under the lanterns
      const sq = (u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => toWorld(u, v)), court = sq(OUT.u0, OUT.u1, OUT.v0, OUT.v1);
      add(prism(inset(S.p, behind[name]), S.wallH - 0.35, S.wallH - 0.15, [court]), [roof, wall], 'wall'); add(prism(S.p, S.wallH - 0.4, S.wallH - 0.05, [court]), [roof, wall], 'front-roof');
      add(prism(court, S.court.roofH - 0.4, S.court.roofH, [sq(BLK.u0, BLK.u1, BLK.v0, BLK.v1), ...LANTERNS.map(([u, v, s]) => sq(u - s, u + s, v - s, v + s))]), [roof, wall], 'court-roof'); add(prism(court.map(([x, z]) => [x, z]), S.wallH - 0.05, S.court.roofH - 0.35, [sq(OUT.u0 + 0.3, OUT.u1 - 0.3, OUT.v0 + 0.3, OUT.v1 - 0.3)]), [roof, wall], 'court-edge'); continue;
    }
    add(prism(inset(S.p, behind[name]), -0.2, S.wallH - 0.15, [S.court.p]), [roof, wall], 'wall');
    add(prism(S.p, S.wallH - 0.4, S.wallH - 0.05, [S.court.p]), [roof, wall], 'front-roof');
    add(prism(S.court.p, -0.2, S.court.roofH), [roof, wall], 'court-roof');
  }
  return g;
}
