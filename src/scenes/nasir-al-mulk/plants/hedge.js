// The low planted strip along the pool on the prayer hall's side (r14, r28): a narrow bed of small, loose, grey-green clumps
// about 0.2-0.4 m high, uneven, with gaps of bare earth. Leaf cards (./foliage.js), four clumps instanced.
import { Group, Mesh, InstancedMesh, BoxGeometry, Vector3, Matrix4, Quaternion, Color, MeshStandardMaterial } from 'three';
import { glassPatch, lightUniforms } from '../light.js';
import { shell, material } from './foliage.js';
import { rng } from '../../../tex.js';

export const meta = {
  id: 'nasir-al-mulk/hedge', name: { fa: 'باغچهٔ کم‌ارتفاع کنار حوض', en: 'Low planted strip by the pool' }, kind: 'plant', place: 'nasir-al-mulk', made: 'code',
  size: { w: 16, d: 0.5, h: 0.4 }, sources: ['SOURCES.md r14 r28', 'NOTES.md#planting'], budget: { tris: 6000 },
};
// a strip from x0 to x1 at z, its earth top at y
export function build(ctx = {}, { x0 = -8, x1 = 8, z = 0, y = 0, w = 0.45 } = {}) {
  const g = new Group(), R = rng(29), n = Math.round((x1 - x0) / 0.2), by = [[], [], [], []], m = new Matrix4(), q = new Quaternion(), up = new Vector3(0, 1, 0), c = new Color(); g.name = 'hedge';
  const earth = new Mesh(new BoxGeometry(x1 - x0, 0.06, w).translate((x0 + x1) / 2, y - 0.02, z), glassPatch(new MeshStandardMaterial({ color: 0x4a3828, roughness: 1 }), ctx.U || lightUniforms(), { key: 'earth', out: true })); earth.receiveShadow = true; earth.userData.noCollide = true; g.add(earth);
  for (let i = 0; i < n; i++) if (R() > 0.14) by[i % 4].push([x0 + (i + R()) * (x1 - x0) / n, z + (R() - 0.5) * w * 0.55, 0.7 + R() * 0.7, R() * 6.28, R()]);
  by.forEach((L, v) => { const im = new InstancedMesh(shell(34, [0.13, 0.1 + v * 0.035, 0.13], 0.09 + v * 0.02, 0.12, { seed: v + 21, lo: -0.4, inner: 0.3, tilt: 0.7, color: (r) => { const b = 0.75 + r() * 0.5; return [0.17 * b, 0.24 * b, 0.1 * b]; } }), material(v % 2 ? 'shrub' : 'geranium'), L.length); L.forEach(([x, zz, s, t, k], i) => { im.setMatrixAt(i, m.compose(new Vector3(x, y, zz), q.setFromAxisAngle(up, t), new Vector3(s, s, s))); im.setColorAt(i, c.setRGB(0.8 + k * 0.5, 0.85 + k * 0.25, 0.8 + k * 0.3)); }); im.castShadow = im.receiveShadow = true; im.userData.noCollide = true; im.name = 'hedge-' + v; g.add(im); });
  return g;
}
