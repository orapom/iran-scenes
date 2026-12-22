// Procedural textures: seeded noise, the moon's surface (albedo, normal) and a tileable
// grass/earth texture for the hills. Everything is drawn into canvases at start-up, so no image files ship.
import { CanvasTexture, RepeatWrapping, SRGBColorSpace, LinearMipmapLinearFilter } from 'three';

export function rng(seed) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Value noise on a lattice that wraps every `period` cells (so textures tile), smooth-stepped.
export function noise2(seed, period = 256) {
  const r = rng(seed), v = new Float32Array(period * period);
  for (let i = 0; i < v.length; i++) v[i] = r();
  const at = (x, y) => v[((y % period + period) % period) * period + ((x % period + period) % period)];
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), w = yf * yf * (3 - 2 * yf);
    const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w;
  };
}
export function fbm(n, x, y, oct = 5, lac = 2, gain = 0.5) {
  let s = 0, a = 0.5, f = 1, norm = 0;
  for (let i = 0; i < oct; i++) { s += a * n(x * f, y * f); norm += a; a *= gain; f *= lac; }
  return s / norm;
}

// A normal map (tangent space, OpenGL convention) from a height field that wraps horizontally.
function normalsFrom(h, W, H, strength, wrapY) {
  const out = new Uint8ClampedArray(W * H * 4);
  const at = (x, y) => h[(wrapY ? (y + H) % H : Math.min(H - 1, Math.max(0, y))) * W + (x + W) % W];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * strength, dy = (at(x, y + 1) - at(x, y - 1)) * strength;
    let nx = -dx, ny = dy, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    const i = (y * W + x) * 4;
    out[i] = (nx * 0.5 + 0.5) * 255; out[i + 1] = (ny * 0.5 + 0.5) * 255; out[i + 2] = (nz * 0.5 + 0.5) * 255; out[i + 3] = 255;
  }
  return out;
}
function canvasTex(px, W, H, srgb) {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  c.getContext('2d').putImageData(new ImageData(px, W, H), 0, 0);
  const t = new CanvasTexture(c);
  if (srgb) t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4; t.minFilter = LinearMipmapLinearFilter;
  return t;
}

// The moon: an equirectangular map with soft maria, a few hundred craters (bowl, raised rim, faint rays on the big
// ones) and fine regolith grain. Albedo is near-white so the material colour shows through.
function* moonSurface(W, H) {   // the height and the albedo; hands back now and then, so it can be made in small pieces
  const r = rng(7), n1 = noise2(11, 64), n2 = noise2(23, 256); yield;
  const h = new Float32Array(W * H), alb = new Float32Array(W * H);
  for (let y = 0; y < H; y++, y % 4 || (yield)) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H, i = y * W + x;
    const mare = fbm(n1, u * 8, v * 4, 4);
    const grain = fbm(n2, u * 96, v * 48, 3);
    h[i] = mare * 0.6 + grain * 0.08;
    alb[i] = 0.97 - Math.max(0, mare - 0.5) * 0.55 + (grain - 0.5) * 0.06;
  }
  const crater = (cu, cv, rad, depth) => {
    const rx = rad * W, ry = rad * W * 1; // same pixel radius in both axes (fine near the equator, where we look)
    const x0 = Math.floor(cu * W - rx * 1.6), x1 = Math.ceil(cu * W + rx * 1.6);
    const y0 = Math.max(0, Math.floor(cv * H - ry * 1.6)), y1 = Math.min(H - 1, Math.ceil(cv * H + ry * 1.6));
    for (let y = y0; y <= y1; y++) for (let xx = x0; xx <= x1; xx++) {
      const x = (xx + W) % W, d = Math.hypot(xx - cu * W, y - cv * H) / rx;
      if (d > 1.6) continue;
      const i = y * W + x;
      let dh = 0;
      if (d < 1) dh = -depth * (1 - d * d) + depth * 0.35 * Math.pow(d, 6); // bowl rising to the rim
      else dh = depth * 0.35 * Math.exp(-((d - 1) * (d - 1)) / 0.06);   // rim falling away outside
      h[i] += dh;
      if (d < 0.9) alb[i] -= 0.05 * depth * 10 * (1 - d);                  // slightly darker floor
      else if (d < 1.25) alb[i] += 0.03;                                    // bright rim
    }
  };
  for (let k = 0; k < 170; k++) { const s = Math.pow(r(), 2.4); crater(r(), 0.12 + r() * 0.76, 0.004 + s * 0.04, 0.03 + s * 0.08); if (k % 4 === 3) yield; }
  for (let k = 0; k < 6; k++) { // a few bright young craters with rays
    const cu = r(), cv = 0.3 + r() * 0.4, rad = 0.012 + r() * 0.01;
    crater(cu, cv, rad, 0.16);
    for (let a = 0; a < 14; a++) {
      const ang = r() * Math.PI * 2, len = rad * W * (4 + r() * 6);
      for (let s = rad * W; s < len; s += 1) {
        const x = Math.round(cu * W + Math.cos(ang) * s), y = Math.round(cv * H + Math.sin(ang) * s);
        if (y < 0 || y >= H) break;
        alb[y * W + ((x % W) + W) % W] += 0.05 * (1 - s / len);
      }
    }
  }
  const ap = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) { if ((i & 32767) === 32767) yield; const a = Math.min(1, Math.max(0.55, alb[i])) * 255; ap[i * 4] = ap[i * 4 + 1] = ap[i * 4 + 2] = a; ap[i * 4 + 3] = 255; }
  return { px: ap, h };
}
const atOnce = (steps) => { for (;;) { const r = steps.next(); if (r.done) return r.value; } };
export function moonTextures(W = 1024, H = 512) {
  const { px, h } = atOnce(moonSurface(W, H));
  return { map: canvasTex(px, W, H, true), normalMap: canvasTex(normalsFrom(h, W, H, 26, false), W, H, false) };
}

