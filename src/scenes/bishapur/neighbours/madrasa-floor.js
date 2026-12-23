// The madrasa's ground (f099): the pale beaten lime and earth of its floor with grass in dry patches, the well's hollow; outside, the earth
// heaped to its walls. The low walls in it are stumps under their old coat of lime, a hand to two hands high, rounded and broken-edged.
import { BufferGeometry, CircleGeometry, Float32BufferAttribute, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, Color } from 'three';
import { fbm } from '../site.js';
import { tuftGeometry, swayMat } from '../landscape.js';
import { mulberry } from '../palace/plan.js';
import { MAD, FLOOR, WELL, FLAGS, LID, HOLE, madGround, inMad, cl, ss } from './plan.js';
import { lowWalls } from './masses.js';
import { block } from './laid-block.js';

export const meta = {
  id: 'bishapur/madrasa-floor', name: { fa: 'کف و دیوارهای کوتاه اندودشدهٔ مدرسه', en: 'Floor and low plastered walls of the madrasa' },
  kind: 'terrain', place: 'bishapur', made: 'code',
  size: { w: 44, d: 42, h: 1.4 },
  sources: ['f099', 'f033', 'b061', 'places/bishapur/NOTES.md#round-the-palace'],
  budget: { tris: 60000 },
};
export const dry = (u, v) => ss(0.5, 0.6, fbm(u * 0.21 + 8, v * 0.21, 3) + (fbm(u * 1.3, v * 1.3, 2) - 0.5) * 0.3);
// the ground as one sheet, [inside, outside]; also what explore mode walks on
export function groundSheets(step = 0.4) {
  const a = -8.5, b = 36.5, n = Math.round((b - a) / step), P = [[], []], C = [[], []], V = [], q = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const u = a + i * step, v = a + j * step, [h, s] = madGround(u, v), [x, z] = MAD.at(u, v), d = dry(u, v), g = fbm(u * 0.9, v * 0.9, 3), k = 0.62 + g * 0.55 + (fbm(u * 3.1, v * 3.1, 2) - 0.5) * 0.5; V.push([x, h, z]); q.push([s, k * (0.96 - d * 0.3), k * (0.9 - d * 0.31), k * (0.78 - d * 0.36)]); }
  const at = (i, j) => i * (n + 1) + j; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const c = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], k = c.some((e) => q[e][0]) ? 0 : 1; for (const e of [0, 2, 1, 0, 3, 2]) { P[k].push(...V[c[e]]); C[k].push(...q[c[e]].slice(1)); } }
  return P.map((p, k) => { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('color', new Float32BufferAttribute(C[k], 3)); g.computeVertexNormals(); return g; });
}
// one low wall: a rounded, ragged ridge of lime over rubble
function stump(P, C, [u0, v0, u1, v1, t, h, kind], seed) {
  const L = Math.hypot(u1 - u0, v1 - v0), du = (u1 - u0) / L, dv = (v1 - v0) / L, n = Math.ceil(L / 0.09), prof = [[-0.66, -0.15], [-0.55, 0.3], [-0.51, 0.7], [-0.47, 0.95], [-0.32, 1.02], [-0.1, 0.97], [0.12, 1.0], [0.33, 1.02], [0.47, 0.94], [0.51, 0.68], [0.55, 0.3], [0.66, -0.15]], R = [];
  for (let i = -2; i <= n + 2; i++) { const s = cl(i / n) * L, end = i < 0 || i > n ? (i === -1 || i === n + 1 ? 0.72 : 0) : 1, ext = i < 0 ? -0.09 * -i : i > n ? 0.09 * (i - n) : 0;
    R.push(prof.map(([a, b]) => { const w = a * t * (end || 0.45) + ((fbm(s * 1.9 + seed, a * 1.5, 3) - 0.5) * 0.34 + (fbm(s * 6.5 + seed, b * 5 + a, 2) - 0.5) * 0.07) * (Math.abs(a) > 0.35 ? 1 : 0.3), u = u0 + du * (s + ext) - dv * w, v = v0 + dv * (s + ext) + du * w, f = 0.62 + fbm(s * 1.1 + seed * 3, 4, 2) * 0.75, y = FLOOR - 0.02 + b * h * f * (0.25 + 0.75 * end) + (fbm(u * 5, v * 5, 3) - 0.5) * 0.09, [x, z] = MAD.at(u, v), worn = ss(0.52, 0.62, fbm(u * 1.4 + 5, v * 1.4, 3)); return [[x, y, z], (kind === 'f' ? 0.66 : 0.98 - worn * 0.3) * (b < 0.8 ? 0.52 + 0.2 * cl(b) : 1) * (0.88 + fbm(u * 5, v * 5, 2) * 0.24), worn]; })); }
  for (let i = 0; i + 1 < R.length; i++) for (let j = 0; j + 1 < prof.length; j++) for (const [p, c, w] of [R[i][j], R[i][j + 1], R[i + 1][j], R[i + 1][j], R[i][j + 1], R[i + 1][j + 1]]) { P.push(...p); C.push(c, c * (0.95 - w * 0.03), c * (0.84 - w * 0.12)); }
}
// flat stones: the paving before the NE rooms, the broken lid by the little shaft
function flags(P, C) {
  const r = mulberry(77), one = (u, v, l, w, h, y, turn, s) => { const [x, z] = MAD.at(u, v); block(P, C, [x, z, l, w, h, Math.atan2(MAD.c, -MAD.s) + turn, (r() - 0.5) * 0.05, s], y); };
  for (let v = FLAGS[1], k = 0; v < FLAGS[3]; v += 0.62) for (let u = FLAGS[0]; u < FLAGS[2];) { const l = 0.5 + r() * 0.5; if (r() < 0.78) one(u + l / 2, v + 0.3, l * 0.95, 0.56, 0.12, FLOOR - 0.045 - r() * 0.03, (r() - 0.5) * 0.08, 200 + k++); u += l; }
  one((LID[0][0] + LID[2][0]) / 2, (LID[0][1] + LID[2][1]) / 2, 0.84, 0.8, 0.11, FLOOR + 0.03, 0.04, 240);
}
export function madrasaFloor({ earth, lime, stone }) {
  const G = new Group(); G.name = 'madrasa-floor'; if (earth) for (const g of groundSheets()) G.add(new Mesh(g, earth));   // (in the scene gate.js lays the ground itself)
  const mesh = (fn, mat) => { const P = [], C = []; fn(P, C); const q = new BufferGeometry(); q.setAttribute('position', new Float32BufferAttribute(P, 3)); q.setAttribute('color', new Float32BufferAttribute(C, 3)); q.computeVertexNormals(); const m = new Mesh(q, mat); m.castShadow = m.receiveShadow = true; G.add(m); };
  mesh((P, C) => lowWalls().forEach((w, i) => stump(P, C, w, i * 7.3)), lime); mesh(flags, stone);
  // the two holes: the old well, filled to a forearm's depth, and the shaft beside its lid
  for (const [[u, v], r, d] of [[WELL, 0.3, -0.24], [HOLE, 0.2, 0.06]]) { const m = new Mesh(new CircleGeometry(r, 14).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: 0x0c0a07 })), [x, z] = MAD.at(u, v); m.position.set(x, FLOOR + d, z); G.add(m); }
  return G;
}
// dry grass: in the floor's patches, along the walls' feet and on the broken tops (f099, f033)
export function madrasaGrass() {
  const r = mulberry(991), T = [], c = new Color(), M = new Matrix4(); for (let i = 0; i < 24000 && T.length < 6500; i++) { const u = -4 + r() * 36, v = -4 + r() * 34, s = inMad(u, v), e = Math.min(Math.abs(u), Math.abs(27.5 - u), Math.abs(v), Math.abs(25.8 - v)), p = s ? dry(u, v) * 0.75 + 0.5 * (1 - ss(0.4, 1.2, e)) : 0.4; if (e < 0.5 || r() > p) continue; const [x, z] = MAD.at(u, v); T.push([x, madGround(u, v)[0] - 0.02, z, s ? 0.7 : 1]); }
  const im = new InstancedMesh(tuftGeometry(r, 9, 0.03, 0.13, 0.008, 0.36), swayMat(), T.length); T.forEach(([x, y, z, k], i) => { const s = k * (0.7 + r() * 0.8), a = r() * 6.3; im.setMatrixAt(i, M.set(Math.cos(a) * s, 0, Math.sin(a) * s, x, 0, s * (0.7 + r() * 0.7), 0, y, -Math.sin(a) * s, 0, Math.cos(a) * s, z, 0, 0, 0, 1)); im.setColorAt(i, c.setRGB(0.78, 0.64, 0.36).lerp(new Color(0.42, 0.44, 0.17), r() < 0.25 ? 0.7 : r() * 0.2).multiplyScalar(0.8 + r() * 0.35)); });
  im.receiveShadow = true; im.userData.noCollide = true; im.computeBoundingSphere(); im.name = 'madrasa-grass'; return im;
}
export function build(ctx = {}) { const G = madrasaFloor({ earth: ctx.mat, lime: ctx.mat, stone: ctx.mat }), [x, z] = MAD.at(13.5, 13); G.position.set(-x, -FLOOR, -z); const R = new Group(); R.add(G); return R; }
