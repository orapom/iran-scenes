// A block of limestone broken out of a wall: flat faces that meet in chipped edges, notches along its beds, grit; in the gorge's own rock material.
// Eight shapes; the slot's floor sets them out in many sizes (slot-floor.js).
import { Group, Mesh, IcosahedronGeometry, BufferAttribute, Vector3 } from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { build as rockMaterial } from './rock-material.js';
import { fbm3, h01, worley, smooth } from './noise.js';
export const meta = {
  id: 'tang-e-tikab/fallen-block', name: { fa: 'تخته‌سنگ شکستهٔ آهکی', en: 'Broken limestone block' }, kind: 'terrain', place: 'tang-e-tikab', made: 'code',
  size: { w: 2, d: 2, h: 1.4 }, sources: ['places/tang-e-tikab/NOTES.md#slot', 'nc-big-cave-people-stair.jpg', 'cave-from-inside.jpg'], budget: { tris: 5000 },
};
export function blockShape(k, fine = 14) {
  const R = (i) => h01(k, i, 19), N = [[1, 0.12 * R(1), 0.2 * R(2), 0.9], [-1, 0.2 * R(3), -0.15, 0.85 + 0.15 * R(4)], [0.12, 1, 0.1 * R(5), 0.62 + 0.2 * R(6)], [0, -1, 0, 0.7], [0.15 * R(7), 0.1, 1, 0.75 + 0.2 * R(8)], [-0.1, -0.12, -1, 0.8]];
  for (let i = 0; i < 6; i++) { const a = (i + 0.7 * R(i + 10)) / 6 * 6.283; N.push([Math.cos(a), (R(i + 20) - 0.35) * 1.5, Math.sin(a), 0.82 + 0.2 * R(i + 30)]); }
  const P6 = N.map((n) => { const l = Math.hypot(n[0], n[1], n[2]); return [n[0] / l, n[1] / l, n[2] / l, n[3]]; }), geo = mergeVertices(new IcosahedronGeometry(1, fine).deleteAttribute('uv').deleteAttribute('normal')), P = geo.attributes.position, sky = new Float32Array(P.count * 2), up = new Float32Array(P.count), v = new Vector3();
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i); let s = 0; for (const n of P6) { const q = (v.x * n[0] + v.y * n[1] + v.z * n[2]) / n[3]; if (q > 0) s += q ** 50; } const d = s ** (-1 / 50), x = v.x * d, y = v.y * d, z = v.z * d;
    const a = worley(x * 2.2 + k * 7, y * 3.2, z * 2.2, 60), chip = Math.min(1, a.dx * a.dx + a.dy * a.dy + a.dz * a.dz), t = (y + 0.15 * x) / 0.36 + k * 0.3, f = Math.abs(t - Math.round(t)), edge = smooth(0.95, 1.25, d), w = 1 - edge * 0.1 * chip + 0.05 * (0.5 - chip) + 0.045 * fbm3(x * 2.4 + k * 9, y * 3.4, z * 2.4, 4) - 0.045 * Math.exp(-(f * f) / 0.005);
    P.setXYZ(i, x * w, y * w, z * w); sky[i * 2] = 0.2 + 0.6 * smooth(-0.6, 0.5, y); sky[i * 2 + 1] = (0.35 + 0.65 * smooth(-0.7, -0.1, y)) * (0.75 + 0.25 * smooth(0.02, 0.3, f)); up[i] = 0.3 * Math.max(0, -y);
  }
  geo.setAttribute('aSky', new BufferAttribute(sky, 2)); geo.setAttribute('aUp', new BufferAttribute(up, 1)); geo.computeVertexNormals(); return geo;
}
export function build(ctx) { const g = new Group(), mat = rockMaterial(ctx); for (let k = 0; k < (ctx.standalone ? 1 : 8); k++) { const m = new Mesh(blockShape(k), mat); m.position.y = 0.7; g.add(m); } return g; }
