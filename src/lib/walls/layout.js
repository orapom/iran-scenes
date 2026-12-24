// Where each stone and brick lies. Pure numbers, no three.js: every bay of about 4 m of a face is laid by itself, always the same for the same seed, and its neighbours fit.
// A face: { len, seed, at(s) -> [x, z, nx, nz], top(s), foot(s), ends: [left, right] } (s metres along it, seen from outside to the right; y metres up).
import { rng } from '../../tex.js';
import { STRIDE } from './body.js';
export const BAY = 4;
export const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), mix = (a, b, k) => a + (b - a) * k, sm = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const hash = (a, b = 0, c = 0) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 2147483647 - 18); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// value noise on a lattice of 128 that wraps (as noise2 in tex.js, but quicker: it is asked some million times a bay)
const smooth = (seed) => { const r = rng(seed), v = new Float32Array(16384); for (let i = 0; i < 16384; i++) v[i] = r();
  return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), a = x - xi, b = y - yi, u = a * a * (3 - 2 * a), w = b * b * (3 - 2 * b), x0 = xi & 127, x1 = xi + 1 & 127, y0 = (yi & 127) << 7, y1 = (yi + 1 & 127) << 7, p = v[y0 + x0], q = v[y0 + x1], s = v[y1 + x0], t = v[y1 + x1]; return p + (q - p) * u + (s - p) * w + (p - q - s + t) * u * w; }; };
const noises = new Map(); export const noise = (seed) => { if (!noises.has(seed)) noises.set(seed, smooth(seed)); return noises.get(seed); };
export const wave = (seed, x, y = 0.5, oct = 3) => { const n = noise(seed); let a = 1, s = 0, t = 0, f = 1; for (let i = 0; i < oct; i++) { s += a * n(x * f + i * 17, y * f + i * 9); t += a; a *= 0.5; f *= 2.03; } return s / t * 2 - 1; };   // -1 .. 1, mostly within +-0.6
export const hex = (c, h = parseInt(c.slice(1), 16)) => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];

