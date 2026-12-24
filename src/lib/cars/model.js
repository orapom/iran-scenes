// The modelling kit of the cars: half a body (x >= 0) is laid as smooth skins, then everything that sits in or on the skin (lamps, windows, seams,
// strips, wheel arches, plates) is cut out of it by convex outlines drawn in metres on the side, front, back or top view, sunk or raised, with walls
// round it. So a lamp follows the curve of the body exactly and stays sharp from any distance. At the end the half is mirrored and packed.
// Axes: +z the nose, +x the car's left, y = 0 the road.
import { BufferGeometry, Color, Float32BufferAttribute, Uint8BufferAttribute } from 'three';

// what a triangle is made of: colour, roughness, metal, clear coat, kind (drawn in material.js), paint: 1 takes the car's own paint
export const KIND = { plain: 0, head: 1, tail: 2, amber: 3, plate: 4, grille: 5, tyre: 6, rim: 7, glass: 8, inside: 9, reverse: 10, sign: 11, checker: 12, steel: 13, cap: 14, cloth: 15 };
const M = (c, r = 0.6, m = 0, coat = 0, kind = 0, paint = 0) => { const q = new Color(c); return { c: [q.r, q.g, q.b], r, m, coat, kind, paint }; };
export const MAT = {
  paint: M('#ffffff', 0.45, 0, 1, 0, 1), paint2: M('#d8d8d8', 0.5, 0, 0.9, 0, 1), black: M('#303338', 0.62, 0, 0.12), rubber: M('#121213', 0.7), seam: M('#474747', 0.85, 0, 0, 0, 1), gap: M('#070707', 0.95), dark: M('#0b0b0c', 0.95),
  bumper: M('#4d5259', 0.62, 0, 0.12), grey: M('#4b4d50', 0.6, 0, 0.1), chrome: M('#c9cccf', 0.16, 1, 0.3), silver: M('#9da0a3', 0.35, 0.8, 0.2), steel: M('#7d7f82', 0.42, 0.9, 0, 13), glass: M('#050708', 0.05, 0, 1, 8),
  head: M('#c9ced2', 0.12, 0.0, 1, 1), headDark: M('#c9ced2', 0.2, 0.0, 1, 1), headOne: M('#c9ced2', 0.145, 0.0, 1, 1), tail: M('#a01210', 0.16, 0, 1, 2), amber: M('#c55a08', 0.18, 0, 1, 3), reverse: M('#b7aba6', 0.16, 0, 1, 10), plate: M('#dcdcd8', 0.5, 0, 0.3, 4), grille: M('#1a1b1c', 0.6, 0, 0.1, 5),
  stripe: M('#27477f', 0.4, 0, 0.8), tyre: M('#1b1b1c', 0.93, 0, 0, 6), rim: M('#a6a8aa', 0.36, 0.55, 0.3, 7), cap: M('#9a9c9e', 0.42, 0.2, 0.3, 14), inside: M('#4e4a45', 0.95, 0, 0, 9), insideDark: M('#1c1b1b', 0.9, 0, 0, 9), sign: M('#e8b90c', 0.4, 0, 0.6, 11), wood: M('#6d5338', 0.9), skin: M('#a87758', 0.7), shirt: M('#ffffff', 0.95, 0, 0, 15), trousers: M('#2b2f38', 0.95), hair: M('#15120f', 0.7), checker: M('#ffffff', 0.5, 0, 0.6, 12, 1), lens: M('#e6e9ea', 0.08, 0, 1, 1), white: M('#d9d8d2', 0.5, 0, 0.8), red: M('#8f1d17', 0.5, 0, 0.7),
};
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (q) => { const l = Math.hypot(q[0], q[1], q[2]) || 1; return [q[0] / l, q[1] / l, q[2] / l]; };
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
// a smooth curve through [x, y] points, without overshoot
export function curve(P) {
  const n = P.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
  for (let i = 0; i < n; i++) { const a = d[i - 1], b = d[i]; m.push(i === 0 ? b : i === n - 1 ? a : a * b <= 0 ? 0 : 2 * a * b / (a + b)); }
  return (x) => { if (x <= P[0][0]) return P[0][1]; if (x >= P[n - 1][0]) return P[n - 1][1]; let i = 0; while (x > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, u = t * t, w = u * t; return (2 * w - 3 * u + 1) * P[i][1] + (w - 2 * u + t) * h * m[i] + (3 * u - 2 * w) * P[i + 1][1] + (w - u) * h * m[i + 1]; };
}
const area = (P) => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
// a convex outline with its corners rounded: r one radius or one per corner
export function round(P, r, n = 3) {
  if (area(P) < 0) { P = [...P].reverse(); if (Array.isArray(r)) r = [...r].reverse(); }
  const O = []; P.forEach((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], R = Array.isArray(r) ? r[i] : r; if (!R) { O.push(p); return; } const u = [a[0] - p[0], a[1] - p[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(...u), lv = Math.hypot(...v), k = Math.min(R, lu * 0.48, lv * 0.48), A = [p[0] + u[0] / lu * k, p[1] + u[1] / lu * k], B = [p[0] + v[0] / lv * k, p[1] + v[1] / lv * k]; for (let j = 0; j <= n; j++) { const t = j / n, q = 1 - t; O.push([q * q * A[0] + 2 * q * t * p[0] + t * t * B[0], q * q * A[1] + 2 * q * t * p[1] + t * t * B[1]]); } });
  return O;
}
export const rect = (x0, y0, x1, y1, r = 0, n = 3) => round([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], r, n);
export const disc = (x, y, r, n = 20, a0 = 0, a1 = Math.PI * 2) => Array.from({ length: n }, (_, i) => { const a = a0 + (a1 - a0) * i / (a1 - a0 > 6 ? n : n - 1); return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
// an outline grown (or shrunk) by d
export function grow(P, d) { if (area(P) < 0) P = [...P].reverse(); const n = P.length; return P.map((p, i) => { let a = P[(i + n - 1) % n], b = P[(i + 1) % n]; const e = (u, v) => { const x = v[0] - u[0], y = v[1] - u[1], l = Math.hypot(x, y) || 1; return [y / l, -x / l]; }, u = e(a, p), v = e(p, b), k = 1 + u[0] * v[0] + u[1] * v[1]; return [p[0] + (u[0] + v[0]) * d / Math.max(0.35, k), p[1] + (u[1] + v[1]) * d / Math.max(0.35, k)]; }); }

const VIEW = { side: { n: [1, 0, 0], u: 2, v: 1 }, front: { n: [0, 0, 1], u: 0, v: 1 }, rear: { n: [0, 0, -1], u: 0, v: 1 }, top: { n: [0, 1, 0], u: 0, v: 2 } };
export class Model {
  constructor(q = 2) { this.q = q; this.T = []; }
  tri(a, b, c, m, w = null, tag = 0) { this.T.push({ v: [a, b, c], m, w, tag }); }
  // a grid of points [x, y, z] as a smooth skin; it faces away from `from`
  grid(G, m, from = [0, 0.6, 0], { wrap = false, tag = 1, w = null } = {}) {
    const n = G.length, k = G[0].length, at = (i, j) => G[wrap ? (i + n) % n : clamp(i, 0, n - 1)][clamp(j, 0, k - 1)], N = [];
    for (let i = 0; i < n; i++) { N.push([]); for (let j = 0; j < k; j++) { let q = cross(sub(at(i + 1, j), at(i - 1, j)), sub(at(i, j + 1), at(i, j - 1))); if (Math.hypot(...q) < 1e-9) { const e = i < n / 2 ? 1 : -1, f = j < k / 2 ? 1 : -1; q = cross(sub(at(i + 1 + e, j + f), at(i - 1 + e, j + f)), sub(at(i + e, j + 1 + f), at(i + e, j - 1 + f))); } N[i].push(unit(q)); } }
    let s = 0; for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) s += dot(N[i][j], sub(G[i][j], from)); const f = s < 0 ? -1 : 1;
    for (let i = 0; i < (wrap ? n : n - 1); i++) for (let j = 0; j < k - 1; j++) { const V = [[i, j], [(i + 1) % n, j], [(i + 1) % n, j + 1], [i, j + 1]].map(([a, b]) => [...G[a][b], ...N[a][b].map((x) => x * f)]), [a, b, c, d] = V; const L = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > 1e-6; if (f > 0) { if (L(a, b) && L(b, c)) this.tri(a, b, c, m, w, tag); if (L(c, d) && L(d, a)) this.tri(a, c, d, m, w, tag); } else { if (L(a, b) && L(b, c)) this.tri(a, c, b, m, w, tag); if (L(c, d) && L(d, a)) this.tri(a, d, c, m, w, tag); } }
    return this;
  }
  quad(p, m, n = null, w = null) { n = n || unit(cross(sub(p[1], p[0]), sub(p[2], p[0]))); const f = dot(cross(sub(p[1], p[0]), sub(p[2], p[0])), n) < 0, V = (f ? [...p].reverse() : p).map((q) => [q[0], q[1], q[2], ...n]); this.tri(V[0], V[1], V[2], m, w); this.tri(V[0], V[2], V[3], m, w); return this; }
  // a block with its edges eased; tilt turns it about x, yaw about y
  box([x, y, z], [w, h, d], m, { tilt = 0, yaw = 0, roll = 0, top = 1, topd = 1 } = {}) {
    const ct = Math.cos(tilt), st = Math.sin(tilt), cy = Math.cos(yaw), sy = Math.sin(yaw), cr = Math.cos(roll), sr = Math.sin(roll), P = (a, b, c) => { const k = b > 0 ? top : 1, e = b > 0 ? topd : 1; let X = a * w / 2 * k, Y = b * h / 2, Z = c * d / 2 * e; [X, Y] = [X * cr - Y * sr, X * sr + Y * cr]; [Y, Z] = [Y * ct - Z * st, Y * st + Z * ct]; [X, Z] = [X * cy + Z * sy, -X * sy + Z * cy]; return [x + X, y + Y, z + Z]; };
    for (const [a, b, c, d2] of [[[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]], [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]], [[-1, 1, -1], [-1, 1, 1], [1, 1, 1], [1, 1, -1]], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [[-1, -1, -1], [-1, 1, -1], [1, 1, -1], [1, -1, -1]]]) this.quad([P(...a), P(...b), P(...c), P(...d2)], m); return this;
  }
  // a tube through points, r one radius or one per point
  tube(P, r, m, n = 8, cap = true) {   // smooth, joints not eased
    const R = (i) => (Array.isArray(r) ? r[i] : r), G = []; let u = null; P.forEach((p, i) => { const t = unit(sub(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)])); if (!u) u = unit(cross(t, Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])); u = unit(sub(u, t.map((x) => x * dot(u, t)))); const v = cross(t, u); G.push(Array.from({ length: n + 1 }, (_, j) => { const a = j / n * 6.283185; return [0, 1, 2].map((k) => p[k] + (u[k] * Math.cos(a) + v[k] * Math.sin(a)) * R(i)); })); });
    const N = G.map((ring, i) => ring.map((q) => unit(sub(q, P[i])))); for (let i = 0; i < G.length - 1; i++) for (let j = 0; j < n; j++) { const V = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]].map(([a, b]) => [...G[a][b], ...N[a][b]]); this.tri(V[0], V[1], V[2], m); this.tri(V[0], V[2], V[3], m); }
    if (cap) for (const [i, e] of [[0, 1], [G.length - 1, -1]]) { const t = unit(sub(P[i === 0 ? 1 : i - 1], P[i])), nn = t.map((x) => -x); for (let j = 1; j < n - 1; j++) { const a = [...G[i][0], ...nn], b = [...G[i][j], ...nn], c = [...G[i][j + 1], ...nn]; e > 0 ? this.tri(a, c, b, m) : this.tri(a, b, c, m); } } return this;
  }
  // rings [radius, x] turned about an axle along x at (y, z); `m` one material or one per band
  lathe(x, y, z, S, m, n, w = null, crease = false) {
    for (let k = 0; k < S.length - 1; k++) { const G = [], mm = Array.isArray(m) ? m[k] : m, L = crease ? [S[k], S[k + 1]] : null, a = S[k], b = S[k + 1], pa = S[Math.max(0, k - 1)], nb = S[Math.min(S.length - 1, k + 2)], nr = (p, q) => { const dr = q[0] - p[0], dx = q[1] - p[1], l = Math.hypot(dr, dx) || 1; return [dx / l, -dr / l]; }; void L; const e = nr(a, b), na = crease ? e : ((s) => { const l = Math.hypot(...s) || 1; return s.map((v) => v / l); })([e[0] + nr(pa, a)[0] * (k ? 1 : 0), e[1] + nr(pa, a)[1] * (k ? 1 : 0)]), nz = crease ? e : ((s) => { const l = Math.hypot(...s) || 1; return s.map((v) => v / l); })([e[0] + (k < S.length - 2 ? nr(b, nb)[0] : 0), e[1] + (k < S.length - 2 ? nr(b, nb)[1] : 0)]);
      for (let i = 0; i <= n; i++) { const t = i / n * 6.283185, c = Math.cos(t), s = Math.sin(t); G.push([[x + a[1], y + c * a[0], z + s * a[0], -na[1], -na[0] * c, -na[0] * s], [x + b[1], y + c * b[0], z + s * b[0], -nz[1], -nz[0] * c, -nz[0] * s]]); }
      for (let i = 0; i < n; i++) { const V = [G[i][0], G[i + 1][0], G[i + 1][1], G[i][1]]; for (const I of [[0, 1, 2], [0, 2, 3]]) { const [p, q, r] = I.map((h) => V[h]), g = cross(sub(q, p), sub(r, p)); if (Math.hypot(...g) < 1e-10) continue; dot(g, p.slice(3)) + dot(g, q.slice(3)) + dot(g, r.slice(3)) >= 0 ? this.tri(p, q, r, mm, w) : this.tri(p, r, q, mm, w); } } }
    return this;
  }
  // The heart of it: the part of the skins inside a convex region given by planes [a, b, c, d] (a x + b y + c z + d >= 0) becomes material m
  // (null: a hole), sunk by `inset` (negative: raised), with walls of material `wall`. pick(meanNormal, centre) chooses the triangles; `on`: only these materials.
  planes(L, m, { inset = 0, wall = null, pick = null, on = null, tag = 0, box = null } = {}) {
    const out = [], dv = (p, v) => p[0] * v[0] + p[1] * v[1] + p[2] * v[2] + p[3];
    for (const t of this.T) {
      if (!t.tag || (on && !on.includes(t.m))) { out.push(t); continue; }
      if (box) { const [a, b, c] = t.v, [u, v, u0, v0, u1, v1] = box; if ((a[u] < u0 && b[u] < u0 && c[u] < u0) || (a[u] > u1 && b[u] > u1 && c[u] > u1) || (a[v] < v0 && b[v] < v0 && c[v] < v0) || (a[v] > v1 && b[v] > v1 && c[v] > v1)) { out.push(t); continue; } }
      let gone = false; for (const p of L) if (dv(p, t.v[0]) < 1e-7 && dv(p, t.v[1]) < 1e-7 && dv(p, t.v[2]) < 1e-7) { gone = true; break; } if (gone) { out.push(t); continue; }
      if (pick) { const n = unit([0, 1, 2].map((k) => t.v[0][3 + k] + t.v[1][3 + k] + t.v[2][3 + k])), c = [0, 1, 2].map((k) => (t.v[0][k] + t.v[1][k] + t.v[2][k]) / 3); if (!pick(n, c)) { out.push(t); continue; } }
      let R = t.v; const rest = []; for (const p of L) { const I = [], O = []; for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length], da = dv(p, a), db = dv(p, b); if (da >= -1e-9) I.push(a); if (da <= 1e-9) O.push(a); if ((da > 1e-9 && db < -1e-9) || (da < -1e-9 && db > 1e-9)) { const s = da / (da - db), q = a.map((x, k) => x + (b[k] - x) * s); I.push(q); O.push(q); } } if (O.length > 2) rest.push(O); R = I; if (R.length < 3) break; }
      if (R.length < 3) { out.push(t); continue; }
      for (const P of rest) for (let i = 1; i < P.length - 1; i++) out.push({ ...t, v: [P[0], P[i], P[i + 1]] });
      if (m === null) continue; const S = inset ? R.map((q) => { const n = unit(q.slice(3)); return [q[0] - n[0] * inset, q[1] - n[1] * inset, q[2] - n[2] * inset, ...q.slice(3)]; }) : R;
      for (let i = 1; i < S.length - 1; i++) out.push({ v: [S[0], S[i], S[i + 1]], m, w: t.w, tag: tag || t.tag });
      if (inset && this.q > 0) for (let i = 0; i < R.length; i++) { const j = (i + 1) % R.length; for (const p of L) if (Math.abs(dv(p, R[i])) < 2e-6 && Math.abs(dv(p, R[j])) < 2e-6) { const s = inset > 0 ? 1 : -1, n = [p[0] * s, p[1] * s, p[2] * s], V = [R[i], R[j], S[j], S[i]].map((q) => [q[0], q[1], q[2], ...n]), g = cross(sub(V[1], V[0]), sub(V[2], V[0])), f = dot(g, n) >= 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]; for (let k = 0; k < 6; k += 3) out.push({ v: [V[f[k]], V[f[k + 1]], V[f[k + 2]]], m: wall || m, w: null, tag: 0 }); break; } }
    }
    this.T = out; return this;
  }
  // a convex outline [[u, v], ...] on a view: side (z, y), front and rear (x, y), top (x, z). `face`: how squarely the skin must look that way; lo, hi: only between these depths
  cut(view, P, m, o = {}) { const V = VIEW[view]; if (area(P) < 0) P = [...P].reverse(); const L = P.map((p, i) => { const q = P[(i + 1) % P.length], a = -(q[1] - p[1]), b = q[0] - p[0], l = Math.hypot(a, b); if (l < 1e-9) return null; const r = [0, 0, 0, -(a * p[0] + b * p[1]) / l]; r[V.u] = a / l; r[V.v] = b / l; return r; }).filter(Boolean), ax = V.n.findIndex((x) => x), face = o.face ?? 0.3, box = [V.u, V.v, Infinity, Infinity, -Infinity, -Infinity]; for (const p of P) { box[2] = Math.min(box[2], p[0]); box[3] = Math.min(box[3], p[1]); box[4] = Math.max(box[4], p[0]); box[5] = Math.max(box[5], p[1]); }
    if (o.min !== undefined) { const r = [0, 0, 0, -o.min]; r[ax] = 1; L.push(r); } if (o.max !== undefined) { const r = [0, 0, 0, o.max]; r[ax] = -1; L.push(r); }   // min, max: cut off sharp at that depth
    return this.planes(L, m, { ...o, box, pick: (n, c) => dot(n, V.n) > face && (o.lo === undefined || c[ax] > o.lo) && (o.hi === undefined || c[ax] < o.hi) && (o.min === undefined || c[ax] > o.min - 0.2) && (o.max === undefined || c[ax] < o.max + 0.2) }); }
  // a seam: a thin dark line along points on a view
  seam(view, P, w = 0.004, m = MAT.seam, o = {}) { for (let i = 0; i < P.length - 1; i++) { const [a, b] = [P[i], P[i + 1]], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y), e = [x / l * w / 2, y / l * w / 2], n = [-e[1], e[0]]; this.cut(view, [[a[0] - e[0] + n[0], a[1] - e[1] + n[1]], [a[0] - e[0] - n[0], a[1] - e[1] - n[1]], [b[0] + e[0] - n[0], b[1] + e[1] - n[1]], [b[0] + e[0] + n[0], b[1] + e[1] + n[1]]], m, { inset: this.q > 1 ? 0.004 : 0, on: [MAT.paint, MAT.paint2, MAT.black, MAT.bumper], wall: m, ...o }); } return this; }
  // an edge pressed into the side (or front, rear) along points of that view: the skin above it looks a little up, below it a little down (a), over a width w each way
  crease(P, a = 0.3, w = 0.035, view = 'side') { const U = VIEW[view].u; if (this.q < 2) return this; for (let i = 0; i < P.length - 1; i++) { const [p, q] = [P[i], P[i + 1]].sort((u, v) => u[0] - v[0]); for (const s of [1, -1]) { this.cut(view, [p, q, [q[0], q[1] + s * w], [p[0], p[1] + s * w]], MAT.paint, { on: [MAT.paint], tag: 7, face: 0.5 }); for (const t of this.T) if (t.tag === 7) { t.tag = 1; t.v = t.v.map((v) => { const y = p[1] + (q[1] - p[1]) * (v[U] - p[0]) / (q[0] - p[0] || 1), k = a * s * Math.max(0, 1 - Math.abs(v[1] - y) / w), n = unit([v[3], v[4] + k, v[5]]); return [v[0], v[1], v[2], ...n]; }); } } } return this; }
  // where the skin is on a view (the outermost depth), or `or`
  depth(view, u, v, or = 0) { const V = VIEW[view], ax = V.n.findIndex((x) => x), s = V.n[ax]; let best = null; for (const t of this.T) { if (!t.tag) continue; const [a, b, c] = t.v; if ((a[V.u] < u && b[V.u] < u && c[V.u] < u) || (a[V.u] > u && b[V.u] > u && c[V.u] > u) || (a[V.v] < v && b[V.v] < v && c[V.v] < v)) continue; const d = (b[V.u] - a[V.u]) * (c[V.v] - a[V.v]) - (c[V.u] - a[V.u]) * (b[V.v] - a[V.v]); if (Math.abs(d) < 1e-12) continue; const p = ((b[V.u] - u) * (c[V.v] - v) - (c[V.u] - u) * (b[V.v] - v)) / d, q = ((c[V.u] - u) * (a[V.v] - v) - (a[V.u] - u) * (c[V.v] - v)) / d, r = 1 - p - q; if (p < -1e-6 || q < -1e-6 || r < -1e-6) continue; const D = p * a[ax] + q * b[ax] + r * c[ax]; if (best === null || D * s > best * s) best = D; } return best ?? or; }
  // the two halves meet without a step in the light
  mirror() { for (const t of this.T) if (t.tag) for (const v of t.v) if (Math.abs(v[0]) < 1e-5) v[3] = 0; this.T.push(...this.T.map((t) => { const f = (q) => [-q[0], q[1], q[2], -q[3], q[4], q[5]]; return { ...t, v: [f(t.v[0]), f(t.v[2]), f(t.v[1])], w: t.w && [t.w[0], t.w[1], -t.w[2]] }; })); return this; }
  move(f) { for (const t of this.T) t.v = t.v.map(f); return this; }
  add(o) { this.T.push(...o.T); return this; }
  tag0() { for (const t of this.T) t.tag = 0; return this; }
  // every head lamp and plate (triangles that touch) learns its middle and half size, for what is drawn in it: w = [x, -(half height + floor(100 half width)), y]
  lamps() { const L = this.T.filter((t) => t.m.kind === 1 || t.m.kind === 4), up = new Map(), key = (p) => `${Math.round(p[0] * 2e3)},${Math.round(p[1] * 2e3)},${Math.round(p[2] * 2e3)}`, find = (k) => { while (up.get(k) !== k) k = up.get(k); return k; };
    for (const { v } of L) { const K = v.map(key); for (const k of K) if (!up.has(k)) up.set(k, k); up.set(find(K[1]), find(K[0])); up.set(find(K[2]), find(K[0])); }
    const B = new Map(); for (const t of L) { const r = find(key(t.v[0])), b = B.get(r) || [9, 9, -9, -9]; for (const p of t.v) { b[0] = Math.min(b[0], p[0]); b[1] = Math.min(b[1], p[1]); b[2] = Math.max(b[2], p[0]); b[3] = Math.max(b[3], p[1]); } B.set(r, b); }
    for (const t of L) { const b = B.get(find(key(t.v[0]))); t.w = [(b[0] + b[2]) / 2, -(Math.floor((b[2] - b[0]) * 50) + Math.min(0.99, (b[3] - b[1]) / 2)), (b[1] + b[3]) / 2]; } return this; }
  // packed: { body, glass } (glass apart when `split`)
  pack(split = this.q > 1) { this.lamps(); const g = (L) => { const n = L.length * 3, P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Uint8Array(n * 4), K = new Uint8Array(n * 4), W = new Float32Array(n * 3); let i = 0; for (const { v, m, w } of L) for (const q of v) { P.set(q.slice(0, 3), i * 3); N.set(unit(q.slice(3, 6)), i * 3); C.set([...m.c.map((x) => Math.round(x * 255)), m.paint * 255], i * 4); K.set([m.r * 255, m.m * 255, m.coat * 255, m.kind], i * 4); if (w) W.set(w, i * 3); i++; } const o = new BufferGeometry(); o.setAttribute('position', new Float32BufferAttribute(P, 3)); o.setAttribute('normal', new Float32BufferAttribute(N, 3)); o.setAttribute('aC', new Uint8BufferAttribute(C, 4, true)); o.setAttribute('aM', new Uint8BufferAttribute(K, 4, false)); o.setAttribute('aW', new Float32BufferAttribute(W, 3)); return o; };
    const isG = (t) => split && t.m === MAT.glass, B = this.T.filter((t) => !isG(t)), S = this.T.filter(isG); return { body: g(B), glass: S.length ? g(S) : null }; }
}
