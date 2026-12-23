// The overgrown ground round the palace today: where the dense scrub stands (outlines read off the satellite view), and the
// weeds in the rooms, along the wall feet and in the sunk courts. The weeds are drawn only near the eye.
import { InstancedMesh, Matrix4, Group, BufferGeometry, BufferAttribute, MeshStandardMaterial, DoubleSide, DataTexture, Quaternion, Vector3, SRGBColorSpace, LinearMipmapLinearFilter, LinearFilter, Color } from 'three';
import { COURTS, inside } from './plan.js';
import { hash } from './tex.js';
import { standalone } from './env.js';
import { evenly } from './beds.js';
export const meta = { id: 'apadana-of-susa/scrub', name: { fa: 'بوته‌زار و علف‌ها', en: 'Scrub and weeds' }, kind: 'plant', place: 'apadana-of-susa', made: 'code', size: { w: 400, d: 560, h: 3 }, sources: ['NOTES.md#plants', 'NOTES.md#missing'], budget: { tris: 60000 } };
// [outline, how dense 0..1]
export const THICKETS = [
  [[[-62, -172], [40, -196], [75, -182], [126, -152], [118, -138], [64, -150], [56, -100], [92, -84], [100, -72], [58, -50], [-51, -51], [-55, 12], [-128, 20], [-126, -34], [-104, -60], [-112, -112], [-84, -150]], 0.85],
  [[[-190, -160], [-62, -172], [-84, -150], [-112, -112], [-104, -60], [-126, -34], [-128, 20], [-140, 60], [-146, 160], [-176, 170], [-196, 100], [-196, -120]], 0.3],
  [[[58, -46], [96, -70], [126, -68], [166, -62], [176, -28], [148, -18], [138, 14], [142, 48], [166, 50], [160, 76], [132, 98], [105, 112], [104, 44], [57, 45]], 0.9],
  [[[142, 212], [176, 200], [184, 214], [122, 254], [82, 250], [86, 232]], 0.75], [[[30, 224], [50, 240], [44, 252], [28, 240]], 0.6],
  [[[96, 262], [230, 238], [226, 330], [200, 372], [120, 356], [92, 310]], 0.28], [[[205, 340], [236, 346], [290, 392], [276, 402], [236, 372]], 0.6], [[[140, 385], [182, 385], [176, 426], [142, 426]], 0.8],
  [[[262, 392], [290, 380], [296, 396], [272, 404]], 0.5], [[[228, -190], [250, -170], [262, -160], [240, -150]], 0.6], [[[190, 150], [206, 150], [204, 176], [186, 176]], 0.45], [[[-60, 260], [-36, 300], [-60, 330], [-80, 300]], 0.5]];
export function scrubAt(x, z) { if (x < -200 || x > 300 || z < -200 || z > 430) return 0; let d = 0; for (const [P, q] of THICKETS) if (q > d && inside(P, x, z)) d = q; return d; }
/** the shrubs as a list for the grove */
export function shrubs() {
  const L = []; for (let k = 0; k < 16000 && L.length < 3600; k++) { const x = -200 + hash(k, 1, 77) * 500, z = -200 + hash(k, 2, 77) * 630, d = scrubAt(x, z); if (hash(k, 3, 77) < d * (0.35 + 0.9 * hash(Math.floor(x / 9), Math.floor(z / 9), 78))) L.push({ kind: 'scrub', x, z, s: (0.55 + hash(k, 4, 77) ** 1.6 * 1.05) * (Math.hypot(x - 99, z + 61) < 46 ? 0.62 : 1) }); } return L;
}
let T = null;
function blades() { if (T) return T; const N = 128, D = new Uint8Array(N * N * 4); for (let k = 0; k < N * N; k++) { D[k * 4] = 140; D[k * 4 + 1] = 140; D[k * 4 + 2] = 100; }
  for (let b = 0; b < 70; b++) { const x0 = 40 + hash(b, 1, 6) * 48, x1 = 6 + hash(b, 2, 6) * 116, h = 50 + hash(b, 3, 6) * 74, w = 0.9 + hash(b, 4, 6) * 1.1, v = 140 + hash(b, 5, 6) * 100, dry = hash(b, 6, 6) < 0.3; for (let y = 0; y < h; y++) { const t = y / h, c = x0 + (x1 - x0) * t ** 1.7, r = w * (1 - t) + 0.5; for (let x = Math.ceil(c - r); x <= c + r; x++) if (x >= 0 && x < N) { const k = (y * N + x) * 4, q = 0.6 + 0.4 * t; D[k] = v * q * (dry ? 1.02 : 0.74); D[k + 1] = v * q * (dry ? 0.90 : 0.78); D[k + 2] = v * q * (dry ? 0.66 : 0.52); D[k + 3] = 255; } } }
  T = new DataTexture(D, N, N); T.colorSpace = SRGBColorSpace; T.generateMipmaps = true; T.minFilter = LinearMipmapLinearFilter; T.magFilter = LinearFilter; T.needsUpdate = true; return T; }
