// The madrasa's ground (f099): the pale beaten lime and earth of its floor with grass in dry patches, the well's hollow, the small court's paving; outside, the ground at
// its walls' feet. The low walls in it are stumps under their old coat of lime, a hand to two hands high, flat on top and broken along their edges.
import { BufferGeometry, CircleGeometry, Float32BufferAttribute, Group, IcosahedronGeometry, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, Color } from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { fbm } from '../site.js';
import { tuftGeometry, swayMat } from '../landscape.js';
import { mulberry } from '../palace/plan.js';
import { MAD, FLOOR, madGround, cl, ss } from './plan.js';
import { WELL, LID, HOLE, LOW, ROWS, STAIR, PAVED, inMad } from './madrasa-plan.js';
import { block } from './laid-block.js';

export const meta = {
  id: 'bishapur/madrasa-floor', name: { fa: 'کف و دیوارهای کوتاه اندودشدهٔ مدرسه', en: 'Floor and low plastered walls of the madrasa' },
  kind: 'terrain', place: 'bishapur', made: 'code',
  size: { w: 44, d: 42, h: 1.4 },
  sources: ['f099', 'f033', 'u-map-62-air', 'places/bishapur/NOTES.md#the-madrasa'],
  budget: { tris: 160000 },
};
// (thicker in the rooms along the SW and NW sides and in the E room than in the trodden court: u-map-62-air)
const shady = (u, v) => Math.max(ss(6.2, 4.6, u), ss(7.6, 5.8, v), ss(24, 24.6, u) * ss(19, 19.8, v)) * 0.13;
export const dry = (u, v) => ss(0.5, 0.6, shady(u, v) + fbm(u * 0.21 + 8, v * 0.21, 3) + (fbm(u * 1.3, v * 1.3, 2) - 0.5) * 0.3);
// the ground as one sheet, [inside, outside]; also what explore mode walks on
export function groundSheets(step = 0.3) {
  const a = -8.5, b = 36.5, n = Math.round((b - a) / step), P = [[], []], C = [[], []], V = [], q = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const u = a + i * step, v = a + j * step, [h, s] = madGround(u, v), [x, z] = MAD.at(u, v), d = dry(u, v), g = fbm(u * 0.9, v * 0.9, 3), k = (s ? 0.8 : 0.62) + g * 0.5 + (fbm(u * 3.1, v * 3.1, 2) - 0.5) * 0.4; V.push([x, h, z]); q.push([s, k * (0.97 - d * 0.48), k * (0.925 - d * 0.44), k * (0.83 - d * 0.55)]); }
  const at = (i, j) => i * (n + 1) + j; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const c = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], k = c.some((e) => q[e][0]) ? 0 : 1; for (const e of [0, 2, 1, 0, 3, 2]) { P[k].push(...V[c[e]]); C[k].push(...q[c[e]].slice(1)); } }
  return P.map((p, k) => { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('color', new Float32BufferAttribute(C[k], 3)); g.computeVertexNormals(); return g; });
}
// one low wall: rubble under a worn coat of lime, flat on top, its edges broken off (f099)
function stump(P, C, [u0, v0, u1, v1, t, h, kind], seed) {
  const L = Math.hypot(u1 - u0, v1 - v0), du = (u1 - u0) / L, dv = (v1 - v0) / L, n = Math.ceil(L / 0.07), half = [[0.53, -0.6], [0.515, 0.15], [0.5, 0.35], [0.505, 0.55], [0.485, 0.74], [0.5, 0.88], [0.465, 1], [0.36, 1], [0.18, 1.01]], prof = [...half.map(([a, b]) => [-a, b]), [0, 1], ...half.reverse()], R = [];
  for (let i = -1; i <= n + 1; i++) { const s = cl(i / n) * L, end = i < 0 || i > n;
    R.push(prof.map(([a, b]) => { const e = Math.abs(a) > 0.3 ? 1 : 0, bite = Math.max(0, fbm(s * 1.5 + seed + a * 3, seed + Math.sign(a) * 5, 3) - 0.5) * 0.62 + (fbm(s * 7 + seed, Math.sign(a) * 3 + b * 2.6, 3) - 0.5) * 0.13, w = Math.sign(a) * Math.max(0.04, Math.abs(a) * t - e * bite), k = end ? -0.6 : b, u = u0 + du * (s + (end ? Math.sign(i) * 0.02 : 0)) - dv * w, v = v0 + dv * (s + (end ? Math.sign(i) * 0.02 : 0)) + du * w, sag = 0.72 + 0.5 * (fbm(s * 0.6 + seed * 3, 4, 2) - 0.25), y = FLOOR + (k > 0 ? k * h * 0.88 * sag * (0.62 + 0.38 * ss(0, 0.32, Math.min(s, L - s) + (fbm(s * 3 + a, seed, 2) - 0.5) * 0.3)) : k * 0.2) + (k > 0.7 ? (fbm(u * 3, v * 3, 3) - 0.5) * 0.05 : 0), [x, z] = MAD.at(u, v), q = fbm(u * 1.4 + 5, v * 1.4, 3), worn = ss(0.5, 0.6, q);
      const top = k > 0.9, f = top ? (1.04 - worn * 0.22) * (0.8 + fbm(u * 4, v * 4, 3) * 0.4) * (1 - 0.3 * ss(0.62, 0.7, fbm(u * 9, v * 9, 2))) : ((kind === 'r' ? 0.36 : 0.42) + 0.12 * cl(k)) * (0.7 + fbm(s * 5 + seed, b * 4 + a, 2) * 0.6); return [[x, y, z], f, top ? worn * 0.5 : 1]; })); }
  for (let i = 0; i + 1 < R.length; i++) for (let j = 0; j + 1 < prof.length; j++) for (const [p, c, w] of [R[i][j], R[i][j + 1], R[i + 1][j], R[i + 1][j], R[i][j + 1], R[i + 1][j + 1]]) { P.push(...p); C.push(c, c * (0.96 - w * 0.05), c * (0.86 - w * 0.13)); }
}
// flat stones: the small court's worn paving, the slab by the open shaft, the stair to the E room, the rows along the edges of court and iwans
function* flags(P, C) {
  const r = mulberry(77), one = (u, v, l, w, h, y, turn, s) => { const [x, z] = MAD.at(u, v); block(P, C, [x, z, l, w, h, Math.atan2(MAD.c, -MAD.s) + turn, (r() - 0.5) * 0.05, s], y); }, Q = PAVED; let k = 0;
  for (let v = Q.v0; v < Q.v1 - 0.1;) { const w = 0.3 + r() * 0.26; for (let u = Q.u0 - r() * 0.2; u < Q.u1;) { const l = 0.3 + r() * 0.5, hole = fbm(u * 0.55 + 3, v * 0.55, 3); if (hole < 0.6 && r() < 0.86) one(u + l / 2, v + w / 2 + (r() - 0.5) * 0.05, l * 0.93, w * 0.92, 0.12, FLOOR - 0.05 - r() * 0.035, (r() - 0.5) * 0.24, 200 + k++); u += l; } v += w; yield; }
  one(...LID, 0.84, 0.62, 0.09, FLOOR + 0.05, 0.3, 240);
  STAIR.tops.forEach((h, i) => { const w = (STAIR.u1 - STAIR.u0) / 3, L = STAIR.v1 - STAIR.v0; for (let j = 0; j < 2; j++) one(STAIR.u0 + (i + 0.5) * w, STAIR.v0 + (j + 0.5) * L / 2, L / 2 - 0.02, w + 0.06, h + 0.1, FLOOR - 0.1, Math.PI / 2, 260 + i * 2 + j); });
  for (const [u0, v0, u1, v1] of ROWS) { const L = Math.hypot(u1 - u0, v1 - v0), a = Math.atan2(v1 - v0, u1 - u0); for (let s = 0; s < L;) { const l = 0.2 + r() * 0.3; if (r() < 0.72) one(u0 + (u1 - u0) * (s + l / 2) / L + (r() - 0.5) * 0.06, v0 + (v1 - v0) * (s + l / 2) / L + (r() - 0.5) * 0.06, l * 0.9, 0.13 + r() * 0.12, 0.2, FLOOR - 0.13 - r() * 0.03, a + (r() - 0.5) * 0.3, 400 + k++); s += l; } yield; }
  // stones round the well's mouth and the open shaft
  for (const [[u, v], R, n] of [[WELL, 0.42, 7], [HOLE, 0.33, 6]]) for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r() * 0.5; if (i !== 2) one(u + Math.cos(a) * R, v + Math.sin(a) * R, 0.28 + r() * 0.16, 0.2 + r() * 0.1, 0.24, FLOOR - 0.15 + r() * 0.06, a + 1.571, 500 + i + n * 9); }
}
// pebbles and potsherds trodden into the floor
function pebbles(mat) {
  const r = mulberry(613), g = new IcosahedronGeometry(1, 0), T = []; g.setAttribute('color', new Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(0.85), 3)); for (let i = 0; i < 9000 && T.length < 2600; i++) { const u = 0.9 + r() * 26, v = 0.9 + r() * 24; if (fbm(u * 0.5 + 40, v * 0.5, 3) + r() * 0.25 < 0.55) continue; const [x, z] = MAD.at(u, v); T.push([x, madGround(u, v)[0], z]); }
  const m = new InstancedMesh(g, mat, T.length), M = new Matrix4(), c = new Color(); T.forEach(([x, y, z], i) => { const s = 0.012 + Math.pow(r(), 4) * 0.055, a = r() * 6.3, k = 0.7 + r() * 0.5; m.setMatrixAt(i, M.set(Math.cos(a) * s * 1.4, 0, Math.sin(a) * s, x, 0, s * 0.6, 0, y + s * 0.2, -Math.sin(a) * s * 1.4, 0, Math.cos(a) * s, z, 0, 0, 0, 1)); m.setColorAt(i, c.setRGB(k, k * (0.93 - r() * 0.08), k * (0.8 - r() * 0.12))); });
  m.receiveShadow = true; m.userData.noCollide = true; m.computeBoundingSphere(); m.name = 'madrasa-pebbles'; return m;
}
// (in steps: some 150 ms in one go)
export function* madrasaFloor({ earth, lime, stone }) {
  const G = new Group(); G.name = 'madrasa-floor'; if (earth) for (const g of groundSheets()) G.add(new Mesh(g, earth));   // (in the scene gate.js lays the ground itself)
  const shape = (P, C, crease) => { const q = new BufferGeometry(); q.setAttribute('position', new Float32BufferAttribute(P, 3)); q.setAttribute('color', new Float32BufferAttribute(C, 3)); if (crease) return toCreasedNormals(q, crease); q.computeVertexNormals(); return q; }, add = (q, mat) => { const m = new Mesh(q, mat); m.castShadow = m.receiveShadow = true; G.add(m); };
  const W = []; for (const [i, w] of LOW.entries()) { const P = [], C = []; stump(P, C, w, i * 7.3); W.push(shape(P, C, 0.7)); yield; } add(mergeGeometries(W), lime); yield;
  { const P = [], C = []; yield* flags(P, C); add(shape(P, C), stone); } yield; G.add(pebbles(stone)); yield;
  // the depth of the well, filled to a forearm, and of the shaft beside its slab
  for (const [[u, v], r, d] of [[WELL, 0.26, -0.2], [HOLE, 0.2, 0.005]]) { const m = new Mesh(new CircleGeometry(r, 9).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: 0x0c0a07 })), [x, z] = MAD.at(u, v); m.position.set(x, FLOOR + d, z); G.add(m); }
  return G;
}
// dry grass: in the floor's patches, along the walls' feet and on the broken tops (f099, f033)
export function madrasaGrass() {
  const r = mulberry(991), T = [], c = new Color(), M = new Matrix4(); for (let i = 0; i < 60000 && T.length < 20000; i++) { const u = -4 + r() * 36, v = -4 + r() * 34, s = inMad(u, v), e = Math.min(Math.abs(u - 0.2), Math.abs(27.7 - u), Math.abs(v - 0.2), Math.abs(25.7 - v)), p = s ? dry(u, v) * 0.95 + 0.03 + 0.5 * (1 - ss(0.4, 1.2, e)) : 0.4; if (e < 0.8 || r() > p) continue; const [x, z] = MAD.at(u, v); T.push([x, madGround(u, v)[0] - 0.02, z, s ? 0.7 : 1]); }
  const im = new InstancedMesh(tuftGeometry(r, 12, 0.03, 0.11, 0.008, 0.5), swayMat(), T.length); T.forEach(([x, y, z, k], i) => { const s = k * (0.7 + r() * 0.8), a = r() * 6.3; im.setMatrixAt(i, M.set(Math.cos(a) * s, 0, Math.sin(a) * s, x, 0, s * (0.7 + r() * 0.7), 0, y, -Math.sin(a) * s, 0, Math.cos(a) * s, z, 0, 0, 0, 1)); im.setColorAt(i, c.setRGB(0.78, 0.64, 0.36).lerp(new Color(0.42, 0.44, 0.17), r() < 0.62 ? 0.75 + r() * 0.25 : r() * 0.3).multiplyScalar(0.8 + r() * 0.35)); });
  im.receiveShadow = true; im.userData.noCollide = true; im.computeBoundingSphere(); im.name = 'madrasa-grass'; return im;
}
export function build(ctx = {}) { const it = madrasaFloor({ earth: ctx.mat, lime: ctx.mat, stone: ctx.mat }); let q; while (!(q = it.next()).done); const G = q.value, [x, z] = MAD.at(13.5, 13); G.position.set(-x, -FLOOR, -z); const R = new Group(); R.add(G); return R; }
