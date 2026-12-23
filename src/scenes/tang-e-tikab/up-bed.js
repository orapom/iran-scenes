// The beds of the valley upstream: gravel, silt and cobbles between the walls, boulders the floods have left and blocks fallen from the ledges, tussocks,
// oleander; and the pale track over the saddle. Where the beds run and how wide they are comes from the satellite picture (up-field.js); what lies in them
// is inference, as in the narrow slot: no photo from the ground is known.
import { Group, Mesh, BufferGeometry, BufferAttribute, InstancedMesh, Matrix4, Quaternion, Euler, Vector3, Color } from 'three';
import { BRANCH_S, BRANCH_N, TRACK, along, upBedY } from './up-field.js';
import { groundY } from './field.js';
import { bed } from './bed-material.js';
import { blockShape } from './fallen-block.js';
import { build as rockMaterial } from './rock-material.js';
import { foliage } from './foliage.js';
import { bark } from './plant-parts.js';
import { levels } from './tree-kit.js';
import { SPEC as OLEANDER } from './shrub-oleander.js';
import { tuft, weed } from './herbs.js';
import { vn3, h01, smooth } from './noise.js';
export const meta = {
  id: 'tang-e-tikab/up-bed', name: { fa: 'بستر درهٔ بالادست', en: 'Stream beds of the upstream valley' }, kind: 'terrain', place: 'tang-e-tikab', made: 'code',
  size: { w: 232, d: 205, h: 115 }, sources: ['places/tang-e-tikab/NOTES.md#upstream-valley'], budget: { tris: 190000 },
};
const LINES = [[BRANCH_S, 231, 452], [BRANCH_N, 247, 446]], o = {};
// points along a branch every `s` metres: x, z, direction across (to the south), metres run
export function stations(L, x0, x1, s) {
  const out = []; let run = 0; for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / s)), dir = (j) => { const p = L[Math.max(0, j - 1)], q = L[Math.min(L.length - 1, j + 1)], k = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / k, (q[1] - p[1]) / k]; }, A = dir(i), B = dir(i + 1); for (let k = 0; k < n; k++) { const t = k / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, dx = A[0] + (B[0] - A[0]) * t, dz = A[1] + (B[1] - A[1]) * t, m = Math.hypot(dx, dz); if (x >= x0 && x <= x1) out.push([x, z, -dz / m, dx / m, run + l * t, a[3] + (b[3] - a[3]) * t]); } run += l; } return out;
}
// what one walks on in a bed, or undefined beside it
export function bedTop(x, z) { let y; for (const [L, a, b] of LINES) { if (x < a || x > b) continue; along(L, x, z, o); if (o.d < o.w * 1.02) y = Math.max(y ?? -1e9, upBedY(o, x, z)); } return y; }
let ST = null;
// boulders and stones [x, y, z, radius, turn, tilt, shade]
export function UP_STONES() {
  if (ST) return ST; ST = []; let i = 0; const R = () => h01(i++, 91, 7);
  for (const [L, a, b] of LINES) { const S = stations(L, a, b, 0.5); for (let k = 0; k < S.length * 3.4; k++) { const q = S[Math.floor(R() * S.length)], w = q[5], big = R() < 0.1, r = big ? 0.42 + 0.95 * R() ** 2 * Math.min(1, w / 2.2) : 0.07 + 0.3 * R() ** 2.2, e = big ? (R() < 0.5 ? -1 : 1) * w * (0.72 + 0.35 * R()) : w * (R() * 2 - 1), x = q[0] + q[2] * e, z = q[1] + q[3] * e; along(L, x, z, o); const y = o.d < o.w ? upBedY(o, x, z) : groundY(x, z); if (y - o.y > 1.2) continue; ST.push([x, y + r * 0.2, z, r, R() * 6.28, (R() - 0.5) * 0.7, R()]); } } return ST;
}
export function build(ctx) {
  const g = new Group(), mat = bed(ctx);
  for (const [L, a, b] of LINES) {
    const S = stations(L, a, b, 0.6), T = [-1.3, -1, -0.8, -0.55, -0.3, 0, 0.3, 0.55, 0.8, 1, 1.3], P = [], B = [], I = [], sw = (s) => 0.35 * Math.sin(s * 0.21) + 0.12 * Math.sin(s * 0.63);
    S.forEach(([x, z, nx, nz, s, w], i) => T.forEach((t, j) => { const X = x + nx * t * w, Z = z + nz * t * w; along(L, X, Z, o); const e = Math.abs(t - sw(s)), ch = Math.exp(-(e * e) / 0.09); P.push(X, upBedY(o, X, Z) - 0.12 * ch + (Math.abs(t) > 1.1 ? 0.05 : 0), Z); B.push(ch, Math.min(1, Math.max(0, 0.1 + 0.75 * smooth(0.35, 0.8, e) + 0.5 * vn3(X * 0.22, 8, Z * 0.22))), smooth(0.4, 0.95, ch) * 0.7 * smooth(300, 250, x)); if (i && j) { const c = P.length / 3 - 1, d = c - 1, u = c - T.length, v = u - 1; I.push(d, c, v, c, u, v); } }));
    g.add(ribbon(P, B, I, mat, 'up-bed'));
  }
  { const S = stations(TRACK.map((p) => [...p, 0, 1]), 0, 999, 0.7), T = [-1.15, -0.7, 0, 0.7, 1.15], P = [], B = [], I = []; S.forEach(([x, z, nx, nz], i) => T.forEach((t, j) => { const X = x + nx * t + 0.3 * vn3(x * 0.3, j, z * 0.3), Z = z + nz * t; P.push(X, Math.max(groundY(X, Z), bedTop(X, Z) ?? -99) + (Math.abs(t) > 1 ? -0.08 : 0.06), Z); B.push(0, 0.62, 0); if (i && j) { const c = P.length / 3 - 1, d = c - 1, u = c - T.length, v = u - 1; I.push(d, c, v, c, u, v); } })); g.add(ribbon(P, B, I, mat, 'up-track')); }
  // stones: eight shapes, the small ones of few triangles
  const rock = rockMaterial(ctx), M = new Matrix4(), Q = new Quaternion(), E = new Euler(), V = new Vector3(), W = new Vector3(), C = new Color(), put = (geo, m, list, f, cast = true) => { if (!list.length) return; const q = new InstancedMesh(geo, m, list.length); list.forEach((p, i) => { f(p, i); q.setMatrixAt(i, M); q.setColorAt(i, C); }); q.castShadow = cast; q.receiveShadow = true; q.computeBoundingSphere(); q.userData.noCollide = true; g.add(q); };
  const L = UP_STONES(); for (let k = 0; k < 8; k++) put(blockShape(k, k < 4 ? 12 : 4), rock, L.filter((q, i) => (q[3] > 0.36) === (k < 4) && i % 4 === k % 4), (q) => { E.set(q[5], q[4], q[5] * 0.6); M.compose(V.set(q[0], q[1], q[2]), Q.setFromEuler(E), W.set(q[3], q[3] * 0.9, q[3])); const t = 0.75 + 0.35 * q[6]; C.setRGB(t, t * 0.985, t * 0.95); });
  // plants on the silt and at the walls' feet
  const r = ctx.rng(77), leaf = foliage(ctx), T = [[], [], []], O = []; for (const [B, a, b] of LINES) { const S = stations(B, a, b, 0.5); for (let i = 0; i < S.length * 3; i++) { const q = S[Math.floor(r() * S.length)], e = (r() < 0.5 ? -1 : 1) * (0.55 + 0.6 * r()) * q[5], x = q[0] + q[2] * e, z = q[1] + q[3] * e; if (r() > 0.3 + vn3(x * 0.2, 5, z * 0.2)) continue; const y = Math.max(groundY(x, z), bedTop(x, z) ?? -99); if (y - along(B, x, z, o).y > 1.5) continue; const k = r(); T[k < 0.3 ? 0 : k < 0.6 ? 1 : 2].push([x, y - 0.03, z, 0.35 + 0.6 * r() ** 2]); if (x < 330 && r() < 0.03) O.push([x, y - 0.1, z, 0.45 + 0.4 * r()]); } }
  const tone = [[0.40, 0.375, 0.24], [0.20, 0.245, 0.10], [0.36, 0.36, 0.23]]; [tuft('bent', 4, 1.0, 0.72, 0.5, false, r), weed(r), tuft('fine', 5, 0.6, 0.42, 0.9, false, r)].forEach((geo, k) => put(geo, leaf, T[k], ([x, y, z, h]) => { E.set((r() - 0.5) * 0.3, r() * 6.28, (r() - 0.5) * 0.3); M.compose(V.set(x, y, z), Q.setFromEuler(E), W.set(h, h * (0.8 + r() * 0.5), h)); const t = 0.8 + r() * 0.45; C.setRGB(tone[k][0] * t, tone[k][1] * t, tone[k][2] * t); }, false));
  const D = levels('shrub-oleander', OLEANDER, 5)[1]; for (const [geo, m] of [[D.wood, bark(ctx)], [D.leaves, leaf]]) put(geo, m, O, ([x, y, z, h], i) => { E.set(0, i * 2.1, 0); M.compose(V.set(x, y, z), Q.setFromEuler(E), W.set(h, h, h)); C.setScalar(0.85 + 0.25 * h01(i, 3, 2)); });
  return g;
}
function ribbon(P, B, I, mat, name) { const G = new BufferGeometry(); G.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); G.setAttribute('aBed', new BufferAttribute(new Float32Array(B), 3)); G.setIndex(I); G.computeVertexNormals(); if (G.attributes.normal.getY(5) < 0) { I.reverse(); G.setIndex(I); G.computeVertexNormals(); } const m = new Mesh(G, mat); m.receiveShadow = true; m.renderOrder = 0.6; m.name = name; return m; }
