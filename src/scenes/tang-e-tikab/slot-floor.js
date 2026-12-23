// The bed of the narrow slot upstream of the plaza: a dry stream after rain. A washed channel swings between the walls; banks of gravel and silt beside
// it, cobbles sorted by the floods, blocks fallen from the walls and rounded, grass and herbs on the silt, oleander and wild almond where a root holds.
// Inference: no photo of the slot from the ground is known (NOTES.md, "Slot"); the plants are those recorded near the town. It is made
// when the visitor first comes near.
import { Group, Mesh, BufferGeometry, BufferAttribute, InstancedMesh, IcosahedronGeometry, Matrix4, Quaternion, Euler, Vector3, Color, MeshLambertMaterial } from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { bedY, channelAt, onLine } from './field.js';
import { S_LINES, N_LINES } from './site.js';
import { bed } from './bed-material.js';
import { patch, shared } from './light.js';
import { TRI_GLSL } from './rock-material.js';
import { foliage } from './foliage.js';
import { bark } from './plant-parts.js';
import { levels } from './tree-kit.js';
import { SPEC as ALMOND } from './shrub-almond.js';
import { SPEC as OLEANDER } from './shrub-oleander.js';
import { tuft, weed } from './herbs.js';
import { blockShape } from './fallen-block.js';
import { build as rockMaterial } from './rock-material.js';
import { vn3, h01, smooth, fbm3 } from './noise.js';
export const meta = {
  id: 'tang-e-tikab/slot-floor', name: { fa: 'بستر سیلاب تنگهٔ باریک', en: 'Stream bed of the narrow slot' }, kind: 'terrain', place: 'tang-e-tikab', made: 'code',
  size: { w: 150, d: 75, h: 27 }, sources: ['places/tang-e-tikab/NOTES.md#slot', 'places/tang-e-tikab/research.md#wild-plants-recorded-near-the-town'], budget: { tris: 220000 },
};
const X0 = 79, X1 = 233, Z0 = -96, Z1 = -6, a1 = {}, b1 = {};
const gap = (x, z) => { onLine(S_LINES[0].pts, x, z, a1); onLine(N_LINES[0].pts, x, z, b1); return [-a1.d, b1.d]; };   // how far the two walls stand off
const between = (x, t) => { let lo = 1e9, hi = -1e9; for (let z = Z0; z < Z1; z += 0.5) { const [a, b] = gap(x, z); if (a > 0 && b > 0) { lo = Math.min(lo, z); hi = Math.max(hi, z); } } return hi > lo ? hi + (lo - hi) * t : null; };
const yAt = (x, z, g) => { const [a, b] = g || gap(x, z); return bedY(x, z, Math.max(0.02, a), Math.max(0.02, b)); };
let ST = null;
// the stones: [x, y, z, radius, squat, turn, tilt, shade, 1 for an angular block]
export function STONES() {
  if (ST) return ST; ST = []; let i = 0; const R = () => h01(i++, 77, 5);
  const put = (x, z, r, block = 0) => { const g = gap(x, z); if (g[0] < r * 0.55 || g[1] < r * 0.55) return false; const y = yAt(x, z, g); ST.push([x, y + r * (0.12 + 0.2 * R()), z, r, 0.55 + 0.25 * R(), R() * 6.28, (R() - 0.5) * 0.6, R(), block]); return true; };
  for (let k = 0; k < 92; k++) { const x = 87 + R() * 124, z = between(x, 0.04 + 0.92 * (R() < 0.7 ? (R() < 0.5 ? 0.16 * R() : 1 - 0.16 * R()) : R())); if (z === null) continue; const e = Math.abs(z - (between(x, channelAt(x)) ?? z)), r = 0.35 + 0.75 * R() ** 2.4; if (r > 0.42 && e < 1.5) continue; if (put(x, z, r, r > 0.5 || R() < 0.7 ? 1 : 0)) for (let q = 0; q < 8; q++) { const a = R() * 6.28, d = r * (0.8 + 0.9 * R()), e2 = 0.08 + 0.24 * R() ** 2; put(x + Math.cos(a) * d, z + Math.sin(a) * d, e2, e2 > 0.11 ? 1 : 0); } }
  for (let k = 0; k < 2300; k++) { const x = 84 + R() * 130, z = between(x, R()); if (z === null) continue; const bar = vn3(x * 0.32, 4, z * 0.32), [a, b] = gap(x, z), e = (a / (a + b) - channelAt(x)) * (a + b); if (R() > smooth(-0.3, 0.5, bar) * 0.8 + 0.5 * Math.exp(-e * e / 2.4)) continue; put(x, z, 0.045 + 0.17 * R() ** 2.6); }
  return ST;
}
function stoneShape(k) {   // rounded by the water
  const g = mergeVertices(new IcosahedronGeometry(1, 3).deleteAttribute('uv').deleteAttribute('normal')), P = g.attributes.position, v = new Vector3(), N = Array.from({ length: 9 }, (_, i) => { const y = 1 - 2 * (i + 0.5) / 9, r = Math.sqrt(1 - y * y), a = i * 2.4 + k; return [r * Math.cos(a), y, r * Math.sin(a), 0.74 + 0.24 * h01(k, i, 3)]; });
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); let s = 0; for (const n of N) { const q = (v.x * n[0] + v.y * n[1] + v.z * n[2]) / n[3]; if (q > 0) s += q ** 7; } const d = s ** (-1 / 7) * (1 + 0.09 * fbm3(v.x * 1.6 + k * 5, v.y * 1.6, v.z * 1.6, 2)); P.setXYZ(i, v.x * d * 1.15, v.y * d, v.z * d * 0.9); } g.computeVertexNormals(); return g;
}
export function stoneMaterial(ctx) {
  shared(ctx); return patch(new MeshLambertMaterial({ color: 0xffffff }), { key: 'washed', fine: true, vHead: 'varying vec3 vN, vL;', vert: 'vN = normal; vL = position;\n#ifdef USE_INSTANCING\n vN = normalize(mat3(instanceMatrix) * normal);\n#endif', head: `varying vec3 vN, vL; ${TRI_GLSL} vec4 gD, gE;`,
    color: '{ vec3 n = normalize(vN), w = n * n; w *= w; w /= w.x + w.y + w.z; float a, b; gD = tri(vWP, w, 0.8, a); gE = tri(vWP + 3.0, w, 0.17, b); vec3 c = mix(vec3(0.40, 0.365, 0.30), vec3(0.69, 0.645, 0.55), 0.45 * a + 0.75 * b); c = mix(c, vec3(0.46, 0.33, 0.20), 0.35 * smoothstep(0.55, 0.75, b)); c *= mix(0.6, 1.1, smoothstep(0.3, 0.62, gD.w)) * mix(0.45, 1.0, smoothstep(-0.75, 0.1, vL.y)); diffuseColor.rgb *= c; }',
    normal: '{ wn = normalize(vN); vec3 g = gD.xyz * 2.6 + gE.xyz * 2.4; wn = normalize(wn - (g - wn * dot(g, wn))); normal = normalize((viewMatrix * vec4(wn, 0.0)).xyz); }', light: 'reflectedLight.indirectDiffuse *= mix(0.4, 1.0, smoothstep(-0.8, 0.2, vL.y));' });
}
// the ground itself, on a grid of s metres, run on a way into the walls
function ground(ctx, s) {
  const nx = Math.round((X1 - X0) / s), id = new Map(), P = [], B = [], I = [];
  const at = (i, j) => { const k = i * 4096 + j; let v = id.get(k); if (v !== undefined) return v; const x = X0 + i * s, z = Z0 + j * s, q = gap(x, z); if (q[0] < -4.2 || q[1] < -4.2) { id.set(k, -1); return -1; } v = P.length / 3; const y = yAt(x, z, q) - 0.3 * smooth(-1.2, -4, Math.min(q[0], q[1])), w = q[0] + q[1], e = (q[0] / (w + 1e-6) - channelAt(x)) * w, ch = Math.exp(-(e * e) / 2.2); P.push(x, y + 0.2 * smooth(1.1, 0.2, Math.min(q[0], q[1])) + 0.03 * vn3(x * 1.6, 3, z * 1.6), z); B.push(ch, Math.min(1, Math.max(0, 0.15 + 0.75 * smooth(1.3, 3.6, Math.abs(e)) + 0.5 * vn3(x * 0.22, 8, z * 0.22))), smooth(0.5, 0.95, ch) * (0.4 + 0.6 * smooth(-0.2, 0.3, vn3(x * 0.12, 6, 1)))); id.set(k, v); return v; };
  for (let i = 0; i < nx; i++) for (let j = 0, m = Math.round((Z1 - Z0) / s); j < m; j++) { const a = at(i, j), b = at(i + 1, j), d = at(i, j + 1), e = at(i + 1, j + 1); if (a < 0 || b < 0 || d < 0 || e < 0) continue; if ((i + j) & 1) I.push(a, d, b, b, d, e); else I.push(a, d, e, a, e, b); }
  const G = new BufferGeometry(); G.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); G.setAttribute('aBed', new BufferAttribute(new Float32Array(B), 3)); G.setIndex(I); G.computeVertexNormals(); const floor = new Mesh(G, bed(ctx)); floor.receiveShadow = true; floor.name = 'slot-bed'; floor.renderOrder = 0.6; return floor;
}
function make(ctx, g) {
  g.add(ground(ctx, 0.4));
  // stones
  const mat = stoneMaterial(ctx), M = new Matrix4(), Q = new Quaternion(), E = new Euler(), S = new Vector3(), V = new Vector3(), C = new Color(), L = STONES();
  const broken = rockMaterial(ctx); for (let k = 0; k < 10; k++) { const block = k > 3, list = L.filter((q, i) => (q[8] === 1) === block && Math.floor(q[7] * 997) % (block ? 6 : 4) === k % (block ? 6 : 4)); if (!list.length) continue; const m = new InstancedMesh(block ? blockShape(k - 4) : stoneShape(k), block ? broken : mat, list.length); list.forEach((q, i) => { E.set(q[6], q[5], q[6] * 0.6); M.compose(V.set(q[0], q[1], q[2]), Q.setFromEuler(E), S.set(q[3], q[3] * (block ? 1.1 : q[4]), q[3])); m.setMatrixAt(i, M); const t = 0.72 + 0.4 * q[7]; m.setColorAt(i, C.setRGB(t, t * (0.96 + 0.05 * q[7]), t * (0.9 + 0.1 * q[7]))); }); m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); m.userData.noCollide = true; g.add(m); }
  // plants: grass and herbs on the silt at the sides, a few shrubs rooted against the walls
  const r = ctx.rng(431), T = [[], [], []]; for (let i = 0; i < 2600; i++) { const x = 82 + r() * 131, z = between(x, r()); if (z === null) continue; const [a, b] = gap(x, z), w = a + b, e = Math.abs((a / w - channelAt(x)) * w); if (Math.min(a, b) < 0.25 || r() > smooth(1.2, 3, e) * smooth(-0.25, 0.45, vn3(x * 0.25, 8, z * 0.25))) continue; const k = r(); T[k < 0.07 ? 0 : k < 0.62 ? 1 : 2].push([x, yAt(x, z, [a, b]) - 0.02, z, 0.3 + 0.6 * r() ** 2]); }
  const leaf = foliage(ctx), tone = [[0.30, 0.31, 0.17], [0.19, 0.24, 0.09], [0.33, 0.35, 0.22]]; [tuft('bent', 4, 1.0, 0.72, 0.5, false, r), weed(r), tuft('fine', 5, 0.6, 0.42, 0.9, false, r)].forEach((geo, k) => { const m = new InstancedMesh(geo, leaf, T[k].length); T[k].forEach(([x, y, z, h], i) => { E.set((r() - 0.5) * 0.3, r() * 6.28, (r() - 0.5) * 0.3); M.compose(V.set(x, y, z), Q.setFromEuler(E), S.set(h, h * (0.8 + r() * 0.5), h)); m.setMatrixAt(i, M); const t = 0.8 + r() * 0.45; m.setColorAt(i, C.setRGB(tone[k][0] * t, tone[k][1] * t, tone[k][2] * t)); }); m.receiveShadow = true; m.computeBoundingSphere(); m.userData.noCollide = true; g.add(m); });
  for (const [key, SPEC, seeds, n, lo] of [['shrub-oleander', OLEANDER, [5, 23], 17, 0.55], ['shrub-almond', ALMOND, [3, 47], 9, 0.6]]) { const list = []; for (let i = 0; i < 400 && list.length < n; i++) { const x = 90 + r() * 122, side = r() < 0.5, z = between(x, side ? 0.12 : 0.88); if (z === null) continue; const [a, b] = gap(x, z); if (Math.abs((a / (a + b) - channelAt(x)) * (a + b)) < 1.7 || list.some((q) => Math.hypot(q[0] - x, q[2] - z) < 5)) continue; list.push([x, yAt(x, z, [a, b]) - 0.05, z, lo + r() * 0.5]); }
    seeds.forEach((sd, v) => { const l = list.filter((_, i) => i % 2 === v), D = levels(key, SPEC, sd)[1]; for (const [geo, mm] of [[D.wood, bark(ctx)], [D.leaves, leaf]]) { const m = new InstancedMesh(geo, mm, Math.max(1, l.length)); m.count = l.length; l.forEach(([x, y, z, h], i) => { E.set(0, i * 2.1 + v, 0); M.compose(V.set(x, y, z), Q.setFromEuler(E), S.set(h, h, h)); m.setMatrixAt(i, M); m.setColorAt(i, C.setScalar(0.85 + 0.25 * h01(i, v, 2))); }); m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); g.add(m); } }); }
}
export function build(ctx) {
  const root = new Group(), g = new Group(); let made = false; const go = () => { made = true; make(ctx, g); }; root.add(g);
  if (ctx.standalone) { go(); return root; }
  const plain = ground(ctx, 1.4); root.add(plain);   // seen from afar, through the slot's mouth
  root.userData.update = (t, dt, cam) => { const p = cam.position; if (!made && ((p.x > 66 && p.z < 12) || p.y > 62)) go(); if (made) g.visible = p.x > 58 || p.y > 58; plain.visible = !made || !g.visible; }; return root;
}
