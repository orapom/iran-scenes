// The two shrines from outside as plain masses on their true outlines: the ring of the wall and the roof over the
// inner court. The walls and gates themselves: husayn-front.js, facade.js.
import { Group, Mesh } from 'three';
import { materials } from './mats.js';
import { prism } from './shapes.js';
import { ABBAS, HUSAYN, behind } from './plan.js';
import { inset } from './wall-line.js';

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
    add(prism(inset(S.p, behind[name]), -0.2, S.wallH - 0.15, [S.court.p]), [roof, wall], 'wall');
    add(prism(S.p, S.wallH - 0.4, S.wallH - 0.05, [S.court.p]), [roof, wall], 'front-roof');
    add(prism(S.court.p, -0.2, S.court.roofH), [roof, wall], 'court-roof');
  }
  return g;
}
