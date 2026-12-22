// A picker's faded blue quilted jacket dropped on the ground once the sun is up (photo 09).
import { Group, Mesh, MeshStandardMaterial, BufferGeometry, Float32BufferAttribute, DoubleSide } from 'three';
import { vnoise } from './shade.js';

export const meta = {
  id: 'saffron-fields/jacket', name: { fa: 'کاپشن روی زمین', en: 'Jacket on the ground' }, kind: 'prop', place: 'saffron-fields',
  made: 'code', size: { w: 0.95, d: 0.7, h: 0.13 }, sources: ['NOTES.md'], budget: { tris: 8500 },
};
// a flattened piece of padded cloth lying with a few long soft folds: x across, z along, seams every 7 cm across it
function piece(wid, len, salt, taper, bend) {
  const nx = 26, nz = 40, P = [], C = [], ix = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const v = j / nz, u = i / nx * 2 - 1, w = wid / 2 * (1 - taper * v) * (1 + 0.14 * (vnoise(v * 5, salt, 51) - 0.5)), z = (v - 0.5) * len, x = u * w + bend * v * v;
    const rim = Math.min(1, (1 - Math.abs(u)) * w / 0.035, Math.min(v, 1 - v) * len / 0.03), puff = Math.sin(Math.min(1, rim) * 1.571), a = u * 2.2 + 1.6 * (vnoise(v * 2.3, salt, 52) - 0.5) + salt;
    const fold = (0.5 + 0.5 * Math.sin(a * 2.6)) ** 2, seam = Math.abs(Math.sin(z / 0.07 * Math.PI)) ** 0.35;
    P.push(x, -0.02 + puff * (0.045 + 0.055 * fold + 0.02 * vnoise(x * 9, z * 9 + salt, 53) + 0.012 * seam), z + 0.02 * (vnoise(u * 3, v * 3 + salt, 54) - 0.5));
    const k = (0.62 + 0.38 * seam) * (0.72 + 0.34 * fold); C.push(k, k, k);
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; ix.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
export function build() {
  const g = new Group(), m = new MeshStandardMaterial({ color: '#8f959c', roughness: 0.9, vertexColors: true, side: DoubleSide, emissive: '#1d1f22' }); m.name = 'jacket';
  const body = new Mesh(piece(0.56, 0.62, 3, 0.12, 0), m), a = new Mesh(piece(0.19, 0.52, 9, 0.25, 0.1), m), b = new Mesh(piece(0.19, 0.5, 14, 0.25, -0.12), m), collar = new Mesh(piece(0.1, 0.34, 21, 0, 0.03), m);
  body.scale.y = 1.1; a.position.set(0.36, 0, 0.0); a.rotation.y = 0.5; b.position.set(-0.17, 0.05, 0.05); b.rotation.y = 0.75; collar.position.set(0.0, 0.055, -0.27); collar.rotation.y = 1.5; g.add(body, a, b, collar);
  g.traverse((o) => { o.castShadow = o.receiveShadow = true; }); return g;
}
