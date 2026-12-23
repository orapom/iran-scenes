// What a visitor of the cave stands on and what stops them, worked out from the parts themselves into a grid in the cave's own axes: explore mode then asks
// for it as a function (`terrain`), so the cave can come and go in Bishapur's world. The rules are explore mode's own (src/explore-solids.js).
// steps() works in slices: { height(x, z), blocked(x, z) }, NaN where there is no floor. The ground is the highest thing of `walk` over a place.
import { Matrix4, Vector3 } from 'three';
import { levelOf, solidsOnGrid } from '../../explore-solids.js';
const CELL = 0.14, BOX = [-37, -97, 59, 57];      // x0, z0, x1, z1
const v = new Vector3(), one = new Matrix4(), mw = new Matrix4();
// the corners of every mesh (and every copy of an instanced one), in cells
function* pieces(o, inv) {
  const p = o.geometry.attributes.position, n = p.count, idx = o.geometry.index, K = o.isInstancedMesh ? o.count : 1;
  for (let k = 0; k < K; k++) {
    mw.multiplyMatrices(inv, o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(k, one); mw.multiply(one); }
    const P = new Float32Array(n * 3); for (let i = 0; i < n; i++) { v.fromBufferAttribute(p, i).applyMatrix4(mw); P[i * 3] = (v.x - BOX[0]) / CELL; P[i * 3 + 1] = v.y; P[i * 3 + 2] = (v.z - BOX[1]) / CELL; }
    yield [P, idx ? idx.count / 3 : n / 3, (t) => (idx ? idx.getX(t) : t) * 3];
  }
}
export function* steps({ root, walk, solids, posts }) {
  const nx = Math.ceil((BOX[2] - BOX[0]) / CELL), nz = Math.ceil((BOX[3] - BOX[1]) / CELL), H0 = new Float32Array(nx * nz).fill(NaN), blk = new Uint8Array(nx * nz); let t0 = performance.now();
  root.updateWorldMatrix(true, true); const inv = root.matrixWorld.clone().invert(), late = () => performance.now() - t0 > 6;
  for (const top of walk) { const L = []; top.traverse((o) => { if (o.isMesh) L.push(o); }); for (const o of L) for (const [P, n, at] of pieces(o, inv)) {
    for (let t = 0; t < n; t++) {
      const a = at(t * 3), b = at(t * 3 + 1), c = at(t * 3 + 2), ax = P[a], az = P[a + 2], bx = P[b], bz = P[b + 2], cx = P[c], cz = P[c + 2], area = (bx - ax) * (cz - az) - (cx - ax) * (bz - az); if (Math.abs(area) < 1e-7) continue;
      const i0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)), i1 = Math.min(nx - 1, Math.floor(Math.max(ax, bx, cx) - 0.5)), j0 = Math.max(0, Math.ceil(Math.min(az, bz, cz) - 0.5)), j1 = Math.min(nz - 1, Math.floor(Math.max(az, bz, cz) - 0.5));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = i + 0.5, z = j + 0.5, w1 = ((bx - x) * (cz - z) - (cx - x) * (bz - z)) / area, w2 = ((cx - x) * (az - z) - (ax - x) * (cz - z)) / area, w3 = 1 - w1 - w2; if (w1 < -1e-4 || w2 < -1e-4 || w3 < -1e-4) continue; const y = P[a + 1] * w1 + P[b + 1] * w2 + P[c + 1] * w3, q = j * nx + i; if (!(H0[q] >= y)) H0[q] = y; }
    }
    if (late()) { yield; t0 = performance.now(); }
  } }
  const H = H0.slice(), tri = solidsOnGrid({ nx, nz, cell: CELL, H0, H, blk }, { step: 0.5, head: 2.0 }), lods = new Map();
  for (const top of solids) { const L = []; top.traverse((o) => { if (!o.isMesh || !o.geometry?.attributes.position || o.userData.noCollide) return; for (let p = o; p && p !== root; p = p.parent) if (p.parent?.isLOD ? levelOf(p.parent, lods) !== p : false) return;   // (a part hidden because one is far off stops one all the same)
      L.push(o); });
    for (const o of L) for (const [P, n, at] of pieces(o, inv)) { for (let t = 0; t < n; t++) { tri(P, at(t * 3), at(t * 3 + 1), at(t * 3 + 2)); if ((t & 511) === 511 && late()) { yield; t0 = performance.now(); } } if (late()) { yield; t0 = performance.now(); } } }
  for (const [x, z, r] of posts) { const u = (x - BOX[0]) / CELL, w = (z - BOX[1]) / CELL, k = r / CELL; for (let j = Math.max(0, Math.floor(w - k)); j <= Math.min(nz - 1, w + k); j++) for (let i = Math.max(0, Math.floor(u - k)); i <= Math.min(nx - 1, u + k); i++) if (Math.hypot(i + 0.5 - u, j + 0.5 - w) <= k + 0.5) blk[j * nx + i] = 1; }
  const cell = (x, z) => { const i = Math.floor((x - BOX[0]) / CELL), j = Math.floor((z - BOX[1]) / CELL); return i < 0 || j < 0 || i >= nx || j >= nz ? -1 : j * nx + i; };
  return { height: (x, z) => { const q = cell(x, z); return q < 0 ? NaN : H[q]; }, blocked: (x, z) => { const q = cell(x, z); return q >= 0 && blk[q] === 1; } };
}
