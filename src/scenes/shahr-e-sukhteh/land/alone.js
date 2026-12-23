// The ground on its own, for the part viewer: Building 1's dig and 100 m round it.
import { Vector3 } from 'three';
import { AREAS, VIEW } from '../plan/index.js';
import { makeField } from '../dig/field.js';
import { makeGround } from './ground.js';
import { groundMaterial } from './material.js';
const run = (g) => { let r; do r = g.next(); while (!r.done); return r.value; };
export function alone(ctx, makeTerrain) {
  const T = makeTerrain(makeGround([run(makeField(AREAS[0], ctx.era || 'today'))]), run(groundMaterial())), c = new Vector3(VIEW.x, 12, VIEW.z - 20); T.update(c, 1e9);
  for (const m of [...T.group.children]) if (Math.hypot(m.position.x - c.x, m.position.z - c.z) > 100 || m.geometry.boundingSphere.radius > 60) m.visible = false;
  T.group.position.set(-c.x, -8, -c.z); return T.group;
}
