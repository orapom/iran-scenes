// The lone pinnacle on the eastern headland's ridge, the mark at the end of the red beach's view (x62, x42, n07): a
// fluted, jointed tooth of dark rock about 20 m tall and a third as wide, broader at the head than at the waist.
import { CylinderGeometry, Mesh, MeshStandardMaterial, Float32BufferAttribute, Color } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { simplex2, fbm2 } from './noise.js';

export const meta = {
  id: 'hormuz-island/pinnacle', name: { fa: 'ستون سنگی دماغه', en: 'The headland\'s pinnacle' }, kind: 'prop', place: 'hormuz-island', made: 'code',
  size: { w: 9, d: 8, h: 21 }, sources: ['places/hormuz-island/NOTES.md#pinnacle'], budget: { tris: 3000 },
};
export function build() {
  const g = mergeVertices(new CylinderGeometry(1, 1, 1, 30, 40, false).deleteAttribute('normal').deleteAttribute('uv')), p = g.attributes.position, n = simplex2(707), n2 = simplex2(31), col = [];
  const A = new Color('#6b5a50'), B = new Color('#4b3f3a'), c = new Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i) + 0.5, z = p.getZ(i), a = Math.atan2(z, x);
    const prof = 0.5 + 1.1 * Math.max(0, 0.42 - y) ** 1.3 * 1.9 + 0.17 * Math.exp(-(((y - 0.74) / 0.16) ** 2)) - 0.12 * Math.exp(-(((y - 0.52) / 0.07) ** 2)) - 0.22 * Math.max(0, y - 0.82) * 4 * (0.6 + 0.4 * Math.cos(a - 1));
    const ledge = 0.05 * (Math.round(y * 11 + n(a, 3) * 0.8) % 2), flute = 1 + 0.2 * fbm2(n, Math.cos(a) * 1.4 + 3, Math.sin(a) * 1.4 + y * 2.2, 4) - 0.09 * Math.abs(n2(a * 1.6, y * 0.7)) - ledge;
    let R = prof * flute; if (y > 0.9) R *= Math.sqrt(Math.max(0, 1 - ((y - 0.9) / 0.1) ** 2)) * 0.9 + 0.1 * (y < 0.999);
    p.setXYZ(i, x * R * 4.2 + 0.7 * y, y * 21, z * R * 3.6 - 0.5 * y);
    c.copy(A).lerp(B, 0.5 + 0.5 * n2(y * 9, a * 0.8)).multiplyScalar(0.75 + 0.35 * flute * 0.7); col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new Mesh(g, new MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })); m.castShadow = m.receiveShadow = true;
  return m;
}
