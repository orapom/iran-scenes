// The ruined enclosure on the hill above the gorge: banks of fallen dry stone along the crooked outlines that the satellite picture shows, an outer ring of
// about 116 by 86 m, a smaller one inside it. No photograph from the ground was found and no source describes it: that the walls stand 1 to 1.5 m high and lie
// as rubble banks is inference from the 2 m wide pale lines and the narrow shade beside them; no gate, tower or room is invented (NOTES.md "Ruined enclosure").
import { Group, Mesh, InstancedMesh, BufferGeometry, BufferAttribute, Matrix4, Quaternion, Euler, Vector3, Color } from 'three';
import { RUIN } from './up-field.js';
import { groundY, onLine } from './field.js';
import { build as rockMaterial } from './rock-material.js';
import { blockShape } from './fallen-block.js';
import { vn3, h01, smooth } from './noise.js';
export const meta = {
  id: 'tang-e-tikab/ruin', name: { fa: 'محوطهٔ ویران روی تپه', en: 'Ruined enclosure on the hill' }, kind: 'building', place: 'tang-e-tikab', made: 'code',
  size: { w: 131, d: 87, h: 9 }, sources: ['places/tang-e-tikab/NOTES.md#ruined-enclosure', 'places/tang-e-tikab/research.md#5-the-hilltop-ruin-and-the-parks-year'], budget: { tris: 330000 },
};
// [line, height, half width]
export const BANKS = [[RUIN.outer, 1.45, 1.25], [RUIN.inner, 1.15, 1.1], [RUIN.innerE, 1.1, 1.05], [RUIN.cross, 0.5, 0.8], [RUIN.annex, 0.6, 0.8]];
const o = {}, crest = (H, x, z) => H * (0.34 + 0.66 * smooth(-0.62, 0.15, vn3(x * 0.17, 3, z * 0.17))) * (0.9 + 0.2 * vn3(x * 0.8, 4, z * 0.8)), shape = (t) => (t < 0.32 ? 1 : 1 - smooth(0.32, 1.25, t) * 1.02);
// how high the banks stand over the ground here
export function ruinTop(x, z) { if (x < 330 || z < 70 || z > 163) return 0; let h = 0; for (const [L, H, W] of BANKS) { onLine(L, x, z, o); const t = Math.abs(o.d) / W; if (t < 1.25) h = Math.max(h, crest(H, o.px, o.pz) * shape(t)); } return h; }
// one stone: few flat faces, as it broke
const broken = (k) => { const g = blockShape(k, k < 2 ? 1 : 0).toNonIndexed(); g.computeVertexNormals(); return g; };
export function build(ctx) {
  const g = new Group(), mat = rockMaterial(ctx), T = [-1.3, -0.95, -0.62, -0.34, 0, 0.34, 0.62, 0.95, 1.3], stones = []; let n = 0; const R = () => h01(n++, 33, 3);
  for (const [L, H, W] of BANKS) {
    const P = [], S = [], U = [], I = []; let row = 0; for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.round(l / 0.42), dir = (j) => { const p = L[Math.max(0, j - 1)], q = L[Math.min(L.length - 1, j + 1)], k = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / k, (q[1] - p[1]) / k]; }, A = dir(i), B = dir(i + 1);
      for (let k = 0; k < m + (i === L.length - 2 ? 1 : 0); k++) { const t = k / m, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, nx = -(A[1] + (B[1] - A[1]) * t), nz = A[0] + (B[0] - A[0]) * t, c = crest(H, x, z);
        T.forEach((e, j) => { const j1 = 0.16 * vn3(x * 2.3 + j * 5, 1, z * 2.3), X = x + nx * (e * W + j1), Z = z + nz * (e * W + j1), h = c * shape(Math.abs(e)); P.push(X, groundY(X, Z) + h + (Math.abs(e) > 1.2 ? -0.25 : (h > 0.1 ? 0.13 : 0.05) * vn3(X * 3.1, 7, Z * 3.1)), Z); S.push(0.95 - 0.25 * smooth(0.5, 1.1, Math.abs(e)), 1 - 0.55 * smooth(0.6, 1.2, Math.abs(e))); U.push(0); if (row && j) { const q = P.length / 3 - 1, d = q - 1, u = q - T.length, v = u - 1; I.push(d, q, v, q, u, v); } }); row++;
        for (let q = 0; q < 9; q++) if (R() < 0.8) { const e = (R() * 2 - 1) * (R() < 0.85 ? 0.95 : 1.9), r = 0.09 + 0.20 * R() ** 1.8, X = x + nx * e * W, Z = z + nz * e * W; stones.push([X, groundY(X, Z) + c * shape(Math.min(1.24, Math.abs(e))) - r * 0.12, Z, r, R() * 6.28, (R() - 0.5) * 0.9, R()]); } } }
    const G = new BufferGeometry(); G.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); G.setAttribute('aSky', new BufferAttribute(new Float32Array(S), 2)); G.setAttribute('aUp', new BufferAttribute(new Float32Array(U), 1)); G.setIndex(I); G.computeVertexNormals(); if (G.attributes.normal.getY(4) < 0) { I.reverse(); G.setIndex(I); G.computeVertexNormals(); } const w = new Mesh(G, mat); w.castShadow = w.receiveShadow = true; g.add(w);
  }
  const M = new Matrix4(), Q = new Quaternion(), E = new Euler(), V = new Vector3(), W = new Vector3(), C = new Color(); for (let k = 0; k < 6; k++) { const l = stones.filter((q, i) => (q[3] > 0.19 ? i % 2 === k : k > 1 && i % 4 === k - 2)), m = new InstancedMesh(broken(k), mat, l.length); l.forEach((q, i) => { E.set(q[5], q[4], q[5] * 0.7); M.compose(V.set(q[0], q[1], q[2]), Q.setFromEuler(E), W.set(q[3] * 1.3, q[3] * 0.62, q[3])); m.setMatrixAt(i, M); const t = 0.72 + 0.4 * q[6]; m.setColorAt(i, C.setRGB(t, t * 0.985, t * 0.94)); }); m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); m.userData.noCollide = true; g.add(m); }
  return g;
}
