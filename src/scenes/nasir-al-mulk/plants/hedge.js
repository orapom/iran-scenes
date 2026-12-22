// The low planted strip along the pool on the prayer hall's side (r14, r28): a narrow bed of small, loose, grey-green
// clumps (succulents and low herbs, about 0.2-0.4 m), irregular, with gaps of bare earth. Instanced lumpy clumps.
import { Group, Mesh, InstancedMesh, IcosahedronGeometry, BoxGeometry, Vector3, Matrix4, Quaternion, Euler, Color, MeshStandardMaterial } from 'three';
import { glassPatch, lightUniforms } from '../light.js';

export const meta = {
  id: 'nasir-al-mulk/hedge', name: { fa: 'باغچهٔ کم‌ارتفاع کنار حوض', en: 'Low planted strip by the pool' }, kind: 'plant', place: 'nasir-al-mulk', made: 'code',
  size: { w: 16, d: 0.5, h: 0.4 }, sources: ['SOURCES.md r14 r28', 'NOTES.md#planting'], budget: { tris: 12000 },
};

// a strip from x0 to x1 at z, its earth top at y
export function build(ctx = {}, { x0 = -8, x1 = 8, z = 0, y = 0, w = 0.45 } = {}) {
  const U = ctx.U || lightUniforms(), g = new Group(); g.name = 'hedge';
  const earth = new Mesh(new BoxGeometry(x1 - x0, 0.06, w).translate((x0 + x1) / 2, y - 0.02, z), glassPatch(new MeshStandardMaterial({ color: 0x5a4636, roughness: 1 }), U, { key: 'earth', out: true }));
  earth.receiveShadow = true; earth.userData.noCollide = true;
  const n = Math.round((x1 - x0) / 0.16), cl = new InstancedMesh(new IcosahedronGeometry(0.12, 1), glassPatch(new MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }), U, { key: 'clump', out: true }), n);
  const m = new Matrix4(), q = new Quaternion(), e = new Euler(), c = new Color();
  let k = 0;
  for (let i = 0; i < n; i++) {
    const R = (j) => { const t = Math.sin(i * 91.3 + j * 47.9) * 43758.5453; return t - Math.floor(t); };
    if (R(1) < 0.15) continue;   // gaps
    const s = 0.6 + R(2) * 1.1, h = 0.5 + R(3) * 1.2;
    e.set(0, R(4) * 6.28, 0); q.setFromEuler(e);
    cl.setMatrixAt(k, m.compose(new Vector3(x0 + (i + R(5)) * (x1 - x0) / n, y + 0.05 * h, z + (R(6) - 0.5) * w * 0.6), q, new Vector3(s, s * h, s)));
    cl.setColorAt(k++, c.setHSL(0.22 + R(7) * 0.12, 0.22 + R(8) * 0.2, 0.26 + R(9) * 0.12));
  }
  cl.count = k; cl.castShadow = cl.receiveShadow = true; cl.userData.noCollide = true; cl.name = 'hedge-clumps';
  g.add(earth, cl);
  return g;
}
