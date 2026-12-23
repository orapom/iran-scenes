// The rough growth of the mound today: connected beds of thistle, umbellifers, mallow and dry stalks, knee to waist high,
// with bare trodden earth between them (refs c010, c022, c027, c132). Where a bed lies is inferred from the look of the photos.
import { InstancedMesh, Matrix4, BufferGeometry, BufferAttribute, MeshStandardMaterial, DoubleSide, DataTexture, Quaternion, Vector3, SRGBColorSpace, LinearMipmapLinearFilter, LinearFilter, RepeatWrapping, Color, Group } from 'three';
import { COURTS } from './plan.js';
import { hash } from './tex.js';
import { standalone } from './env.js';
import { scrubAt } from './scrub.js';
export const meta = { id: 'apadana-of-susa/beds', name: { fa: 'علف‌زار تپه', en: 'Beds of thistle and dry stalks' }, kind: 'plant', place: 'apadana-of-susa', made: 'code', size: { w: 480, d: 600, h: 0.9 }, sources: ['NOTES.md#plants'], budget: { tris: 260000 } };
const vn = (x, z, s) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hash(i, j, s) * (1 - a) + hash(i + 1, j, s) * a) * (1 - b) + (hash(i, j + 1, s) * (1 - a) + hash(i + 1, j + 1, s) * a) * b; };
const step = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** 0..1: how thickly a spot is overgrown */
export function bedAt(x, z) {
  if (x < -205 || x > 440 || z < -205 || z > 440) return 0; const n = vn(x * 0.05, z * 0.05, 71) * 0.55 + vn(x * 0.17, z * 0.17, 72) * 0.32 + vn(x * 0.6, z * 0.6, 73) * 0.13; let lim = 0.50;
  if (Math.abs(x) < 1.9 && z > -30 && z < 30) return 0; if (Math.hypot((x + 122) / 50, (z - 338) / 56) < 1) return 0;
  if (x > 258 && x < 292 && z > 150 && z < 192) return 0;   // the trodden earth round the outer gate
  if (Math.abs(x) < 29 && Math.abs(z) < 29) lim = 0.47; else if (x > -105 && x < 104 && z > -55 && z < 205) lim = 0.545; if (z > 45 && z < 66 && x > 18) lim = 0.7;
  for (const [a, b, c, e] of [COURTS.west, COURTS.middle]) if (x > a && x < c && z > b && z < e) lim = 0.30; const [a, b, c, e] = COURTS.east; if (x > a && x < c && z > b && z < e) lim = z > 108 && x > 38 && z < (x < 56.4 ? 119.5 : 124.5) ? 0.30 : 0.60;
  if (x > 280 && x < 414 && z > 107 && z < 231) lim = 0.68;   // a few weeds on the bare floor of the Royal City excavation
  lim -= 0.20 * scrubAt(x, z);   // closed growth between the shrubs of the thickets
  return step(lim - 0.03, lim + 0.08, n);
}
/** lit from above on both sides: the cards of a plant are not a wall with a dark back */
export function evenly(m, lay = false, near = 0) { m.onBeforeCompile = (s) => { if (near) s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = vec3(position);\n#ifdef USE_INSTANCING\ntransformed *= smoothstep(${(near * 0.4).toFixed(2)}, ${near.toFixed(2)}, distance(cameraPosition, (modelMatrix * instanceMatrix * vec4(0., 0., 0., 1.)).xyz));   // a plant the walker steps into bends out of the way\n#endif`); if (lay) s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = vec3(position);\n#ifdef USE_INSTANCING\nvec3 ic = (modelMatrix * instanceMatrix * vec4(0., 0., 0., 1.)).xyz; float up = cameraPosition.y - ic.y; transformed *= smoothstep(.9, 2.6, distance(cameraPosition, ic)); transformed *= 1. - smoothstep(.24, .5, up / max(1., distance(cameraPosition, ic)) + .14 * (fract(ic.x * 7.31) - .5)) * smoothstep(8., 16., up);   // seen steeply from the air the cards vanish; the stain on the ground stays\n#endif`); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); }; m.customProgramCacheKey = () => 'susa-even' + lay + near; return m; }
let T = null;
/** a sprawling clump seen from the side: thin stems, small leaves, dry heads, a few white umbels */
export function brush() {
  if (T) return T; const N = 256, D = new Uint8Array(N * N * 4); for (let k = 0; k < N * N; k++) { D[k * 4] = 140; D[k * 4 + 1] = 136; D[k * 4 + 2] = 108; }
  const dot = (x, y, r, c, v) => { for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) { if (i < 0 || j < 0 || i >= N || j >= N || (i - x) ** 2 + (j - y) ** 2 > r * r) continue; const k = (j * N + i) * 4; D[k] = Math.min(255, c[0] * v); D[k + 1] = Math.min(255, c[1] * v); D[k + 2] = Math.min(255, c[2] * v); D[k + 3] = 255; } };
  const GREEN = [122, 134, 94], GREY = [160, 162, 142], DRY = [186, 164, 134], STEM = [158, 142, 118], WHITE = [226, 224, 208];
  for (let b = 0; b < 84; b++) { const r = (m) => hash(b, m, 81), x0 = 24 + r(1) * 208, lean = (x0 - 128) / 128 * 40 * r(2) + (r(3) - 0.5) * 46, h = (70 + r(4) * 170) * (1 - 0.45 * ((x0 - 128) / 118) ** 2), dry = r(5) < 0.38, leaf = dry ? DRY : r(6) < 0.35 ? GREY : GREEN; for (let y = 0; y < h; y += 1) { const t = y / h, x = x0 + lean * t * t + Math.sin(y * 0.06 + b) * 2, v = 0.55 + 0.5 * t; dot(x, y, 1.0, STEM, v); if (y > 8 + r(9) * 46 && hash(b, y | 0, 82) < (dry ? 0.15 : 0.28)) { const s = hash(b, y | 0, 83) - 0.5; dot(x + s * 18, y + 2 + Math.abs(s) * 8, 1.6 + 2.4 * hash(b, y | 0, 84), leaf, v * (0.8 + 0.4 * hash(b, y | 0, 85))); } } const tx = x0 + lean, um = r(7); if (um < 0.12) for (let k = 0; k < 14; k++) dot(tx + (hash(b, k, 86) - 0.5) * 22, h + (hash(b, k, 87) - 0.5) * 6, 2, WHITE, 1); else if (dry) for (let k = 0; k < 5; k++) dot(tx + (hash(b, k, 88) - 0.5) * 9, h - k * 5, 3, DRY, 0.8); }
  T = new DataTexture(D, N, N); T.colorSpace = SRGBColorSpace; T.generateMipmaps = true; T.minFilter = LinearMipmapLinearFilter; T.magFilter = LinearFilter; T.anisotropy = 4; T.wrapS = RepeatWrapping; T.needsUpdate = true; return T;
}
/** free(x, z): true where nothing may grow (tracks) */
export function build(env, free = () => false) {
  env = standalone(env, 'today'); const G = new Group(), L = []; G.name = 'beds';
  // far and near: wide low mats every 2.8 m; near the eye fine clumps between them
  const steep = (x, z) => Math.hypot(env.ground(x + 2, z) - env.ground(x - 2, z), env.ground(x, z + 2) - env.ground(x, z - 2)) > 2.2;   // no mats on banks and faces
  const ST = 2.8; for (let j = 0; j < 230; j++) for (let i = 0; i < 230; i++) { const k = j * 230 + i, x = -204 + (i + hash(k, 1, 91)) * ST, z = -204 + (j + hash(k, 2, 91)) * ST, d = bedAt(x, z); if (d < 0.22 + hash(k, 3, 91) * 0.5 || free(x, z) || steep(x, z)) continue; L.push([x, z, d, k]); }
  const clump = (cards, rep) => { const p = [], uv = [], n = [], ix = []; for (const [a, r, h, o, c] of cards) { const s = Math.sin(a), q = Math.cos(a), k = p.length / 3; for (const [u, v] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { p.push(q * u * r - s * (o + v * c), v * h - 0.05, s * u * r + q * (o + v * c)); n.push(-s * 0.25 + q * u * 0.2, 0.95, q * 0.25 + s * u * 0.2); uv.push((u + 1) / 2 * rep, v); } ix.push(k, k + 1, k + 2, k, k + 2, k + 3); }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(n), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.setIndex(ix); return g; };
  // far mats: eleven small tufts, each its own way round
  const g = (() => { const p = [], uv = [], n = [], ix = [], q4 = (P, U) => { const k = p.length / 3; P.forEach((v, i) => { p.push(...v); uv.push(...U[i]); n.push(v[0] * 0.25, 0.95, v[2] * 0.25); }); ix.push(k, k + 1, k + 2, k, k + 2, k + 3); }; for (let i = 0; i < 11; i++) { const a = i * 2.4, r = i ? 0.25 + 0.55 * hash(i, 1, 99) : 0, x = Math.cos(a) * r, z = Math.sin(a) * r, t = hash(i, 2, 99) * 3.14, c = Math.cos(t) * 0.34, s = Math.sin(t) * 0.34, h = 0.70 + 0.35 * hash(i, 3, 99); q4([[x - c, -0.05, z - s], [x + c, -0.05, z + s], [x + c, h, z + s], [x - c, h, z - s]], [[0, 0], [1, 0], [1, 1], [0, 1]]); } const G = new BufferGeometry(); G.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); G.setAttribute('normal', new BufferAttribute(new Float32Array(n), 3)); G.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); G.setIndex(ix); return G; })();
  const fine = clump([[0.2, 1, 1, 0.3, 0.3], [1.3, 1, 0.9, -0.2, -0.3], [2.4, 1, 0.95, 0.12, 0.3], [3.5, 0.9, 0.8, 0.5, 0.4]], 1);
  // in blocks of 80 m, so that those behind the eye are not drawn
  const cells = new Map(); for (const t of L) { const k = Math.floor(t[0] / 80) + ',' + Math.floor(t[1] / 80); (cells.get(k) || cells.set(k, []).get(k)).push(t); }
  const mat = evenly(new MeshStandardMaterial({ map: brush(), alphaTest: 0.32, side: DoubleSide, roughness: 0.95 }), true), M = new Matrix4(), Q = new Quaternion(), P = new Vector3(), S = new Vector3(), up = new Vector3(0, 1, 0), C = new Color();
  for (const list of cells.values()) { const m = new InstancedMesh(g, mat, list.length); list.forEach(([x, z, d, k], i) => { const q = (o) => hash(k, o, 92), w = 1.35 + q(1) * 0.7, h = (0.32 + 0.34 * q(2) * (0.4 + 0.6 * d)) * (q(3) > 0.9 ? 1.5 : 1), t = vn(x * 0.09, z * 0.09, 93) * 0.7 + q(4) * 0.3; M.compose(P.set(x, env.ground(x, z), z), Q.setFromAxisAngle(up, q(5) * 6.28), S.set(w, h, w)); m.setMatrixAt(i, M); m.setColorAt(i, tone(C, t, q(6))); }); m.computeBoundingSphere(); m.receiveShadow = true; m.userData.noCollide = true; m.name = 'beds'; G.add(m); }
  const CAP = 2600, S2 = 1.05, R = 34, near = new InstancedMesh(fine, mat, CAP), memo = new Map(); near.count = 0; near.frustumCulled = false; near.receiveShadow = true; near.userData.noCollide = true; near.name = 'beds-near'; near.setColorAt(0, C.setRGB(1, 1, 1)); G.add(near); let key = '';
  G.userData.update = (cam) => { const cx = cam.position.x, cz = cam.position.z, id = Math.round(cx / 4) + ',' + Math.round(cz / 4); if (id === key) return; key = id; const i0 = Math.floor(cx / S2), j0 = Math.floor(cz / S2), r = Math.ceil(R / S2); let n = 0;
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r && n < CAP; i++) { const a = i0 + i, b = j0 + j, dd = Math.hypot(i, j) * S2; if (dd > R) continue; const mk = a * 8192 + b; let e = memo.get(mk); if (e === undefined) { const x = (a + hash(a, b, 95)) * S2, z = (b + hash(a, b, 96)) * S2, d = bedAt(x, z); e = d < 0.12 + hash(a, b, 97) * 0.6 || free(x, z) ? null : [x, env.ground(x, z), z, d]; memo.set(mk, e); } if (!e) continue;
      const q = (o) => hash(a * 31 + b, o, 98), f = Math.min(1, (R - dd) / 9), w = (0.34 + q(1) * 0.42) * (0.5 + 0.5 * f), h = (0.26 + 0.44 * q(2) * (0.4 + 0.6 * e[3])) * f * (q(3) > 0.88 ? 1.7 : 1), t = vn(e[0] * 0.09, e[2] * 0.09, 93) * 0.7 + q(4) * 0.3; M.compose(P.set(e[0], e[1], e[2]), Q.setFromAxisAngle(up, q(5) * 6.28), S.set(w, h, w)); near.setMatrixAt(n, M); near.setColorAt(n++, tone(C, t, q(6))); }
    near.count = n; near.instanceMatrix.needsUpdate = true; near.instanceColor.needsUpdate = true; if (memo.size > 60000) memo.clear(); };
  return G;
}
const tone = (C, t, q) => (t > 0.50 ? C.setRGB(1.08 + q * 0.24, 0.98 + q * 0.1, 0.90) : C.setRGB(0.72 + q * 0.25, 0.86 + q * 0.12, 0.70));
