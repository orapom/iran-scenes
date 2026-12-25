// A small sculpting kit for organic stone and animals when Blender is not at hand: shapes are distance functions blended into
// one field, meshed by surface nets, simplified and written as a small GLB for convert.mjs. Metres, y up, faces +z.
//   begin(); ell(...); tube(...); ...; const mesh = await part({ name, lo, hi, H, tris }); writeGLB(file, [mesh, ...]);
// From src/scenes/bishapur/sculta/field.mjs. Used by gen.mjs.
import { writeFileSync } from 'node:fs';
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js';

const { min, max, abs, hypot, sin, cos, PI, floor, sqrt, exp, atan2 } = Math;
export const clamp = (v, a, b) => max(a, min(b, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const hash = (x, y, z) => { let h = (x * 374761393 + y * 668265263 + z * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
export const vn = (x, y, z) => { const i = floor(x), j = floor(y), k = floor(z), u = ss(0, 1, x - i), v = ss(0, 1, y - j), w = ss(0, 1, z - k), c = (a, b, e) => hash(i + a, j + b, k + e); return mix(mix(mix(c(0, 0, 0), c(1, 0, 0), u), mix(c(0, 1, 0), c(1, 1, 0), u), v), mix(mix(c(0, 0, 1), c(1, 0, 1), u), mix(c(0, 1, 1), c(1, 1, 1), u), v), w); };

// ---- the shapes, in order: [box, distance, blend radius, cut]; begin() clears them for the next part
let S = [], PAD = 1;   // PAD: how many blend radii round its box a shape is still felt (long flat shapes with a wide blend need more, or the box shows as a crack)
export const begin = (pad = 1) => { S = []; PAD = pad; };
export const put = (lo, hi, f, k = 0.01, cut = false) => S.push({ lo: lo.map((v) => v - 0.03 - k * PAD), hi: hi.map((v) => v + 0.03 + k * PAD), f, k, cut });
export const ell = (c, r, k, o = {}) => { const m = max(...r); put(c.map((v) => v - m), c.map((v) => v + m), (x, y, z) => { let a = x - c[0], b = y - c[1], e = z - c[2]; if (o.rz) { const q = cos(o.rz), s = sin(o.rz); [a, b] = [q * a + s * b, q * b - s * a]; } if (o.rx) { const q = cos(o.rx), s = sin(o.rx); [b, e] = [q * b + s * e, q * e - s * b]; } const k0 = hypot(a / r[0], b / r[1], e / r[2]), k1 = hypot(a / r[0] ** 2, b / r[1] ** 2, e / r[2] ** 2); return (k0 < 1e-5 ? -min(...r) : k0 * (k0 - 1) / k1) + (o.d ? o.d(x, y, z) : 0); }, k, o.cut); };
// a swept round shape through points [x, y, z, r], straight between them; d: relief(x, y, z, t along)
export const tube = (P, k, o = {}) => { const R = max(...P.map((p) => p[3])), I = [0, 1, 2]; put(I.map((a) => min(...P.map((p) => p[a])) - R), I.map((a) => max(...P.map((p) => p[a])) + R), (x, y, z) => { let b = 9; for (let i = 0; i < P.length - 1; i++) { const p = P[i], q = P[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], t = clamp(((x - p[0]) * dx + (y - p[1]) * dy + (z - p[2]) * dz) / (dx * dx + dy * dy + dz * dz), 0, 1), d = hypot(x - p[0] - t * dx, y - p[1] - t * dy, z - p[2] - t * dz) - mix(p[3], q[3], t) + (o.d ? o.d(x, y, z, (i + t) / (P.length - 1)) : 0); if (d < b) b = d; } return b; }, k, o.cut); };
export const curve = (P, n) => { const o = [], m = P.length, at = (i) => (i < 0 ? P[0].map((v, a) => 2 * v - P[1][a]) : i >= m ? P[m - 1].map((v, a) => 2 * v - P[m - 2][a]) : P[i]); for (let j = 0; j <= n; j++) { const s = j / n * (m - 1), i = min(m - 2, floor(s)), t = s - i, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; o.push(b.map((_, q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3))); } return o; };
// a rounded box, turned about x then z then y
export const box = (c, h, k, o = {}) => { const m = hypot(...h), r = o.r ?? 0.006, [cx, sx, cz, sz, cy, sy] = [cos(o.rx || 0), sin(o.rx || 0), cos(o.rz || 0), sin(o.rz || 0), cos(o.ry || 0), sin(o.ry || 0)]; put(c.map((v) => v - m), c.map((v) => v + m), (x, y, z) => { let a = x - c[0], b = y - c[1], e = z - c[2]; [a, e] = [cy * a - sy * e, sy * a + cy * e]; [a, b] = [cz * a + sz * b, cz * b - sz * a]; [b, e] = [cx * b + sx * e, cx * e - sx * b]; const p = abs(a) - h[0] + r, q = abs(b) - h[1] + r, s = abs(e) - h[2] + r; return hypot(max(p, 0), max(q, 0), max(s, 0)) + min(max(p, q, s), 0) - r + (o.d ? o.d(a, b, e) : 0); }, k, o.cut); };
// a body of level ellipses: rows [y, half width, half depth, centre x, centre z]; d: relief(angle, y)
export const loft = (R, k, d) => { const y0 = R[0][0], y1 = R[R.length - 1][0], W = max(...R.map((r) => r[1] + abs(r[3] || 0))), D = max(...R.map((r) => r[2] + abs(r[4] || 0))); put([-W, y0, -D], [W, y1, D], (x, y, z) => { const v = clamp(y, y0, y1); let i = 0; while (i < R.length - 2 && v > R[i + 1][0]) i++; const p = R[i], q = R[i + 1], t = ss(0, 1, (v - p[0]) / (q[0] - p[0])) * 0.5 + (v - p[0]) / (q[0] - p[0]) * 0.5, a = mix(p[1], q[1], t), b = mix(p[2], q[2], t), X = x - mix(p[3] || 0, q[3] || 0, t), Z = z - mix(p[4] || 0, q[4] || 0, t), k0 = hypot(X / a, Z / b), k1 = hypot(X / a / a, Z / b / b); const e = (k0 < 1e-4 ? -min(a, b) : k0 * (k0 - 1) / k1) + (d ? d(atan2(X / a, Z / b), y) : 0); return max(e, y0 - y, y - y1); }, k); };
// a belt round an upright body
export const band = (r, y0, tilt, h, th) => { const [a, b] = r; put([-a - 0.03, y0 - h - abs(tilt) * a, -b - 0.03], [a + 0.03, y0 + h + abs(tilt) * a, b + 0.03], (x, y, z) => { const k0 = hypot(x / a, z / b), k1 = hypot(x / a / a, z / b / b), e = k0 < 0.1 ? -0.1 : k0 * (k0 - 1) / k1, v = y - y0 - tilt * x; return hypot(max(abs(e) - th, 0), max(abs(v) - h, 0)) + min(max(abs(e) - th, abs(v) - h), 0) - 0.004; }, 0.003); };

// ---- the field and its mesh. lo, hi: the box; H: the grid's step; grain: roughness in metres; tris: how many to keep (a list gives several levels);
// weight(x, y, z): how much more a place counts for the simplifier
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k / 4; };
export async function part({ name, lo, hi, H, tris: levels, grain = 0.0018, weight, maxErr = 0.02 }) {
await MeshoptSimplifier.ready; const B = 8, N = hi.map((v, a) => Math.ceil((v - lo[a]) / H / B) * B), val = new Float32Array((N[0] + 1) * (N[1] + 1) * (N[2] + 1)).fill(1), id = (i, j, k) => i + (N[0] + 1) * (j + (N[1] + 1) * k);
const evalAt = (L, x, y, z) => { let d = 1; for (const s of L) { if (x < s.lo[0] || x > s.hi[0] || y < s.lo[1] || y > s.hi[1] || z < s.lo[2] || z > s.hi[2]) continue; const e = s.f(x, y, z); d = s.cut ? -smin(-d, e, s.k) : smin(d, e, s.k); } return d; };
for (let bk = 0; bk < N[2]; bk += B) for (let bj = 0; bj < N[1]; bj += B) for (let bi = 0; bi < N[0]; bi += B) {
  const a = [bi, bj, bk].map((v, q) => lo[q] + v * H), b = a.map((v) => v + B * H), L = S.filter((s) => s.lo.every((v, q) => v <= b[q]) && s.hi.every((v, q) => v >= a[q])); if (!L.length) continue;
  for (let k = 0; k <= B; k++) for (let j = 0; j <= B; j++) for (let i = 0; i <= B; i++) { const x = a[0] + i * H, y = a[1] + j * H, z = a[2] + k * H; val[id(bi + i, bj + j, bk + k)] = evalAt(L, x, y, z) + grain * (vn(x * 60, y * 60, z * 60) - 0.5); }
}
const cell = new Map(), P = [], I = [];
for (let k = 0; k < N[2]; k++) for (let j = 0; j < N[1]; j++) for (let i = 0; i < N[0]; i++) {
  let m = 0, c = 0, sx = 0, sy = 0, sz = 0; const v = []; for (let q = 0; q < 8; q++) { v[q] = val[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; if (v[q] < 0) m |= 1 << q; } if (!m || m === 255) continue;
  for (const [a, b] of [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); c++; sx += mix(a & 1, b & 1, t); sy += mix(a >> 1 & 1, b >> 1 & 1, t); sz += mix(a >> 2, b >> 2, t); }
  cell.set(id(i, j, k), P.length / 3); P.push(lo[0] + (i + sx / c) * H, lo[1] + (j + sy / c) * H, lo[2] + (k + sz / c) * H);
}
for (let k = 1; k < N[2]; k++) for (let j = 1; j < N[1]; j++) for (let i = 1; i < N[0]; i++) { const s = val[id(i, j, k)] < 0; for (const [q, u, w] of [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]]]) { if (s === val[id(i + q[0], j + q[1], k + q[2])] < 0) continue; const c = (a, b) => cell.get(id(i - a * u[0] - b * w[0], j - a * u[1] - b * w[1], k - a * u[2] - b * w[2])), [a, b, d, e] = [c(0, 0), c(1, 0), c(1, 1), c(0, 1)]; if ([a, b, d, e].some((v) => v === undefined)) continue; s ? I.push(a, b, d, a, d, e) : I.push(a, d, b, a, e, d); } }
// keep the one big piece (stray crumbs of the field go)
{ const up = Int32Array.from({ length: P.length / 3 }, (_, i) => i), f = (a) => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; }; for (let t = 0; t < I.length; t += 3) { up[f(I[t])] = f(I[t + 1]); up[f(I[t + 1])] = f(I[t + 2]); } const n = new Map(); for (let t = 0; t < I.length; t += 3) n.set(f(I[t]), (n.get(f(I[t])) || 0) + 1); const big = [...n].sort((a, b) => b[1] - a[1]); console.log('pieces', big.slice(0, 5).map((b) => b[1]).join(' ')); const J = []; for (let t = 0; t < I.length; t += 3) if (f(I[t]) === big[0][0]) J.push(I[t], I[t + 1], I[t + 2]); I.length = 0; for (const v of J) I.push(v); }
const topY = lo[1] + (hi[1] - lo[1]) * 0.85;
return [levels].flat().map((tris, lv) => { const nm = name + ['', 'Mid', 'Far'][lv];
const Q = Float32Array.from(P); if (weight) for (let i = 0; i < Q.length; i += 3) { const w = weight(Q[i], Q[i + 1], Q[i + 2]); Q[i] *= w; Q[i + 2] *= w; }
const [idx, err] = MeshoptSimplifier.simplify(Uint32Array.from(I), Q, 3, tris * 3, maxErr);
const re = new Map(), pos = [], ind = []; for (const v of idx) { if (!re.has(v)) { re.set(v, pos.length / 3); pos.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); } ind.push(re.get(v)); }
const nrm = new Float32Array(pos.length); for (let t = 0; t < ind.length; t += 3) { const [a, b, c] = [ind[t] * 3, ind[t + 1] * 3, ind[t + 2] * 3], e = [0, 1, 2].map((q) => pos[b + q] - pos[a + q]), f = [0, 1, 2].map((q) => pos[c + q] - pos[a + q]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; for (const v of [a, b, c]) for (let q = 0; q < 3; q++) nrm[v + q] += n[q]; }
let flip = 0; for (let i = 0; i < nrm.length; i += 3) { const l = hypot(nrm[i], nrm[i + 1], nrm[i + 2]) || 1; for (let q = 0; q < 3; q++) nrm[i + q] /= l; flip += nrm[i + 1] * (pos[i + 1] > topY ? 1 : 0); }
console.log(`${nm}: ${I.length / 3} -> ${ind.length / 3} triangles, error ${err.toFixed(5)}, top normals ${flip > 0 ? 'outward' : 'INWARD'}`);
return { name: nm, pos: Float32Array.from(pos), nrm, ind: Uint32Array.from(ind) }; });
}
export function writeGLB(file, parts) {
  const bufs = [], views = [], acc = [], meshes = [], nodes = []; let at = 0;
  const add = (a, comp, type) => { const b = Buffer.from(a.buffer); views.push({ buffer: 0, byteOffset: at, byteLength: b.length }); acc.push({ bufferView: views.length - 1, componentType: comp, count: a.length / (type === 'VEC3' ? 3 : 1), type }); bufs.push(b); at += b.length; return acc.length - 1; };
  for (const p of parts) { nodes.push({ name: p.name, mesh: meshes.length }); meshes.push({ primitives: [{ attributes: { POSITION: add(p.pos, 5126, 'VEC3'), NORMAL: add(p.nrm, 5126, 'VEC3') }, indices: add(p.ind, 5125, 'SCALAR') }] }); }
  const bin = Buffer.concat(bufs); let js = JSON.stringify({ asset: { version: '2.0' }, nodes, scenes: [{ nodes: nodes.map((_, i) => i) }], meshes, buffers: [{ byteLength: bin.length }], bufferViews: views, accessors: acc }); while (js.length % 4) js += ' ';
  const hd = Buffer.alloc(20); hd.write('glTF', 0); hd.writeUInt32LE(2, 4); hd.writeUInt32LE(28 + js.length + bin.length, 8); hd.writeUInt32LE(js.length, 12); hd.write('JSON', 16); const h2 = Buffer.alloc(8); h2.writeUInt32LE(bin.length, 0); h2.write('BIN\0', 4);
  writeFileSync(file, Buffer.concat([hd, Buffer.from(js), h2, bin]));
}
