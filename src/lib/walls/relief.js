// The skins, made at start-up: four square tiles that wrap, one layer each: 0 split limestone, 1 fired brick, 2 earth with straw, 3 lime or gypsum mortar.
// R, G: slope of the fine relief, B: its height (dark pits), A: the broad form, which the vertices follow.
import { DataArrayTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, UnsignedByteType } from 'three';
import { rng, noise2 } from '../../tex.js';
const N = 512, cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

// a height made of broken planes: the highest of leaning planes round scattered points (wraps)
function facets(cells, tilt, seed) {
  const r = rng(seed), P = []; for (let i = 0; i < cells * cells; i++) P.push([(i % cells + 0.15 + 0.7 * r()) * N / cells, (Math.floor(i / cells) + 0.15 + 0.7 * r()) * N / cells, (r() - 0.5) * tilt, (r() - 0.5) * tilt, r()]);
  const G = Array.from({ length: cells * cells }, () => []), c = N / cells; P.forEach((p) => G[Math.floor(p[1] / c) % cells * cells + Math.floor(p[0] / c) % cells].push(p));
  const o = new Float32Array(N * N);
  for (let y = 0; y < N; y += 2) for (let x = 0; x < N; x += 2) {
    const cx = Math.floor(x / c), cy = Math.floor(y / c); let best = -9;
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) for (const p of G[(cy + j + 2 * cells) % cells * cells + (cx + i + 2 * cells) % cells]) {
      let dx = x - p[0], dy = y - p[1]; if (dx > N / 2) dx -= N; else if (dx < -N / 2) dx += N; if (dy > N / 2) dy -= N; else if (dy < -N / 2) dy += N;
      dx /= c; dy /= c; const v = p[4] * 0.35 + p[2] * dx + p[3] * dy - 0.5 * (dx * dx + dy * dy); if (v > best) best = v;
    }
    o[y * N + x] = o[y * N + x + 1] = best;
  }
  for (let y = 1; y < N; y += 2) for (let x = 0; x < N; x++) o[y * N + x] = (o[(y - 1) * N + x] + o[((y + 1) % N) * N + x]) / 2;
  return o;
}
const field = (seed, per, oct, gain = 0.5) => { const ns = Array.from({ length: oct }, (_, i) => noise2(seed + i * 7, per << i)), o = new Float32Array(N * N); let a = 1, s = 0; ns.forEach((n, i) => { const f = (per << i) / N; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) o[y * N + x] += a * n(x * f, y * f); s += a; a *= gain; }); for (let i = 0; i < o.length; i++) o[i] /= s; return o; };
// round pits or grains: depth d at the middle, radius in pixels
function dots(h, n, r0, r1, d, seed) { const r = rng(seed); for (let k = 0; k < n; k++) { const x = r() * N, y = r() * N, R = r0 + (r1 - r0) * r() ** 3, e = d * (0.4 + 0.6 * r()), q = 0.6 + 0.8 * r(), c = Math.ceil(R * 1.5); for (let j = -c; j <= c; j++) for (let i = -c; i <= c; i++) { const t = (i * i * q + j * j / q) / (R * R); if (t < 1) h[((Math.floor(y) + j + N) % N) * N + (Math.floor(x) + i + N) % N] += e * (1 - t); } } }
// short straws, or the marks they left
function straws(h, n, l0, l1, d, seed) { const r = rng(seed); for (let k = 0; k < n; k++) { let x = r() * N, y = r() * N, a = r() * 6.283, L = l0 + (l1 - l0) * r() ** 2, b = (r() - 0.5) * 0.05, e = r() < 0.55 ? d : -d * 0.8; for (let t = 0; t < L; t++) { const v = e * Math.min(1, t / 3, (L - t) / 3); h[((y | 0) % N + N) % N * N + ((x | 0) % N + N) % N] += v; h[((y + 1 | 0) % N + N) % N * N + ((x | 0) % N + N) % N] += v * 0.5; x += Math.cos(a); y += Math.sin(a); a += b; } } }