// A picture made later (the moon by day: it is not in the sky yet): its canvas is there from the start, empty, and is
// painted in small pieces with step(ms), or at once with finish() just before it is first drawn. Kept for the next view of
// the page; each view makes its own texture of it.
function later(W, H, steps) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; let it = steps();
  const paint = (px) => { c.getContext('2d').putImageData(new ImageData(px, W, H), 0, 0); it = null; };
  return {
    canvas: c, get ready() { return !it; }, finish() { if (it) paint(atOnce(it)); },
    step(ms) { const t = performance.now(); while (it && performance.now() - t < ms) { const r = it.next(); if (r.done) paint(r.value); } },
  };
}
let MOON = null; const CLOUDS = new Map();
export function moonLater() { return MOON ||= later(1024, 512, function* () { return (yield* moonSurface(1024, 512)).px; }); }
export function moonMap(art) { const t = new CanvasTexture(art.canvas); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; t.minFilter = LinearMipmapLinearFilter; return t; }
export function cloudLater(seed) { if (!CLOUDS.has(seed)) CLOUDS.set(seed, later(512, 256, () => cloudPixels(seed, 512, 256))); return CLOUDS.get(seed); }
export function cloudMap(art) { const t = new CanvasTexture(art.canvas); t.colorSpace = SRGBColorSpace; return t; }

// Grass and earth seen from a distance: mottled tufts, short blade strokes, a little bare soil. Tiles in both axes.
export function grassTextures(S = 512) {
  const r = rng(3), n = noise2(5, 32), m = noise2(9, 128);
  const h = new Float32Array(S * S), alb = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = y * S + x;
    const tuft = fbm(n, u * 32, v * 32, 4), fine = fbm(m, u * 128, v * 128, 2);
    h[i] = tuft * 0.7 + fine * 0.3;
    alb[i] = 0.82 + (tuft - 0.5) * 0.35 + (fine - 0.5) * 0.12;
  }
  for (let k = 0; k < 9000; k++) { // blade strokes, wrapping at the edges
    const x0 = r() * S, y0 = r() * S, len = 3 + r() * 7, lean = (r() - 0.5) * 0.8, bright = (r() - 0.4) * 0.22;
    for (let s = 0; s < len; s++) {
      const x = Math.round(x0 + lean * s), y = Math.round(y0 - s);
      const i = ((y % S + S) % S) * S + ((x % S + S) % S);
      alb[i] += bright * (1 - s / len); h[i] += 0.25 * (1 - s / len);
    }
  }
  const ap = new Uint8ClampedArray(S * S * 4);
  for (let i = 0; i < S * S; i++) { const a = Math.min(1, Math.max(0.6, 0.9 + (alb[i] - 0.82) * 0.55)) * 255; ap[i * 4] = a * 0.98; ap[i * 4 + 1] = a; ap[i * 4 + 2] = a * 0.94; ap[i * 4 + 3] = 255; }
  const map = canvasTex(ap, S, S, true), normalMap = canvasTex(normalsFrom(h, S, S, 6, true), S, S, false);
  for (const t of [map, normalMap]) { t.wrapS = t.wrapT = RepeatWrapping; }
  return { map, normalMap };
}

// Soft cloud puffs: an alpha mask from noise, brighter in the middle, faded to nothing at the edges.
function* cloudPixels(seed, W, H) {
  const n = noise2(seed, 64), px = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++, y % 8 || (yield)) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H, dx = (u - 0.5) * 2, dy = (v - 0.55) * 2.4;
    const fall = Math.max(0, 1 - (dx * dx + dy * dy));
    const d = fbm(n, u * 6, v * 3, 5);
    const a = Math.max(0, Math.min(1, (d - 0.42) * 3)) * fall;
    const i = (y * W + x) * 4, shade = 235 + (1 - v) * 20;
    px[i] = px[i + 1] = px[i + 2] = shade; px[i + 3] = a * 255;
  }
  return px;
}
export function cloudTexture(seed, W = 512, H = 256) {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  c.getContext('2d').putImageData(new ImageData(atOnce(cloudPixels(seed, W, H)), W, H), 0, 0);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

// A round, soft glow for the moon's halo.
export function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,.9)'); gr.addColorStop(0.72, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}
