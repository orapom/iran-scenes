// Where a ground is used and where it is not: a small map over its area, painted from lines the scene gives. Red: feet (paths, doorways); green: the foot of walls and kerbs, where dust, damp
// and dirt stay; blue: drains and spouts, where water ran; alpha: where something grows. The shader reads it once; nothing in it is sharper than about a hand.
import { DataTexture, LinearFilter, RGBAFormat, UnsignedByteType } from 'three';
import { fbm, noise2 } from '../../tex.js';

const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// box: [x0, z0, x1, z1]; walls: [[x, z], ...] lines; paths: { line, w, k }; drains: [x, z, r, k]; grow: { line | at, w, k }
export function field({ box, walls = [], paths = [], drains = [], grow = [], reach = 1.1, seed = 3 }) {
  const [x0, z0, x1, z1] = box, step = Math.max(0.12, Math.max(x1 - x0, z1 - z0) / 768), nx = Math.max(2, Math.ceil((x1 - x0) / step)), nz = Math.max(2, Math.ceil((z1 - z0) / step)), F = [0, 1, 2, 3].map(() => new Float32Array(nx * nz)), nA = noise2(seed, 64), n = (x, z, p) => fbm(nA, ((x / p) % 64 + 64) % 64, ((z / p) % 64 + 64) % 64, 3);
  const seg = (ch, a, b, r, f) => { const dx = b[0] - a[0], dz = b[1] - a[1], ll = dx * dx + dz * dz || 1e-9, i0 = Math.max(0, Math.floor((Math.min(a[0], b[0]) - r - x0) / step)), i1 = Math.min(nx - 1, Math.ceil((Math.max(a[0], b[0]) + r - x0) / step)), j0 = Math.max(0, Math.floor((Math.min(a[1], b[1]) - r - z0) / step)), j1 = Math.min(nz - 1, Math.ceil((Math.max(a[1], b[1]) + r - z0) / step));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = x0 + (i + 0.5) * step, z = z0 + (j + 0.5) * step, t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / ll)), d = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); if (d < r) { const v = f(d, x, z), k = j * nx + i; if (v > F[ch][k]) F[ch][k] = v; } } };
  const line = (ch, L, r, f) => { if (L.length === 1) seg(ch, L[0], L[0], r, f); for (let i = 1; i < L.length; i++) seg(ch, L[i - 1], L[i], r, f); };
  for (const w of walls) line(1, w, reach * 1.6, (d, x, z) => { const R = reach * (0.45 + 1.1 * n(x, z, 1.7)); return Math.exp(-d / (R * 0.42)); });
  for (const p of paths) { const w = p.w ?? 1.6, k = p.k ?? 1; line(0, p.line, w * 1.5, (d, x, z) => k * (1 - sm(0.3, 1, d / (w * (0.7 + 0.75 * n(x, z, 2.3)))))); }
  for (const [x, z, r = 0.9, k = 1] of drains) seg(2, [x, z], [x, z], r * 1.8, (d, px, pz) => k * (1 - sm(0.1, 1, d / (r * (0.5 + 1.2 * n(px, pz, 0.6))))));
  for (const g of grow) { const w = g.w ?? 1, k = g.k ?? 1; line(3, g.line || [g.at], w * 1.5, (d, x, z) => k * (1 - sm(0.25, 1, d / (w * (0.5 + 1.1 * n(x, z, 0.9)))))); }
  const px = new Uint8Array(nx * nz * 4); for (let i = 0; i < nx * nz; i++) for (let c = 0; c < 4; c++) px[i * 4 + c] = Math.min(255, Math.max(0, F[c][i] * 255));
  const t = new DataTexture(px, nx, nz, RGBAFormat, UnsignedByteType); t.magFilter = t.minFilter = LinearFilter; t.needsUpdate = true;
  const at = (x, z) => { const i = Math.floor((x - x0) / step), j = Math.floor((z - z0) / step); if (i < 0 || j < 0 || i >= nx || j >= nz) return [0, 0, 0, 0]; const k = j * nx + i; return [F[0][k], F[1][k], F[2][k], F[3][k]]; };
  return { tex: t, box, at };
}
