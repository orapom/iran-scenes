// Textures drawn in code at start-up (no photos): the pale limestone's fine detail for dressed stone and rubble, and
// the ruin field's ground (dust, grit, pebbles, dry and green grass in patches). Each is a tileable albedo multiplier
// (grey ~0.5-1) with a matching normal map.
import { CanvasTexture, RepeatWrapping, SRGBColorSpace, LinearMipmapLinearFilter, LinearFilter } from 'three';
import { rng, noise2, fbm } from '../../tex.js';
import { made } from './ahead/made.js';

function canvas(W, H) { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }
function tex(c, srgb) {
  const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}
function normalPx(h, S, k) {
  const out = new Uint8ClampedArray(S * S * 4), at = (x, y) => h[((y + S) % S) * S + ((x + S) % S)];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * k, dy = (at(x, y + 1) - at(x, y - 1)) * k, l = Math.hypot(dx, dy, 1), i = (y * S + x) * 4;
    out[i] = (-dx / l * 0.5 + 0.5) * 255; out[i + 1] = (dy / l * 0.5 + 0.5) * 255; out[i + 2] = (1 / l * 0.5 + 0.5) * 255; out[i + 3] = 255;
  }
  return out;
}
function pxTex(px, S, srgb) { const c = canvas(S, S); c.getContext('2d').putImageData(new ImageData(px, S, S), 0, 0); return tex(c, srgb); }

// limestone: pitted, faintly banded, with dark pocks and grey crust (tiles ~2 m)
// pits: how many dark pocks (0: a trowelled coat; seen from a metre away they read as stars of a few texels)
const two = ({ a, n }, S) => ({ map: pxTex(a, S, true), normalMap: pxTex(n, S, false) });
// the pictures of the opening by name: { a: colours, n: slopes }, worked out in a worker when there is time (ahead/)
export const pixels = { stone: () => stonePx(512, 2600), ground: () => groundPx(1024), noise: () => ({ a: noisePx(512) }), leaf: () => ({ a: leafPx(256) }) };
export const stoneDetail = (S = 512, pits = 2600) => two(S === 512 && pits === 2600 ? made('stone', pixels.stone) : stonePx(S, pits), S);
export const groundDetail = (S = 1024) => two(S === 1024 ? made('ground', pixels.ground) : groundPx(S), S);
export const noiseTex = (S = 512) => pxTex((S === 512 ? made('noise', pixels.noise) : { a: noisePx(S) }).a, S, false);
export const leafTex = (S = 256) => pxTex((S === 256 ? made('leaf', pixels.leaf) : { a: leafPx(S) }).a, S, true);
function stonePx(S, pits) {
  const n1 = noise2(9101, 16), n2 = noise2(9102, 64), n3 = noise2(9103, 128), r = rng(9104);
  const h = new Float32Array(S * S), a = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = y * S + x;
    const big = fbm(n1, u * 16, v * 16, 4), mid = fbm(n2, u * 64, v * 64, 3), fine = n3(u * 128, v * 128);
    h[i] = big * 0.5 + mid * 0.3 + fine * 0.2;
    a[i] = 1 + (big - 0.5) * 0.28 + (mid - 0.5) * 0.18 + (fine - 0.5) * 0.12;
  }
  for (let k = 0; k < pits; k++) {
    const x = Math.floor(r() * S), y = Math.floor(r() * S), rad = 1 + Math.floor(r() * 2.2), d = r() < 0.7 ? 0.84 : 0.66;
    for (let j = -rad; j <= rad; j++) for (let i = -rad; i <= rad; i++) if (i * i + j * j <= rad * rad) { const q = ((y + j + S) % S) * S + ((x + i + S) % S); a[q] *= d; h[q] -= 0.015; }
  }
  const ap = new Uint8ClampedArray(S * S * 4);
  for (let i = 0; i < S * S; i++) { const v = Math.min(1, Math.max(0, a[i] * 0.82)) * 255; ap[i * 4] = v; ap[i * 4 + 1] = v * 0.985; ap[i * 4 + 2] = v * 0.955; ap[i * 4 + 3] = 255; }
  return { a: ap, n: normalPx(h, S, 8) };
}

