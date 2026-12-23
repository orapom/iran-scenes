// The high-voltage line that stands along the horizon in the photos (c2016-02, -04, -14): lattice towers at their
// OpenStreetMap places, three wires a side.
import { BufferGeometry, Float32BufferAttribute, Group, InstancedMesh, LineBasicMaterial, LineSegments, MeshLambertMaterial, Object3D, BoxGeometry } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { WAYS } from '../plan/ways.js';
export const meta = { id: 'shahr-e-sukhteh/pylon', name: { fa: 'دکل برق', en: 'Pylon' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 12, d: 6, h: 32 }, sources: ['src/scenes/shahr-e-sukhteh/PLAN.md#today'], budget: { tris: 2000 } };
function pylon() {
  const L = [], bar = (a, b, w) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), g = new BoxGeometry(w, l, w), o = new Object3D(); o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); o.up.set(0, 0, 1); const q = o.quaternion.clone(); q.setFromUnitVectors(o.up.clone().set(0, 1, 0), o.up.clone().set(d[0] / l, d[1] / l, d[2] / l)); o.quaternion.copy(q); o.updateMatrix(); g.applyMatrix4(o.matrix); L.push(g); };
  const w = (y) => 2.9 * (1 - y / 32) + 0.45, S = [[1, 1], [1, -1], [-1, -1], [-1, 1]], lv = [0, 6, 11, 15, 18.5, 21.5, 24.5, 28, 32];
  for (let i = 1; i < lv.length; i++) { const a = w(lv[i - 1]), b = w(lv[i]); S.forEach(([x, z], k) => { const [u, v] = S[(k + 1) % 4]; bar([x * a, lv[i - 1], z * a], [x * b, lv[i], z * b], 0.17); bar([x * a, lv[i - 1], z * a], [u * b, lv[i], v * b], 0.09); bar([x * b, lv[i], z * b], [u * b, lv[i], v * b], 0.09); }); }
  for (const [y, r] of [[21.5, 5.2], [25, 6], [28.5, 4.6]]) for (const s of [-1, 1]) { bar([0, y, 0.4], [s * r, y + 0.4, 0], 0.13); bar([0, y + 1.6, 0], [s * r, y + 0.4, 0], 0.1); bar([s * r, y + 0.4, 0], [s * r, y - 1.4, 0], 0.12); }
  return mergeGeometries(L);
}
export function powerLine(height) {
  const G = new Group(), T = WAYS.pylons.map((p) => [...p, height(p[0], p[1])]), m = new InstancedMesh(pylon(), new MeshLambertMaterial({ color: '#77777a' }), T.length), o = new Object3D(), P = []; G.name = 'power-line'; const yaw = [];
  T.forEach((t, i) => { let n = null, d = 700; T.forEach((q, k) => { if (k !== i) { const e = Math.hypot(q[0] - t[0], q[1] - t[1]); if (e < d) { d = e; n = q; } } }); const a = n ? Math.atan2(n[0] - t[0], n[1] - t[1]) : 0; yaw.push(a); o.position.set(t[0], t[2] - 0.3, t[1]); o.rotation.y = a; o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
  T.forEach((a, i) => T.forEach((b, k) => { const D = Math.hypot(a[0] - b[0], a[1] - b[1]); if (k <= i || D > 480) return; const s = Math.sin(Math.atan2(b[0] - a[0], b[1] - a[1])), c = Math.cos(Math.atan2(b[0] - a[0], b[1] - a[1])); for (const [y, r] of [[20.5, 5.2], [24, 6], [27.5, 4.6], [32, 0]]) for (const e of r ? [-1, 1] : [0]) for (let q = 0; q < 8; q++) for (const t of [q / 8, (q + 1) / 8]) P.push(a[0] + (b[0] - a[0]) * t + c * r * e, a[2] + (b[2] - a[2]) * t + y - 4 * 9 * t * (1 - t), a[1] + (b[1] - a[1]) * t - s * r * e); }));
  const l = new BufferGeometry(); l.setAttribute('position', new Float32BufferAttribute(P, 3)); const w = new LineSegments(l, new LineBasicMaterial({ color: '#6b6d72', transparent: true, opacity: 0.4 })); m.frustumCulled = w.frustumCulled = false; G.add(m, w); return G;
}
export function build() { const m = new InstancedMesh(pylon(), new MeshLambertMaterial({ color: '#77777a' }), 1); m.setMatrixAt(0, new Object3D().matrix); return m; }
