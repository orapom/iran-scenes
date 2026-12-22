// Small helpers for the shrine library's generated textures: a data texture from bytes, a tangent-space normal map
// from a height field, and a tiling sheet of broad noise. Nothing is loaded from files.
import { DataTexture, RepeatWrapping, LinearMipmapLinearFilter, LinearFilter, RGBAFormat, UnsignedByteType, NoColorSpace, SRGBColorSpace } from 'three';
import { noise2, fbm } from '../../tex.js';

export function dataTex(px, W, H = W, srgb = false) {
  const t = new DataTexture(px, W, H, RGBAFormat, UnsignedByteType);
  t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter;
  t.generateMipmaps = true; t.anisotropy = 8; t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace; t.needsUpdate = true;
  return t;
}

// heights h (W*H floats, wrapping) → RGBA bytes of a normal map; `k` scales the slopes
export function normalBytes(h, W, H, k) {
  const out = new Uint8Array(W * H * 4), at = (x, y) => h[((y + H) % H) * W + ((x + W) % W)];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * k, dy = (at(x, y + 1) - at(x, y - 1)) * k, l = Math.hypot(dx, dy, 1);
    const i = (y * W + x) * 4;
    out[i] = (-dx / l * 0.5 + 0.5) * 255; out[i + 1] = (-dy / l * 0.5 + 0.5) * 255; out[i + 2] = (1 / l * 0.5 + 0.5) * 255; out[i + 3] = 255;
  }
  return out;
}

// four independent fbm fields (R, G, B, A at 8, 16, 32, 64 cells a sheet), for broad weathering in shaders
export function noiseSheet(S = 256, seed = 300) {
  const n = [noise2(seed, 8), noise2(seed + 1, 16), noise2(seed + 2, 32), noise2(seed + 3, 64)], px = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, k = (y * S + x) * 4;
    px[k] = fbm(n[0], u * 8, v * 8, 4) * 255; px[k + 1] = fbm(n[1], u * 16, v * 16, 4) * 255;
    px[k + 2] = fbm(n[2], u * 32, v * 32, 3) * 255; px[k + 3] = fbm(n[3], u * 64, v * 64, 2) * 255;
  }
  return dataTex(px, S);
}

// a cache per renderer (or any key object) so a library texture is made once however many parts use it
const CACHE = new WeakMap();
export function cached(key, name, make) {
  let m = CACHE.get(key); if (!m) CACHE.set(key, m = new Map());
  if (!m.has(name)) m.set(name, make());
  return m.get(name);
}
