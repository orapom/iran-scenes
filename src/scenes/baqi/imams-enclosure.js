// The enclosure of the four Imams' graves: a dark rubble wall following an octagon 13.7 m across, high on the east and
// south-east and falling to a kerb, open to the path on the west; the shared low bed edged with slabs, four stones at its
// head; al-Abbas's smaller bed beside it. No writing stands there. The other kerbed graves are low rubble rectangles.
import { CylinderGeometry, InstancedMesh, Group, Matrix4, Quaternion, Vector3, Euler, BoxGeometry, Mesh } from 'three';
import { IMAMS, ENCLOSURES, height } from './plan.js';
import { shared } from './soil.js';
import { rng } from '../../tex.js';
export const meta = {
  id: 'baqi/imams-enclosure', name: { fa: 'محوطهٔ قبور امامان', en: 'The enclosure of the Imams’ graves' }, kind: 'building-part', place: 'baqi', made: 'code', size: { w: 15, d: 15, h: 2.4 },
  sources: ['src/scenes/baqi/PLAN.md#23-the-imams-enclosure'], budget: { tris: 130000 },
};
export function build(ctx) {
  const M = shared(ctx), r = rng(9), S = [], q = new Quaternion(), e = new Euler(), G = new Group();
  const stone = (x, y, z, a, w, h, d, j = 0.12) => S.push(new Matrix4().compose(new Vector3(x, y, z), q.setFromEuler(e.set((r() - 0.5) * j, a + (r() - 0.5) * j, (r() - 0.5) * j)), new Vector3(w, h, d)));
  // a wall of rough stones in courses from a to b, height given along it
  const wall = (a, b, h0, h1, base, th = 0.42) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), an = -Math.atan2(b[1] - a[1], b[0] - a[0]), core = new BoxGeometry(L, 1, th * 0.86);
    if (Math.min(h0, h1) > 0.6) { const c = new Mesh(core.translate(0, 0.5, 0), M.mortar), h = Math.min(h0, h1) - 0.08; c.scale.y = h; c.position.set((a[0] + b[0]) / 2, base, (a[1] + b[1]) / 2); c.rotation.y = an; c.receiveShadow = c.castShadow = true; G.add(c); }
    for (let y = 0; y < Math.max(h0, h1); y += 0.2) for (let t = r() * 0.2; t < L; t += 0.26 + r() * 0.16) { const k = t / L; if (y > h0 + (h1 - h0) * k - 0.08) continue; stone(a[0] + (b[0] - a[0]) * k, base + y + 0.09, a[1] + (b[1] - a[1]) * k, an, 0.145 + r() * 0.06, 0.088 + r() * 0.03, th * (0.47 + r() * 0.08), 0.22); } };
  const R = IMAMS.across / 2 / Math.cos(Math.PI / 8), P = [...Array(8)].map((_, i) => { const a = Math.PI / 8 + i * Math.PI / 4; return [IMAMS.x + R * Math.cos(a), IMAMS.z + R * Math.sin(a)]; });
  // corners 0.. run from east through south (z+), west, north; the two western sides stay a low kerb with a gap
  const f = IMAMS.floor - 0.05; wall(P[7], P[0], 1.9, 2, f); wall(P[0], P[1], 2, 1.9, f); wall(P[1], P[2], 1.9, 1.1, f); wall(P[6], P[7], 1.3, 1.9, f); wall(P[5], P[6], 0.3, 1.3, f); wall(P[2], P[3], 0.3, 0.25, f); wall(P[4], P[5], 0.25, 0.25, f);
  // the shared bed (4 x 3 m), its four stones along the west edge, and the separate bed with one rounded stone:
  // al-Abbas, west of the others' heads at the south end (on the right as one faces them from the path)
  const bed = (x, z, w, d) => { const b = new Mesh(new BoxGeometry(w, 0.22, d), M.soil); b.position.set(x, IMAMS.floor + 0.01, z); b.receiveShadow = true; G.add(b); wall([x - w / 2, z - d / 2], [x + w / 2, z - d / 2], 0.25, 0.25, f, 0.2); wall([x - w / 2, z + d / 2], [x + w / 2, z + d / 2], 0.25, 0.25, f, 0.2); wall([x - w / 2, z - d / 2], [x - w / 2, z + d / 2], 0.25, 0.25, f, 0.2); wall([x + w / 2, z - d / 2], [x + w / 2, z + d / 2], 0.25, 0.25, f, 0.2); };
  bed(291, 26.8, 3, 4); for (let i = 0; i < 4; i++) stone(289.8, IMAMS.floor + 0.36, 25.4 + i * 0.93, 0.3, 0.11, 0.26, 0.17, 0.4);
  bed(287.6, 28.6, 2.1, 1.1); stone(286.8, IMAMS.floor + 0.38, 28.6, 0, 0.13, 0.27, 0.2, 0.2);
  // earth floors inside the enclosures (they lie over the paving where a path runs round them); Uthman's has a dressed kerb
  const floorAt = (geo, x, y, z) => { const m = new Mesh(geo, M.soil); m.position.set(x, y, z); m.receiveShadow = true; G.add(m); };
  floorAt(new CylinderGeometry(R - 0.1, R - 0.1, 0.1, 8).rotateY(Math.PI / 8), IMAMS.x, IMAMS.floor + 0.035, IMAMS.z);
  for (const [x, z, w, d] of ENCLOSURES) { floorAt(new BoxGeometry(w - 0.2, 0.14, d - 0.2), x, height(x, z) + 0.03, z);
    if (x === 546) { for (const [a, b, c, e] of [[0, -d / 2, w + 0.3, 0.3], [0, d / 2, w + 0.3, 0.3], [-w / 2, 0, 0.3, d], [w / 2, 0, 0.3, d]]) { const k = new Mesh(new BoxGeometry(c, 0.6, e), M.kerb); k.position.set(x + a, height(x, z) + 0.28, z + b); k.castShadow = k.receiveShadow = true; G.add(k); } } else { const c = [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]]; c.forEach((a, i) => wall(a, c[(i + 1) % 4], 0.42, 0.42, height(x, z) - 0.06, 0.34)); } const i = [[x - 1, z - 0.5], [x + 1, z - 0.5], [x + 1, z + 0.5], [x - 1, z + 0.5]]; i.forEach((a, k) => wall(a, i[(k + 1) % 4], 0.24, 0.24, height(x, z) + 0.02, 0.2)); stone(x - 0.95, height(x, z) + 0.36, z, 0, 0.09, 0.24, 0.15, 0.3); }
  // roughly squared field stones: a box pulled part of the way to a ball, its corners knocked about
  const g = new BoxGeometry(2, 2, 2, 2, 2, 2), p = g.attributes.position, v = new Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = v.clone().normalize().multiplyScalar(1.22); v.lerp(n, 0.45).multiplyScalar(1 + 0.09 * Math.sin(v.x * 5 + v.y * 3) * Math.cos(v.z * 4 + 1)); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals();
  const o = new InstancedMesh(g, M.rubble, S.length); S.forEach((m, i) => o.setMatrixAt(i, m)); o.castShadow = o.receiveShadow = true; G.add(o); return G;
}
