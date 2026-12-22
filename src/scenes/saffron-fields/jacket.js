// A picker's dark quilted jacket dropped on the ground once the sun is up (photo 09).
import { Group, Mesh, MeshStandardMaterial, BufferGeometry, Float32BufferAttribute, DoubleSide } from 'three';
import { vnoise, smooth } from './shade.js';

export const meta = {
  id: 'saffron-fields/jacket', name: { fa: 'کاپشن روی زمین', en: 'Jacket on the ground' }, kind: 'prop', place: 'saffron-fields',
  made: 'code', size: { w: 0.95, d: 0.5, h: 0.17 }, sources: ['NOTES.md'], budget: { tris: 7000 },
};
// a heaped cloth piece: length along x, folds running mostly along it; quilt lines every 5 cm
function piece(len, wid, high, salt, bend) {
  const nx = 48, nz = 22, P = [], ix = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const u = i / nx, v = j / nz * 2 - 1, x = (u - 0.5) * len, end = Math.sqrt(Math.max(0, 1 - Math.abs(u * 2 - 1) ** 9)), w = wid * (0.72 + 0.5 * vnoise(u * 3.1, salt, 51)) * (0.35 + 0.65 * end) / 2;
    const dome = Math.sqrt(Math.max(0, 1 - Math.abs(v) ** 3)) * (0.3 + 0.7 * end), fold = vnoise(x * 6 + v * 1.5, v * 3.4 + salt, 52), crease = Math.abs(vnoise(x * 11 - v * 2, v * 5 + salt, 53) - 0.5) * 2;
    const quilt = Math.abs(Math.sin(x / 0.05 * Math.PI)) ** 0.4 * 0.014;
    P.push(x + 0.02 * v, dome * (high * (0.45 + 0.75 * fold) - 0.012 * (1 - smooth(0, 0.3, crease)) + quilt) + (Math.abs(v) > 0.99 ? -0.03 : 0.012), v * w + bend * (u - 0.5) ** 2 * len * 2 + 0.03 * (fold - 0.5));
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; ix.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
export function build() {
  const g = new Group(), m = new MeshStandardMaterial({ color: '#57534e', roughness: 0.6, side: DoubleSide }); m.name = 'jacket';
  const body = new Mesh(piece(0.62, 0.5, 0.115, 3, 0.06), m), a = new Mesh(piece(0.5, 0.17, 0.075, 9, 0.3), m), b = new Mesh(piece(0.48, 0.17, 0.075, 14, -0.3), m);
  a.position.set(0.32, 0, 0.17); a.rotation.y = -0.5; b.position.set(-0.27, 0, 0.18); b.rotation.y = 0.9; g.add(body, a, b);
  g.traverse((o) => { o.castShadow = o.receiveShadow = true; }); return g;
}
