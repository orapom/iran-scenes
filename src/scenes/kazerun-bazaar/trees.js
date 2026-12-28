// Date palms (many in the 1850s, NOTES.md; still in the courts) and bitter oranges, instanced: full ones near, light ones far.
import { InstancedMesh, Matrix4, Quaternion, Vector3, Group, Color } from 'three';
import { Buf } from './geo.js';
import { mats } from './mats.js';
import { rng } from '../../tex.js';
import { broad, broadWood } from './broad-tree.js';
export const meta = {
  id: 'kazerun-bazaar/trees', name: { fa: 'نخل و نارنج', en: 'Date palm and bitter orange' }, kind: 'tree', place: 'kazerun-bazaar', made: 'code',
  size: { w: 7, d: 7, h: 11 }, sources: ['places/kazerun-bazaar/NOTES.md#what-the-writers-saw'], budget: { tris: 6000 },
};
export function palm(b, near, r = rng(2)) {
  const H = 8.2, n = near ? 34 : 18, T = near ? 26 : 5;
  b.lathe(0, -0.2, 0, Array.from({ length: T + 1 }, (_, i) => [0.24 - 0.05 * i / T + (near ? (i % 2) * 0.03 : 0) + (i > T - 2 ? 0.08 : 0), H * i / T]), near ? 10 : 6, { col: [0.2, 0.14, 0.09] });
  for (let i = 0; i < n; i++) {
    const a = i * 2.4, up = 1.25 - 1.75 * i / n, L = 2.9 + r() * 0.7, c = i > n * 0.86 ? [0.24, 0.18, 0.08] : [0.085 + r() * 0.03, 0.15 + r() * 0.04, 0.05], P = (s) => { const e = up - s * 1.25, k = L * s * (0.72 + 0.28 * Math.cos(e)); return [Math.cos(a) * k * Math.max(0.25, Math.cos(up * 0.75)), H + 0.05 + L * (Math.sin(up) * s - 0.62 * s * s), Math.sin(a) * k * Math.max(0.25, Math.cos(up * 0.75))]; };
    const m = near ? 13 : 4; let p = P(0);
    for (let j = 1; j <= m; j++) { const q = P(j / m), w = (near ? 0.62 : 0.4) * Math.sin(Math.min(1, 0.18 + j / m) * 2.9), sx = -Math.sin(a), sz = Math.cos(a); if (near) b.bar(p, q, 0.03, { col: [0.16, 0.17, 0.07] });
      for (const e of [-1, 1]) for (let k = 0; k < (near ? 2 : 1); k++) { const f = k * 0.5, A = [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f], wd = near ? 0.055 : 0.5, D = [(q[0] - p[0]) * wd * m / 5, (q[1] - p[1]) * wd * m / 5, (q[2] - p[2]) * wd * m / 5], tip = [A[0] + e * sx * w + (q[0] - p[0]) * 1.3, A[1] - 0.12 * w + (q[1] - p[1]) * 1.3 + 0.1, A[2] + e * sz * w + (q[2] - p[2]) * 1.3]; b.quad(A, [A[0] + D[0], A[1] + D[1], A[2] + D[2]], [tip[0] + D[0] * 0.3, tip[1], tip[2] + D[2] * 0.3], tip, { col: c }); } p = q; }
  }
}
export function orange(b, near, r = rng(3)) {
  b.lathe(0, -0.2, 0, [[0.13, 0], [0.1, 0.9], [0.09, 1.9]], 7, { col: [0.13, 0.1, 0.07] }); const n = near ? 2600 : 260, s = near ? 0.085 : 0.3, H = Array.from({ length: 26 }, () => { const a = r() * 6.283, e = Math.acos(1.7 * r() - 0.8), k = 0.55 + 0.6 * r(); return [Math.sin(e) * Math.cos(a) * k, 2.75 + Math.cos(e) * k * 0.95, Math.sin(e) * Math.sin(a) * k, 0.3 + 0.28 * r()]; });
  if (near) for (const h of H) { const k = 1.5 + 0.9 * r(), m = [h[0] * 0.45, k + (h[1] - k) * 0.62 + 0.1, h[2] * 0.45]; b.bar([0, k, 0], m, 0.04, { col: [0.12, 0.09, 0.06] }); b.bar(m, [h[0] * 0.95, h[1], h[2] * 0.95], 0.02, { col: [0.12, 0.09, 0.06] }); }
  for (let i = 0; i < n; i++) {   // small leaves in clumps at the ends of the twigs, gaps of sky between them
    const h = H[i % 26], a = r() * 6.283, e = Math.acos(2 * r() - 1), k = h[3] * (0.5 + 0.5 * r()), x = h[0] + Math.sin(e) * Math.cos(a) * k, y = h[1] + Math.cos(e) * k * 0.8, z = h[2] + Math.sin(e) * Math.sin(a) * k, u = r() * 6.283, v = r() * 1.5 - 0.9, c = (0.5 + 0.45 * (y - 1.5) / 2.4 + 0.25 * Math.cos(e)) * (0.75 + r() * 0.5), U = [Math.cos(u) * Math.cos(v) * s, Math.sin(v) * s, Math.sin(u) * Math.cos(v) * s], V = [-Math.sin(u) * s * 0.42, 0, Math.cos(u) * s * 0.42], fr = near && i % 90 === 0;
    b.quad([x - U[0], y - U[1], z - U[2]], [x + V[0], y + s * 0.12, z + V[2]], [x + U[0], y + U[1], z + U[2]], [x - V[0], y + s * 0.12, z - V[2]], { col: fr ? [0.8, 0.27, 0.02] : [0.05 * c, 0.115 * c, 0.03 * c] });
  }
}
// the orange trees on the kerbs of North Shohada Street: bushy, leafy from knee height up, wider than high, touching one another (com-north-shohada-street-of-kazerun-1)
export function kerb(b, near, r = rng(8)) {
  b.lathe(0, -0.2, 0, [[0.11, 0], [0.09, 0.7], [0.08, 1.4]], 7, { col: [0.13, 0.1, 0.07] }); const n = near ? 3800 : 260, s = near ? 0.088 : 0.33, H = Array.from({ length: 34 }, () => { const a = r() * 6.283, e = Math.acos(2 * r() - 1), k = 0.55 + 0.45 * Math.sqrt(r()); return [Math.sin(e) * Math.cos(a) * k * 1.35, 1.75 + Math.cos(e) * k * 1.15, Math.sin(e) * Math.sin(a) * k * 1.35, 0.36 + 0.24 * r()]; });
  for (const h of [[0, 1.05, 0, 0.42], [0.42, 1.4, 0.25, 0.34], [-0.42, 1.45, -0.2, 0.34], [0, 1.6, -0.4, 0.32]]) b.lathe(h[0], h[1], h[2], [[0.02, 0], [h[3] * 0.8, h[3] * 0.35], [h[3], h[3] * 0.8], [h[3] * 0.7, h[3] * 1.3], [0.02, h[3] * 1.6]], 7, { col: [0.012, 0.024, 0.008] });   // the dark inside
  for (let i = 0; i < n; i++) {
    const h = H[i % 34], a = r() * 6.283, e = Math.acos(2 * r() - 1), k = h[3] * (0.55 + 0.45 * r()), x = h[0] + Math.sin(e) * Math.cos(a) * k, y = Math.max(0.42, h[1] + Math.cos(e) * k), z = h[2] + Math.sin(e) * Math.sin(a) * k, u = r() * 6.283, v = r() * 1.5 - 0.9, c = (0.42 + 0.5 * (y - 0.4) / 2.6 + 0.28 * Math.cos(e)) * (0.7 + r() * 0.6), U = [Math.cos(u) * Math.cos(v) * s, Math.sin(v) * s, Math.sin(u) * Math.cos(v) * s], V = [-Math.sin(u) * s * 0.45, 0, Math.cos(u) * s * 0.45], y1 = r() < 0.12;
    b.quad([x - U[0], y - U[1], z - U[2]], [x + V[0], y + s * 0.12, z + V[2]], [x + U[0], y + U[1], z + U[2]], [x - V[0], y + s * 0.12, z - V[2]], { col: near && i % 170 === 0 ? [0.75, 0.27, 0.02] : y1 ? [0.13 * c, 0.19 * c, 0.05 * c] : [0.05 * c, 0.115 * c, 0.03 * c] });
  }
}
export function trees(M, list) {
  const g = new Group(), sets = {}; g.name = 'trees';
  for (const [k, f, mat = 'leaf', of = k] of [['palm', palm], ['orange', orange], ['kerb', kerb], ['broad', broad, 'spray'], ['broad-wood', broadWood, 'leaf', 'broad']]) {
    const L = list.filter((t) => t[2] === of).map(([x, z, , s], i) => [x, z, new Matrix4().compose(new Vector3(x, 0, z), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), i * 2.1), of === 'broad' ? new Vector3(s * (1 + 0.14 * Math.sin(i * 1.7)), s * (1 + 0.1 * Math.cos(i * 2.3)), s * (1 + 0.12 * Math.sin(i * 2.9))) : new Vector3(s, s, s))]);
    sets[k] = { L, m: [true, false].map((near) => { const b = new Buf(); f(b, near); const m = new InstancedMesh(b.geometry(), M[mat], Math.max(1, near ? Math.min(k === 'kerb' ? 6 : 14, L.length) : L.length)); m.frustumCulled = false; m.castShadow = near; m.count = 0; m.userData.noCollide = true; m.name = `${k} ${near ? 'near' : 'far'}`; g.add(m); return m; }) };
  }
  // `dir`: where the visitor looks; trees farther than 45 m and well outside the picture are left out (the near ones stay for their shadows)
  g.userData.place = (cam, dir) => { for (const { L, m } of Object.values(sets)) { const d = L.map((t) => [Math.hypot(t[0] - cam.x, t[1] - cam.z, Math.max(0, (cam.y || 0) - 8)), t[2], t]).sort((a, b) => a[0] - b[0]), c = [0, 0]; for (const [q, x, t] of d) { if (dir && q > 45 && (t[0] - cam.x) * dir.x + (t[1] - cam.z) * dir.z < q * 0.2 * Math.hypot(dir.x, dir.z)) continue; const k = q < 45 && c[0] < m[0].instanceMatrix.count ? 0 : 1; m[k].setMatrixAt(c[k]++, x); } m.forEach((x, k) => { x.count = c[k]; x.visible = c[k] > 0; x.instanceMatrix.needsUpdate = true; }); } };
  void Color; return g;
}
export function build(ctx) { const M = mats(ctx), g = trees(M, [[-3, 0, 'palm', 1], [3, 0, 'orange', 1]]); g.userData.place({ x: 0, z: 5 }); return g; }
