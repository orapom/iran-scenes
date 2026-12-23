// The carpets laid in the courts: brown-olive ones in long rows under the belt of great umbrellas either side of the old hall
// (p2-sah01, p2-sah04, p2-sah05), red ones in the two inner courts (p2-sah06), with marble aisles left between the
// blocks and round the masts. Each lies with its long side to the qibla row.
import { InstancedMesh, Object3D, PlaneGeometry } from 'three';
import { K, tag } from './surface.js';
import { UMBRELLAS } from './plan.js';
import { COURTS, COURT_UMB } from './plan-halls.js';

export const meta = {
  id: 'prophets-mosque/carpets', name: { fa: 'فرش‌های صحن', en: "The courts' carpets" }, kind: 'prop', place: 'prophets-mosque', made: 'code',
  size: { w: 5.7, d: 3.7, h: 0.02 }, sources: ['places/prophets-mosque/NOTES.md#inner-court'], budget: { tris: 3000 },
};
const RW = 5.7, RD = 3.7;
// rows of four in x and five in z, then an aisle; none within a mast's plinth
function lay(x0, x1, z0, z1, masts, clear) {
  const L = []; let x = x0, i = 0;
  while (x + RW <= x1) { let z = z0, j = 0; while (z - RD >= z1) { const cx = x + RW / 2, cz = z - RD / 2; if (!masts.some(([a, b]) => Math.abs(a - cx) < RW / 2 + clear && Math.abs(b - cz) < RD / 2 + clear)) L.push([cx, cz]); z -= RD + (++j % 5 ? 0.06 : 2.4); } x += RW + (++i % 4 ? 0.06 : 2.6); }
  return L;
}
export const RUGS = [...lay(-198, -50, -14, -60, UMBRELLAS, 0.9), ...lay(56, 200, -14, -60, UMBRELLAS, 0.9), ...COURTS.flatMap(([a, b, c, d]) => lay(a + 1.6, b - 1.2, c - 3, d + 1.6, COURT_UMB, 0.6))];

export function carpets(mat, list = RUGS) {
  const p = new PlaneGeometry(RW, RD); p.rotateX(-Math.PI / 2); const im = new InstancedMesh(tag(p, K.CARPET), mat, list.length), o = new Object3D();
  list.forEach(([x, z], i) => { o.position.set(x, 0.035, z); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  im.receiveShadow = true; im.userData.noReflect = true; return im;
}

// alone: a block of four
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); return partRoot(U, carpets(U.mat, [[-2.9, -1.9], [2.9, -1.9], [-2.9, 1.9], [2.9, 1.9]])); }
