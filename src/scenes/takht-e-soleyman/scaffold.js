// The steel scaffold that props the west iwan's north pier: galvanized tubes, pale silver-grey, in 1.6 m bays and 1.9 m
// lifts, five rows deep, standing 17 m high at the pier's front and stepping down over 20 m toward the lake, long raking
// braces run from the ground to the pier's shoulder; a lighter rig climbs the pier's inner face.
import { BoxGeometry, CylinderGeometry, Group, InstancedMesh, MeshStandardMaterial, Object3D, Vector3 } from 'three';
import { hazeFrag, U } from './shade.js';
import { uv } from './geo.js';

export const meta = { id: 'takht-e-soleyman/scaffold', name: { fa: 'داربست فولادی ایوان', en: 'Steel scaffold of the iwan' }, kind: 'prop', place: 'takht-e-soleyman', made: 'code',
  size: { w: 30, d: 18, h: 19 }, sources: ['places/takht-e-soleyman/NOTES.md#scaffold'], budget: { tris: 30000 } };

const Y = 1.25;
export function build() {
  const T = [], tube = (a, b, r = 0.03) => T.push([...a, ...b, r]);
  const u0 = -46.9, bay = 1.65, lift = 1.9, NB = 12, rows = [33.2, 34.6, 36.0, 37.4, 38.8];
  // the height the lifts reach at bay i: the tower at the pier, a step, a long shelf, the low end
  const lifts = (i) => i <= 3 ? 9 : i <= 4 ? 7 : i <= 8 ? 6 : i <= 10 ? 3 : 2;
  for (let i = 0; i <= NB; i++) for (const v of rows) {
    const n = Math.max(lifts(i), i ? 0 : 9), u = u0 + i * bay, H = n * lift + 0.35 + ((i * 7 + rows.indexOf(v) * 3) % 5) * 0.28;
    tube([u, 0, v], [u, H, v], 0.034);
    for (let k = 1; k <= n; k++) { const y = k * lift; if (v !== rows[4]) tube([u, y, v], [u, y, v + 1.4]); if (i < NB && k <= lifts(i + 1)) tube([u - 0.15, y + 0.06, v], [u + bay + 0.15, y + 0.06, v]); }
  }
  // cross braces: every other bay on the outer rows, both ways
  for (const v of [rows[0], rows[2], rows[4]]) for (let i = 0; i < NB; i++) for (let k = 0; k < lifts(i + 1); k++) if ((i + k + (v === rows[2] ? 1 : 0)) % 2 === 0) { const u = u0 + i * bay, f = (k & 1) ? 1 : 0; tube([u + f * bay, k * lift, v], [u + (1 - f) * bay, (k + 1) * lift, v]); }
  // the raking braces, from the ground up to the shoulder
  for (const v of rows) for (const [d, h, a] of [[19.6, 11.6, 6.4], [21, 9.2, 9.5], [15, 16.4, 1.6], [17.5, 15.0, 1.6], [12.5, 16.9, 3.2]]) tube([u0 + d + 1.2, 0.1, v + 0.05], [u0 + a, h, v + 0.05], 0.036);
  // the light rig on the inner face, and the one at the foot of the breach
  for (let i = 0; i <= 5; i++) for (const v of [38.9, 40.0]) { const u = -55.6 + i * 1.6, n = i < 2 ? 4 : 5; tube([u, 0, v], [u, n * lift + 0.5, v]); for (let k = 1; k <= n; k++) { if (i < 5) tube([u, k * lift, v], [u + 1.6, k * lift, v], 0.026); if (v < 39.5) tube([u, k * lift, v], [u, k * lift, v + 1.1], 0.026); } }
  for (let i = 0; i < 6; i++) tube([-55.6 + i * 1.6, 0, 43.6], [-55.6 + i * 1.6, 4.6, 40.0]);
  const mat = new MeshStandardMaterial({ color: 0xc4c8ca, roughness: 0.42, metalness: 0.35 }), wood = new MeshStandardMaterial({ color: 0x8d8272, roughness: 0.9 });
  for (const k of [mat, wood]) k.onBeforeCompile = (sh) => { sh.uniforms.uHazeK = U.uHazeK; sh.fragmentShader = hazeFrag(sh.fragmentShader); };
  const im = new InstancedMesh(new CylinderGeometry(1, 1, 1, 5, 1, true), mat, T.length), o = new Object3D(), A = new Vector3(), C = new Vector3(), up = new Vector3(0, 1, 0);
  T.forEach(([a, b, c, d, e, f, r], i) => { const p = uv(a, c), q = uv(d, f); A.set(p[0], Y + b, p[1]); C.set(q[0], Y + e, q[1]); o.position.copy(A).add(C).multiplyScalar(0.5); C.sub(A); const L = C.length(); o.quaternion.setFromUnitVectors(up, C.normalize()); o.scale.set(r, L, r); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  // a few plank decks
  const P = [[0, 3, 4], [0, 6, 4], [0, 8, 3], [4, 5, 4], [5, 2, 3]], dk = new InstancedMesh(new BoxGeometry(1, 0.05, 1), wood, P.length);
  P.forEach(([i, k, n], j) => { const [x, z] = uv(u0 + (i + n / 2) * bay, 35.3); o.position.set(x, Y + k * lift + 0.12, z); o.rotation.set(0, 14.7 * Math.PI / 180, 0); o.scale.set(n * bay, 1, 1.3); o.updateMatrix(); dk.setMatrixAt(j, o.matrix); });
  im.name = 'scaffold'; im.castShadow = dk.castShadow = true;
  const g = new Group(); g.add(im, dk); return g;
}
