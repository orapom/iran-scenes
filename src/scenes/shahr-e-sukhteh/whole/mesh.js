// Two small mesh makers for the city. `Mud`: walls, floors, roofs in the ground's own material (land/material.js), each corner with its light
// (ao), tone and coat. `Stuff`: wood, reed, pottery, with a colour a corner and a picture. Faces are plain quads, straight as mud brick is,
// with a slight wear.
import { BufferAttribute, BufferGeometry, ShapeUtils, Vector2, Vector3, Matrix3 } from 'three';
export const lin = (c) => c.map((v) => Math.round(255 * (v / 255) ** 2.2));   // a colour as seen -> as the mesh wants it
export const hash = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };
export const rnd = (seed) => { let s = (seed * 2654435761 + 12345) >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const wear = (x, y, z) => (hash(Math.round(x * 4) * 0.25 + Math.round(y * 5) * 3.1, Math.round(z * 4) * 0.25) - 0.5) * 0.024;
// cuts the triangles from index `a` on until no edge is longer than s: an edge is cut the same way from both sides, so no gap opens
function fine(M, a, s, at) {
  let T = M.I.splice(a); const mid = new Map(), P = M.P, half = (i, j) => { const k = i < j ? i * 1e6 + j : j * 1e6 + i; let m = mid.get(k); if (m === undefined) mid.set(k, m = at((P[i * 3] + P[j * 3]) / 2, (P[i * 3 + 2] + P[j * 3 + 2]) / 2)); return m; }, far = (i, j) => Math.hypot(P[i * 3] - P[j * 3], P[i * 3 + 2] - P[j * 3 + 2]) > s;
  for (let turn = 0; turn < 6; turn++) { const N = []; let cut = false; for (let q = 0; q < T.length; q += 3) { const [i, j, k] = [T[q], T[q + 1], T[q + 2]], u = far(i, j) && half(i, j), v = far(j, k) && half(j, k), w = far(k, i) && half(k, i), n = (u !== false) + (v !== false) + (w !== false); if (!n) { N.push(i, j, k); continue; } cut = true;
    if (n === 3) N.push(i, u, w, u, j, v, w, v, k, u, v, w); else if (n === 1) u !== false ? N.push(i, u, k, u, j, k) : v !== false ? N.push(i, j, v, i, v, k) : N.push(i, j, w, w, j, k); else u === false ? N.push(k, w, v, i, j, v, i, v, w) : v === false ? N.push(i, u, w, u, j, k, u, k, w) : N.push(j, v, u, i, u, v, i, v, k); } T = N; if (!cut) break; }
  for (const i of T) M.I.push(i);
}
export class Mud {
  constructor() { this.P = []; this.N = []; this.S = []; this.L = []; this.G = []; this.I = []; this.n = 0; this.tone = 0.5; this.coat = 1; this.fin = 0; this.room = null; }   // coat: 1 plaster, 0 bare earth; room: the light of the room being built (light-in.js), read at every corner
  v(x, y, z, a, b, c, ao, coat = this.coat, raw = this.tone) { this.P.push(x, y, z); this.N.push(a * 127, b * 127, c * 127); this.S.push(coat * 255, this.fin * 255, raw * 255, 0); const R = this.room; this.L.push(Math.min(255, (R?.day ? Math.max(0.12, ao * R.day(x, y, z, a, b, c)) : ao) * 255), R?.soot ? R.soot(x, y, z, b) * 255 : 0); this.G.push(R?.fire ? Math.min(255, R.fire(x, y, z, a, b, c) * 127) : 0); return this.n++; }
  soot(v) { this.L[this.n * 2 - 1] = Math.max(this.L[this.n * 2 - 1], v * 255); }   // on the corner made last
  // where a wall meets the floor the coat runs round in a curve, wider here and narrower there
  cove(ax, az, bx, bz, y, r = 0.06) {
    const L = Math.hypot(bx - ax, bz - az); if (L < 0.3) return; const ux = (bx - ax) / L, uz = (bz - az) / L, nx = uz, nz = -ux, n = Math.max(1, Math.round(L / 0.6)), o = this.n;
    for (let i = 0; i <= n; i++) { const t = i / n * L, e = i === 0 || i === n ? 0.012 : 0, x = ax + ux * t, z = az + uz * t, k = r * (0.65 + 0.7 * hash(Math.round(x * 3), Math.round(z * 3))); for (const [u, h, up, c] of [[0.006, 1.3, 0.1, 1], [0.35, 0.4, 0.7, 0.85], [1.4, 0.02, 0.98, 0.42]]) this.v(x + nx * (u * k + e), y + h * k, z + nz * (u * k + e), nx * (1 - up * up) ** 0.5, up, nz * (1 - up * up) ** 0.5, 0.97, c, c < 0.5 ? 0.9 : this.tone); }
    for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const q = o + i * 3 + j; this.I.push(q + 1, q, q + 3, q + 1, q + 3, q + 4); }
  }
  quad(a, b, c, d) { this.I.push(a, b, c, a, c, d); }
  // an upright face from a to b (seen from its right hand side going a -> b, x east, z south), from y0 to y1
  wall(ax, az, bx, bz, y0, y1, { ao = 1, foot = 0.75, fine = true, round = true, top = ao, ma = null, mb = null, gy = null, lit = null, rows = null } = {}) {
    const L = Math.hypot(bx - ax, bz - az); if (L < 0.01 || y1 - y0 < 0.01) return; const ux = (bx - ax) / L, uz = (bz - az) / L, nx = uz, nz = -ux;
    if (!fine) { const m = [this.v(ax, y0, az, nx, 0, nz, ao * foot), this.v(ax, y1, az, nx, 0, nz, top), this.v(bx, y1, bz, nx, 0, nz, top), this.v(bx, y0, bz, nx, 0, nz, ao * foot)]; this.quad(...m); return; }
    const n = Math.max(1, Math.round(L / 0.6)), H = y1 - y0, g = gy === null ? 0 : gy - y0, Y = rows ? [0, 0.3, 0.75, 1.3, 1.85, H - 0.05, H] : H > 1 && g > 0.05 && H - g > 1 ? [0, g, g + 0.2, g + 0.6, g + (H - g) * 0.68, H - 0.05, H] : H > 1 ? [0, Math.min(0.9, H * 0.4), H * 0.7, H - 0.05, H] : [0, H - 0.04, H], F = Y.length === 7 && !rows ? [0.62, 0.66, 0.86, 1] : [foot], R = Y.length, o = this.n;
    for (let i = 0; i <= n; i++) for (let j = 0; j < R; j++) {
      const t = i / n * L, x = ax + ux * t, z = az + uz * t, y = y0 + Y[j], last = j === R - 1 && round, end = i === 0 || i === n, e = end ? 0 : wear(x, y, z), k = e - (last ? 0.03 : 0), dn = end ? 0 : (wear(x + ux * 0.4, y, z + uz * 0.4) - wear(x - ux * 0.4, y, z - uz * 0.4)) * 1.2, c = last && (i === 0 ? ma : i === n ? mb : null), sag = last ? (end ? 0.004 : 0.004 + 0.016 * hash(Math.round(x * 9), Math.round(z * 9))) : 0;
      this.v(x + (c ? c[0] : nx) * k, y - sag, z + (c ? c[1] : nz) * k, nx * (last ? 0.6 : 0.99) - ux * dn, last ? 0.75 : 0.02, nz * (last ? 0.6 : 0.99) - uz * dn, (lit ? lit(x, y, z) : 1) * (j === R - 1 ? top : ao) * (j === R - 1 ? 1 : F[j] ?? 1) * (j === 2 && F.length > 1 ? 0.94 + 0.12 * hash(i + ax, az) : 1));
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < R - 1; j++) { const q = o + i * R + j; this.I.push(q, q + 1, q + R, q + 1, q + R + 1, q + R); }
  }
  // a level face over a polygon with holes ([outer, ...holes]); up: seen from above
  flat(rings, y, { ao = 1, coat = this.coat, raw = this.tone, up = true } = {}) {
    const R = rings.map((r) => r.map((p) => new Vector2(p[0], p[1]))); if (R[0].length < 3) return; const T = ShapeUtils.triangulateShape(R[0], R.slice(1)), o = this.n;
    for (const r of rings) for (const p of r) this.v(p[0], y, p[1], 0, up ? 1 : -1, 0, ao, coat, raw);
    const F = R.flat(); for (const [a, b, c] of T) { const s = (F[b].x - F[a].x) * (F[c].y - F[a].y) - (F[b].y - F[a].y) * (F[c].x - F[a].x); if ((s < 0) === up) this.I.push(o + a, o + b, o + c); else this.I.push(o + a, o + c, o + b); }
  }
  // the same, cut into pieces no wider than `s`, so that the light of a room can fall off across it
  field(rings, y, s, o = {}) { const a = this.I.length; this.flat(rings, y, o); fine(this, a, s, (x, z) => this.v(x, y, z, 0, o.up === false ? -1 : 1, 0, o.ao ?? 1, o.coat ?? this.coat, o.raw ?? this.tone)); }
  tri(p, n, ao, coat = 1) { const o = this.n; for (const q of p) this.v(q[0], q[1], q[2], n[0], n[1], n[2], ao, coat); return o; }
  box(x, z, w, d, turn, y0, y1, o = {}) { const c = Math.cos(turn), s = Math.sin(turn), P = [[-w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2]].map(([a, b]) => [x + a * c - b * s, z + a * s + b * c]); for (let i = 0; i < 4; i++) { const a = P[(i + 1) % 4], b = P[i]; this.wall(a[0], a[1], b[0], b[1], y0, y1, { fine: false, ...o }); } this.flat([P], y1, { ao: o.ao ?? 1 }); return P; }
  geometry() { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(this.P), 3)); g.setAttribute('normal', new BufferAttribute(new Int8Array(this.N), 3, true)); g.setAttribute('aS', new BufferAttribute(new Uint8Array(this.S), 4, true)); g.setAttribute('aL', new BufferAttribute(new Uint8Array(this.L), 2, true)); if (this.G.some((v) => v)) g.setAttribute('aG', new BufferAttribute(new Uint8Array(this.G), 1, true)); g.setIndex(new BufferAttribute(this.n > 65535 ? new Uint32Array(this.I) : new Uint16Array(this.I), 1)); g.computeBoundingSphere(); return g; }
}
// the dark where a thing touches the ground: soft round spots, drawn over the floor
export class Shade { constructor() { this.P = []; this.C = []; this.I = []; this.n = 0; }
  spot(x, y, z, r, a = 0.6, k = 1, turn = 0) { const f = typeof y === 'function' ? y : () => y, N = 12, c = Math.cos(turn), s = Math.sin(turn), o = this.n; this.P.push(x, f(x, z) + 0.012, z); this.C.push(0.016, 0.011, 0.007, a); for (const [q, e] of [[0.55, 0.85], [0.78, 0.35], [1, 0]]) for (let i = 0; i < N; i++) { const w = i / N * 6.2832, u = Math.cos(w) * r * q * k, v = Math.sin(w) * r * q, X = x + u * c - v * s, Z = z + u * s + v * c; this.P.push(X, f(X, Z) + 0.012, Z); this.C.push(0.016, 0.011, 0.007, a * e); } for (let i = 0; i < N; i++) { const j = (i + 1) % N, A = o + 1; this.I.push(o, A + j, A + i); for (const m of [0, N]) this.I.push(A + m + i, A + m + j, A + m + N + i, A + m + j, A + m + N + j, A + m + N + i); } this.n += 1 + N * 3; }
  geometry() { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(this.P), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(this.C), 4)); g.setIndex(this.I); g.computeBoundingSphere(); return g; } }