// the ruin field: dust and grit with pebbles and small stones, patches of short grass (tiles ~8 m)
function groundPx(S) {
  const n1 = noise2(9201, 32), n2 = noise2(9202, 128), n3 = noise2(9203, 16), r = rng(9204);
  const h = new Float32Array(S * S), a = new Float32Array(S * S), g = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = y * S + x;
    const big = fbm(n1, u * 32, v * 32, 4), fine = n2(u * 128, v * 128);
    h[i] = big * 0.3 + fine * 0.2; a[i] = 1 + (big - 0.5) * 0.2 + (fine - 0.5) * 0.14;
    g[i] = Math.max(0, Math.min(1, (fbm(n3, u * 16, v * 16, 4) - 0.45) * 4));   // grass patches
  }
  for (let k = 0; k < 16000; k++) {
    const x = r() * S, y = r() * S, rad = 0.7 + Math.pow(r(), 3) * 5, tone = r() < 0.2 ? 0.72 : 1.0 + r() * 0.15;
    const x0 = Math.floor(x - rad - 1), x1 = Math.ceil(x + rad + 1), y0 = Math.floor(y - rad - 1), y1 = Math.ceil(y + rad + 1);
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const d = Math.hypot(i - x, j - y) / rad; if (d > 1.15) continue;
      const q = ((j + S) % S) * S + ((i + S) % S);
      if (d < 1) { h[q] = Math.max(h[q], 0.35 + Math.sqrt(1 - d * d) * rad * 0.05); a[q] = tone; g[q] *= 0.3; } else a[q] *= 0.85;
    }
  }
  // grass blades: short dark-green and straw strokes in the patches
  for (let k = 0; k < 60000; k++) {
    const x = Math.floor(r() * S), y = Math.floor(r() * S), q = y * S + x; if (r() > g[q]) continue;
    const len = 2 + Math.floor(r() * 4), dry = r() < 0.4;
    for (let s = 0; s < len; s++) { const qq = ((y - s + S) % S) * S + x; g[qq] = dry ? -1 : 2; h[qq] += 0.02; }
  }
  const ap = new Uint8ClampedArray(S * S * 4);
  for (let i = 0; i < S * S; i++) {
    const v = Math.min(1, Math.max(0, a[i] * 0.86));
    let R = v, G = v * 0.97, B = v * 0.9;
    if (g[i] === 2) { R = v * 0.55; G = v * 0.68; B = v * 0.36; } else if (g[i] === -1) { R = v * 0.98; G = v * 0.88; B = v * 0.6; }
    else if (g[i] > 0) { R *= 1 - g[i] * 0.25; G *= 1 - g[i] * 0.12; B *= 1 - g[i] * 0.4; }
    ap[i * 4] = R * 255; ap[i * 4 + 1] = G * 255; ap[i * 4 + 2] = B * 255; ap[i * 4 + 3] = 255;
  }
  return { a: ap, n: normalPx(h, S, 6) };
}

// four tileable noises in one texture for the shaders (R broad, G middle, B fine, A another broad), so the terrain
// shader reads noise with one fetch instead of computing it
function noisePx(S) {
  const n = [noise2(9301, 8), noise2(9302, 32), noise2(9303, 128), noise2(9304, 16)];
  const px = new Uint8ClampedArray(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = (y * S + x) * 4;
    px[i] = fbm(n[0], u * 8, v * 8, 4) * 255; px[i + 1] = fbm(n[1], u * 32, v * 32, 3) * 255;
    px[i + 2] = n[2](u * 128, v * 128) * 255; px[i + 3] = fbm(n[3], u * 16, v * 16, 4) * 255;
  }
  return px;
}

// foliage: small leaves in clumps, dark gaps between them (an albedo multiplier, tiles ~1.5 m) for the tree crowns
function leafPx(S) {
  const r = rng(9401), a = new Float32Array(S * S).fill(0.42);
  for (let k = 0; k < 2400; k++) {
    const x = r() * S, y = r() * S, rad = 1.6 + r() * 2.4, ang = r() * Math.PI, tone = 0.7 + r() * 0.5, ca = Math.cos(ang), sa = Math.sin(ang);
    for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) {
      const u = (i * ca + j * sa) / rad, v = (-i * sa + j * ca) / (rad * 0.5); if (u * u + v * v > 1) continue;
      const q = ((Math.floor(y) + j + S) % S) * S + ((Math.floor(x) + i + S) % S); a[q] = tone * (0.85 + 0.15 * u);
    }
  }
  const px = new Uint8ClampedArray(S * S * 4);
  for (let i = 0; i < S * S; i++) { const v = Math.min(1, a[i]) * 255; px[i * 4] = v * 0.96; px[i * 4 + 1] = v; px[i * 4 + 2] = v * 0.9; px[i * 4 + 3] = 255; }
  return px;
}
