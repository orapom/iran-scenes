// A small builder for tack and loads: quads, turned things, ropes and laid cloth into one coloured buffer, in the animal's own frame
// (metres, +z forward, +y up). bump: what the shader does with it (0 plain, 1 woven cloth, 2 basket, 3 rope and wood, 4 to 4.9 flat weave
// striped by its own measure, 5 shaggy wool). Cloth measures: a sheet's point may give w: [across the stripes or down the hair, along], metres.
import { BufferGeometry, Float32BufferAttribute } from 'three';
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
export class Tack {
  constructor() { this.P = []; this.N = []; this.C = []; this.K = []; this.W = []; this.kind = 0; }
  tri(p, n, c, w = null) { for (let i = 0; i < 3; i++) { this.P.push(...p[i]); this.N.push(...n[i]); this.C.push(...(c[i])); this.K.push(this.kind); this.W.push(...(w ? w[i] : [0, 0])); } }
  // corners in order round the face; ns: one normal or one per corner (rough: the face turns toward it)
  quad(p, q, r, s, ns, col, out = null, W = null) {
    const many = Array.isArray(ns[0]), n = many ? ns.map(unit) : [ns, ns, ns, ns].map(unit), c = Array.isArray(col[0]) ? col : [col, col, col, col];
    const f = cross(sub(q, p), sub(s, p)), w = out || [0, 1, 2].map((k) => n[0][k] + n[1][k] + n[2][k] + n[3][k]), g = Math.hypot(...f) > 1e-9 ? f : cross(sub(r, q), sub(s, q)), m = g[0] * w[0] + g[1] * w[1] + g[2] * w[2], V = [p, q, r, s];
    for (const [a, b, d] of m >= 0 ? [[0, 1, 2], [0, 2, 3]] : [[0, 2, 1], [0, 3, 2]]) this.tri([V[a], V[b], V[d]], [n[a], n[b], n[d]], [c[a], c[b], c[d]], W && [W[a], W[b], W[d]]);
  }
  // a grid of points f(u, v) → { p, c? } laid as a smooth sheet, facing away from `from` (a point) or along `dir`
  sheet(nu, nv, f, { from = null, dir = null, col = [1, 1, 1], both = false } = {}) {
    const G = []; for (let i = 0; i <= nu; i++) { G.push([]); for (let j = 0; j <= nv; j++) { const q = f(i / nu, j / nv); G[i].push(Array.isArray(q) ? { p: q } : q); } }
    const at = (i, j) => G[Math.max(0, Math.min(nu, i))][Math.max(0, Math.min(nv, j))].p, NN = G.map((R, i) => R.map((g, j) => { let n = unit(cross(sub(at(i + 1, j), at(i - 1, j)), sub(at(i, j + 1), at(i, j - 1)))); const o = from ? sub(g.p, typeof from === 'function' ? from(i / nu, j / nv) : from) : dir; if (o && Math.hypot(...n) < 0.5) return unit(o); if (o && n[0] * o[0] + n[1] * o[1] + n[2] * o[2] < 0) n = n.map((v) => -v); return n; }));
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const I = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], p = I.map(([a, b]) => G[a][b].p), n = I.map(([a, b]) => NN[a][b]), c = I.map(([a, b]) => G[a][b].c || col); const mid = [0, 1, 2].map((k) => (p[0][k] + p[2][k]) / 2), out = from ? sub(mid, typeof from === 'function' ? from((i + 0.5) / nu, (j + 0.5) / nv) : from) : dir; const w = G[i][j].w ? I.map(([a, b]) => G[a][b].w) : null; this.quad(...p, n, c, out, w); if (both) this.quad(...p, n.map((v) => v.map((x) => -x)), c, out && out.map((x) => -x), w); }
  }
  // a turned thing round a vertical axis at (x, z), standing at y: profile [[r, h], ...] from its foot up; sq: squeezed in z; tone(t, i)
  lathe(x, z, y, prof, col, n = 12, { sx = 1, sz = 1, tone = null } = {}) { this.sheet(prof.length - 1, n, (u, v) => { const i = Math.round(u * (prof.length - 1)), t = v * 6.28319, [r, h] = prof[i]; return { p: [x + r * sx * Math.cos(t), y + h, z + r * sz * Math.sin(t)], c: tone ? col.map((q) => q * tone(t, i)) : col }; }, { from: (u, v) => { const i = Math.round(u * (prof.length - 1)); const [r, h] = prof[i], a = prof[Math.max(0, i - 1)], b = prof[Math.min(prof.length - 1, i + 1)], t = v * 6.28319, dr = b[0] - a[0], dh = b[1] - a[1]; return [x + r * sx * Math.cos(t) - dh * Math.cos(t), y + h + dr, z + r * sz * Math.sin(t) - dh * Math.sin(t)]; } }); }
  // a round rope or pole through points
  rope(pts, r, col, n = 5) {
    const D = pts.map((_, i) => unit(sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)])));
    let a = unit(cross(D[0], Math.abs(D[0][1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));   // the frame is carried along, so that a rope never twists flat
    const F = D.map((d) => { const k = a[0] * d[0] + a[1] * d[1] + a[2] * d[2]; a = unit(a.map((v, i) => v - k * d[i])); return [a, cross(d, a)]; });
    for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < n; j++) { const R = (k, e) => { const t = (e / n) * 6.28319, [a, b] = F[k], v = [0, 1, 2].map((q) => a[q] * Math.cos(t) + b[q] * Math.sin(t)), w = Array.isArray(r) ? r[k] : r; return { p: pts[k].map((q, m) => q + v[m] * w), n: v }; }; const A = R(i, j), B = R(i, j + 1), C = R(i + 1, j + 1), E = R(i + 1, j); this.quad(A.p, B.p, C.p, E.p, [A.n, B.n, C.n, E.n], col); }
  }
  // a flat strap round the body: an ellipse of half axes a, b about (y, z), tilted
  strap(y, z, a, b, w, col, tilt = 0, n = 20, from = 0, to = 1) { const ct = Math.cos(tilt), st = Math.sin(tilt); this.sheet(n, 1, (u, v) => { const t = (from + (to - from) * u) * 6.28319, x = a * Math.cos(t), q = b * Math.sin(t), e = (v - 0.5) * 2 * w; return [x, y + q * ct - e * st, z + q * st + e * ct]; }, { from: [0, y, z], col }); }
  // a strap that lies on the animal: hide: its vertices (x, y, z, ...); the plane through (y, z) tilted by `tilt`; r: the farthest it reaches
  wrap(hide, y, z, tilt, w, col, { n = 28, lift = 0.004, r = 0.6, from = 0, to = 1, round = 0 } = {}) {
    const ct = Math.cos(tilt), st = Math.sin(tilt), R = new Array(n).fill(0); for (let i = 0; i < hide.length; i += 3) { const dy = hide[i + 1] - y, dz = hide[i + 2] - z, e = -dy * st + dz * ct; if (Math.abs(e) > Math.max(0.016, w * 1.5)) continue; const q = dy * ct + dz * st, x = hide[i], d = Math.hypot(x, q); if (d > r) continue; const k = Math.floor(((Math.atan2(q, x) / 6.28319 + 1) % 1) * n) % n; R[k] = Math.max(R[k], d); }
    for (let pass = 0; pass < n; pass++) for (let k = 0; k < n; k++) if (!R[k]) R[k] = Math.max(R[(k + 1) % n], R[(k + n - 1) % n]) * 0.99;
    const A = (k) => R[((k % n) + n) % n], at = (u) => { const f = (((u % 1) + 1) % 1) * n - 0.5, k = Math.floor(f), t = f - k, m = (i) => Math.max(A(i), (A(i - 1) + A(i + 1)) / 2); return m(k) + (m(k + 1) - m(k)) * t + lift; };
    const P = (u, e) => { const g = u * 6.28319, d = at(u), x = Math.cos(g) * d, q = Math.sin(g) * d; return [x, y + q * ct - e * st, z + q * st + e * ct]; };
    if (round) { const pts = []; for (let i = 0; i <= n; i++) pts.push(P(from + (to - from) * i / n, 0)); this.rope(pts, round, col, 5); }
    else this.sheet(n, 1, (u, v) => P(from + (to - from) * u, (v - 0.5) * 2 * w), { from: [0, y, z], col });
  }
  geometry() { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new Float32BufferAttribute(this.N, 3)); g.setAttribute('color', new Float32BufferAttribute(this.C, 3)); g.setAttribute('aKind', new Float32BufferAttribute(this.K, 1)); g.setAttribute('aCloth', new Float32BufferAttribute(this.W, 2)); return g; }
}
export const COL = { rope: [0.42, 0.33, 0.21], reed: [0.5, 0.4, 0.245], wool: [0.62, 0.53, 0.4], dark: [0.16, 0.11, 0.08], red: [0.36, 0.09, 0.06], blue: [0.07, 0.1, 0.19], wood: [0.24, 0.15, 0.085], clay: [0.5, 0.29, 0.19], straw: [0.6, 0.45, 0.19], leather: [0.17, 0.09, 0.05] };
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
