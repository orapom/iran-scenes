// The rock from near. The baked mesh (rock.js) is made for eight metres and more; within a few metres of the visitor its triangles are divided to
// about twelve centimetres here, rounded over their corners, and given the relief one sees at arm's length: broken flakes, scoops, pits, on
// the floors low steps along the beds. The relief fades out with the distance in the vertex shader, down to exactly the baked surface,
// so nothing jumps and nothing gapes where the fine mesh ends. Nothing of it is downloaded. While a cell is shown fine its triangles in
// the baked mesh are folded away, in place, and unfolded when the visitor has gone.
import { Group, Mesh, BufferGeometry, BufferAttribute, Sphere, Vector3 } from 'three';
import { build as rockMaterial, modeAt } from './rock-material.js';
import { vn3, worley, smooth, lerp } from './noise.js';
import { mouthUV, twinUV } from './field.js';
import { EYE } from './site.js';
import { U } from './light.js';
import { holeDist, HOLE_IN } from './hole-field.js';

export const meta = {
  id: 'tang-e-tikab/rock-near', name: { fa: 'سنگ از نزدیک', en: 'The rock from near' }, kind: 'terrain', place: 'tang-e-tikab', made: 'code',
  size: { w: 16, d: 16, h: 16 }, sources: ['cave.jpg', 'nc-big-cave-inside-wide.webp', 'nc-pool-rock-close.webp', 'tange-tikab-of-kazerun-1.jpg'], budget: { tris: 260000 },
};
const CELL = 2.5, FULL = 3.8, GONE = 6.4;   // metres: relief whole up to, relief gone at

// what kind of surface: caves flaked and scooped, the slot's lower walls polished, floors worn in low steps
function kindAt(x, y, z, k) {
  k.polish = x > 82 && z < -8 ? smooth(82, 90, x) * smooth(7.5, 3.4, y - 36 - 0.155 * (x - 84)) : 0; let c = 0;
  if (x < 48 && z < -20) { const [u, q] = mouthUV(x, z); c = u > -26 && u < 24 && y < 72 ? smooth(-3, 1.5, q) : 0; } else if (x > 34 && x < 72 && z > 12) { const [a, q] = twinUV(x, z); c = Math.abs(a) < 15 && y < 54 ? smooth(-3, 0, q) : 0; }
  k.cave = c; return k;
}
// flakes: cells that are each a tilted plane, so neighbours meet in a small step
function flake(x, y, z, salt) { const c = worley(x, y, z, salt), t = c.id * 6.283; return (c.id2 - 0.5) * 0.55 + 0.8 * (c.dx * Math.cos(t) + c.dz * Math.sin(t) + c.dy * (c.id2 - 0.5) * 1.6); }
const K = { polish: 0, cave: 0 };
// the relief in metres out of the baked surface at a point whose normal has the height part ny
export function relief(x, y, z, ny) {
  const k = kindAt(x, y, z, K), P = k.polish, C = k.cave, up = smooth(0.55, 0.85, ny), wx = 0.35 * vn3(x * 1.3, y * 1.3, z * 1.3), b = -0.242 * x + 0.94 * y + 0.242 * z;
  const patch = smooth(-0.45, 0.35, vn3(x * 0.55 + 9, y * 0.55, z * 0.55)), hard = 1 - 0.93 * P;
  let d = 0.055 * vn3(x * 1.5, y * 1.8, z * 1.5) + 0.03 * vn3(x * 3.7, y * 4.4, z * 3.7) + hard * (0.016 * vn3(x * 8.6, y * 9.7, z * 8.6));
  if (hard > 0.1) {
    d += hard * (lerp(0.105, 0.05, up) * (0.35 + 0.65 * patch) * flake(x / 0.62 + wx, b / 0.34, z / 0.62 - wx, 301) + 0.045 * (0.3 + 0.7 * patch) * flake(x / 0.24 + wx, b / 0.15, z / 0.24, 307));
    const c = worley(x / 0.55 + wx, y / 0.42, z / 0.55, 311), e = c.dx * c.dx + c.dy * c.dy + c.dz * c.dz; if (c.id > 0.55) d -= hard * (0.05 + 0.07 * C) * (1 - up * 0.5) * smooth(0.22, 0.02, e);   // scoops and pits
  }
  if (P > 0) { const c = worley(x / 0.7 + wx, y / 0.32, z / 0.7, 313); d += P * 0.05 * (Math.min(1, c.dx * c.dx + c.dy * c.dy + c.dz * c.dz) - 0.3); }
  if (up > 0) { const t = b / 0.085 + 1.5 * vn3(x * 0.8, 3, z * 0.8), f = t - Math.floor(t); d += up * hard * 0.028 * (smooth(0.55, 0.95, f) - f); }
  return (d + 0.02) * (x > 4 && x < 17 && z < -17 && z > -33 ? smooth(HOLE_IN - 0.1, HOLE_IN + 1.8, holeDist(x, y, z)) : 1);   // it dies away toward the hole, which has a fine mesh of its own
}

