// Alamut's textures, drawn into canvases at start-up (no image files):
//  - the rock: the castle crag is a red-brown to mauve-grey conglomerate and sandstone, weathered round, pitted all
//    over with small hollows (tafoni) and pocked with pebbles, with darker streaks of varnish run down by rain;
//  - the ground: dry pinkish soil with pebbles and grass tufts (vertex colour tints it: earth, field, steppe);
//  - the house walls: rubble stone and mud plaster;
//  - a soft round glow sprite for the lamps.
import { CanvasTexture, RepeatWrapping, SRGBColorSpace, LinearMipmapLinearFilter, LinearFilter } from 'three';
import { rng, noise2, fbm } from '../../tex.js';

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smoothstep01 = (v) => { const t = clamp01(v); return t * t * (3 - 2 * t); };
function canvasOf(W, H) { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }
function fromPixels(px, W, H) { const c = canvasOf(W, H); c.getContext('2d').putImageData(new ImageData(px, W, H), 0, 0); return c; }
function toTex(canvas, srgb) {
  const t = new CanvasTexture(canvas);
  if (srgb) t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter;
  return t;
}
// tangent-space normals (OpenGL convention) from a height field that wraps both ways
function normalPixels(h, W, H, strength) {
  const out = new Uint8ClampedArray(W * H * 4), at = (x, y) => h[((y + H) % H) * W + (x + W) % W];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * strength, dy = (at(x, y + 1) - at(x, y - 1)) * strength;
    const l = Math.hypot(dx, dy, 1), i = (y * W + x) * 4;
    out[i] = (-dx / l * 0.5 + 0.5) * 255; out[i + 1] = (dy / l * 0.5 + 0.5) * 255; out[i + 2] = (1 / l * 0.5 + 0.5) * 255; out[i + 3] = 255;
  }
  return out;
}
function rgbPixels(alb, W, H) {
  const ap = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) { ap[i * 4] = clamp01(alb[i * 3]) * 255; ap[i * 4 + 1] = clamp01(alb[i * 3 + 1]) * 255; ap[i * 4 + 2] = clamp01(alb[i * 3 + 2]) * 255; ap[i * 4 + 3] = 255; }
  return ap;
}
function greyPixels(v, W, H) {
  const ap = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) { const a = clamp01(v[i]) * 255; ap[i * 4] = ap[i * 4 + 1] = ap[i * 4 + 2] = a; ap[i * 4 + 3] = 255; }
  return ap;
}

// The rock: one tile is 14 m x 14 m of face. Near-neutral albedo (the vertex colour carries the hue), so it can show
// the mottling, the thin beds of pebbles and sand, the pits and the fractures.
export function* rockTextures(S = 512) {
  const r = rng(601), n1 = noise2(602, 32), n2 = noise2(603, 128), n3 = noise2(604, 16), n4 = noise2(605, 64);
  const h = new Float32Array(S * S), alb = new Float32Array(S * S * 3), rough = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    if (!x && y % 180 === 179) yield;
    const u = x / S, v = y / S, i = y * S + x;
    const big = fbm(n1, u * 8, v * 8, 4), grain = fbm(n2, u * 128, v * 128, 2), mott = fbm(n3, u * 4, v * 4, 3);
    // layered conglomerate: thin beds dipping ~38deg down to the right (as the slab's big beds), of uneven thickness;
    // pebbly beds rougher and a touch darker, sandy beds smoother and paler, the bed partings recessed
    const bd = (v * Math.cos(0.66) + u * Math.sin(0.66)) * 9 + (fbm(n4, u * 3, v * 3, 3) - 0.5) * 1.6, bi = Math.floor(bd), bf = bd - bi;
    const bh = Math.sin(bi * 91.7) * 43758.5; const bt = bh - Math.floor(bh);
    // (only some partings open, and each only in lengths: no even striping across the face; c23, stan_image014)
    const part = Math.exp(-Math.pow(Math.min(bf, 1 - bf) / 0.03, 2)) * (bt > 0.62 ? 1 : 0.12) * smoothstep01((fbm(n1, u * 6 + bi * 3.1, v * 6, 2) - 0.45) * 5);
    const pebbly = bt > 0.45 ? 1 : 0.25;
    const pit = smoothstep01((fbm(n4, u * 40, v * 40, 2) - 0.62) * 6) * pebbly * clamp01((big - 0.4) * 3);
    h[i] = big * 0.45 + grain * (0.15 + 0.2 * pebbly) - part * 0.5 - pit * 0.3;
    const k = 0.86 + (big - 0.5) * 0.2 + (grain - 0.5) * (0.1 + 0.14 * pebbly) + (mott - 0.5) * 0.2 + (bt - 0.5) * 0.12 - part * 0.22 - pit * 0.15;
    alb[i * 3] = k * (1.0 + 0.04 * (bt - 0.5)); alb[i * 3 + 1] = k * 0.98; alb[i * 3 + 2] = k * (0.96 - 0.04 * (bt - 0.5));
    rough[i] = 0.88 + (grain - 0.5) * 0.12;
  }
  yield;
  // pebbles set in the conglomerate: small rounded bumps, some paler, some darker
  for (let k = 0; k < 4200; k++) {
    const x0 = r() * S, y0 = r() * S, rad = 0.7 + Math.pow(r(), 3) * 3.4, l = r() < 0.5 ? 1.12 : 0.82;
    for (let yy = -5; yy <= 5; yy++) for (let xx = -5; xx <= 5; xx++) {
      const d = Math.hypot(xx, yy) / rad; if (d > 1) continue;
      const x = (Math.round(x0 + xx) + S) % S, y = (Math.round(y0 + yy) + S) % S, i = y * S + x;
      h[i] += Math.sqrt(1 - d * d) * 0.12 * rad / 3; alb[i * 3] *= l; alb[i * 3 + 1] *= l; alb[i * 3 + 2] *= l;
    }
  }
  // fine cracks, short and wandering
  // most run along the bedding (down to the right) or across it, as the rock splits
  for (let k = 0; k < 260; k++) {
    const B = 0.66, along = r() < 0.5;
    let x = r() * S, y = r() * S, a = (along ? B : B + Math.PI / 2) + (r() - 0.5) * 0.5 + (r() < 0.5 ? Math.PI : 0); const len = along ? 30 + r() * 120 : 8 + r() * 40;
    for (let s = 0; s < len; s++) {
      a += (r() - 0.5) * 0.18; x += Math.cos(a); y += Math.sin(a);
      const i = ((Math.round(y) % S + S) % S) * S + ((Math.round(x) % S + S) % S);
      h[i] -= 0.2; alb[i * 3] *= 0.82; alb[i * 3 + 1] *= 0.82; alb[i * 3 + 2] *= 0.84;
    }
  }
  return { map: toTex(fromPixels(rgbPixels(alb, S, S), S, S), true), normalMap: toTex(fromPixels(normalPixels(h, S, S, 7), S, S), false), roughnessMap: toTex(fromPixels(greyPixels(rough, S, S), S, S), false) };
}

