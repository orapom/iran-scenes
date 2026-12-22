// Loose stones and outcrops: grey-brown andesite blocks on the hill behind the village, thick on its western crest, and
// boulders in the stream's bed and along the ash (photographs c66, a-22, c30).
import { Group, IcosahedronGeometry, InstancedMesh, Object3D, Color } from 'three';
import { heights, inRock } from './heights.js';
import { tuffMaterial } from './mats.js';
import { rng, noise2 } from '../../tex.js';

export const meta = {
  id: 'kandovan/stones', name: { fa: 'سنگ‌های دامنه', en: 'Stones of the slope' }, kind: 'terrain', place: 'kandovan', made: 'code',
  size: { w: 700, d: 700, h: 210 }, sources: ['places/kandovan/NOTES.md#the-ground'], budget: { tris: 160000 },
};
export function build(ctx) {
  const T = heights(), r = rng(6101), R = (a, b) => a + r() * (b - a), n = noise2(6102, 32), g = new IcosahedronGeometry(1, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.66 + n(x * 1.7 + 5, y * 1.7 + z * 1.3) * 0.7; p.setXYZ(i, x * k, y * k * 0.7, z * k); } g.computeVertexNormals();
  const L = [], put = (x, d, s) => { if (T.roads.some((q) => q.pts.some((a) => Math.hypot(a[0] - x, a[1] - d) < q.w + 1)) || T.houses.some((h) => Math.hypot(h.x - x, h.d - d) < 7) || inRock(x, d) > -1) return; L.push([x, d, s]); };
  for (let k = 0; k < 900; k++) put(R(-380, 420), R(175, 560), 0.3 + Math.pow(r(), 5) * 1.7);
  for (let k = 0; k < 46; k++) { const x = R(-420, -60), d = R(330, 600), b = R(0.8, 2.1); for (let j = 0; j < 9; j++) put(x + R(-1, 1) * b * 3, d + R(-1, 1) * b * 2, b * R(0.25, 1)); }
  for (const w of T.water) for (let k = 0; k < 2; k++) L.push([w[0] + R(-1.5, 1.5), w[1] + R(-2.8, 2.8), R(0.14, 0.55)]);
  const m = tuffMaterial({ color: 'c = mix(c, vec3(0.3, 0.275, 0.25), 0.6);' }), I = new InstancedMesh(g, m, L.length), o = new Object3D(), c = new Color();
  L.forEach(([x, d, s], i) => { o.position.set(x, T.height(x, d) + s * 0.1, -d); o.scale.set(s * R(0.8, 1.4), s * R(0.7, 1.2), s * R(0.8, 1.3)); o.rotation.set(R(-0.3, 0.3), R(0, 6), R(-0.3, 0.3)); o.updateMatrix(); I.setMatrixAt(i, o.matrix); I.setColorAt(i, c.setScalar(R(0.8, 1.15))); });
  I.userData.noCollide = true; const G = new Group(); G.add(I); G.userData.applyColors = (col, night) => m.color.setScalar(1 - 0.5 * night); return G;
}
