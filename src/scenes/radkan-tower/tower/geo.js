// Geometry helper for the tower's parts: one growing buffer that takes quads, bricks (boxes), and curved or flat walls laid
// out as grids with real holes cut in them. Every vertex carries, besides position, normal and uv: `uv1` (where it is
// on the tower: turn, height) for the large stains, and `aT` (tint, and how much of the sky's light reaches it).
import { BufferGeometry, BufferAttribute } from 'three';

const RAD = Math.PI / 180;
export const dirOf = (az) => [Math.sin(az * RAD), -Math.cos(az * RAD)];
export const tanOf = (az) => [Math.cos(az * RAD), Math.sin(az * RAD)];
// a point at bearing az: x along the wall (clockwise), y up, r out from the axis
export function pt(az, x, y, r) { const s = Math.sin(az * RAD), c = Math.cos(az * RAD); return [s * r + c * x, y, -c * r + s * x]; }
export const pol = (az, r, y) => { const a = az * RAD; return [Math.sin(a) * r, y, -Math.cos(a) * r]; };

export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

// a sorted list from a to b with every `breaks` value in it and no gap over `step`
export function lines(a, b, step, breaks = []) {
  const B = [a, ...breaks.filter((v) => v > a + 1e-6 && v < b - 1e-6), b].sort((p, q) => p - q), out = [];
  for (let i = 0; i < B.length - 1; i++) {
    const d = B[i + 1] - B[i]; if (d < 1e-6) continue;
    const n = Math.max(1, Math.ceil(d / step - 1e-6)); for (let k = 0; k < n; k++) out.push(B[i] + d * k / n);
  }
  out.push(b); return out;
}