export class Bodies {
  constructor(n = 400) { this.a = new Float32Array(n * STRIDE); this.n = 0; }
  add(l, i) { if ((this.n + 1) * STRIDE > this.a.length) { const b = new Float32Array(this.a.length * 2); b.set(this.a); this.a = b; } this.a.set(l.subarray(i * STRIDE, (i + 1) * STRIDE), this.n++ * STRIDE); }
  put(p, q, C, o) {
    if ((this.n + 1) * STRIDE > this.a.length) { const b = new Float32Array(this.a.length * 2); b.set(this.a); this.a = b; }
    const a = this.a, i = this.n++ * STRIDE; a[i] = p[0]; a[i + 1] = p[1]; a[i + 2] = p[2]; a[i + 3] = q[0]; a[i + 4] = q[1]; a[i + 5] = q[2]; a[i + 6] = q[3]; for (let k = 0; k < 16; k++) a[i + 7 + k] = C[k];
    a[i + 23] = o.depth; a[i + 24] = o.edge; a[i + 25] = o.round; a[i + 26] = o.bulge; a[i + 27] = o.rough; a[i + 28] = o.skin || 0; a[i + 29] = o.open || 0; a[i + 30] = o.s; a[i + 31] = o.y; a[i + 32] = o.smear || 0; a[i + 33] = o.col[0]; a[i + 34] = o.col[1]; a[i + 35] = o.col[2]; a[i + 36] = o.seed;
  }
}
const mul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const ax = (x, y, z, t) => { const s = Math.sin(t / 2); return [x * s, y * s, z * s, Math.cos(t / 2)]; };
// puts a body on a face: s, y its middle, z how far it stands out; lean: small turns about the face's own axes; lie: laid flat (a top)
export function set(face, out, s, y, z, C, o, lean = null, lie = false) {
  const [x, zz, nx, nz] = face.at(s); let q = ax(0, 1, 0, Math.atan2(nx, nz)); if (lie) q = mul(q, ax(1, 0, 0, -Math.PI / 2)); if (lean) q = mul(q, mul(ax(1, 0, 0, lean[0]), mul(ax(0, 1, 0, lean[1]), ax(0, 0, 1, lean[2] || 0))));
  o.s = s; o.y = y; out.put([x + nx * z, y, zz + nz * z], q, C, o);
}
// the outline of a laid block from its four sides; the lines above and below may slope
export function block(w, h, r, k, yl = 0, yr = 0, yl2 = 0, yr2 = 0) {
  const a = w / 2, b = h / 2, j = () => (r() - 0.5) * k, c = () => 1 - r() * r() * k * 2.4; const c0 = c(), c1 = c(), c2 = c(), c3 = c();
  return [-a * c0 + j() * h, -b * c0 + yl, j() * w, -b + j() * h * 0.5 + (yl + yr) / 2, a * c1 + j() * h, -b * c1 + yr, a + j() * h * 0.5, (yr + yr2) / 2 + j() * h, a * c2 + j() * h, b * c2 + yr2, j() * w, b + j() * h * 0.5 + (yl2 + yr2) / 2, -a * c3 + j() * h, b * c3 + yl2, -a + j() * h * 0.5, (yl + yl2) / 2 + j() * h];
}
export const pickCol = (P, r, k = 1) => { let t = r() * P.sum; for (const p of P.list) { t -= p[1]; if (t <= 0) { const v = 1 + (r() - 0.5) * 0.24 * k, w = (r() - 0.5) * 0.022 * k; return [cl(p[2][0] * v + w), cl(p[2][1] * v), cl(p[2][2] * v - w)]; } } return P.list[0][2]; };
export const palette = (l) => ({ list: l.map(([h, w]) => [h, w, hex(h)]), sum: l.reduce((a, b) => a + b[1], 0) });

