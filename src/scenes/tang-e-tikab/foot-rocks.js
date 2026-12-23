// Limestone at the mountain's foot in the north-west: blocks that have come down, most of them half sunk in the red earth, thicker towards the slope, and
// low outcrops of the beds on the slope itself. Kinds and places are inference; the satellite picture shows only the rock's edge and scattered pale spots.
import { Group, InstancedMesh, Matrix4, Quaternion, Euler, Vector3 } from 'three';
import { blockShape } from './fallen-block.js';
import { build as rockMaterial } from './rock-material.js';
import { northTop, footD, acrossN, alongN } from './north-field.js';
import { sheetY } from './field.js';
export const meta = {
  id: 'tang-e-tikab/foot-rocks', name: { fa: 'تخته‌سنگ‌های پای کوه', en: 'Blocks at the mountain’s foot' }, kind: 'terrain', place: 'tang-e-tikab', made: 'code',
  size: { w: 260, d: 390, h: 40 }, sources: ['places/tang-e-tikab/NOTES.md#north-west-half-and-promenade'], budget: { tris: 200000 },
};
export function build(ctx) {
  const g = new Group(), r = ctx.rng(5501), L = [[], [], []], M = new Matrix4(), Q = new Quaternion(), E = new Euler(), S = new Vector3(), T = new Vector3(); let n = 0;
  for (let i = 0; i < 6000 && n < 230; i++) {
    const x = -480 + r() * 268, z = -450 + r() * 400, e = footD(x, z), s = alongN(x, z); if (e < -14 || e > 30 || s < 20 || s > 480 || acrossN(x, z) < 30 || r() > Math.exp(-(e * e) / 160) + 0.12 || northTop(x, z) !== undefined) continue;
    const out = e > 3, q = out ? 0.7 + 2 * r() * r() : 0.18 + 0.9 * r() ** 3; L[n % 3].push([x, sheetY(x, z), z, q, out]); n++;
  }
  L.forEach((A, k) => { const m = new InstancedMesh(blockShape(k + 2, 5), rockMaterial(ctx), A.length); A.forEach(([x, y, z, q, out], i) => { E.set(out ? 0.25 : (r() - 0.5) * 0.4, out ? 0.7 + (r() - 0.5) * 0.5 : r() * 6.28, out ? -0.2 : (r() - 0.5) * 0.4); M.compose(T.set(x, y + q * (out ? -0.12 : 0.2), z), Q.setFromEuler(E), S.set(q * (out ? 1.7 : 1), q * (out ? 0.55 : 0.8), q)); m.setMatrixAt(i, M); }); m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); g.add(m); });
  return g;
}