const WHITE = [1, 1, 1];
export class Geo {
  constructor(n = 4096) { this.n = 0; this.cap = 0; this.ni = 0; this.I = new Uint32Array(n * 2); this.grow(n); }
  grow(n) {
    const g = (A, k, T) => { const B = new T(n * k); if (A) B.set(A); return B; };
    this.P = g(this.P, 3, Float32Array); this.N = g(this.N, 3, Int8Array); this.U = g(this.U, 2, Float32Array); this.V = g(this.V, 2, Float32Array); this.T = g(this.T, 4, Uint8Array); this.cap = n;
  }
  // amb: 0..1 (kept as its square root: the dark inside needs the fine steps); tint: 0..2
  v(p, n, u, v, u1, v1, tint = WHITE, amb = 1) {
    if (this.n >= this.cap) this.grow(this.cap * 2);
    const i = this.n++, a = i * 3, b = i * 2, c = i * 4;
    this.P[a] = p[0]; this.P[a + 1] = p[1]; this.P[a + 2] = p[2];
    this.N[a] = n[0] * 127; this.N[a + 1] = n[1] * 127; this.N[a + 2] = n[2] * 127;
    this.U[b] = u; this.U[b + 1] = v; this.V[b] = u1; this.V[b + 1] = v1;
    this.T[c] = Math.min(255, tint[0] * 127.5); this.T[c + 1] = Math.min(255, tint[1] * 127.5); this.T[c + 2] = Math.min(255, tint[2] * 127.5);
    this.T[c + 3] = 255 * Math.sqrt(amb < 0 ? 0 : amb > 1 ? 1 : amb);
    return i;
  }
  tri(a, b, c) { if (this.ni + 3 > this.I.length) { const J = new Uint32Array(this.I.length * 2); J.set(this.I); this.I = J; } this.I[this.ni++] = a; this.I[this.ni++] = b; this.I[this.ni++] = c; }
  // a flat four-sided face, turned so that it looks along `face` (a rough direction)
  quad(a, b, c, d, face, o = {}) {
    let n = norm(cross(sub(c, a), sub(d, b))); const fl = dot(n, face) < 0; if (fl) n = [-n[0], -n[1], -n[2]];
    const uv = o.uv || [[0, 0], [1, 0], [1, 1], [0, 1]], u1 = o.uv1 || [0, 0], A = o.amb, t = o.tint;
    const am = (p) => (typeof A === 'function' ? A(p, n) : A ?? 1);
    const i = this.v(a, n, uv[0][0], uv[0][1], u1[0], u1[1], t, am(a)), j = this.v(b, n, uv[1][0], uv[1][1], u1[0], u1[1], t, am(b)),
      k = this.v(c, n, uv[2][0], uv[2][1], u1[0], u1[1], t, am(c)), l = this.v(d, n, uv[3][0], uv[3][1], u1[0], u1[1], t, am(d));
    if (fl) { this.tri(i, k, j); this.tri(i, l, k); } else { this.tri(i, j, k); this.tri(i, k, l); }
  }
  // a brick: centre c, half sizes along unit axes X, Y, Z (Z is out of the wall); the back face is left out unless o.back
  box(c, X, Y, Z, hx, hy, hz, o = {}) {
    const at = (a, b, d) => [c[0] + X[0] * a * hx + Y[0] * b * hy + Z[0] * d * hz, c[1] + X[1] * a * hx + Y[1] * b * hy + Z[1] * d * hz, c[2] + X[2] * a * hx + Y[2] * b * hy + Z[2] * d * hz];
    const S = o.s ?? 2.2, ou = o.ou ?? (c[0] * 7.31 + c[1] * 3.7) % 1, ov = (c[2] * 5.17 + c[1] * 1.9) % 1;
    const f = (p, q, r, s, n, w, h, am) => this.quad(p, q, r, s, n, { uv: [[ou, ov], [ou + w * S, ov], [ou + w * S, ov + h * S], [ou, ov + h * S]], uv1: o.uv1, tint: o.tint, amb: am });
    const A = o.amb ?? 1, sd = typeof A === 'function' ? A : A * (o.side ?? 0.75), neg = (v) => [-v[0], -v[1], -v[2]];
    f(at(-1, -1, 1), at(1, -1, 1), at(1, 1, 1), at(-1, 1, 1), Z, 2 * hx, 2 * hy, A);
    f(at(-1, 1, 1), at(1, 1, 1), at(1, 1, -1), at(-1, 1, -1), Y, 2 * hx, 2 * hz, sd);
    f(at(-1, -1, 1), at(1, -1, 1), at(1, -1, -1), at(-1, -1, -1), neg(Y), 2 * hx, 2 * hz, sd);
    f(at(1, -1, 1), at(1, 1, 1), at(1, 1, -1), at(1, -1, -1), X, 2 * hy, 2 * hz, sd);
    f(at(-1, -1, 1), at(-1, 1, 1), at(-1, 1, -1), at(-1, -1, -1), neg(X), 2 * hy, 2 * hz, sd);
    if (o.back) f(at(-1, -1, -1), at(1, -1, -1), at(1, 1, -1), at(-1, 1, -1), neg(Z), 2 * hx, 2 * hy, sd);
  }
  // A wall as a grid: P(u, v) gives its points, N(u, v) its normal. holes: [{ u0, u1, v0, v1, top?: (u) => v }] with
  // their edges on grid lines; `top` lifts the upper edge to an arch or a gable.
  grid(us, vs, P, N, o = {}) {
    const H = o.holes || [], nu = us.length, nv = vs.length, id = new Int32Array(nu * nv).fill(-1), E = 1e-5;
    const uvF = o.uv || ((u, v) => [u, v]), u1F = o.uv1 || (() => [0, 0]), tF = o.tint, aF = o.amb;
    const emit = (u, v) => { const p = P(u, v), n = N(u, v), t = uvF(u, v), t1 = u1F(u, v); return this.v(p, n, t[0], t[1], t1[0], t1[1], tF ? tF(u, v, p) : WHITE, aF == null ? 1 : typeof aF === 'number' ? aF : aF(p, n, u, v)); };
    const node = (i, j) => { const k = j * nu + i; return id[k] >= 0 ? id[k] : (id[k] = emit(us[i], vs[j])); };
    // which way round are the triangles? asked of the first cell
    const a = P(us[0], vs[0]), b = P(us[1], vs[0]), d = P(us[0], vs[1]), n0 = N((us[0] + us[1]) / 2, (vs[0] + vs[1]) / 2), flip = dot(cross(sub(b, a), sub(d, a)), n0) < 0;
    for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) {
      const uc = (us[i] + us[i + 1]) / 2, vc = (vs[j] + vs[j + 1]) / 2; let cut = false, lift = null;
      for (const h of H) if (uc > h.u0 && uc < h.u1 && vc > h.v0) {
        if (vc < h.v1) { cut = true; break; }
        if (h.top) { const ta = h.top(us[i]), tb = h.top(us[i + 1]); if (vs[j + 1] <= Math.min(ta, tb) + E) { cut = true; break; } if (vs[j] < Math.max(ta, tb) - E) lift = h; }
      }
      if (cut) continue;
      let q;
      if (lift) { const y = (k, v) => Math.max(v, Math.min(vs[j + 1], lift.top(us[k]))); q = [emit(us[i], y(i, vs[j])), emit(us[i + 1], y(i + 1, vs[j])), node(i + 1, j + 1), node(i, j + 1)]; }
      else q = [node(i, j), node(i + 1, j), node(i + 1, j + 1), node(i, j + 1)];
      if (flip) { this.tri(q[0], q[2], q[1]); this.tri(q[0], q[3], q[2]); } else { this.tri(q[0], q[1], q[2]); this.tri(q[0], q[2], q[3]); }
    }
  }
  // the inside of an opening: from the loop A to the loop B (same number of points), seen from within
  sleeve(A, B, o = {}) {
    const n = A.length, m = o.segs ?? 1, C = [0, 0, 0]; for (const p of A) for (let k = 0; k < 3; k++) C[k] += p[k] / n / 2; for (const p of B) for (let k = 0; k < 3; k++) C[k] += p[k] / n / 2;
    const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t], W = o.w ?? 1, Hh = o.h ?? 1;
    let s = 0; const D = Math.hypot(...sub(A[0], B[0]));
    for (let i = 0; i < (o.open ? n - 1 : n); i++) {
      const j = (i + 1) % n, l = Math.hypot(...sub(A[i], A[j]));
      for (let k = 0; k < m; k++) {
        const a = mix(A[i], B[i], k / m), b = mix(A[j], B[j], k / m), c = mix(A[j], B[j], (k + 1) / m), d = mix(A[i], B[i], (k + 1) / m), mid = mix(mix(a, c, 0.5), mix(b, d, 0.5), 0.5);
        const u0 = D * k / m / W, u1 = D * (k + 1) / m / W, v0 = s / Hh, v1 = (s + l) / Hh;
        this.quad(a, b, c, d, sub(C, mid), { uv: [[u0, v0], [u0, v1], [u1, v1], [u1, v0]], uv1: o.uv1, tint: o.tint, amb: o.amb });
      }
      s += l;
    }
  }
  // a blind hole: loop A at the wall's face, pushed in by d along -out, with a back
  pocket(A, out, d, o = {}) {
    const B = A.map((p) => [p[0] - out[0] * d, p[1] - out[1] * d, p[2] - out[2] * d]);
    const am = o.amb ?? 0.12; this.sleeve(A, B, { ...o, amb: (p) => (dot(sub(p, A[0]), out) > -d / 2 ? am * 2 : am) });
    if (B.length === 4) this.quad(B[0], B[1], B[2], B[3], out, { uv1: o.uv1, tint: o.tint, amb: am });
  }
  build() {
    const g = new BufferGeometry(), n = this.n;
    g.setAttribute('position', new BufferAttribute(this.P.slice(0, n * 3), 3)); g.setAttribute('normal', new BufferAttribute(this.N.slice(0, n * 3), 3, true));
    g.setAttribute('uv', new BufferAttribute(this.U.slice(0, n * 2), 2)); g.setAttribute('aS', new BufferAttribute(this.V.slice(0, n * 2), 2));
    g.setAttribute('aT', new BufferAttribute(this.T.slice(0, n * 4), 4, true)); g.setIndex(new BufferAttribute(this.I.slice(0, this.ni), 1)); return g;
  }
}
