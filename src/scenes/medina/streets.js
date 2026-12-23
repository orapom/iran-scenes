// The streets outside the courts: OpenStreetMap's lines (roads-data.js) as strips of asphalt, those on foot of grey setts; in the south, read from the
// satellite picture of 26 Sept 2025, the broad way behind the red-roofed buildings: two carriageways of dark setts laid with pale circles, a planted
// strip between them, and the round place at its middle.
import { BufferGeometry, Float32BufferAttribute, Mesh, CircleGeometry, RingGeometry } from 'three';
import { K, tag } from '../prophets-mosque/surface.js';
import { merge, box } from '../prophets-mosque/kit.js';
import { ROADS } from './roads-data.js';
export const meta = {
  id: 'medina/streets', name: { fa: 'خیابان‌های پیرامون', en: 'The streets around' }, kind: 'terrain', place: 'prophets-mosque', made: 'code', size: { w: 1500, d: 1200, h: 0.2 },
  sources: ['places/prophets-mosque/NOTES.md#streets'], budget: { tris: 5000 },
};
function strip(P, w, y, k, cell = 0) {   // a mitred ribbon; uv: metres along (over `cell`), 0..1 across (or squares)
  const V = [], T = [], q = []; let s = 0;
  for (let i = 0; i < P.length; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L; if (i) s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); q.push([P[i][0] + nx * w / 2, P[i][1] + nz * w / 2, P[i][0] - nx * w / 2, P[i][1] - nz * w / 2, s]); }
  for (let i = 0; i + 1 < q.length; i++) { const [ax, az, bx, bz, s0] = q[i], [cx, cz, dx, dz, s1] = q[i + 1], u = (v) => v / (cell || 1), m = cell ? Math.max(1, Math.round(w / cell)) : 1; V.push(ax, y, az, cx, y, cz, bx, y, bz, bx, y, bz, cx, y, cz, dx, y, dz); T.push(u(s0), 0, u(s1), 0, u(s0), m, u(s0), m, u(s1), 0, u(s1), m); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(V, 3)); g.setAttribute('normal', new Float32BufferAttribute(V.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('uv', new Float32BufferAttribute(T, 2)); return tag(g, k);
}
// [x0, x1, z0, z1] of the carriageways (the satellite picture, +/-1 m), cut at the round place
const LACE = [[-262, -78, 182.4, 187.8], [-78, -42, 178, 202], [-42, 241, 183.0, 188.6], [-42, 85, 193.6, 199.2], [148, 241, 193.6, 199.2], [22, 27.6, 188.6, 193.6], [79.5, 85, 188.6, 193.6], [143, 148.6, 188.6, 199.2]];
export const ROUND = [-62, 190.5, 8.6];
export function streets(mat) {
  const G = [];
  for (const [w, foot, L] of ROADS.map((r) => [r[0], r[1], r[2]])) { const P = []; for (let i = 0; i < L.length; i += 2) P.push([L[i], L[i + 1]]); G.push(strip(P, w, foot ? -0.34 : -0.3 + w * 0.004, foot ? K.SETTS : K.ASPHALT)); }
  for (const [a, b, c, d] of LACE) G.push(strip([[a, (c + d) / 2], [b, (c + d) / 2]], d - c, -0.015, K.LACE, 5.6));
  const [rx, rz, R] = ROUND, c = new CircleGeometry(R, 40), ri = new RingGeometry(R - 0.5, R, 40); for (const [g, y, k] of [[c, 0.0, K.SETTS], [ri, 0.02, K.PANEL]]) { g.rotateX(-Math.PI / 2); g.translate(rx, y, rz); G.push(tag(g, k)); }
  // the planted strips and their kerbs
  for (const [a, b, z, w] of [[-42, 22, 191.1, 3.6], [27.6, 79.5, 191.1, 3.6], [85, 143, 191.1, 3.6], [148.6, 241, 191.1, 3.0], [-296, -82, 178.4, 2.4], [-39, 190, 178.4, 2.4]]) G.push(box(b - a, 0.16, w, (a + b) / 2, 0.02, z, K.CONCRETE), box(b - a - 0.4, 0.06, w - 0.4, (a + b) / 2, 0.11, z, K.EARTH));
  const m = new Mesh(merge(G), mat); m.receiveShadow = true; m.userData.noReflect = true; return m;
}
import { partU, partRoot } from '../prophets-mosque/surface.js';
export function build() { const U = partU(); return partRoot(U, streets(U.mat)); }
