// Trees and shrubs: eucalyptus, tamarisk and konar (Christ's thorn jujube) today; date palms, tamarisk and garden trees then.
// Leaves are small cards on a branching frame, instanced, with two levels of detail.
import { InstancedMesh, Matrix4, Group, BufferGeometry, BufferAttribute, MeshStandardMaterial, DoubleSide, DataTexture, Quaternion, Vector3, Euler, SRGBColorSpace, LinearMipmapLinearFilter, LinearFilter, Color } from 'three';
import { Geo } from './geo.js';
import { hash } from './tex.js';
export const meta = { id: 'apadana-of-susa/trees', name: { fa: 'درختان', en: 'Trees' }, kind: 'tree', place: 'apadana-of-susa', made: 'code', size: { w: 9, d: 9, h: 13 }, sources: ['NOTES.md#plants'], budget: { tris: 220000 } };
let leafT = null, frondT = null;
function leafTex() { if (leafT) return leafT; const N = 128, D = new Uint8Array(N * N * 4); for (let k = 0; k < N * N; k++) { D[k * 4] = 120; D[k * 4 + 1] = 130; D[k * 4 + 2] = 90; }
  for (let q = 0; q < 60; q++) { const cx = 14 + hash(q, 1, 8) * 100, cy = 14 + hash(q, 2, 8) * 100, a = hash(q, 3, 8) * 6.28, L = 9 + hash(q, 4, 8) * 11, w = 2.4 + hash(q, 5, 8) * 2.4, v = 150 + hash(q, 6, 8) * 90, c = Math.cos(a), s = Math.sin(a); for (let y = -20; y <= 20; y++) for (let x = -20; x <= 20; x++) { const u = (x * c + y * s) / L, t = (y * c - x * s) / w; if (u * u + Math.abs(t) * (1 + u * u) < 1) { const i = Math.round(cx + x), j = Math.round(cy + y); if (i < 0 || j < 0 || i >= N || j >= N) continue; const k = (j * N + i) * 4, z = Math.abs(t) < 0.18 ? 1.12 : 1; D[k] = v * z; D[k + 1] = Math.min(255, v * 1.04 * z); D[k + 2] = v * 0.86; D[k + 3] = 255; } } }
  return (leafT = mk(D, N)); }