// COURSES. c: { h, dh (spread), w, dw, gap, sway, jitter, split, ... }; keep(s, y) says where they are laid
export function lines(face, c) { if (face.lines) return face.lines; const L = [face.low], r = rng(face.seed * 31 + 7); while (L[L.length - 1] < face.high + 0.6) L.push(L[L.length - 1] + c.h * (1 + (r() - 0.5) * 2 * c.dh)); return face.lines = L; }
const joint = (face, i, k, n) => (i <= 0 ? 0 : i >= n ? face.len : i * face.bay + (hash(face.seed, i, k) - 0.5) * 0.34);
export function courses(face, bay, out, c, keep, body) {
  const L = lines(face, c), n = Math.max(1, Math.round(face.len / face.bay)), sway = (s, k) => (c.sway ? c.sway * (wave(face.seed + 3, s / 1.9, k * 0.31 + 2) + 0.8 * wave(face.seed + 4, s / 7, k * 0.12 + 5, 1)) : 0);
  for (let k = 0; k < L.length - 1; k++) {
    const r = rng(Math.floor(hash(face.seed, bay, k + 50) * 1e9)), s0 = joint(face, bay, k, n), s1 = joint(face, bay + 1, k, n), W = []; let sum = 0;
    const bond = c.bond ? c.bond(k, r) : null; if (bay === 0 && face.ends[0] === 'corner' && k % 2) { W.push(c.w * 0.5); sum += W[0]; }
    while (sum < s1 - s0 - c.w * 0.3) { const w = bond ? bond(W.length) : c.w * (1 + (r() + r() - 1) * c.dw) * (r() < 0.1 ? 0.6 : 1); W.push(w); sum += w; }
    if (bay === n - 1 && face.ends[1] === 'corner' && !(k % 2) && W.length > 2) { W[W.length - 1] = c.w * 0.5; sum = W.reduce((a, b) => a + b, 0); }
    let s = s0; const f = (s1 - s0) / sum;
    for (let i = 0; i < W.length; i++) {
      const w = W[i] * f, a = s, m = s + w / 2; s += w; const yb = L[k] + sway(m, k), yt = L[k + 1] + sway(m, k + 1), y = (yb + yt) / 2, h = yt - yb; if (h < 0.02) continue;
      const kind = keep(m, y, k); if (!kind) { r(); continue; }
      const g = c.gap * (0.5 + r()), gv = c.gap * (0.45 + 0.9 * r() ** 2), sl = L[k] + sway(a, k) - yb, sr = L[k] + sway(s, k) - yb, tl = L[k + 1] + sway(a, k + 1) - yt, tr = L[k + 1] + sway(s, k + 1) - yt;
      const edge = (i === 0 && bay === 0 ? 2 : 0) + (i === W.length - 1 && bay === n - 1 ? 1 : 0), above = keep(m, y + h, k + 1) ? 0 : 4;
      const parts = c.split && r() < c.split && h > c.h * 0.9 && !edge ? 2 : 1;
      for (let p = 0; p < parts; p++) { const hh = h / parts, yy = yb + hh * (p + 0.5); body(m, yy, block(w - g, hh - gv, r, c.jitter, parts > 1 ? 0 : sl, parts > 1 ? 0 : sr, parts > 1 ? 0 : tl, parts > 1 ? 0 : tr), r, { edge, above, k, w, h: hh, kind }); }
      if (c.pins && r() < c.pins && !edge) body(a, yt - r() * h * 0.2, block(0.05 + r() * 0.05, 0.03 + r() * 0.03, r, 0.3), r, { edge: 0, above: 0, k, w: 0.07, h: 0.04, pin: true });
    }
  }
}
// SCATTER. Stones that lie as they came: points in a loose net, each stone as large as its neighbours leave room (minus the mortar between them).
export function scatter(seed, x0, x1, y0, y1, c, keep, body) {
  const P = (i, j) => [(i + 0.5 * (j & 1) + 0.5 + (hash(seed, i, j) - 0.5) * c.loose) * c.w, (j + 0.5 + (hash(seed + 1, i, j) - 0.5) * c.loose) * c.h];
  for (let j = Math.floor(y0 / c.h) - 1; j <= Math.ceil(y1 / c.h); j++) for (let i = Math.floor(x0 / c.w) - 1; i <= Math.ceil(x1 / c.w); i++) {
    const [x, y] = P(i, j); if (x < x0 || x >= x1 || y < y0 || y >= y1) continue; const kind = keep(x, y); if (!kind) continue;
    const r = rng(Math.floor(hash(seed + 2, i, j) * 1e9)), N = []; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (a || b) { const p = P(i + a, j + b); N.push([p[0] - x, p[1] - y]); }
    const a0 = (r() - 0.5) * 0.6, big = c.fill * (1 + (r() - 0.6) * c.spread), C = []; let w = 0, h = 0;
    for (let k = 0; k < 8; k++) { const t = a0 + (k - 3) * Math.PI / 4 + (r() - 0.5) * 0.45, vx = Math.cos(t) * c.w, vy = Math.sin(t) * c.h, vl = Math.hypot(vx, vy), ux = vx / vl, uy = vy / vl; let R = 1 / Math.hypot(ux / (c.w * 0.72), uy / (c.h * 0.72)); for (const [nx, ny] of N) { const d = nx * ux + ny * uy; if (d > 0.01) R = Math.min(R, (nx * nx + ny * ny) / 2 / d); } R = Math.max(R * big - c.gap * (0.3 + 0.9 * r()), 0.02) * (1 - 0.22 * r() * c.jag); C.push(ux * R, uy * R); w = Math.max(w, Math.abs(ux * R)); h = Math.max(h, Math.abs(uy * R)); }
    body(x, y, C, r, { w: w * 2, h: h * 2, kind });
  }
}
export { rng };
