// Small helpers shared by the scene's parts: easing, colours, grids.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute } from 'three';

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const lin = (c) => Math.pow(c, 2.2);
export const hex = (h) => [lin(((h >> 16) & 255) / 255), lin(((h >> 8) & 255) / 255), lin((h & 255) / 255)];
export const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
// a cheap integer hash of a lattice point, -0.5 .. 0.5
export const hash = (a, b, s) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(s | 0, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); h ^= h >>> 16; return (h >>> 0) / 4294967296 - 0.5; };
// piecewise-linear through [[x, y], ...]
export const knots = (K) => (x) => { if (x <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (x < K[i][0]) return lerp(K[i - 1][1], K[i][1], (x - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[K.length - 1][1]; };

// a non-uniform 1D grid: spacing df inside [a, b], dc outside
export function axis(lo, hi, a, b, df, dc) {
  const out = []; let x = lo;
  while (x < hi - 1e-6) { out.push(x); const d = x >= a - 1e-6 && x < b ? df : dc; x += x < a ? Math.min(dc, Math.max(df, a - x)) : d; }
  out.push(hi); return out;
}
export function gridIndex(nu, nv, flip, keep) {
  const idx = [];
  for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) { const a = j * nu + i, b = a + 1, c = a + nu, d = c + 1; if (keep && !keep(a, b, c, d)) continue; if (flip) idx.push(a, d, b, a, c, d); else idx.push(a, b, d, a, d, c); }
  return new Uint32BufferAttribute(new Uint32Array(idx), 1);
}
// a grid mesh: f(x, y) -> [px, py, pz, r, g, b]
export function gridGeo(xs, ys, f, flip, keep) {
  const nu = xs.length, nv = ys.length, P = new Float32Array(nu * nv * 3), C = new Float32Array(nu * nv * 3);
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = (j * nu + i) * 3, v = f(xs[i], ys[j]); P[k] = v[0]; P[k + 1] = v[1]; P[k + 2] = v[2]; C[k] = v[3]; C[k + 1] = v[4]; C[k + 2] = v[5]; }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3));
  g.setIndex(gridIndex(nu, nv, flip, keep && ((a, b, c, d) => keep(P, a * 3) && keep(P, b * 3) && keep(P, c * 3) && keep(P, d * 3)))); g.computeVertexNormals(); return g;
}
// the stops with even steps of about df between them
export const run = (stops, df) => { const o = []; for (let q = 0; q < stops.length - 1; q++) { const a = stops[q], b = stops[q + 1], n = Math.max(1, Math.round((b - a) / df)); for (let i = 0; i < n; i++) o.push(a + (b - a) * i / n); } o.push(stops[stops.length - 1]); return o; };
