// The flower beds beside the channel and round the upper pool (r01, r03, r04, r12, r37): low masses of green with drifts
// of flowers, a different planting on each terrace (white daisies, yellow marigolds, roses, pansies), on crossed cards.
import { Group, InstancedMesh, MeshLambertMaterial, DoubleSide, PlaneGeometry, Object3D, Color } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { flowerTexture } from './tex.js';
import { shared, nightGlow } from './context.js';
import { WALL_H, NB, X, bay, UP, TOP, COURT } from './layout.js';

export const meta = {
  id: 'shazdeh-garden/beds', name: { fa: 'باغچه‌های گل', en: 'Flower beds' }, kind: 'plant', place: 'shazdeh-garden', made: 'code',
  size: { w: 28, d: 309, h: 17 }, sources: ['places/shazdeh-garden/NOTES.md#planting'], budget: { tris: 30000 },
};
export function flowerMaterial(S) {
  if (S.flowerMat) return S.flowerMat;
  const m = new MeshLambertMaterial({ map: flowerTexture(), alphaTest: 0.5, side: DoubleSide });
  return S.flowerMat = nightGlow(m, S.U, 'flower', 0.9);
}
// a drift of flower cards: list of { x, y, z, s, kind 0..5 }
export function flowerCards(S, list, r) {
  const group = new Group(), mat = flowerMaterial(S), o = new Object3D(), col = new Color();
  const g1 = new PlaneGeometry(1, 0.8); g1.translate(0, 0.36, 0); const g2 = g1.clone(); g2.rotateY(Math.PI / 2);
  for (const g of [g1, g2]) { const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0); }
  const card = mergeGeometries([g1, g2]);
  for (let c = 0; c < 6; c++) {
    const L = list.filter((f) => f.kind === c); if (!L.length) continue;
    const g = card.clone(), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (c % 3 + uv.getX(i)) / 3, (c < 3 ? 0.5 : 0) + uv.getY(i) * 0.5);
    const m = new InstancedMesh(g, mat, L.length);
    L.forEach((f, i) => { o.position.set(f.x, f.y, f.z); o.rotation.set(0, r() * 3, 0); o.scale.setScalar(f.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, col.setScalar(0.8 + r() * 0.3)); });
    m.receiveShadow = true; m.userData.noCollide = true; group.add(m);
  }
  return group;
}
export function build(ctx) {
  const S = shared(ctx), r = rng(311), R = (a, b) => a + r() * (b - a), L = [];
  const fill = (xa, xb, za, zb, y, main, second, mix, d) => {
    for (let z = za - 0.2; z > zb + 0.15; z -= d) for (let x = xa + 0.22; x < xb - 0.1; x += d) {
      const drift = Math.sin(x * 1.7 + z * 0.45) + Math.sin(z * 0.8 - x) * 0.6 + R(-0.5, 0.5);
      L.push({ x: x + R(-0.12, 0.12), y, z: z + R(-0.12, 0.12), s: R(0.42, 0.72), kind: drift > mix ? second : main });
    }
  };
  // [main, second, how much of the second (lower is more)] per terrace, from the gate up
  const T = [[4, 1, 0.9], null, [4, 1, -0.3], [4, 2, 0.2], [4, 3, 0.8], [4, 2, 0.6], [4, 1, 0.4], [4, 0, 0.9], [4, 2, 0.5], [4, 1, 0.7], [4, 5, 0.3]];
  for (let k = 0; k < NB; k++) {
    if (!T[k]) continue; const [zf, zb] = bay(k), y = k * WALL_H + 0.06, za = k === 0 ? -9.4 : zf - 1.6, ze = zb + (k === 0 ? 1.6 : 1.3);
    for (const s of [1, -1]) fill(...(s > 0 ? [X.bed0, X.bed1] : [-X.bed1, -X.bed0]), za, ze, y, ...(k === 0 && s < 0 ? [4, 5, 0.2] : T[k]), k < 4 ? 0.36 : 0.5);
  }
  for (const s of [1, -1]) {
    fill(...(s > 0 ? [UP.hw + 0.5, 13.5] : [-13.5, -UP.hw - 0.5]), UP.z0 + 0.3, UP.z1 - 0.3, TOP + 0.06, 0, 5, 0.1, 0.5);
    fill(...(s > 0 ? [2.6, 6.8] : [-6.8, -2.6]), COURT.z - 0.7, COURT.z - 1.6, COURT.y, 2, 0, 0.6, 0.4);   // along the court's edge (r35)
    fill(...(s > 0 ? [9.3, 24] : [-24, -9.3]), COURT.z - 0.7, COURT.z - 1.5, COURT.y, 2, 5, 0.8, 0.5);
  }
  return flowerCards(S, L, r);
}
