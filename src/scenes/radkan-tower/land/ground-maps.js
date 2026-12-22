// The enclosure's ground seen from close by, drawn by code: two tiles, crushed grey-brown gravel (stones of three sizes, dust between
// them; photos o03, o08, c05, c06) and trodden dusty earth with chaff (c12). Colour with the height in its alpha, and a normal map.
import { SRGBColorSpace } from 'three';
import { rng } from '../../../tex.js';
import { tex } from './shade.js';

export const GRAVEL = 1.6, EARTH = 2.4;    // metres a tile
function finish(h, col, S, m, k) {
  const N = new Uint8Array(S * S * 4), s = k * S / m;
  for (let y = 0; y < S; y++) { const a = ((y - 1 + S) % S) * S, b = y * S, d = ((y + 1) % S) * S; for (let x = 0; x < S; x++) { const l = (x - 1 + S) % S, r = (x + 1) % S, nx = (h[b + l] - h[b + r]) * s / 2, ny = (h[a + x] - h[d + x]) * s / 2, i = 127 / Math.sqrt(nx * nx + ny * ny + 1), q = (b + x) * 4; N[q] = 128 + nx * i; N[q + 1] = 128 + ny * i; N[q + 2] = 128 + i; N[q + 3] = Math.max(0, Math.min(255, h[b + x] * 255)); col[q + 3] = 255; } }
  return { map: tex(col, S, S, SRGBColorSpace), normalMap: tex(N, S, S) };
}
export function gravel() {
  const S = 512, r = rng(3), h = new Float32Array(S * S), c = new Uint8Array(S * S * 4), px = S / GRAVEL;
  for (let i = 0; i < S * S; i++) { const n = r(); h[i] = 0.1 + n * 0.1; const v = 104 + n * 26; c[i * 4] = v * 1.06; c[i * 4 + 1] = v * 0.98; c[i * 4 + 2] = v * 0.86; }
  const stone = (x0, y0, R, up) => { // a lumpy ellipse with a flattish top
    const e = 0.62 + r() * 0.35, t = r() * 6.3, C = Math.cos(t), Q = Math.sin(t), p1 = r() * 6, p2 = r() * 6, tilt = (r() - 0.5) * 0.5, g = r(), v = 92 + g * 62 + (r() < 0.12 ? 34 : 0), warm = 1.0 + r() * 0.12, n = Math.ceil(R + 1);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) { const u = (x * C + y * Q) / R, w = (y * C - x * Q) / (R * e), a = Math.atan2(w, u), d = Math.hypot(u, w) / (1 + 0.13 * Math.sin(3 * a + p1) + 0.09 * Math.sin(5 * a + p2)); if (d > 1) continue;
      const i = (((y0 + y) | 0) & (S - 1)) * S + (((x0 + x) | 0) & (S - 1)), z = 0.18 + up * (Math.pow(1 - d * d * d, 0.6) + u * tilt * 0.5) ; if (z < h[i]) continue; h[i] = z; const k = v * (0.62 + 0.42 * Math.min(1, (1 - d) * 3)) * (0.94 + r() * 0.12); c[i * 4] = Math.min(255, k * warm * 1.02); c[i * 4 + 1] = Math.min(255, k); c[i * 4 + 2] = Math.min(255, k * (1.9 - warm)); }
  };
  for (const [n, a, b, up] of [[5200, 0.006, 0.012, 0.28], [2600, 0.011, 0.02, 0.5], [420, 0.02, 0.034, 0.75]]) for (let i = 0; i < n; i++) stone(r() * S, r() * S, (a + r() * (b - a)) * px, up * (0.7 + r() * 0.3));
  return finish(h, c, S, GRAVEL, 0.016);
}
export function earth() {
  const S = 512, r = rng(8), h = new Float32Array(S * S), c = new Uint8Array(S * S * 4), px = S / EARTH;
  for (const [p, a] of [[8, 0.35], [16, 0.25], [32, 0.2], [64, 0.13], [128, 0.1]]) { const L = Float32Array.from({ length: p * p }, () => r() - 0.5), q = S / p; for (let y = 0; y < S; y++) { const fy = y / q, j = fy | 0, b = fy - j, w = b * b * (3 - 2 * b); for (let x = 0; x < S; x++) { const fx = x / q, i = fx | 0, t = fx - i, u = t * t * (3 - 2 * t), k = (i + 1) % p, A = j * p, B = ((j + 1) % p) * p; h[y * S + x] += a * ((L[A + i] * (1 - u) + L[A + k] * u) * (1 - w) + (L[B + i] * (1 - u) + L[B + k] * u) * w); } } }
  for (let i = 0; i < S * S; i++) { const n = r() - 0.5, v = 142 + h[i] * 90 + n * 16; h[i] = 0.5 + h[i] + n * 0.05; c[i * 4] = v * 1.08; c[i * 4 + 1] = v * 0.95; c[i * 4 + 2] = v * 0.77; }
  for (let k = 0; k < 900; k++) { let x = r() * S, y = r() * S; const chaff = k < 620, a = r() * 6.3, n = chaff ? (0.015 + r() * 0.05) * px : (0.006 + r() * 0.014) * px, dx = Math.cos(a), dy = Math.sin(a), v = chaff ? 150 + r() * 60 : 95 + r() * 70;
    if (chaff) for (let s = 0; s < n; s++) { const i = ((y | 0) & (S - 1)) * S + ((x | 0) & (S - 1)); h[i] += 0.14; c[i * 4] = v * 1.05; c[i * 4 + 1] = v * 0.92; c[i * 4 + 2] = v * 0.68; x += dx; y += dy; }
    else for (let q = -n; q <= n; q++) for (let p = -n; p <= n; p++) { const d = Math.hypot(p, q * 1.3) / n; if (d > 1) continue; const i = (((y + q) | 0) & (S - 1)) * S + (((x + p) | 0) & (S - 1)); h[i] += 0.5 * Math.sqrt(1 - d * d); c[i * 4] = v * 1.04; c[i * 4 + 1] = v; c[i * 4 + 2] = v * 0.92; } }
  return finish(h, c, S, EARTH, 0.02);
}
