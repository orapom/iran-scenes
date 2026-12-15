// Seeded 2D simplex noise and the fractal sums the Damavand scene's terrain is built from (all in -1..1 unless noted).
import { rng } from '../../tex.js';

export function simplex2(seed) {
  const r = rng(seed), p = new Uint8Array(512), g = new Float32Array(512 * 2);
  const perm = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  for (let i = 0; i < 512; i++) { p[i] = perm[i & 255]; const a = (p[i] / 256) * Math.PI * 2; g[i * 2] = Math.cos(a); g[i * 2 + 1] = Math.sin(a); }
  const F2 = 0.5 * (Math.sqrt(3) - 1), G2 = (3 - Math.sqrt(3)) / 6;
  return (x, y) => {
    const s = (x + y) * F2, i = Math.floor(x + s), j = Math.floor(y + s), t = (i + j) * G2;
    const x0 = x - (i - t), y0 = y - (j - t);
    const i1 = x0 > y0 ? 1 : 0, j1 = 1 - i1;
    const x1 = x0 - i1 + G2, y1 = y0 - j1 + G2, x2 = x0 - 1 + 2 * G2, y2 = y0 - 1 + 2 * G2;
    const ii = i & 255, jj = j & 255;
    let n = 0, tt, gi;
    tt = 0.5 - x0 * x0 - y0 * y0; if (tt > 0) { gi = p[ii + p[jj]] * 2; tt *= tt; n += tt * tt * (g[gi] * x0 + g[gi + 1] * y0); }
    tt = 0.5 - x1 * x1 - y1 * y1; if (tt > 0) { gi = p[ii + i1 + p[jj + j1]] * 2; tt *= tt; n += tt * tt * (g[gi] * x1 + g[gi + 1] * y1); }
    tt = 0.5 - x2 * x2 - y2 * y2; if (tt > 0) { gi = p[ii + 1 + p[jj + 1]] * 2; tt *= tt; n += tt * tt * (g[gi] * x2 + g[gi + 1] * y2); }
    return n * 99; // ~ -1..1
  };
}

// fractal sum, -1..1
export function fbm2(n, x, y, oct = 5, lac = 2.03, gain = 0.5) {
  let s = 0, a = 1, f = 1, norm = 0;
  for (let i = 0; i < oct; i++) { s += a * n(x * f + i * 17.3, y * f - i * 9.1); norm += a; a *= gain; f *= lac; }
  return s / norm;
}

// ridged multifractal, 0..1: sharp crests, each octave weighted by the one above (erosion-like detail on the ridges)
export function ridged(n, x, y, oct = 6, lac = 2.1, gain = 0.5) {
  let s = 0, a = 0.5, f = 1, w = 1, norm = 0;
  for (let i = 0; i < oct; i++) {
    let v = 1 - Math.abs(n(x * f + i * 31.7, y * f + i * 12.9)); v *= v;
    s += v * a * w; norm += a; w = Math.min(1, v * 2); a *= gain; f *= lac;
  }
  return s / norm;
}

export const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// billow, 0..1: rounded swells with creased valleys between them (old, weathered hills)
export function billow(n, x, y, oct = 5, lac = 2.05, gain = 0.48) {
  let s = 0, a = 1, f = 1, norm = 0;
  for (let i = 0; i < oct; i++) { s += a * Math.abs(n(x * f + i * 7.7, y * f - i * 3.3)); norm += a; a *= gain; f *= lac; }
  return Math.min(1, (s / norm) * 1.7);
}

// soft ridges, 0..1: like ridged, but the crests are rounded (old, grassed-over hills rather than fresh rock blades)
export function softRidged(n, x, y, oct = 4, lac = 2.07, gain = 0.38, round = 0.06) {
  let s = 0, a = 1, f = 1, norm = 0;
  for (let i = 0; i < oct; i++) {
    const q = n(x * f + i * 31.7, y * f + i * 12.9);
    const v = 1 - Math.sqrt(q * q + round);
    s += v * a; norm += a; a *= gain; f *= lac;
  }
  return Math.max(0, s / norm / (1 - Math.sqrt(round)));
}
