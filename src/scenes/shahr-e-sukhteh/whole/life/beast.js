// The maker of four-legged animals: rings laid along a body, neck, head, legs, tail, ears and horns, with colours at the corners and a mark at each
// corner for what moves (legs, head, tail). The species (cattle.js, goat.js, sheep.js, dog.js) give the measures. Front is +z, feet at y = 0.
import { BufferAttribute, BufferGeometry, Color, Vector3 } from 'three';
import { hash } from '../mesh.js';
const V = (a) => new Vector3(...a), X = new Vector3(1, 0, 0), Z = new Vector3(0, 0, 1), c0 = new Color(), c1 = new Color();
export class Beast {
  constructor(fine = true) { this.fine = fine === true; this.tiny = fine === 0;   // true: near; false: some way off; 0: from afar, no ears, horns or tail
    this.P = []; this.C = []; this.J = []; this.I = []; this.G = []; }
  // rings [[x, y, z], half width, half height (or [up, down])] along a path; col: (t along, angle, point) -> colour, or one colour; j: [kind, pivot y, pivot z]
  tube(R, col, { n = 12, j = [0, 0, 0], soft = true, rough = 0, shade = 1 } = {}) {
    if (this.tiny) { if (n < 8) return this; n = n > 9 ? 5 : 3; if (R.length > 3) R = R.length > 7 ? [R[1], R[3], R[5], R[R.length - 2]] : [R[1], R[R.length >> 1], R[R.length - 1]]; } else if (!this.fine) { n = Math.max(4, Math.ceil(n * 0.5)); if (R.length > 5) R = R.filter((_, i) => i % 2 === 0 || i === R.length - 1); } else if (soft && R.length > 2) R = smooth(R);
    const o = this.P.length / 3, K = R.length, I0 = this.I.length; for (let i = 0; i < K; i++) {
      const [p, w, h] = R[i], a = V(R[Math.max(0, i - 1)][0]), b = V(R[Math.min(K - 1, i + 1)][0]), t = b.sub(a).normalize(), s = (Math.abs(t.x) > 0.92 ? Z : X).clone(); s.addScaledVector(t, -s.dot(t)).normalize(); const u = new Vector3().crossVectors(t, s), [hu, hd] = Array.isArray(h) ? h : [h, h]; if (u.y < 0 && Math.abs(u.y) > 0.2) u.negate();
      for (let k = 0; k < n; k++) { const q = k / n * 6.28318, cs = Math.cos(q), sn = Math.sin(q), e = 1 + rough * (hash(k * 1.7 + i * 0.31, i * 2.3 + w * 9) - 0.5), r = sn > 0 ? hu : hd, x = p[0] + (s.x * cs * w + u.x * sn * r) * e, y = p[1] + (s.y * cs * w + u.y * sn * r) * e, z = p[2] + (s.z * cs * w + u.z * sn * r) * e; this.P.push(x, y, z); c0.set(typeof col === 'function' ? col(i / (K - 1), sn, [x, y, z]) : col).multiplyScalar(shade * (0.86 + 0.14 * sn) * (0.94 + 0.12 * hash(k + x * 9, i + z * 7))); this.C.push(c0.r, c0.g, c0.b); this.J.push(...j); } }
    for (let i = 0; i < K - 1; i++) for (let k = 0; k < n; k++) { const a = o + i * n + k, b = o + i * n + (k + 1) % n, c = a + n, d = b + n; this.I.push(a, b, c, b, d, c); }
    for (const [i, f] of [[0, 1], [K - 1, 0]]) { const m = this.P.length / 3, p = R[i][0]; this.P.push(...p); c1.fromArray(this.C, (o + i * n) * 3); this.C.push(c1.r, c1.g, c1.b); this.J.push(...j); for (let k = 0; k < n; k++) { const a = o + i * n + k, b = o + i * n + (k + 1) % n; f ? this.I.push(m, b, a) : this.I.push(m, a, b); } }
    this.G.push([I0, this.I.length, o]); return this;
  }
  ball(p, r, col, o = {}) { if (this.tiny) return this; const N = this.fine ? 6 : 4, R = []; for (let i = 0; i <= N; i++) { const a = -Math.PI / 2 + Math.PI * i / N; R.push([[p[0], p[1], p[2] + Math.sin(a) * r[2]], Math.max(0.002, Math.cos(a) * r[0]), Math.max(0.002, Math.cos(a) * r[1])]); } return this.tube(R, col, { soft: false, n: 10, ...o }); }
  geometry() {
    // a ring set may run either way round: turn each part so that its faces look outward
    const P = this.P, v = (i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]; for (const [a, b] of this.G) { let s = 0; for (let q = a; q < b; q += 3) { const [x, y, z] = v(this.I[q]), [i, j, k] = v(this.I[q + 1]), [l, m, n] = v(this.I[q + 2]); s += x * (j * n - k * m) - y * (i * n - k * l) + z * (i * m - j * l); } if (s < 0) for (let q = a; q < b; q += 3) { const t = this.I[q]; this.I[q] = this.I[q + 1]; this.I[q + 1] = t; } }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(this.C), 3)); g.setAttribute('aJ', new BufferAttribute(new Float32Array(this.J), 3)); g.setIndex(this.I); g.computeVertexNormals(); g.computeBoundingSphere(); return g;
  }
}
function smooth(R) { const O = [], q = (a, b, c, d) => (-a + 9 * b + 9 * c - d) / 16, h = (r) => (Array.isArray(r[2]) ? r[2] : [r[2], r[2]]); for (let i = 0; i < R.length - 1; i++) { const a = R[Math.max(0, i - 1)], b = R[i], c = R[i + 1], d = R[Math.min(R.length - 1, i + 2)], A = [h(a), h(b), h(c), h(d)]; O.push(b, [[0, 1, 2].map((k) => q(a[0][k], b[0][k], c[0][k], d[0][k])), Math.max(0.002, q(a[1], b[1], c[1], d[1])), [0, 1].map((k) => Math.max(0.002, q(A[0][k], A[1][k], A[2][k], A[3][k])))]); } O.push(R[R.length - 1]); return O; }
const tint = (c, ...a) => (typeof c === 'function' ? c(...a) : c);
// what all four share. s: measures; pose: 'stand' | 'graze' | 'lie'
export function body(m, s, pose) {
  const { L, top, low, w, coat, legs, hoof = '#2c2620' } = s, lie = pose === 'lie', dy = lie ? -(low - s.belly * 0.12) : 0, mid = (top + low) / 2 + dy, hh = (top - low) / 2, e = L / 2;
  m.tube([[-1.04, 0.24, 0.25, 0.3], [-1, 0.42, 0.62, 0.62], [-0.82, 0.8, 0.94, 0.86], [-0.5, 0.94, 0.98, 0.94], [-0.1, 1, 0.94, 1.02], [0.3, 0.98, 0.95, 1.04], [0.62, 0.84, 1.02, 1.05], [0.86, 0.6, 0.9, 0.86], [1, 0.34, 0.6, 0.5], [1.05, 0.14, 0.2, 0.2]].map(([z, a, u, d]) => [[0, mid + (s.sag || 0) * (1 - z * z) * -0.03, z * e], a * w, [u * hh, d * hh * (1 - (s.tuck || 0) * Math.max(0, -z + 0.25))]]), coat, { n: s.n || 16, rough: s.rough || 0 });
  // legs: front straight, hind with the hock drawn back
  const T = s.thick, H = low + hh * 0.9; if (!lie) for (const x of [1, -1]) {
    const f = [x * w * 0.56, 0, e * 0.66], b = [x * w * 0.58, 0, -e * 0.78], k = (p, y, z) => [p[0] * (1 - 0.12 * (1 - y / H)), y, p[2] + z];
    m.tube([[k(f, H * 1.05, -0.02), T * 0.5, T * 0.7], [k(f, H * 0.98, -0.02), T * 1.4, T * 2.3], [k(f, low * 0.95, 0), T * 1.25, T * 1.7], [k(f, low * 0.55, 0.012), T * 0.82, T * 0.9], [k(f, low * 0.46, 0.012), T * 0.8, T * 0.86], [k(f, low * 0.16, 0), T * 0.6, T * 0.66], [k(f, low * 0.08, 0.012), T * 0.8, T * 0.88], [k(f, 0, 0.03), T * 0.92, T * 1.15]], (t, a, p) => (p[1] < low * 0.09 ? hoof : legs), { n: 8, soft: false, j: [x > 0 ? 1 : 2, H, f[2]] });
    m.tube([[k(b, H * 1.08, 0.05), T * 0.6, T * 1.2], [k(b, H * 0.98, 0.045), T * 1.5, T * 3.1], [k(b, low * 1.04, 0.04), T * 1.6, T * 2.6], [k(b, low * 0.82, 0.02), T * 1.2, T * 1.8], [k(b, low * 0.66, -0.03 * s.hock), T * 0.92, T * 1.25], [k(b, low * 0.53, -0.085 * s.hock), T * 0.78, T * 0.98], [k(b, low * 0.42, -0.08 * s.hock), T * 0.66, T * 0.78], [k(b, low * 0.16, -0.05 * s.hock), T * 0.6, T * 0.68], [k(b, low * 0.08, -0.035 * s.hock), T * 0.8, T * 0.9], [k(b, 0, -0.01), T * 0.92, T * 1.15]], (t, a, p) => (p[1] < low * 0.09 ? hoof : legs), { n: 8, soft: false, j: [x > 0 ? 2 : 1, H, b[2]] });
  } else for (const x of [1, -1]) {   // folded under
    const y = T * 0.95; m.tube([[[x * w * 0.7, y + low * 0.25, e * 0.55], T * 1.5, T * 2], [[x * w * 0.95, y, e * 0.86], T, T * 1.05], [[x * w * 0.9, y * 0.9, e * 0.5], T * 0.75, T * 0.8], [[x * w * 0.8, y * 0.8, e * 0.36], T * 0.8, T * 0.8]], legs, { n: 7, soft: false });
    m.tube([[[x * w * 0.8, y + hh * 0.5, -e * 0.62], T * 1.8, T * 3.4], [[x * w * 1.12, y * 1.1, -e * 0.3], T * 1.3, T * 1.6], [[x * w * 1.12, y * 0.9, -e * 0.62], T * 0.85, T * 0.9], [[x * w * 0.95, y * 0.8, -e * 0.22], T * 0.7, T * 0.75]], legs, { n: 7, soft: false });
  }
  return { dy, e, hh, mid };
}
// neck and head; returns places on the head for ears, horns, eyes: at(x, y, z), z along the face
export function head(m, s, pose, { dy, e }) {
  const g = pose === 'graze', N = s.neck, a = [0, N.from[0] + dy, e * N.from[1]], up = g ? N.graze : N.up, ang = up * Math.PI / 180, b = [0, a[1] + Math.sin(ang) * N.len, a[2] + Math.cos(ang) * N.len], j = [5, a[1], a[2]], mx = (t) => a.map((v, i) => v + (b[i] - v) * t), f = (g ? -70 : s.face) * Math.PI / 180, F = [0, Math.sin(f), Math.cos(f)], U = [0, Math.cos(f), -Math.sin(f)], at = (x, y, z) => [x, b[1] + F[1] * z + U[1] * y, b[2] + F[2] * z + U[2] * y];
  m.tube([[mx(-0.25), N.w[0] * 0.9, N.h[0] * 0.95], [mx(0.05), N.w[0], N.h[0]], [mx(0.4), (N.w[0] + N.w[1]) / 2 * 0.95, (N.h[0] + N.h[1]) / 2 * 0.95], [mx(0.8), N.w[1], N.h[1]], [mx(1.08), N.w[1] * 0.8, N.h[1] * 0.8]], s.neckCoat || s.coat, { n: 12, j, rough: s.rough || 0 });
  const h = s.head, l = h.len; m.tube([[at(0, 0.0, -l * 0.24), h.w * 0.35, h.h * 0.45], [at(0, 0.004, -l * 0.14), h.w * 0.8, h.h * 0.8], [at(0, 0, l * 0.06), h.w, h.h], [at(0, -h.h * 0.06, l * 0.28), h.w * 0.86, h.h * 0.9], [at(0, -h.h * 0.16, l * 0.52), h.w * 0.62, h.h * 0.66], [at(0, -h.h * 0.2, l * 0.7), h.w * h.muzzle, h.h * 0.56], [at(0, -h.h * 0.2, l * 0.8), h.w * h.muzzle * 0.8, h.h * 0.42], [at(0, -h.h * 0.2, l * 0.84), h.w * h.muzzle * 0.35, h.h * 0.2]], (t, q) => (t > 0.8 ? h.nose : tint(h.coat || s.coat, t, q)), { n: 12, j });
  for (const x of [1, -1]) m.ball(at(x * h.w * 0.88, h.h * 0.2, l * 0.13), [h.eye, h.eye, h.eye], '#0d0a08', { j, n: 6 });
  return { at, j };
}
