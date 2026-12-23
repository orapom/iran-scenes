// The planted edging at the foot of the coffee house's walls: a kerb of rounded, whitewashed stones, dark earth behind it, low spiky and leafy
// plants (tangetikabkazerun2.jpg, -3.jpg, left edge). Seen by the west mouth; the second piece, by the east wall, is inference.
import { Group, InstancedMesh, Matrix4, Quaternion, Vector3, Color } from 'three';
import { Kit, along, lengthOf } from './kit.js';
import { stone } from './stone-material.js';
import { foliage } from './foliage.js';
import { tuft, weed } from './herbs.js';
import { CAFE_Y } from './site.js';
import { P } from './cafe-furniture.js';
export const meta = {
  id: 'tang-e-tikab/cafe-planter', name: { fa: 'باغچهٔ سنگ‌چین قهوه‌خانه', en: 'Planted stone edging of the coffee house' }, kind: 'prop', place: 'tang-e-tikab', made: 'code',
  size: { w: 9, d: 9, h: 0.9 }, sources: ['tangetikabkazerun2.jpg', 'tangetikabkazerun3.jpg'], budget: { tris: 9000 },
};
// the kerb's line [along the mouths, into the rock], and the way to the wall behind it
export const EDGES = [{ pts: [[-2.35, 2.2], [-2.3, 4.2], [-1.7, 6.2], [-0.3, 7.5], [1.3, 7.2]], to: [-0.5, 4.8] }, { pts: [[5.0, 7.0], [5.7, 8.3], [6.2, 9.8]], to: [8.4, 7.6] }];
export function build(ctx) {
  const g = new Group(), k = new Kit(), e = new Kit(), r = ctx.rng(907), L = [[], []], y = CAFE_Y;
  for (const { pts, to } of EDGES) {
    const len = lengthOf(pts); for (let s = 0; s < len;) { const l = 0.34 + 0.3 * r(), a = along(pts, Math.min(len, s + 0.01)), b = along(pts, Math.min(len, s + l * 0.97)), h = 0.3 + 0.09 * r(), w = 0.15 + 0.04 * r(), A = P(a[0], a[1]), B = P(b[0], b[1]), M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], t = ['#cfc4ae', '#bdb098', '#d9d0bd'][Math.floor(r() * 3)]; k.of(5).color(t).tube([[A[0], y + h * 0.45, A[1], w * 0.72], [A[0] * 0.8 + M[0] * 0.2, y + h * 0.5, A[1] * 0.8 + M[1] * 0.2, w], [M[0], y + h * 0.53, M[1], w * 1.08], [B[0] * 0.8 + M[0] * 0.2, y + h * 0.5, B[1] * 0.8 + M[1] * 0.2, w], [B[0], y + h * 0.45, B[1], w * 0.72]], 9); s += l; }
    const n = 10; for (let i = 0; i < n; i++) { const a = along(pts, len * i / n), b = along(pts, len * (i + 1) / n), C = P(...to), A = P(a[0], a[1]), B = P(b[0], b[1]); e.of(5).color('#4a3626').tri([A[0], y + 0.2, A[1]], [B[0], y + 0.2, B[1]], [C[0], y + 0.34, C[1]], [0, 1, 0], A, B, C); }
    for (let i = 0; i < len * 9; i++) { const a = along(pts, r() * len), f = 0.1 + 0.3 * r(), [x, z] = P(a[0] + (to[0] - a[0]) * f, a[1] + (to[1] - a[1]) * f); L[r() < 0.45 ? 0 : 1].push([x, y + 0.2, z, 0.5 + 0.6 * r()]); }
  }
  g.add(k.mesh(stone(ctx), 'cafe-kerb'), e.mesh(stone(ctx), 'cafe-earth')); const M = new Matrix4(), Q = new Quaternion(), U = new Vector3(0, 1, 0), S = new Vector3(), V = new Vector3(), C = new Color();
  [tuft('grass', 5, 0.5, 0.6, 1.1, false, r), weed(r)].forEach((geo, i) => { const m = new InstancedMesh(geo, foliage(ctx), L[i].length); L[i].forEach(([x, h, z, s], j) => { m.setMatrixAt(j, M.compose(V.set(x, h, z), Q.setFromAxisAngle(U, r() * 6.28), S.set(s, s, s))); m.setColorAt(j, C.setRGB(0.2 + 0.1 * r(), 0.3 + 0.12 * r(), 0.12)); }); m.computeBoundingSphere(); m.userData.noCollide = true; g.add(m); });
  return g;
}
