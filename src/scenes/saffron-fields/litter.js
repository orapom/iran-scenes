// What lies on the soil near the eye: dry straws and a few fallen tepals (photos 03 and 14).
import { Group, InstancedMesh, Object3D, Color, MeshStandardMaterial, DoubleSide } from 'three';
import { Geo, hash, smooth } from './shade.js';
import { soilHeight } from './soil.js';
import { planted } from './plan.js';

export const meta = {
  id: 'saffron-fields/litter', name: { fa: 'کاه و گلبرگ ریخته', en: 'Straw and fallen tepals' }, kind: 'prop', place: 'saffron-fields',
  made: 'code', size: { w: 14, d: 14, h: 0.02 }, sources: ['NOTES.md'], budget: { tris: 30000 },
};
const R = 7, CELL = 0.22, WHITE = [1, 1, 1];
function straw() {
  const g = new Geo(); g.grid(1, 4, (u, v) => ({ p: [(u - 0.5) * 0.036 * (1 - 0.6 * v) + 0.12 * v * v, 0.05 * Math.sin(v * 3.1), v - 0.5], c: WHITE })); return g.done();
}
function petal() {
  const g = new Geo(); g.grid(3, 4, (uu, v) => { const u = uu * 2 - 1, w = (0.2 + 0.8 * smooth(0, 0.6, v)) * (v > 0.99 ? 0.4 : 1); return { p: [u * w * 0.26, 0.12 * u * u + 0.1 * Math.sin(v * 3), v - 0.5], c: WHITE }; }); return g.done();
}
export function build({ land = () => 0 } = {}) {
  const group = new Group(), mat = new MeshStandardMaterial({ side: DoubleSide, roughness: 0.9 }), o = new Object3D(), c = new Color(); group.name = 'litter';
  const straws = new InstancedMesh(straw(), mat, 2600), petals = new InstancedMesh(petal(), mat, 300);
  for (const m of [straws, petals]) { m.setColorAt(0, c.set('#fff')); m.frustumCulled = false; m.receiveShadow = true; m.name = 'litter'; group.add(m); }
  group.userData.moveTo = (cx, cz) => {
    let ns = 0, np = 0; const i0 = Math.floor((cx - R) / CELL), j0 = Math.floor((cz - R) / CELL), n = Math.ceil(2 * R / CELL);
    for (let i = i0; i <= i0 + n; i++) for (let j = j0; j <= j0 + n; j++) for (let q = 0; q < 3; q++) {
      const h = hash(i, j, 200 + q), bunch = hash(i >> 2, j >> 2, 210); if (h > 0.2 + 0.5 * bunch * bunch) continue;
      const x = (i + hash(i, j, 220 + q)) * CELL, z = (j + hash(i, j, 230 + q)) * CELL, a = hash(i, j, 240 + q), b = hash(i, j, 250 + q), leaf = q === 0 && a < 0.09 && planted(x, z);   // fallen tepals only among the crop
      if ((x - cx) ** 2 + (z - cz) ** 2 > R * R) continue;
      const m = leaf ? petals : straws, k = leaf ? np : ns; if (k >= m.instanceMatrix.count) continue;
      const s = leaf ? 0.036 + 0.01 * b : 0.025 + 0.085 * b * b;
      o.position.set(x, land(x, z) + soilHeight(x, z) + 0.026, z); o.rotation.set((a - 0.5) * 0.35, b * 37, (b - 0.5) * 0.5); o.scale.set(leaf ? s : 0.09, leaf ? s : 0.09, s); o.updateMatrix(); m.setMatrixAt(k, o.matrix);
      m.setColorAt(k, leaf ? c.setRGB(0.32 + 0.12 * b, 0.17, 0.52) : c.setRGB(0.86 + 0.2 * b, 0.68 + 0.18 * b, 0.4 + 0.14 * b)); if (leaf) np++; else ns++;
    }
    straws.count = ns; petals.count = np; for (const m of [straws, petals]) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
  };
  group.userData.moveTo(0, 0); return group;
}
