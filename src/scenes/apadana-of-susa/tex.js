// Tiling textures made at start-up: a height field and a colour for each point, turned into colour + normal maps.
import { DataTexture, RGBAFormat, UnsignedByteType, RepeatWrapping, LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace, NoColorSpace } from 'three';

const hash = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + s * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export { hash };
/** a tiling field of value noise: N x N, `f` cells across, octaves o */
export function noise(N, f, o = 4, seed = 1, gain = 0.5) {
  const out = new Float32Array(N * N); let amp = 1, tot = 0;
  for (let k = 0; k < o; k++, f *= 2, amp *= gain) {
    if (f > N / 2) break; tot += amp;
    const L = new Float32Array(f * f); for (let j = 0; j < f; j++) for (let i = 0; i < f; i++) L[j * f + i] = hash(i, j, seed + k * 17);
    const X = new Int32Array(N), F = new Float32Array(N); for (let i = 0; i < N; i++) { const u = i * f / N, a = Math.floor(u), t = u - a; X[i] = a; F[i] = t * t * (3 - 2 * t); }
    for (let j = 0; j < N; j++) { const a = X[j] * f, b = ((X[j] + 1) % f) * f, v = F[j]; for (let i = 0; i < N; i++) { const p = X[i], q = (p + 1) % f, u = F[i]; out[j * N + i] += amp * ((L[a + p] * (1 - u) + L[a + q] * u) * (1 - v) + (L[b + p] * (1 - u) + L[b + q] * u) * v); } }
  }
  for (let k = 0; k < out.length; k++) out[k] /= tot; return out;
}
/** scattered bumps (pebbles, pits): height 0..1 of the nearest, in H; their own random number in I */
export function dots(N, n, r0, r1, seed = 3) {
  const H = new Float32Array(N * N), I = new Float32Array(N * N);
  for (let k = 0; k < n; k++) {
    const cx = hash(k, 1, seed) * N, cy = hash(k, 2, seed) * N, r = r0 + (r1 - r0) * hash(k, 3, seed) ** 3, e = 0.65 + 0.35 * hash(k, 4, seed), a = hash(k, 5, seed) * 3.14, id = hash(k, 6, seed), c = Math.cos(a), s = Math.sin(a), R = Math.ceil(r);
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const u = (x * c + y * s) / r, v = (y * c - x * s) / (r * e), d = 1 - u * u - v * v; if (d <= 0) continue; const q = ((Math.floor(cy + y) + N) % N) * N + (Math.floor(cx + x) + N) % N, h = Math.sqrt(d); if (h > H[q]) { H[q] = h; I[q] = id; } }
  }
  return { H, I };
}
/** build the pair of maps. f(k, x, y) returns [r, g, b (0..255 sRGB), height in texels, roughness 0..1]; W x H texels */
export function maps(W, H, f, bump = 1, aniso = 8) {
  const C = new Uint8Array(W * H * 4), Q = new Float32Array(W * H), M = new Uint8Array(W * H * 4);
  for (let y = 0, k = 0; y < H; y++) for (let x = 0; x < W; x++, k++) { const v = f(k, x, y); C[k * 4] = Math.max(0, Math.min(255, v[0])); C[k * 4 + 1] = Math.max(0, Math.min(255, v[1])); C[k * 4 + 2] = Math.max(0, Math.min(255, v[2])); C[k * 4 + 3] = 255; Q[k] = v[3]; M[k * 4 + 2] = (v[4] ?? 0.95) * 255; }
  normals(W, H, Q, M, bump);
  return { map: tex(C, W, H, true, aniso), nmap: tex(M, W, H, false, aniso) };
}
export function normals(W, H, Q, M, bump) {   // xy of the normal in r, g; b is left for the roughness; a: a cheap hollow (AO)
  for (let y = 0, k = 0; y < H; y++) { const u = ((y + H - 1) % H) * W, d = ((y + 1) % H) * W, r = y * W; for (let x = 0; x < W; x++, k++) {
    const l = (x + W - 1) % W, e = (x + 1) % W, nx = (Q[r + l] - Q[r + e]) * 0.5 * bump, ny = (Q[u + x] - Q[d + x]) * 0.5 * bump, m = 1 / Math.hypot(nx, ny, 1);
    M[k * 4] = 127.5 + 127.5 * nx * m; M[k * 4 + 1] = 127.5 + 127.5 * ny * m; const lap = (Q[r + l] + Q[r + e] + Q[u + x] + Q[d + x]) * 0.25 - Q[k]; M[k * 4 + 3] = Math.max(90, Math.min(255, 235 - lap * bump * 110));
  } }
}
export function tex(data, W, H, srgb, aniso = 8) {
  const t = new DataTexture(data, W, H, RGBAFormat, UnsignedByteType); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace; t.needsUpdate = true; return t;
}