// each building's own shade of plaster, the same near and far
export const toneOf = (seed) => { const v = Math.abs(seed * 0.6180339) % 1; return 0.06 + 0.88 * v; };
const V = new Vector3(), M3 = new Matrix3();
export class Stuff {
  constructor() { this.shade = new Shade(); this.P = []; this.N = []; this.U = []; this.C = []; this.G = []; this.I = []; this.n = 0; this.room = null; }
  v(x, y, z, a, b, c, u, w, col, l = 1) { const R = this.room; if (R?.day) l *= R.day(x, y, z, a, b, c); if (R?.soot && b < -0.4) l *= 1 - 0.6 * R.soot(x, y, z, 0); this.G.push(R?.fire ? Math.min(255, R.fire(x, y, z, a, b, c) * 127) : 0); this.P.push(x, y, z); this.N.push(a * 127, b * 127, c * 127); this.U.push(u, w); this.C.push(Math.min(255, col[0] * l), Math.min(255, col[1] * l), Math.min(255, col[2] * l)); return this.n++; }
  // a round pole from a to b; caps where asked
  pole(a, b, r, col, l = 1, { sides = 6, r2 = r, cap = 0, tile = 0 } = {}) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d) || 1, e = d.map((v) => v / L), q = Math.abs(e[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]; let s = [e[1] * q[2] - e[2] * q[1], e[2] * q[0] - e[0] * q[2], e[0] * q[1] - e[1] * q[0]]; const k = Math.hypot(...s); s = s.map((v) => v / k); const t = [e[1] * s[2] - e[2] * s[1], e[2] * s[0] - e[0] * s[2], e[0] * s[1] - e[1] * s[0]], o = this.n;
    for (let i = 0; i <= sides; i++) { const w = i / sides * 6.2832, c = Math.cos(w), n = Math.sin(w), m = [0, 1, 2].map((j) => s[j] * c + t[j] * n); this.v(a[0] + m[0] * r, a[1] + m[1] * r, a[2] + m[2] * r, ...m, tile + 0.02 + i / sides * 0.21, 0.02, col, l); this.v(b[0] + m[0] * r2, b[1] + m[1] * r2, b[2] + m[2] * r2, ...m, tile + 0.02 + i / sides * 0.21, Math.min(0.98, L * 0.4), col, l); }
    for (let i = 0; i < sides; i++) { const j = o + i * 2; this.I.push(j, j + 2, j + 1, j + 1, j + 2, j + 3); }
    for (const [on, p, g, rr] of [[cap & 1, a, -1, r], [cap & 2, b, 1, r2]]) if (on) { const m = this.v(...p, e[0] * g, e[1] * g, e[2] * g, tile + 0.12, 0.5, col, l * 1.15); for (let i = 0; i <= sides; i++) { const w = i / sides * 6.2832; this.v(...[0, 1, 2].map((j) => p[j] + (s[j] * Math.cos(w) + t[j] * Math.sin(w)) * rr), e[0] * g, e[1] * g, e[2] * g, tile + 0.12 + Math.cos(w) * 0.05, 0.5 + Math.sin(w) * 0.05, col, l * 0.9); if (i) g > 0 ? this.I.push(m, m + i, m + i + 1) : this.I.push(m, m + i + 1, m + i); } }
  }
  // a thing turned on the wheel: profile [[radius, height, colour?]...] from the foot up
  lathe(x, y, z, prof, col, l = 1, { sides = 12, tile = 0.5, lean = 0, wob = 0 } = {}) {
    const o = this.n, K = prof.length, c1 = [0, 0, 0];
    for (let j = 0; j < K; j++) { const [r, h, c = col] = prof[j], a = prof[Math.max(0, j - 1)], b = prof[Math.min(K - 1, j + 1)], dr = b[0] - a[0], dh = b[1] - a[1], m = Math.hypot(dr, dh) || 1; for (let i = 0; i <= sides; i++) { const w = i / sides * 6.2832, cs = Math.cos(w), sn = Math.sin(w), q = 1 + wob * (Math.sin(w * 2 + x * 7) + 0.7 * Math.sin(w * 3 + z * 5 + h * 4)); this.v(x + cs * r * q + lean * h, y + h, z + sn * r * q, cs * dh / m, -dr / m, sn * dh / m, tile + 0.01 + i / sides * 0.23, 0.02 + 0.96 * j / (K - 1), c, l); } }
    for (let j = 0; j < K - 1; j++) for (let i = 0; i < sides; i++) { const q = o + j * (sides + 1) + i, p = q + sides + 1; this.I.push(q, p, q + 1, q + 1, p, p + 1); }
  }
  // a board or block, turned about y
  board(x, y, z, w, h, d, turn, col, l = 1, tile = 0) { const c = Math.cos(turn), s = Math.sin(turn), f = (a, b, e) => [x + a * c - e * s, y + b, z + a * s + e * c]; for (const [n, q] of [[[0, 0, 1], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]]], [[0, 0, -1], [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]]], [[1, 0, 0], [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]]], [[-1, 0, 0], [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]]], [[0, 1, 0], [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]]], [[0, -1, 0], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]]]]) { const o = this.n, N = [n[0] * c - n[2] * s, n[1], n[0] * s + n[2] * c]; q.forEach((e, i) => this.v(...f(e[0] * w / 2, e[1] * h / 2, e[2] * d / 2), ...N, tile + (i === 1 || i === 2 ? 0.23 : 0.02), i > 1 ? 0.95 : 0.05, col, l)); this.I.push(o, o + 1, o + 2, o, o + 2, o + 3); } }
  // reed mats: a level polygon, its picture laid in metres
  mat(rings, y, up, l = 1, col = [255, 255, 255], turn = 0) { const R = rings.map((r) => r.map((p) => new Vector2(p[0], p[1]))); if (R[0].length < 3) return; const T = ShapeUtils.triangulateShape(R[0], R.slice(1)), o = this.n, c = Math.cos(turn), s = Math.sin(turn); for (const r of rings) for (const p of r) this.v(p[0], y, p[1], 0, up ? 1 : -1, 0, (p[0] * c + p[1] * s) * 0.8, (p[1] * c - p[0] * s) * 0.8, col, l); const F = R.flat(); for (const [a, b, e] of T) { const q = (F[b].x - F[a].x) * (F[e].y - F[a].y) - (F[b].y - F[a].y) * (F[e].x - F[a].x); if ((q < 0) === up) this.I.push(o + a, o + b, o + e); else this.I.push(o + a, o + e, o + b); } }
  weave(rings, y, up, s, l, col, turn = 0) { const a = this.I.length, c = Math.cos(turn), q = Math.sin(turn); this.mat(rings, y, up, l, col, turn); fine(this, a, s, (x, z) => this.v(x, y, z, 0, up ? 1 : -1, 0, (x * c + z * q) * 0.8, (z * c - x * q) * 0.8, col, l)); }
  add(g, m, col, l = 1) { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, o = this.n; M3.getNormalMatrix(m); for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i).applyMatrix4(m); const x = V.x, y = V.y, z = V.z; V.fromBufferAttribute(n, i).applyMatrix3(M3).normalize(); this.v(x, y, z, V.x, V.y, V.z, u ? u.getX(i) : 0.1, u ? u.getY(i) : 0.5, col, l); } const I = g.index; if (I) for (let i = 0; i < I.count; i++) this.I.push(o + I.getX(i)); else for (let i = 0; i < p.count; i++) this.I.push(o + i); }
  geometry() { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(this.P), 3)); g.setAttribute('normal', new BufferAttribute(new Int8Array(this.N), 3, true)); g.setAttribute('uv', new BufferAttribute(new Float32Array(this.U), 2)); g.setAttribute('color', new BufferAttribute(new Uint8Array(this.C), 3, true)); if (this.G.some((v) => v)) g.setAttribute('aG', new BufferAttribute(new Uint8Array(this.G), 1, true)); g.setIndex(new BufferAttribute(this.n > 65535 ? new Uint32Array(this.I) : new Uint16Array(this.I), 1)); g.computeBoundingSphere(); return g; }
}
export const inPoly = (r, x, z) => { let c = false; for (let a = 0, b = r.length - 1; a < r.length; b = a++) if (r[a][1] > z !== r[b][1] > z && x < r[a][0] + (r[b][0] - r[a][0]) * (z - r[a][1]) / (r[b][1] - r[a][1])) c = !c; return c; };