const nz = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; v[0] /= l; v[1] /= l; v[2] /= l; return v; };
// one cell's triangles, divided until no side is longer than `len`; the choice depends on the side alone, so neighbours agree
function refine(c, tris, len) {
  const { P, N, A, I } = c, F = [], C = [], Q = [], S = [], idx = [], L2 = len * len, map = new Map(), mid = new Map();
  // F: flat place, C: rounded place, Q: normal, S: sky, hollow, up
  const base = (v) => { let i = map.get(v); if (i !== undefined) return i; i = F.length / 3; map.set(v, i); for (let k = 0; k < 3; k++) { F.push(P[v * 3 + k]); C.push(P[v * 3 + k]); } const n = nz([N[v * 12], N[v * 12 + 1], N[v * 12 + 2]]); Q.push(...n); S.push(A[v * 12 + 6] / 255, A[v * 12 + 7] / 255, A[v * 12 + 11] / 255); return i; };
  const half = (a, b) => {
    const h = a < b ? a * 1048576 + b : b * 1048576 + a; let i = mid.get(h); if (i !== undefined) return i; i = F.length / 3; mid.set(h, i); let da = 0, db = 0; const m = [0, 0, 0];
    for (let k = 0; k < 3; k++) { F.push((F[a * 3 + k] + F[b * 3 + k]) / 2); m[k] = (C[a * 3 + k] + C[b * 3 + k]) / 2; da += (m[k] - C[a * 3 + k]) * Q[a * 3 + k]; db += (m[k] - C[b * 3 + k]) * Q[b * 3 + k]; }
    const lim = 0.22 * Math.hypot(C[a * 3] - C[b * 3], C[a * 3 + 1] - C[b * 3 + 1], C[a * 3 + 2] - C[b * 3 + 2]); da = Math.max(-lim, Math.min(lim, da)); db = Math.max(-lim, Math.min(lim, db));
    for (let k = 0; k < 3; k++) C.push(m[k] - 0.42 * (da * Q[a * 3 + k] + db * Q[b * 3 + k])); Q.push(...nz([Q[a * 3] + Q[b * 3], Q[a * 3 + 1] + Q[b * 3 + 1], Q[a * 3 + 2] + Q[b * 3 + 2]])); for (let k = 0; k < 3; k++) S.push((S[a * 3 + k] + S[b * 3 + k]) / 2); return i;
  };
  const far = (a, b) => { const x = F[a * 3] - F[b * 3], y = F[a * 3 + 1] - F[b * 3 + 1], z = F[a * 3 + 2] - F[b * 3 + 2]; return x * x + y * y + z * z > L2; };
  const cut = (a, b, d, n) => {
    const ab = n && far(a, b), bd = n && far(b, d), da = n && far(d, a), k = ab + bd + da; if (!k) { idx.push(a, b, d); return; } n--;
    if (k === 3) { const x = half(a, b), y = half(b, d), z = half(d, a); cut(a, x, z, n); cut(x, b, y, n); cut(z, y, d, n); cut(x, y, z, n); return; }
    if (k === 1) { if (ab) { const x = half(a, b); cut(a, x, d, n); cut(x, b, d, n); } else if (bd) { const x = half(b, d); cut(a, b, x, n); cut(a, x, d, n); } else { const x = half(d, a); cut(a, b, x, n); cut(x, b, d, n); } return; }
    if (!ab) [a, b, d] = [b, d, a]; else if (!bd) [a, b, d] = [d, a, b];   // now ab and bd are the long ones
    const x = half(a, b), y = half(b, d); cut(x, b, y, n); cut(a, x, y, n); cut(a, y, d, n);
  };
  for (const t of tris) cut(base(I[t]), base(I[t + 1]), base(I[t + 2]), 14);
  const n = F.length / 3, R = new Float32Array(n * 3), D = new Float32Array(n), G = new Float32Array(n * 3), H = new Uint8Array(n), ox = c.x, oz = c.z;
  for (let i = 0; i < n; i++) { const a = i * 3, d = D[i] = relief(C[a] + ox, C[a + 1], C[a + 2] + oz, Q[a + 1]); for (let k = 0; k < 3; k++) R[a + k] = C[a + k] - F[a + k] + Q[a + k] * d; H[i] = 255 * Math.min(1, Math.max(0.3, 0.86 + d * 4.5)); }
  // the normals of the broken surface; at the cell's own rim, where the neighbours' triangles are not at hand, they are read from the relief itself
  const E = new Map(); for (let t = 0; t < idx.length; t += 3) { const [a, b, d] = [idx[t] * 3, idx[t + 1] * 3, idx[t + 2] * 3], u = [0, 1, 2].map((k) => F[b + k] + R[b + k] - F[a + k] - R[a + k]), v = [0, 1, 2].map((k) => F[d + k] + R[d + k] - F[a + k] - R[a + k]), m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const q of [a, b, d]) for (let k = 0; k < 3; k++) G[q + k] += m[k]; for (const [p, q] of [[a, b], [b, d], [d, a]]) { const h = p < q ? p * 1048576 + q : q * 1048576 + p; E.set(h, (E.get(h) || 0) + 1); } }
  const rim = new Uint8Array(n); for (const [h, k] of E) if (k === 1) { rim[Math.floor(h / 1048576) / 3] = 1; rim[(h % 1048576) / 3] = 1; }
  for (let i = 0; i < n; i++) { const a = i * 3; if (rim[i]) { const q = [Q[a], Q[a + 1], Q[a + 2]], t = nz(Math.abs(q[1]) < 0.9 ? [q[2], 0, -q[0]] : [0, -q[2], q[1]]), b = [q[1] * t[2] - q[2] * t[1], q[2] * t[0] - q[0] * t[2], q[0] * t[1] - q[1] * t[0]], e = 0.06, X = C[a] + ox, Y = C[a + 1], Z = C[a + 2] + oz, g = (relief(X + t[0] * e, Y + t[1] * e, Z + t[2] * e, q[1]) - D[i]) / e, h = (relief(X + b[0] * e, Y + b[1] * e, Z + b[2] * e, q[1]) - D[i]) / e; for (let k = 0; k < 3; k++) G[a + k] = q[k] - g * t[k] - h * b[k]; } const l = Math.hypot(G[a], G[a + 1], G[a + 2]) || 1; for (let k = 0; k < 3; k++) G[a + k] /= l; }
  const g = new BufferGeometry(), i8 = (A) => Int8Array.from(A, (v) => Math.round(v * 127)); g.setAttribute('position', new BufferAttribute(new Float32Array(F), 3)); g.setAttribute('normal', new BufferAttribute(i8(Q), 3, true)); g.setAttribute('aRelief', new BufferAttribute(R, 3)); g.setAttribute('aFine', new BufferAttribute(i8(G), 3, true)); g.setAttribute('aHollow', new BufferAttribute(H, 1, true));
  const sk = new Uint8Array(n * 2), u8 = new Uint8Array(n); for (let i = 0; i < n; i++) { sk[i * 2] = S[i * 3] * 255; sk[i * 2 + 1] = S[i * 3 + 1] * 255; u8[i] = S[i * 3 + 2] * 255; } g.setAttribute('aSky', new BufferAttribute(sk, 2, true)); g.setAttribute('aUp', new BufferAttribute(u8, 1, true)); g.setIndex(n < 65536 ? new BufferAttribute(new Uint16Array(idx), 1) : new BufferAttribute(new Uint32Array(idx), 1)); return g;
}

