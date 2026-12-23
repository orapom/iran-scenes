// The fallen blocks at the lip of the big cave and on the apron: broken pieces of one bed, flat-faced with worn edges
// (nc-big-cave-people-stair.jpg, cave-from-inside.jpg).
import { Group, Mesh, IcosahedronGeometry, BufferAttribute, Vector3 } from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { build as rockMaterial } from './rock-material.js';
import { BOULDERS, groundY } from './field.js';
import { fbm3, h01, worley, smooth } from './noise.js';
export const meta = {
  id: 'tang-e-tikab/boulders', name: { fa: 'تخته‌سنگ‌های افتاده', en: 'Fallen blocks' }, kind: 'terrain', place: 'tang-e-tikab', made: 'code',
  size: { w: 45.6, d: 22.9, h: 11.7 }, sources: ['places/tang-e-tikab/NOTES.md#big-cave'], budget: { tris: 90000 },
};
// the two landmark blocks in front of the opening view, each by its own planes [normal, distance] in units of its half sizes; +x is the right-hand
// side of the photograph tange-tikab-of-kazerun-1.jpg, +z faces its camera
const CUT = [
  [[-0.06, 1, 0.14, 0.9], [0, -1, 0, 0.95], [1, 0.06, 0.12, 0.95], [0.72, 0.7, 0.1, 1.16], [-1, 0.2, 0, 0.98], [-0.6, 0.75, 0.1, 1.16], [0.05, 0.12, 1, 0.86], [-0.55, -0.1, 0.83, 1.02], [0.05, -0.72, 0.7, 0.86], [0.68, -0.7, 0.22, 0.94], [-0.7, -0.68, 0.2, 0.98], [0, 0, -1, 1]],
  [[-0.36, 1, 0.22, 0.66], [0.12, -1, 0, 0.72], [-1, 0.12, 0.25, 0.98], [1, -0.25, 0.1, 0.92], [0.2, -0.3, 1, 0.8], [0.15, 0.7, 0.7, 0.9], [0.66, 0.7, 0.2, 1.05], [0.1, -0.8, 0.6, 0.82], [0, 0, -1, 0.95]],
];
export function build(ctx) {
  const g = new Group(), mat = rockMaterial(ctx, false, 'cave'), v = new Vector3();
  BOULDERS.forEach((b, k) => {
    const R = (i) => h01(k, i, 9); let N = CUT[k];
    if (!N) { N = [[1, 0.1, 0, 1], [-1, 0.22, 0.05, 1], [0, 1, 0.08, 1], [0, -1, 0, 1], [0.1, 0.12, 1, 1], [-0.12, -0.1, -1, 1]]; for (let i = 0; i < 7; i++) { const a = R(i) * 6.28, y = R(i + 20) * 1.5 - 0.5; N.push([Math.cos(a), y, Math.sin(a), 0.86 + R(i + 40) * 0.26]); } }
    N = N.map((n) => { const l = Math.hypot(n[0], n[1], n[2]); return [n[0] / l, n[1] / l, n[2] / l, n[3]]; });
    const geo = mergeVertices(new IcosahedronGeometry(1, k < 2 ? 18 : 9).deleteAttribute('uv').deleteAttribute('normal')), P = geo.attributes.position, sky = new Float32Array(P.count * 2), up = new Float32Array(P.count), pw = k < 2 ? 13 : 30, y0 = groundY(b[0], b[1]) + b[4] * 0.62;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i); let s = 0; for (const n of N) { const q = (v.x * n[0] + v.y * n[1] + v.z * n[2]) / n[3]; if (q > 0) s += q ** pw; } const d = s ** (-1 / pw), wx = v.x * d * b[3], wy = v.y * d * b[4], wz = v.z * d * b[5];
      // broken faces: chips in steps, a bedding notch or two, grit
      const a = worley(wx * 2.4 + k * 9, wy * 3.4, wz * 2.4, 40), c = (a.id - 0.5) * 0.10, e = worley(wx * 6.5, wy * 9 + k, wz * 6.5, 41), t = (wy + 0.12 * wx) / 0.31 + k, f = Math.abs(t - Math.round(t));
      const w = 1 + c + (e.id - 0.5) * 0.035 + 0.05 * fbm3(wx * 1.9 + k * 9, wy * 2.6, wz * 1.9, 4) - 0.035 * Math.exp(-(f * f) / 0.006); v.set(wx * w, wy * w + wx * b[7], wz * w);
      const h = (v.y / b[4] + 1) / 2, under = Math.max(0, -v.y / b[4] * 0.8); sky[i * 2] = 0.16 + 0.66 * smooth(0.05, 0.75, h); sky[i * 2 + 1] = 0.3 + 0.7 * smooth(0, 0.35, h) - 0.3 * Math.max(0, -c * 10); up[i] = 0.35 * under; P.setXYZ(i, v.x, v.y, v.z);
    }
    geo.rotateY(b[6]); geo.translate(b[0], y0, b[1]); geo.setAttribute('aSky', new BufferAttribute(sky, 2)); geo.setAttribute('aUp', new BufferAttribute(up, 1)); geo.computeVertexNormals(); const m = new Mesh(geo, mat); m.castShadow = m.receiveShadow = true; g.add(m);
  });
  return g;
}
