// The hollow above the narrow slot, behind a sill of lit rock (satellite picture: a curved back wall from (129,-77) by (147,-87) to (159,-83)): an earth floor
// with grass, stones fallen from its back wall and two shrubs. Only its outline is known; how high it lies and all that grows in it is inference.
import { Group, InstancedMesh, Matrix4, Quaternion, Euler, Vector3, Color } from 'three';
import { groundY, inPoly } from './field.js';
import { build as rockMaterial } from './rock-material.js';
import { blockShape } from './fallen-block.js';
import { foliage } from './foliage.js';
import { bark } from './plant-parts.js';
import { levels } from './tree-kit.js';
import { SPEC } from './shrub-almond.js';
import { tuft, weed } from './herbs.js';
import { vn3 } from './noise.js';
export const meta = {
  id: 'tang-e-tikab/slot-bay', name: { fa: 'فرورفتگی بالای تنگه', en: 'Hollow above the slot' }, kind: 'terrain', place: 'tang-e-tikab', made: 'code',
  size: { w: 32, d: 14, h: 4 }, sources: ['places/tang-e-tikab/NOTES.md#slot'], budget: { tris: 40000 },
};
export const BAY = [[132, -76.2], [146, -78.6], [158, -76.8], [158.6, -82], [152, -86], [147, -85.4], [139, -81.4], [132.4, -77.6]];
export function build(ctx) {
  const g = new Group(), r = ctx.rng(515), M = new Matrix4(), Q = new Quaternion(), E = new Euler(), V = new Vector3(), S = new Vector3(), C = new Color(), spot = () => { for (;;) { const x = 131 + 28 * r(), z = -87 + 12 * r(); if (inPoly(BAY, x, z)) return [x, z]; } };
  const put = (geo, m, list, f) => { const q = new InstancedMesh(geo, m, list.length); list.forEach((p, i) => { f(p, i); q.setMatrixAt(i, M); q.setColorAt(i, C); }); q.castShadow = q.receiveShadow = true; q.computeBoundingSphere(); q.userData.noCollide = true; g.add(q); };
  const T = [[], [], []]; for (let i = 0; i < 520; i++) { const [x, z] = spot(); if (r() > 0.45 + vn3(x * 0.3, 2, z * 0.3)) continue; T[i % 4 === 0 ? 0 : i % 4 === 1 ? 1 : 2].push([x, groundY(x, z) - 0.03, z, 0.35 + 0.6 * r()]); }
  const tone = [[0.40, 0.385, 0.23], [0.20, 0.25, 0.10], [0.31, 0.34, 0.17]]; [tuft('bent', 4, 1.0, 0.72, 0.5, false, r), weed(r), tuft('fine', 5, 0.6, 0.42, 0.9, false, r)].forEach((geo, k) => put(geo, foliage(ctx), T[k], ([x, y, z, h]) => { E.set((r() - 0.5) * 0.3, r() * 6.28, 0); M.compose(V.set(x, y, z), Q.setFromEuler(E), S.set(h, h * (0.8 + r() * 0.4), h)); const t = 0.8 + 0.4 * r(); C.setRGB(tone[k][0] * t, tone[k][1] * t, tone[k][2] * t); }));
  for (let k = 0; k < 3; k++) put(blockShape(k + 2, 8), rockMaterial(ctx), Array.from({ length: 16 }, spot), ([x, z]) => { const s = 0.12 + 0.55 * r() ** 2.5; E.set(r() * 0.5, r() * 6.28, r() * 0.5); M.compose(V.set(x, groundY(x, z) + s * 0.25, z), Q.setFromEuler(E), S.set(s, s * 0.85, s)); const t = 0.75 + 0.3 * r(); C.setRGB(t, t * 0.98, t * 0.94); });
  const L = levels('shrub-almond', SPEC, 3)[1]; for (const [geo, m] of [[L.wood, bark(ctx)], [L.leaves, foliage(ctx)]]) put(geo, m, [[141, -80.4, 0.8], [154.6, -83.4, 1.05]], ([x, z, h], i) => { E.set(0, i * 2, 0); M.compose(V.set(x, groundY(x, z) - 0.1, z), Q.setFromEuler(E), S.setScalar(h)); C.setScalar(0.95); });
  return g;
}