function frondTex() { if (frondT) return frondT; const N = 128, D = new Uint8Array(N * N * 4); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N, v = (y / N - 0.5) * 2, k = (y * N + x) * 4, w = Math.sin(Math.min(1, u * 1.15 + 0.06) * Math.PI) ** 0.6, t = ((x + Math.abs(v) * -34 + 400) % 7) / 7, on = Math.abs(v) < 0.05 || (Math.abs(v) < w && t < 0.58 && u > 0.08); D[k] = 196 + 30 * t; D[k + 1] = 206 + 30 * t; D[k + 2] = 160; D[k + 3] = on ? 255 : 0; } return (frondT = mk(D, N)); }
function mk(D, N) { const t = new DataTexture(D, N, N); t.colorSpace = SRGBColorSpace; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t; }
// cards: { p, n, uv, c, i }
const cards = () => ({ p: [], n: [], uv: [], c: [], i: [] });
function card(o, c, size, rx, ry, rz, centre, tint) { const e = new Euler(rx, ry, rz), v = new Vector3(), k = o.p.length / 3; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.set(a * size / 2, b * size / 2, 0).applyEuler(e); o.p.push(c[0] + v.x, c[1] + v.y, c[2] + v.z); const nx = c[0] - centre[0] + v.x * 0.4, ny = (c[1] - centre[1]) * 0.8 + 1.2, nz = c[2] - centre[2] + v.z * 0.4, l = Math.hypot(nx, ny, nz); o.n.push(nx / l, ny / l, nz / l); o.uv.push((a + 1) / 2, (b + 1) / 2); o.c.push(...tint); } o.i.push(k, k + 1, k + 2, k, k + 2, k + 3); }
function geoOf(o) { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(o.p), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(o.n), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(o.uv), 2)); g.setAttribute('color', new BufferAttribute(new Float32Array(o.c), 3)); g.setIndex(o.i); return g; }
const KIND = {
  // [height, trunk radius, crown clusters: spread, count, card size, colour, drooping, trunk colour]
  eucalyptus: { h: 12, r: 0.28, spread: 3.0, base: 0.34, tall: 1.5, n: 26, card: 0.95, col: [0.36, 0.43, 0.27], trunk: [0.72, 0.66, 0.56], fork: 5 },
  tamarisk: { h: 6.5, r: 0.2, spread: 2.9, base: 0.18, tall: 0.95, n: 24, card: 0.85, col: [0.38, 0.44, 0.30], trunk: [0.42, 0.34, 0.27], fork: 6 },
  konar: { h: 7.2, r: 0.32, spread: 4.1, base: 0.26, tall: 0.72, n: 34, card: 0.95, col: [0.25, 0.37, 0.14], trunk: [0.40, 0.33, 0.27], fork: 7 },
  bush: { h: 1.5, r: 0.03, spread: 1.0, base: 0.05, tall: 0.7, n: 9, card: 0.6, col: [0.34, 0.40, 0.20], trunk: [0.4, 0.34, 0.26], fork: 4 },
  scrub: { h: 2.3, r: 0.03, spread: 1.7, base: 0.04, tall: 0.7, n: 9, card: 0.62, col: [0.30, 0.33, 0.19], trunk: [0.4, 0.34, 0.26], fork: 4 },
  cypress: { h: 11, r: 0.2, spread: 0.95, base: 0.06, tall: 3.4, n: 30, card: 0.8, col: [0.16, 0.24, 0.12], trunk: [0.4, 0.33, 0.26], fork: 1 },
};
function tree(kind, seed, lod) {
  const K = KIND[kind], g = new Geo(), o = cards(), R = (k) => hash(k, seed, 91), top = K.h, c0 = [0, top * (0.5 + K.base * 0.5), 0]; g.tint(...K.trunk);
  const lean = [(R(1) - 0.5) * 0.8, 0, (R(2) - 0.5) * 0.8], fork = top * K.base + 0.4; limb(g, [0, -0.4, 0], [lean[0] * 0.5, fork, lean[2] * 0.5], K.r, K.r * 0.72, lod ? 5 : 8, seed);
  const tips = []; for (let k = 0; k < K.fork; k++) { const a = k / K.fork * 6.28 + R(k + 5), q = K.spread * (0.45 + 0.5 * R(k + 15)), y = fork + (top - fork) * (0.35 + 0.5 * R(k + 25)), e = [lean[0] + Math.cos(a) * q, y, lean[2] + Math.sin(a) * q]; limb(g, [lean[0] * 0.5, fork - 0.2, lean[2] * 0.5], e, K.r * 0.45, K.r * 0.14, lod ? 4 : 6, seed + k); tips.push(e); }
  const n = K.n; for (let k = 0; k < n; k++) {   // clusters of leaf cards over the crown
    const a = R(k + 40) * 6.28, u = R(k + 80) * 2 - 1, q = Math.sqrt(1 - u * u) * (0.5 + 0.5 * R(k + 120)), cy = fork + (top - fork) * 0.5, t = kind === 'cypress' ? (k + 0.5) / n : 0;
    let c = [lean[0] + Math.cos(a) * q * K.spread, cy + u * (top - fork) * 0.5, lean[2] + Math.sin(a) * q * K.spread]; if (kind === 'cypress') { const w = K.spread * Math.sin(Math.min(1, (1 - t) * 1.25 + 0.05) * 1.57) * (t < 0.06 ? 0.7 : 1); c = [Math.cos(a) * w * 0.55, 0.7 + t * (top - 1), Math.sin(a) * w * 0.55]; } else if (k < tips.length) c = tips[k];
    const m = lod ? (kind === 'scrub' ? 5 : 12) : 60, s = lod ? K.card * (kind === 'scrub' ? 2.7 : 2.2) : K.card * 1.15, w = kind === 'cypress' ? 0.45 : K.spread * 0.34; for (let j = 0; j < m; j++) { const r = (z) => hash(k * 64 + j, z, seed + 5) - 0.5, p = [c[0] + r(1) * w * 2, c[1] + r(2) * w * 1.7 - (kind === 'eucalyptus' || kind === 'tamarisk' ? Math.abs(r(6)) * 0.9 : 0), c[2] + r(3) * w * 2], depth = Math.min(1, Math.hypot(p[0] - c0[0], (p[1] - c0[1]) * K.spread / (top * 0.5), p[2] - c0[2]) / K.spread), b = (0.42 + 0.58 * depth) * (0.8 + 0.4 * hash(j, k, 3)); card(o, p, s * (0.75 + r(4) * 0.6), r(5) * 2.4, r(7) * 6.28, r(8) * 3, c0, [K.col[0] * b, K.col[1] * b, K.col[2] * b]); }
  }
  return [g.build(), geoOf(o)];
}
function limb(g, a, b, r0, r1, seg, seed) { const n = 4, P = []; for (let k = 0; k <= n; k++) { const t = k / n, w = Math.sin(t * 3.14) * r0 * 1.2; P.push([a[0] + (b[0] - a[0]) * t + (hash(k, seed, 1) - 0.5) * w, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + (hash(k, seed, 2) - 0.5) * w]); } for (let k = 0; k < n; k++) g.rod(P[k], P[k + 1], r0 + (r1 - r0) * (k + 0.5) / n, seg); }
function palm(seed, lod) {
  const g = new Geo(), o = cards(), H = 9 + hash(seed, 1, 5) * 3; g.tint(0.46, 0.37, 0.28); const pr = [], n = lod ? 5 : 26; for (let k = 0; k <= n; k++) pr.push([(0.30 - 0.07 * k / n) * (lod ? 1 : k % 2 ? 1.12 : 0.92), -0.3 + (H + 0.3) * k / n]); g.lathe(0, 0, pr, lod ? 6 : 10);
  const N = lod ? 16 : 34; for (let k = 0; k < N; k++) { const a = k * 2.4 + hash(k, seed, 4) * 0.4, up = 1.25 - 2.0 * (k / N), L = 3.6 + hash(k, seed, 6) * 0.9, sg = lod ? 2 : 5, dx = Math.cos(a), dz = Math.sin(a); let p = [0, H - 0.1, 0], e = up; const b = 0.75 + 0.35 * (1 - k / N), T = [0.30 * b, 0.38 * b, 0.20 * b]; const base = o.p.length / 3;
    for (let s = 0; s <= sg; s++) { const t = s / sg, w = 0.62; const nx = -dx * Math.sin(e), ny = Math.cos(e), nz = -dz * Math.sin(e); for (const q of [-1, 1]) { o.p.push(p[0] - dz * w * q, p[1] - 0.12, p[2] + dx * w * q); o.n.push(nx * 0.5 - dz * q * 0.2, ny * 0.8 + 0.3, nz * 0.5 + dx * q * 0.2); o.uv.push(t, (q + 1) / 2); o.c.push(...T); } if (s) { const v = base + s * 2; o.i.push(v - 2, v - 1, v, v, v - 1, v + 1); } p = [p[0] + dx * Math.cos(e) * L / sg, p[1] + Math.sin(e) * L / sg, p[2] + dz * Math.cos(e) * L / sg]; e -= 1.5 / sg * (0.7 + t); } }
  return [g.build(), geoOf(o)];
}
/** list: [{ kind, x, z, s }]; returns a group with update(camera) for the level of detail */
export function* grove(env, list, near = 60) {
  const G = new Group(); G.name = 'trees'; const wood = env.wood || (env.wood = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })), mats = {}, sets = [];
  const leaf = (t) => mats[t] || (mats[t] = new MeshStandardMaterial({ map: t === 'palm' ? frondTex() : leafTex(), alphaTest: 0.3, vertexColors: true, side: DoubleSide, roughness: 0.85, color: new Color(1.15, 1.12, 1.0) }));
  for (const kind of new Set(list.map((t) => t.kind))) for (let v = 0; v < 2; v++) { const L = list.filter((t, k) => t.kind === kind && k % 2 === v); if (!L.length) continue; const lv = []; for (let q = 0; q < 2; q++) { const [a, b] = kind === 'palm' ? palm(v + 1, q) : tree(kind, v + 3, q), cap = q ? L.length : Math.min(L.length, kind === 'bush' ? 40 : kind === 'scrub' ? 14 : 9), T = new InstancedMesh(a, wood, cap), F = new InstancedMesh(b, leaf(kind === 'palm' ? 'palm' : 'leaf'), cap); for (const m of [T, F]) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.count = 0; m.userData.noCollide = true; G.add(m); } lv.push([T, F]); } sets.push({ L, lv, kind }); yield; }
  const M = new Matrix4(), Q = new Quaternion(), P = new Vector3(), S = new Vector3(), up = new Vector3(0, 1, 0); let key = '';
  for (const t of list) { t.y = t.y ?? env.ground(t.x, t.z); t.r = hash(Math.round(t.x * 10), Math.round(t.z * 10), 2) * 6.28; }
  G.userData.update = (cam) => { const k = Math.round(cam.position.x / 6) + ',' + Math.round(cam.position.z / 6); if (k === key) return; key = k; for (const { L, lv, kind } of sets) { const n = [0, 0], cap = lv[0][0].instanceMatrix.count, lim = kind === 'bush' || kind === 'scrub' ? 26 : near; const s = L.map((t) => [(t.x - cam.position.x) ** 2 + (t.z - cam.position.z) ** 2, t]).sort((a, b) => a[0] - b[0]); for (const [d, t] of s) { const q = d < lim * lim && n[0] < cap ? 0 : 1; M.compose(P.set(t.x, t.y, t.z), Q.setFromAxisAngle(up, t.r), S.setScalar(t.s || 1)); lv[q][0].setMatrixAt(n[q], M); lv[q][1].setMatrixAt(n[q]++, M); } lv.forEach((p, q) => p.forEach((m) => { m.count = n[q]; m.instanceMatrix.needsUpdate = true; })); } };
  G.userData.posts = list.filter((t) => t.kind !== 'bush' && t.kind !== 'scrub').map((t) => [t.x, t.z, 0.4]); return G;
}
