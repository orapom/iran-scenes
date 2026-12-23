// The hearth found in nearly every house: a square rim of mud with a round fire bowl (paper S plans; photo c2016-16).
import { InstancedMesh, LatheGeometry, Object3D, Vector2 } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { BufferGeometry, Float32BufferAttribute } from 'three';
import { skin, build as material } from '../land/material.js';
export const meta = { id: 'shahr-e-sukhteh/hearth', name: { fa: 'اجاق', en: 'Hearth' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 0.8, d: 0.8, h: 0.16 }, sources: ['src/scenes/shahr-e-sukhteh/PLAN.md#hearths'], budget: { tris: 700 } };
export function hearthGeometry() {
  const K = 24, ring = [], P = [], I = [], sq = (a) => { const c = Math.cos(a), s = Math.sin(a), k = 1 / Math.pow(Math.abs(c) ** 7 + Math.abs(s) ** 7, 1 / 7); return [c * k, s * k]; };
  for (const [r, y, q] of [[0.42, -0.12, 1], [0.4, 0.1, 1], [0.37, 0.145, 1], [0.27, 0.15, 0.4], [0.235, 0.12, 0]]) ring.push([r, y, q]);
  for (const [r, y, q] of ring) for (let i = 0; i <= K; i++) { const a = i / K * 6.2832, s = sq(a); P.push((s[0] * q + Math.cos(a) * (1 - q)) * r, y, (s[1] * q + Math.sin(a) * (1 - q)) * r); }
  for (let j = 0; j < ring.length - 1; j++) for (let i = 0; i < K; i++) { const a = j * (K + 1) + i, b = a + K + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); skin(g, 1);
  const bowl = new LatheGeometry([new Vector2(0.001, 0.015), new Vector2(0.12, 0.022), new Vector2(0.2, 0.06), new Vector2(0.236, 0.12)], K); bowl.computeVertexNormals(); skin(bowl, 0, 0, 1, 0.45);
  return mergeGeometries([g, bowl]);
}
export function hearths(plans, G, mat) {
  const L = plans.flatMap((p) => p.hearths.map((h) => [h[0], h[1], p.hearthSize])), m = new InstancedMesh(hearthGeometry(), mat, L.length), o = new Object3D();
  L.forEach(([x, z, size], i) => { o.position.set(x, G.height(x, z) - 0.03, z); o.rotation.y = 0.12 + Math.sin(i * 7) * 0.2; o.scale.setScalar(size ? size / 0.8 : 0.9 + (i % 3) * 0.12); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
  m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.name = 'hearths'; return m;
}
export function build(ctx) { const m = new InstancedMesh(hearthGeometry(), material(ctx), 1); m.setMatrixAt(0, new Object3D().matrix); return m; }