// The ground: soil with pebbles and grass tufts. One tile is 6 m. Near-white; the vertex colour gives the hue.
export function groundTextures(S = 256) {
  const r = rng(801), n1 = noise2(802, 32), n2 = noise2(803, 128);
  const h = new Float32Array(S * S), alb = new Float32Array(S * S * 3);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = y * S + x, big = fbm(n1, u * 8, v * 8, 4), grain = fbm(n2, u * 64, v * 64, 2);
    const k = 0.86 + (big - 0.5) * 0.25 + (grain - 0.5) * 0.22;
    alb[i * 3] = k; alb[i * 3 + 1] = k * 0.98; alb[i * 3 + 2] = k * 0.95; h[i] = big * 0.5 + grain * 0.5;
  }
  for (let k = 0; k < 1600; k++) { // pebbles and grass tufts
    const x0 = r() * S, y0 = r() * S, rad = 0.8 + r() * 2.2, peb = r() < 0.5, l = peb ? 0.95 + r() * 0.25 : 0.7;
    for (let yy = -3; yy <= 3; yy++) for (let xx = -3; xx <= 3; xx++) {
      const d = Math.hypot(xx, yy) / rad; if (d > 1) continue;
      const x = (Math.round(x0 + xx) + S) % S, y = (Math.round(y0 + yy) + S) % S, i = y * S + x;
      if (peb) { alb[i * 3] *= l; alb[i * 3 + 1] *= l; alb[i * 3 + 2] *= l; h[i] += (1 - d) * 0.6; }
      else { alb[i * 3] *= 0.78; alb[i * 3 + 1] *= 0.86; alb[i * 3 + 2] *= 0.62; h[i] += (1 - d) * 0.3; }
    }
  }
  return { map: toTex(fromPixels(rgbPixels(alb, S, S), S, S), true), normalMap: toTex(fromPixels(normalPixels(h, S, S, 4), S, S), false) };
}

// Walls: rubble stone laid in mud (rounded river stones in courses) over the lower part, mud plaster above. 4 m tile.
export function wallTextures(S = 256) {
  const r = rng(901), n1 = noise2(902, 32);
  const h = new Float32Array(S * S), alb = new Float32Array(S * S * 3);
  for (let i = 0; i < S * S; i++) { const x = i % S, y = (i / S) | 0, k = 0.72 + (fbm(n1, x / S * 8, y / S * 8, 3) - 0.5) * 0.2; alb[i * 3] = k; alb[i * 3 + 1] = k * 0.95; alb[i * 3 + 2] = k * 0.88; h[i] = 0; }
  for (let row = 0; row < S; row += 9 + r() * 5) {
    for (let x = r() * 10; x < S; x += 8 + r() * 10) {
      const rx = 4 + r() * 5, ry = 3 + r() * 3, l = 0.85 + r() * 0.4, cy = row + ry, tone = r();
      for (let yy = -ry; yy <= ry; yy++) for (let xx = -rx; xx <= rx; xx++) {
        const d = Math.hypot(xx / rx, yy / ry); if (d > 1) continue;
        const px = (Math.round(x + xx) + S) % S, py = (Math.round(cy + yy) + S) % S, i = py * S + px;
        h[i] = Math.sqrt(1 - d * d); const s = l * (0.92 + 0.1 * (1 - d));
        alb[i * 3] = s * (tone < 0.5 ? 0.78 : 0.7); alb[i * 3 + 1] = s * (tone < 0.5 ? 0.72 : 0.68); alb[i * 3 + 2] = s * (tone < 0.5 ? 0.66 : 0.66);
      }
    }
  }
  return { map: toTex(fromPixels(rgbPixels(alb, S, S), S, S), true), normalMap: toTex(fromPixels(normalPixels(h, S, S, 3), S, S), false) };
}

export function glowSprite() {
  const c = canvasOf(64, 64), g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (let i = 0; i <= 10; i++) { const t = i / 10; gr.addColorStop(t, `rgba(255,255,255,${(Math.exp(-t * 5) - Math.exp(-5)) / (1 - Math.exp(-5))})`); }
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new CanvasTexture(c);
}