const beds = (seed) => { const a = noise2(seed, 32), w = noise2(seed + 1, 8), o = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const q = y / N * 32 + 2.2 * w(x / N * 8, y / N * 8); o[y * N + x] = Math.abs(a(x / N * 2, q) * 2 - 1); } return o; };
function cracks(h, n, d, seed) { const r = rng(seed); for (let k = 0; k < n; k++) { let x = r() * N, y = r() * N, a = r() * 6.283; const L = 60 + r() * 160; for (let t = 0; t < L; t++) { const v = -d * Math.min(1, t / 20, (L - t) / 20); for (const [i, w] of [[0, 1], [1, 0.6], [N, 0.6]]) h[(((y | 0) % N + N) % N * N + ((x | 0) % N + N) % N + i) % (N * N)] += v * w; a += (r() - 0.5) * 0.5; x += Math.cos(a); y += Math.sin(a); } } }
function layer(out, k, fine, broad, slope) {
  let lo = 9, hi = -9, l2 = 9, h2 = -9; for (let i = 0; i < fine.length; i++) { const f = fine[i], b = broad[i]; if (f < lo) lo = f; if (f > hi) hi = f; if (b < l2) l2 = b; if (b > h2) h2 = b; }
  const o = k * N * N * 4;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, dx = (fine[y * N + (x + 1) % N] - fine[y * N + (x + N - 1) % N]) * slope, dy = (fine[(y + 1) % N * N + x] - fine[(y + N - 1) % N * N + x]) * slope;
    out[o + i * 4] = cl(dx + 0.5) * 255; out[o + i * 4 + 1] = cl(dy + 0.5) * 255; out[o + i * 4 + 2] = (fine[i] - lo) / (hi - lo) * 255; out[o + i * 4 + 3] = (broad[i] - l2) / (h2 - l2) * 255;
  }
}
let made = null;
export function reliefs() {
  if (made) return made;
  const out = new Uint8Array(N * N * 4 * 4), mix = (...p) => { const o = new Float32Array(N * N); for (const [f, w] of p) for (let i = 0; i < o.length; i++) o[i] += f[i] * w; return o; };
  // limestone, split and dressed: nearly flat planes, fine grain, thin bedding, a few deep pits and hair cracks
  { const F = facets(4, 1.5, 3), n = field(11, 14, 3, 0.5), g = field(13, 56, 3, 0.8), b = field(5, 5, 4, 0.55), l = beds(17), f = mix([n, 0.42], [g, 0.62], [l, 0.26]); dots(f, 1100, 1, 2.6, -0.16, 9); dots(f, 130, 2, 7, -0.34, 8); cracks(f, 9, 0.3, 7); layer(out, 0, f, mix([F, 0.75], [b, 0.75]), 1.7); }
  // fired brick: flat, full of small pits, with grains of grog
  { const n = field(21, 12, 3, 0.5), g = field(23, 64, 3, 0.8), b = field(25, 6, 3, 0.5), f = mix([n, 0.3], [g, 0.6]); dots(f, 1300, 1, 3.5, -0.3, 28); dots(f, 120, 3, 8, -0.36, 27); dots(f, 700, 1, 2.6, 0.16, 29); cracks(f, 5, 0.22, 26); layer(out, 1, f, b, 1.6); }
  // earth with straw: grains, short straws and their marks, holes
  { const n = field(31, 10, 4, 0.6), g = field(33, 60, 3, 0.8), b = field(35, 4, 5, 0.6), f = mix([n, 0.6], [g, 0.6]); straws(f, 1300, 5, 22, 0.15, 38); dots(f, 1200, 1, 3, 0.16, 40); dots(f, 260, 1.5, 6, -0.3, 39); layer(out, 2, f, b, 1.6); }
  // mortar, washed out: grit and holes
  { const n = field(41, 10, 5, 0.66), g = field(43, 60, 2, 0.8), b = field(45, 5, 4), f = mix([n, 0.9], [g, 0.4]); dots(f, 1900, 1.5, 6, 0.3, 48); dots(f, 800, 2, 9, -0.42, 49); layer(out, 3, f, b, 1.6); }
  const t = new DataArrayTexture(out, N, N, 4); t.format = RGBAFormat; t.type = UnsignedByteType; t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
  return made = t;
}
