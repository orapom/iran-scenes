// The complete city's garden trees: a rounded fruit tree (pomegranate, orange) and a cypress, each in one mesh with its
// trunk, for near (leafy, 4000-8000 triangles) and far (~110-140). Leaf shading and wind as the landscape's trees.
import { BufferGeometry, CylinderGeometry, Float32BufferAttribute, Group, Mesh, InstancedMesh, Object3D, Color, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { crownGeo } from '../landscape.js';
import { rng } from './plan.js';
import { palmGeo } from './palm.js';
export const meta = {
  id: 'bishapur/garden-trees', name: { fa: 'درختان باغ‌های شهر', en: 'Garden trees' },
  kind: 'tree', place: 'bishapur', made: 'code',
  size: { w: 5.5, d: 2.6, h: 4.6 }, sources: ['places/bishapur/NOTES.md#the-complete-city'], budget: { tris: 16000 },
};
const tint = (g, r, k, b) => { const n = g.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { c[i * 3] = r; c[i * 3 + 1] = k; c[i * 3 + 2] = b; } g.setAttribute('color', new Float32BufferAttribute(c, 3)); return g; };
let SET = null;
// unit trees: 1 high, crown radius 1 (scaled to each tree). [fruit near, fruit far, cypress near, cypress far, date palm near, far]
export function treeSet() {
  if (SET) return SET;
  const trunk = (r, h) => { let g = new CylinderGeometry(r * 0.7, r, h, 5, 1); g.translate(0, h / 2, 0); g.deleteAttribute('uv'); g = g.toNonIndexed(); return tint(g, 1.9, 1.15, 1.7); };
  // loose leaves standing out of the crown, so its edge is not a smooth ball's (both faces: the leaf material shows one)
  const leaves = (n) => { const R = rng(5), P = [], N = [], C = []; for (let i = 0; i < n; i++) { const a = R() * 6.283, h = R() * 2 - 1, q = Math.sqrt(1 - h * h), n0 = [q * Math.cos(a), h, q * Math.sin(a)], r = 0.86 + Math.pow(R(), 1.6) * 0.32, c = [n0[0] * r, 0.66 + h * 0.33 * r, n0[2] * r], s = 0.034 + R() * 0.036, t = [R() - 0.5, (R() - 0.5) * 0.5, R() - 0.5], w = [R() - 0.5, (R() - 0.5) * 0.5, R() - 0.5], at = (x, y) => c.map((v, k) => v + (t[k] * x + w[k] * y) * s * 1.7), p = [at(-1, 0), at(0, -0.45), at(1, 0), at(0, 0.45)], k = 0.75 + R() * 0.6; for (const f of [0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2]) { P.push(...p[f]); N.push(...n0); C.push(k, k, k); } } const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); return g; };
  const fruit = (n, det) => { const g = crownGeo(rng(77), n, 0.62, 0.5, 0.85, det); g.scale(0.82, 0.36, 0.82); g.translate(0, 0.64, 0); return mergeGeometries([g, trunk(0.055, 0.6), ...(det > 1 ? [leaves(1900)] : [])]); };
  // a cypress: a slim spire, a little bent, its edge torn by the sprays of foliage; lighter sprays, dark gaps between
  const cyp = (seg, rings, tufts) => {
    const R = rng(31 + seg), P = [], C = [], I = [], bend = (y) => [0.3 * y * y - 0.08 * Math.sin(y * 7), 0.09 * Math.sin(y * 4.2)];
    for (let j = 0; j <= rings; j++) for (let i = 0; i < seg; i++) {
      const y = j / rings, prof = Math.pow(Math.sin(Math.PI * Math.min(1, 0.13 + 0.87 * Math.pow(y, 0.62))), 0.8) * 0.46 + 0.015, n = R(), a = (i + (j % 2) * 0.5 + (n - 0.5) * 0.5) / seg * 6.2832, r = prof * (0.55 + n * 0.8), [bx, bz] = bend(y), k = 0.5 + n * 1.2;
      P.push(Math.cos(a) * r + bx, 0.05 + y * 0.95 + (j && j < rings ? (R() - 0.5) * 1.1 / rings : 0), Math.sin(a) * r + bz); C.push(k * 1.12, k, k * 0.86);
      if (j < rings) { const p = j * seg + i, q = j * seg + (i + 1) % seg; j % 2 ? I.push(p, p + seg, q + seg, p, q + seg, q) : I.push(p, p + seg, q, q, p + seg, q + seg); }
    }
    let g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); g = g.toNonIndexed();
    const parts = [g, trunk(0.05, 0.12)];
    if (tufts) { const l = leaves(tufts), p = l.attributes.position; for (let i = 0; i < p.count; i++) { const y = Math.max(0.05, Math.min(0.99, (p.getY(i) - 0.28) / 0.76)), f = Math.pow(Math.sin(Math.PI * Math.min(1, 0.13 + 0.87 * Math.pow(y, 0.62))), 0.8) * 0.5 / Math.max(0.25, Math.sqrt(Math.max(0, 1 - (2 * y - 1) ** 2))), [bx, bz] = bend(y); p.setXYZ(i, p.getX(i) * f + bx, 0.05 + y * 0.95, p.getZ(i) * f + bz); } parts.push(l); }
    return mergeGeometries(parts);
  };
  return (SET = [fruit(7, 2), fruit(3, 0), cyp(12, 20, 900), cyp(7, 11, 0), palmGeo(true), palmGeo(false)]);
}
// the palms' fronds are drawn leaflet by leaflet: no torn edge and no leaf pattern over them
let PM = null; const palmMat = (mat) => (PM ||= mat.userData.whole?.() || mat);
const COL = [new Color(0.23, 0.29, 0.11), new Color(0.25, 0.31, 0.15), new Color(0.25, 0.3, 0.15)], O = new Object3D(), CL = new Color();
// list: [u, y, v, height, radius, kind] in the city's frame
export function plant(list, mat, near) {
  const G = new Group(), S = treeSet();
  for (const k of [0, 1, 2]) { const L = list.filter((t) => t[5] === k); if (!L.length) continue; const im = new InstancedMesh(S[k * 2 + (near ? 0 : 1)], k === 2 ? palmMat(mat) : mat, L.length); L.forEach(([u, y, v, h, r], i) => { const j = Math.abs(Math.sin(u * 12.9 + v * 78.2) * 43758.5) % 1, H = k === 1 ? h * 1.7 : h; O.position.set(u, y - 0.05, v); O.rotation.set(0, j * 6.28, 0); O.scale.set(r, H, r); O.updateMatrix(); im.setMatrixAt(i, O.matrix); im.setColorAt(i, CL.copy(COL[k]).multiplyScalar(0.8 + j * 0.55)); }); im.castShadow = true; im.receiveShadow = true; im.computeBoundingSphere(); im.userData.noCollide = true; G.add(im); }
  return G;
}
export function build(ctx = {}) { const m = ctx.mat || new MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }); return plant([[-1.4, 0, 0, 3.6, 1.5, 0], [1.6, 0, 0, 2.7, 1.3, 1]], m, true); }
