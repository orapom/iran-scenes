// Textures drawn in code at start-up: the limestone's fine detail (tileable albedo + normal) and a four-channel noise for
// the water. The carvings are sculpted by relief/gen.py.
import { CanvasTexture, DataTexture, RepeatWrapping, SRGBColorSpace, LinearMipmapLinearFilter, LinearFilter, RGBAFormat } from 'three';
import { rng, noise2, fbm } from '../../tex.js';

function canvas(W, H) { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }
function tex(c, srgb, wrap) {
  const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter;
  if (wrap) t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}
// normals (OpenGL convention) from a height array; wrap for tiling textures
function normalPx(h, W, H, k, wrap) {
  const out = new Uint8ClampedArray(W * H * 4);
  const at = wrap ? (x, y) => h[((y + H) % H) * W + ((x + W) % W)] : (x, y) => h[Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * k, dy = (at(x, y + 1) - at(x, y - 1)) * k;
    let nx = -dx, ny = dy, nz = 1; const l = Math.hypot(nx, ny, nz);
    const i = (y * W + x) * 4; out[i] = (nx / l * 0.5 + 0.5) * 255; out[i + 1] = (ny / l * 0.5 + 0.5) * 255; out[i + 2] = (nz / l * 0.5 + 0.5) * 255; out[i + 3] = 255;
  }
  return out;
}
function pxTex(px, W, H, srgb, wrap) { const c = canvas(W, H); c.getContext('2d').putImageData(new ImageData(px, W, H), 0, 0); return tex(c, srgb, wrap); }

// ------------------------------------------------------------------ limestone detail (tiles; ~4 m per repeat)
export function rockDetail(S = 512) {
  const n1 = noise2(4401, 16), n2 = noise2(4402, 64), n3 = noise2(4403, 128), r = rng(4404);
  const h = new Float32Array(S * S), a = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = y * S + x;
    const big = fbm(n1, u * 16, v * 16, 4), mid = fbm(n2, u * 64, v * 64, 3), fine = n3(u * 128, v * 128);
    // planar facets: the height quantised into flakes, as limestone breaks
    const fl = Math.floor(big * 7) / 7;
    h[i] = fl * 0.6 + big * 0.25 + mid * 0.12 + fine * 0.05;
    a[i] = 1 + (big - 0.5) * 0.22 + (mid - 0.5) * 0.18 + (fine - 0.5) * 0.12;
  }
  // cracks: thin dark lines, mostly steep and diagonal (the bedding and joints of the cliff)
  for (let k = 0; k < 70; k++) {
    let x = r() * S, y = r() * S; const ang = (r() < 0.6 ? -1.1 : 0.5) + (r() - 0.5) * 0.7, len = 20 + r() * 120;
    let dx = Math.cos(ang), dy = Math.sin(ang);
    for (let s = 0; s < len; s++) {
      x += dx + (r() - 0.5) * 0.6; y += dy + (r() - 0.5) * 0.6;
      const i = ((Math.round(y) % S + S) % S) * S + ((Math.round(x) % S + S) % S);
      h[i] -= 0.08; a[i] *= 0.62;
      const j = ((Math.round(y) % S + S) % S) * S + (((Math.round(x) + 1) % S + S) % S); h[j] -= 0.03; a[j] *= 0.85;
    }
  }
  // pits and dark lichen spots
  for (let k = 0; k < 1600; k++) {
    const x = Math.floor(r() * S), y = Math.floor(r() * S), rad = 1 + Math.floor(r() * 2.5), d = r() < 0.7 ? 0.8 : 0.6;
    for (let j = -rad; j <= rad; j++) for (let i = -rad; i <= rad; i++) if (i * i + j * j <= rad * rad) { const q = ((y + j + S) % S) * S + ((x + i + S) % S); a[q] *= d; h[q] -= 0.01; }
  }
  const ap = new Uint8ClampedArray(S * S * 4);
  for (let i = 0; i < S * S; i++) { const v = Math.min(1, Math.max(0, a[i] * 0.78)) * 255; ap[i * 4] = v; ap[i * 4 + 1] = v * 0.985; ap[i * 4 + 2] = v * 0.96; ap[i * 4 + 3] = 255; }
  return { map: pxTex(ap, S, S, true, true), normalMap: pxTex(normalPx(h, S, S, 9, true), S, S, false, true) };
}

// noise for the water (four octaves in four channels), tiling
export function noiseTexture(S = 256) {
  const n = [noise2(61, 8), noise2(62, 16), noise2(63, 32), noise2(64, 64)], px = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, k = (y * S + x) * 4;
    px[k] = fbm(n[0], u * 8, v * 8, 4) * 255; px[k + 1] = fbm(n[1], u * 16, v * 16, 4) * 255;
    px[k + 2] = fbm(n[2], u * 32, v * 32, 3) * 255; px[k + 3] = fbm(n[3], u * 64, v * 64, 2) * 255;
  }
  const t = new DataTexture(px, S, S, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}
