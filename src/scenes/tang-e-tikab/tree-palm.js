// The date palms of Salman Park's promenade: a thick trunk set with the stubs of cut leaves, and an open crown of long arching feathers
// (salman-park-of-kazerun-1.jpg, -2.jpg, -3.jpg, -7.jpg, -8.jpg, salman-park-1.jpg, salman-park-2.jpg).
import { Group, InstancedMesh, Mesh, BufferGeometry, Float32BufferAttribute, MeshLambertMaterial, DoubleSide, Matrix4, Quaternion, Vector3 } from 'three';
import { patch, shared } from './light.js';
import { rng } from '../../tex.js';
export const meta = {
  id: 'tang-e-tikab/tree-palm', name: { fa: 'نخل خرما', en: 'Date palm, Phoenix dactylifera' }, kind: 'tree', place: 'tang-e-tikab', made: 'code',
  size: { w: 6.2, d: 6.2, h: 6.4 }, sources: ['places/tang-e-tikab/NOTES.md#salman-park'], budget: { tris: 9000 },
};
function geometry(seed, lod) {
  const r = rng(seed), p = [], n = [], c = [], w = [], H = 3.3 + 0.7 * r(), tri = (A, B, C, N, col, s) => { for (const q of [A, B, C]) { p.push(...q); n.push(...N); c.push(...col); w.push(s); } }, R = (a, b) => a + r() * (b - a);
  const nrm = (v) => { const l = Math.hypot(...v) || 1; return v.map((q) => q / l); };
  // trunk
  const M = lod ? 7 : 11, rad = (h) => 0.24 + 0.05 * Math.exp(-h * 3) + 0.03 * Math.sin(h * 1.1); for (let i = 0; i < 6; i++) for (let j = 0; j < M; j++) { const h0 = -0.2 + (H + 0.2) * i / 6, h1 = -0.2 + (H + 0.2) * (i + 1) / 6, a = j / M * 6.2832, b = (j + 1) / M * 6.2832, P = (t, h) => [Math.cos(t) * rad(h), h, Math.sin(t) * rad(h)], N = nrm([Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)]), col = [0.17, 0.12, 0.08]; tri(P(a, h0), P(a, h1), P(b, h1), N, col, 0); tri(P(a, h0), P(b, h1), P(b, h0), N, col, 0); }
  // stubs in spirals: each a wedge standing off the trunk, pale where it was cut
  const S = lod ? 46 : 150; for (let i = 0; i < S; i++) { const h = 0.12 + (H - 0.05) * i / S, a = i * 2.39996, R0 = rad(h), W = lod ? 0.15 : 0.085, L = 0.16 + 0.05 * r() + 0.1 * (h / H) ** 6, u = [Math.cos(a), 0, Math.sin(a)], v = [-u[2], 0, u[0]], at = (o, s, y) => [u[0] * o + v[0] * s, h + y, u[2] * o + v[2] * s], A = at(R0 * 0.9, -W, -0.1), B = at(R0 * 0.9, W, -0.1), C = at(R0 + L * 0.6, W * 0.55, L), D = at(R0 + L * 0.6, -W * 0.55, L), E = at(R0 * 0.95, -W * 0.8, L * 1.05), F = at(R0 * 0.95, W * 0.8, L * 1.05), k = R(0.8, 1.25), cb = [0.33 * k, 0.235 * k, 0.14 * k], N = nrm([u[0], -0.3, u[2]]); tri(A, B, C, N, cb, 0); tri(A, C, D, N, cb, 0); const ct = [0.52 * k, 0.40 * k, 0.25 * k]; tri(D, C, F, [0, 1, 0], ct, 0); tri(D, F, E, [0, 1, 0], ct, 0); }
  // feathers: a rib that rises and arches over, with narrow leaflets on both sides in a shallow V
  const N = lod ? 24 : 38; for (let i = 0; i < N; i++) {
    const age = i / N, a = i * 2.39996 + R(-0.2, 0.2), el = 1.42 - 1.35 * age + R(-0.1, 0.1), L = R(2.5, 3.1) * (0.82 + 0.3 * Math.sin(Math.min(1, age * 1.4 + 0.2) * 3.1)), Q = lod ? 7 : 19, dry = age > 0.94; let q = [Math.cos(a) * 0.12, H + 0.1, Math.sin(a) * 0.12], e = el; const P = [q], step = L / Q, dir = [Math.cos(a), Math.sin(a)];
    for (let j = 0; j < Q; j++) { e -= (0.95 + 0.7 * age) / Q * (0.45 + 1.3 * j / Q); q = [q[0] + dir[0] * Math.cos(e) * step, q[1] + Math.sin(e) * step, q[2] + dir[1] * Math.cos(e) * step]; P.push(q); }
    const side = [-dir[1], 0, dir[0]], tw = R(-0.35, 0.35), g = R(0.85, 1.15), leafC = dry ? [0.36 * g, 0.29 * g, 0.15 * g] : [0.155 * g, 0.215 * g, 0.075 * g], rib = [0.36 * g, 0.34 * g, 0.16 * g];
    for (let j = 0; j < Q; j++) { const A = P[j], B = P[j + 1], t = (j + 0.5) / Q, d = nrm([B[0] - A[0], B[1] - A[1], B[2] - A[2]]), up = nrm([side[1] * d[2] - side[2] * d[1], side[2] * d[0] - side[0] * d[2], side[0] * d[1] - side[1] * d[0]]), U = up[1] < 0 ? up.map((x) => -x) : up, sw = 0.25 + 1.1 * t * t, rw = 0.03 * (1 - t * 0.8) + 0.004;
      { const s0 = side.map((x) => x * rw), a1 = A.map((x, m) => x - s0[m]), a2 = A.map((x, m) => x + s0[m]), b1 = B.map((x, m) => x - s0[m]), b2 = B.map((x, m) => x + s0[m]); tri(a1, a2, b2, U, rib, sw); tri(a1, b2, b1, U, rib, sw); }
      if (t < 0.1) continue; const l0 = 0.52 * Math.sin(Math.min(1, t * 1.15 + 0.14) * 3.0) ** 0.6 + 0.05; for (const sg of [-1, 1]) for (let m = 0; m < (lod ? 1 : 2); m++) { const f = (m + 0.5) / (lod ? 1 : 2), O = A.map((x, z) => x + (B[z] - x) * f), l = l0 * R(0.85, 1.12), wd = lod ? step * 0.36 : 0.026, V = nrm([side[0] * sg * 0.82 + d[0] * 0.62 + U[0] * (0.32 + tw * sg) , d[1] * 0.62 + U[1] * (0.32 + tw * sg) - 0.12, side[2] * sg * 0.82 + d[2] * 0.62 + U[2] * (0.32 + tw * sg)]), E = [O[0] + V[0] * l, O[1] + V[1] * l - 0.08 * l, O[2] + V[2] * l], a1 = O.map((x, z) => x - d[z] * wd), a2 = O.map((x, z) => x + d[z] * wd), NN = nrm([U[0] - side[0] * sg * 0.35, U[1] + 0.2, U[2] - side[2] * sg * 0.35]), v = R(0.8, 1.25), cc = leafC.map((x) => x * v); tri(a1, a2, E, NN, cc, sw); } }
  }
  const G = new BufferGeometry(); for (const [k, A, s] of [['position', p, 3], ['normal', n, 3], ['color', c, 3], ['aSway', w, 1]]) G.setAttribute(k, new Float32BufferAttribute(A, s)); return G;
}
const material = (ctx) => { shared(ctx); return patch(new MeshLambertMaterial({ color: 0xffffff, vertexColors: true, side: DoubleSide }), { key: 'palm', vHead: 'attribute float aSway; uniform float uTime, uWind;', vert: 'transformed.xz += aSway * uWind * 0.05 * vec2(sin(uTime * 1.2 + position.x * 2.0), cos(uTime * 1.0 + position.z * 2.0)); transformed.y += aSway * uWind * 0.025 * sin(uTime * 1.7 + position.x * 3.0 + position.z);' }); };
export function palms(ctx, L) {   // L: [x, y, z, scale]
  const g = new Group(), mat = material(ctx), M = new Matrix4(), Q = new Quaternion(), U = new Vector3(0, 1, 0), sets = [0, 1].map((v) => [0, 1].map((l) => { const m = new InstancedMesh(geometry(31 + v * 8, l), mat, L.length); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); return m; })), last = new Vector3(1e9, 0, 0);
  g.userData.update = (t, dt, cam) => { if (last.distanceTo(cam.position) < 2) return; last.copy(cam.position); const n = [[0, 0], [0, 0]]; L.forEach(([x, y, z, s], i) => { const v = i * 7 % 5 < 2 ? 1 : 0, l = Math.hypot(x - last.x, y - last.y, z - last.z) > 34 ? 1 : 0; sets[v][l].setMatrixAt(n[v][l]++, M.compose(new Vector3(x, y, z), Q.setFromAxisAngle(U, i * 2.1), new Vector3(s, s, s))); }); sets.forEach((S, v) => S.forEach((m, l) => { m.count = n[v][l]; m.visible = n[v][l] > 0; m.instanceMatrix.needsUpdate = true; })); };
  g.userData.update(0, 0, { position: ctx.standalone ? new Vector3(...L[0]) : last.clone().setX(9e5) }); return g;
}
export const build = (ctx) => { const m = new Mesh(geometry(31, 0), material(ctx)); m.castShadow = true; return m; };