// chunks: [{ mesh, x, z (its middle), P, N (Int8 of the packed vertices), A (Uint8 of them), I }]
export function nearRock(ctx, chunks, small) {
  const g = new Group(), K0 = small ? 0.75 : 1, cells = new Map(), mats = {}; let R = GONE * K0;
  const key = (x, y, z) => `${Math.floor(x / CELL)},${Math.floor(y / CELL)},${Math.floor(z / CELL)}`;
  function sort(c) {   // a chunk's triangles by cell, when one first comes near it
    c.cells = new Map(); for (let t = 0; t < c.I.length; t += 3) { let x = 0, y = 0, z = 0; for (let e = 0; e < 3; e++) { const v = c.I[t + e] * 3; x += c.P[v] / 3; y += c.P[v + 1] / 3; z += c.P[v + 2] / 3; } const q = key(x + c.x, y, z + c.z); let o = c.cells.get(q); if (!o) { o = { c, tris: [], box: [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], on: false, mesh: null, used: 0 }; c.cells.set(q, o); } o.tris.push(t); for (let e = 0; e < 3; e++) { const v = c.I[t + e] * 3; for (let d = 0; d < 3; d++) { const p = c.P[v + d] + (d === 0 ? c.x : d === 2 ? c.z : 0); o.box[d] = Math.min(o.box[d], p); o.box[d + 3] = Math.max(o.box[d + 3], p); } } }
    c.keep = c.I.slice();
  }
  const away = (b, p) => Math.hypot(Math.max(b[0] - p.x, 0, p.x - b[3]), Math.max(b[1] - p.y, 0, p.y - b[4]), Math.max(b[2] - p.z, 0, p.z - b[5]));
  function fold(o, on) { const a = o.c.mesh.geometry.index, I = a.array; for (const t of o.tris) for (let e = 0; e < 3; e++) I[t + e] = on ? 0 : o.c.keep[t + e]; a.needsUpdate = true; o.on = on; if (o.mesh) o.mesh.visible = on; }
  let tick = 0; const last = new Vector3(1e9, 0, 0); let busy = true;
  g.userData.update = (t, dt, camera) => {
    const p = camera.position; tick++; if (!busy && last.distanceToSquared(p) < 0.04) return; last.copy(p); busy = false; const want = [];
    const k = K0 * (0.66 + 0.34 * smooth(0.5, 2.2, Math.hypot(p.x - EYE.x, p.y - EYE.y, p.z - EYE.z))); R = GONE * k; U.uNear.value.set(FULL * k, GONE * k + 0.01);
    for (const c of chunks) { const m = CHUNK_HALF + R; if (Math.abs(p.x - c.x) > m || Math.abs(p.z - c.z) > m) { if (c.cells) for (const o of c.cells.values()) if (o.on) fold(o, false); continue; } if (!c.cells) { sort(c); busy = true; } for (const o of c.cells.values()) { const d = away(o.box, p); if (d < R && k > 0) { o.used = tick; if (!o.on) want.push([d, o]); } else if (o.on && d > R + 0.6) fold(o, false); } }
    if (!want.length) return; want.sort((a, b) => a[0] - b[0]); const t0 = performance.now();
    for (const [, o] of want) {
      if (performance.now() - t0 > 7) { busy = true; break; }
      if (!o.mesh) { const geo = refine(o.c, o.tris, small ? 0.17 : 0.145), k = modeAt(o.box[0], o.box[2], o.box[3], o.box[5]), m = o.mesh = new Mesh(geo, mats[k] ||= rockMaterial(ctx, true, k)); m.position.copy(o.c.mesh.position); const b = o.box, q = new Vector3((b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2).sub(m.position); geo.boundingSphere = new Sphere(q, Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]) / 2 + 0.2); m.castShadow = m.receiveShadow = true; m.renderOrder = -1; m.userData.noCollide = true; g.add(m); cells.set(o, 1); }
      fold(o, true);
    }
    if (cells.size > 420) for (const o of [...cells.keys()].filter((q) => !q.on).sort((a, b) => a.used - b.used).slice(0, 160)) { o.mesh.geometry.dispose(); g.remove(o.mesh); o.mesh = null; cells.delete(o); }
  };
  return g;
}
const CHUNK_HALF = 10;
export const build = (ctx) => new Group();   // alone it has nothing to refine: see rock.js