/** how likely a weed is at a spot */
function weedAt(x, z) {
  for (const [a, b, c, e] of [COURTS.west, COURTS.middle]) if (x > a && x < c && z > b && z < e) return 0.95;
  const [a, b, c, e] = COURTS.east; if (x > a && x < c && z > b && z < e) return 0.6;
  if (Math.abs(x) < 26 && Math.abs(z) < 26) return Math.abs(x) < 1.6 ? 0 : 0.5; if (z < -36 && z > -54 && Math.abs(x) < 57) return 0.32; if (scrubAt(x, z)) return 0.7; return 0.4;
}
/** wall feet: [[x0, z0, x1, z1], ...] the weeds crowd against them */
export function build(env, feet = []) {
  env = standalone(env, 'today'); const G = new Group(), CAP = 4200, R = 35, cell = 12, grid = new Map(); G.name = 'weeds';
  const put = (x, z, s) => { const k = Math.floor(x / cell) + ',' + Math.floor(z / cell); let q = grid.get(k); if (!q) grid.set(k, q = []); q.push([x, z, s]); };
  for (let k = 0; k < 80000; k++) { const x = -150 + hash(k, 1, 55) * 350, z = -62 + hash(k, 2, 55) * 275; if (hash(Math.floor(x / 5), Math.floor(z / 5), 57) * 0.55 + hash(Math.floor(x / 1.7), Math.floor(z / 1.7), 56) * 0.45 + hash(k, 3, 55) * 0.3 < weedAt(x, z) * 1.1) put(x, z, 0.10 + hash(k, 4, 55) ** 2.5 * 0.34); }
  for (let k = 0; k < 26000; k++) { const x = 200 + hash(k, 1, 65) * 225, z = 60 + hash(k, 2, 65) * 185; if (hash(Math.floor(x / 5), Math.floor(z / 5), 57) * 0.6 + hash(k, 3, 65) * 0.4 < 0.4) put(x, z, 0.09 + hash(k, 4, 65) ** 2.5 * 0.28); }
  feet.forEach(([a, b, c, e], w) => { const P = 2 * (c - a + e - b), n = Math.round(P * 0.9); for (let k = 0; k < n; k++) { let t = hash(k, w, 58) * P; const o = 0.05 + hash(k, w, 59) * 0.35; let x, z; if (t < c - a) { x = a + t; z = b - o; } else if ((t -= c - a) < e - b) { x = c + o; z = b + t; } else if ((t -= e - b) < c - a) { x = a + t; z = e + o; } else { x = a - o; z = b + t - (c - a); } put(x, z, 0.14 + hash(k, w, 60) ** 2 * 0.4); } });
  // two plants: a tuft of dry grass and thistle on crossed cards, and the mallow that lies in round-leaved mats (refs c010, c025)
  const tuft = [], mat = []; for (let q = 0; q < 3; q++) { const a = q * 1.047, c = Math.cos(a) * 0.6, s = Math.sin(a) * 0.6; tuft.push([-c, -0.04, -s, c, -0.04, s, c, 1, s, -c, 1, -s]); }
  for (let q = 0; q < 9; q++) { const a = q * 2.4, r = q ? 0.25 + 0.55 * hash(q, 1, 62) : 0, x = Math.cos(a) * r, z = Math.sin(a) * r, w = 0.42, h = 0.35 + 0.4 * (1 - r), t = (hash(q, 2, 62) - 0.5) * 0.5, u = (hash(q, 3, 62) - 0.5) * 0.5; mat.push([x - w, h - t - u, z - w, x - w, h - t + u, z + w, x + w, h + t + u, z + w, x + w, h + t - u, z - w]); }
  const M = new Matrix4(), Q = new Quaternion(), P = new Vector3(), S = new Vector3(), up = new Vector3(0, 1, 0), C = new Color();
  const mesh = (quads, map, cap, name) => { const g = new BufferGeometry(), p = quads.flat(), n = quads.flatMap(() => [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]), uv = quads.flatMap(() => [0, 0, 1, 0, 1, 1, 0, 1]), i = quads.flatMap((_, k) => [0, 1, 2, 0, 2, 3].map((v) => v + k * 4)); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(n), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.setIndex(i);
    const m = new InstancedMesh(g, evenly(new MeshStandardMaterial({ map, alphaTest: 0.35, side: DoubleSide, roughness: 0.95 }), false, 2.0), cap); m.frustumCulled = false; m.receiveShadow = true; m.count = 0; m.setColorAt(0, C.setRGB(1, 1, 1)); m.userData.noCollide = true; m.name = name; G.add(m); return m; };
  const sets = [mesh(tuft, blades(), CAP, 'weeds'), mesh(mat, rounds(), 1500, 'mallow')], green = (x, z) => hash(Math.floor(x / 7), Math.floor(z / 7), 63) * 0.6 + hash(Math.floor(x / 1.3 + z * 0.4), Math.floor(z / 1.3 - x * 0.4), 64) * 0.4;
  let key = ''; G.userData.update = (cam) => { const cx = cam.position.x, cz = cam.position.z, k = Math.round(cx / 5) + ',' + Math.round(cz / 5) + ',' + Math.round(cam.position.y / 2); if (k === key) return; key = k; const L = [], air = Math.max(0, Math.min(1, (17 - (cam.position.y - env.ground(cx, cz))) / 10)), r = Math.ceil(R / cell), i0 = Math.floor(cx / cell), j0 = Math.floor(cz / cell); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) for (const q of grid.get(i0 + i + ',' + (j0 + j)) || []) { const d = Math.hypot(q[0] - cx, q[1] - cz); if (d < R) L.push([d, q]); }
    L.sort((a, b) => a[0] - b[0]); const n = [0, 0]; for (const [d, w] of L) { if (w[3] === undefined) { w[3] = env.ground(w[0], w[1]); w[4] = hash(Math.round(w[0] * 9), Math.round(w[1] * 9), 4); w[5] = green(w[0], w[1]) > 0.60 && w[4] < 0.62 ? 1 : 0; } const v = w[5], m = sets[v]; if (n[v] >= m.instanceMatrix.count) continue; const f = Math.min(1, (R - d) / 16) * air; if (f < 0.05) continue; const s = w[2] * f, big = 0.35 + 1.25 * hash(Math.round(w[0] * 7), Math.round(w[1] * 7), 5) ** 2; if (v) S.set((0.34 + s * 1.3) * f * big, (0.13 + s * 0.4) * f * (0.5 + big * 0.6), (0.34 + s * 1.3) * f * big * (0.7 + 0.6 * w[4])); else S.set(s * (0.8 + w[4] * 0.6), s * (0.7 + w[4]), s);
      M.compose(P.set(w[0], w[3], w[1]), Q.setFromAxisAngle(up, w[4] * 6.28), S); m.setMatrixAt(n[v], M); m.setColorAt(n[v]++, v ? C.setRGB(1.0 + w[4] * 0.9, 1.08 + w[4] * 0.5, 0.95 + w[4] * 0.4) : w[4] > 0.45 ? C.setRGB(1.35, 1.22, 1.12) : C.setRGB(0.9, 0.95, 0.9)); } sets.forEach((m, v) => { m.count = n[v]; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }); };
  if (!env.cam) G.userData.update({ position: new Vector3(0, 2, 0) }); return G;
}
/** round mallow leaves lying over one another */
let RT = null;
function rounds() { if (RT) return RT; const N = 128, D = new Uint8Array(N * N * 4); for (let k = 0; k < N * N; k++) { D[k * 4] = 92; D[k * 4 + 1] = 112; D[k * 4 + 2] = 58; }
  for (let q = 0; q < 42; q++) { const cx = 18 + hash(q, 1, 65) * 92, cy = 18 + hash(q, 2, 65) * 92, r = 8 + hash(q, 3, 65) * 8, a0 = hash(q, 4, 65) * 6.28, v = 0.62 + 0.38 * q / 42; for (let y = -18; y <= 18; y++) for (let x = -18; x <= 18; x++) { const d = Math.hypot(x, y), an = Math.atan2(y, x) - a0, e = r * (0.9 + 0.09 * Math.cos(an * 7)) * (Math.cos(an) > 0.94 ? 0.25 : 1); if (d > e) continue; const i = Math.round(cx + x), j = Math.round(cy + y); if (i < 0 || j < 0 || i >= N || j >= N) continue; const k = (j * N + i) * 4, t = v * (0.78 + 0.22 * d / r) * (Math.abs(Math.sin(an * 3.5)) < 0.16 ? 1.15 : 1); D[k] = 122 * t; D[k + 1] = 134 * t; D[k + 2] = 86 * t; D[k + 3] = 255; } }
  RT = new DataTexture(D, N, N); RT.colorSpace = SRGBColorSpace; RT.generateMipmaps = true; RT.minFilter = LinearMipmapLinearFilter; RT.magFilter = LinearFilter; RT.needsUpdate = true; return RT; }
