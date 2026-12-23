// Loose stones: heaps in the pool, along the foot of the walls and on the earth floor of the big cave.
import { InstancedMesh, IcosahedronGeometry, Matrix4, Quaternion, Euler, Vector3, MeshLambertMaterial, Color } from 'three';
import { patch, shared } from './light.js';
import { TRI_GLSL } from './rock-material.js';
import { groundY, mouthUV, bigCave, caveFloor, inPoly, padY } from './field.js';
import { MOUTH, POOL } from './site.js';
import { vn3 } from './noise.js';
export const meta = {
  id: 'tang-e-tikab/rocks', name: { fa: 'سنگ‌های پراکنده', en: 'Loose stones' }, kind: 'prop', place: 'tang-e-tikab', made: 'code',
  size: { w: 180, d: 180, h: 40 }, sources: ['places/tang-e-tikab/NOTES.md#rock'], budget: { tris: 60000 },
};
export function build(ctx) {
  shared(ctx); const r = ctx.rng(71), L = [], geo = new IcosahedronGeometry(1, 1), P = geo.attributes.position;
  for (let i = 0; i < P.count; i++) { const v = new Vector3().fromBufferAttribute(P, i), m = Math.max(Math.abs(v.x + 0.2 * v.y), Math.abs(v.y * 1.05), Math.abs(v.z - 0.25 * v.x)), k = (0.62 + 0.38 / (m * 1.25)) * (1 + 0.3 * vn3(v.x * 2, v.y * 2, v.z * 2)); P.setXYZ(i, v.x * k, v.y * k * 0.72, v.z * k); } geo.computeVertexNormals();
  const add = (x, y, z, s) => L.push([x, y, z, s]);
  for (let i = 0; i < 330; i++) { const u = -13 + r() * 25, q = 1 + r() * r() * 40, x = MOUTH.c[0] + u * MOUTH.u[0] + q * MOUTH.n[0], z = MOUTH.c[2] + u * MOUTH.u[1] + q * MOUTH.n[1], y = caveFloor(u, q, x, z); if (Math.hypot(x - 31, z + 51.5) < 9 || bigCave(x, y + 0.5, z) < 0.1) continue; add(x, y, z, 0.025 + 0.2 * r() ** 6); }
  for (let i = 0; i < 260; i++) { const x = -20 + r() * 90, z = -50 + r() * 45, y = groundY(x, z); if (padY(x, z) !== undefined || y > 47 || y < 30 || Math.hypot(x - 31, z + 51.5) < 9) continue; add(x, y, z, 0.025 + 0.22 * r() ** 7); }
  for (const [a, d] of [[0.49, 5.3], [2.6, 6.4], [-1.43, 6.5]]) for (let i = 0; i < 12; i++) add(POOL.x + Math.cos(a) * d + (r() - 0.5) * 1.8, POOL.y + 0.1 + r() * 0.25, POOL.z + Math.sin(a) * d + (r() - 0.5) * 1.6, 0.25 + r() * 0.3);
  const mat = patch(new MeshLambertMaterial({ color: 0xffffff, flatShading: true }), { key: 'stones', fine: true, head: `${TRI_GLSL} vec4 gD;`, color: '{ vec3 n = vec3(0.3, 0.6, 0.3); float a; gD = tri(vWP, n / 1.2, 0.9, a); diffuseColor.rgb *= mix(vec3(0.38, 0.31, 0.22), vec3(0.58, 0.51, 0.40), a) * mix(0.6, 1.1, gD.w); }', normal: '{ vec3 g = gD.xyz * 1.6; wn = normalize(wn - (g - wn * dot(g, wn))); normal = normalize((viewMatrix * vec4(wn, 0.0)).xyz); }' });
  const m = new InstancedMesh(geo, mat, L.length), M = new Matrix4(), Q = new Quaternion(), E = new Euler(), S = new Vector3(), T = new Vector3(), C = new Color();
  L.forEach(([x, y, z, s], i) => { E.set(r() * 0.5, r() * 6.28, r() * 0.5); M.compose(T.set(x, y + s * 0.25, z), Q.setFromEuler(E), S.set(s * (0.8 + r() * 0.5), s * (0.6 + r() * 0.4), s)); m.setMatrixAt(i, M); const [u, q] = mouthUV(x, z), dark = q > 3 && Math.abs(u) < 14 ? Math.max(0.1, 0.8 - q * 0.035) : 1; m.setColorAt(i, C.setScalar(dark * (0.85 + r() * 0.25))); });
  m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); return m;
}
