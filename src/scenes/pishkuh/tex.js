// Pishkuh's procedural textures, drawn into canvases at start-up (no image files): the slope's dry soil with its
// grit and scattered stones, the grey-green rock of the hills (thin cleavage planes, lichen), asphalt, the laid
// rubble stone of the retaining walls, and the near-white of the memorial's cladding. Each is tileable; the
// materials sample them at two scales so no repeat shows.
import { CanvasTexture, RepeatWrapping, SRGBColorSpace, LinearMipmapLinearFilter } from 'three';
import { rng, noise2, fbm } from '../../tex.js';

function normalsFrom(h, W, H, strength) {
  const out = new Uint8ClampedArray(W * H * 4), at = (x, y) => h[((y + H) % H) * W + (x + W) % W];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * strength, dy = (at(x, y + 1) - at(x, y - 1)) * strength;
    let nx = -dx, ny = dy, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    const i = (y * W + x) * 4; out[i] = (nx * 0.5 + 0.5) * 255; out[i + 1] = (ny * 0.5 + 0.5) * 255; out[i + 2] = (nz * 0.5 + 0.5) * 255; out[i + 3] = 255;
  }
  return out;
}
function tex(px, W, H, srgb) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(new ImageData(px, W, H), 0, 0);
  const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; return t;
}
// albedo near 1 (a multiplier on the vertex colour) plus a height field → { map, normalMap }
function pair(S, fn, strength, seed) {
  const a = new Uint8ClampedArray(S * S * 4), h = new Float32Array(S * S), r = rng(seed);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const [c, hh] = fn(x, y, r); const i = y * S + x; h[i] = hh; a[i * 4] = c[0]; a[i * 4 + 1] = c[1]; a[i * 4 + 2] = c[2]; a[i * 4 + 3] = 255; }
  return { map: tex(a, S, S, true), normalMap: tex(normalsFrom(h, S, S, strength), S, S, false), h };
}

// soil: fine grit, small angular stones (grey-green and rust), a few dried tufts; tile 4 m
export function soilDetail(S = 512) {
  const n1 = noise2(11, 64), n2 = noise2(12, 128), n3 = noise2(13, 32);
  const stones = new Float32Array(S * S), tint = new Float32Array(S * S * 3), r = rng(14);
  for (let k = 0; k < 900; k++) {     // stones: rough polygons stamped with wrap
    const cx = r() * S, cy = r() * S, rad = 1.5 + Math.pow(r(), 3) * 9, sides = 5 + Math.floor(r() * 4), rot = r() * 6.28;
    const col = r() < 0.55 ? [0.78, 0.8, 0.74] : r() < 0.6 ? [0.95, 0.84, 0.7] : [0.62, 0.6, 0.56];
    for (let y = -rad - 1; y <= rad + 1; y++) for (let x = -rad - 1; x <= rad + 1; x++) {
      const a = Math.atan2(y, x) - rot, seg = Math.cos(Math.PI / sides) / Math.cos(((a % (6.28 / sides)) + 6.28 / sides) % (6.28 / sides) - Math.PI / sides);
      const d = Math.hypot(x, y) / (rad * seg); if (d > 1) continue;
      const X = ((Math.round(cx + x) % S) + S) % S, Y = ((Math.round(cy + y) % S) + S) % S, i = Y * S + X;
      const hh = Math.sqrt(1 - d * d) * rad * 0.5; if (hh > stones[i]) { stones[i] = hh; tint[i * 3] = col[0]; tint[i * 3 + 1] = col[1]; tint[i * 3 + 2] = col[2]; }
    }
  }
  return pair(S, (x, y) => {
    const u = x / S, v = y / S, g = fbm(n1, u * 64, v * 64, 3), m = fbm(n2, u * 16, v * 16, 4), f = n3(u * 32 * 7.3, v * 32 * 7.3);
    const i = y * S + x, st = stones[i];
    let L = 0.86 + (m - 0.5) * 0.3 + (g - 0.5) * 0.22 + (f - 0.5) * 0.12, c = [L * 1.02, L, L * 0.96];
    if (st > 0) { const sh = 0.85 + Math.min(0.25, st * 0.05); c = [tint[i * 3] * sh, tint[i * 3 + 1] * sh, tint[i * 3 + 2] * sh]; }
    return [[Math.min(255, c[0] * 255), Math.min(255, c[1] * 255), Math.min(255, c[2] * 255)], g * 1.2 + st * 0.8];
  }, 1.4, 15);
}

// rock: the hills' dark grey-green schist and greenstone, cleaved in thin planes that dip, with rust and pale lichen
export function rockDetail(S = 512) {
  const n1 = noise2(21, 64), n2 = noise2(22, 32), n3 = noise2(23, 128);
  return pair(S, (x, y) => {
    const u = x / S, v = y / S, w = fbm(n3, u * 8, v * 8, 4);
    const band = Math.sin((v * 22 + u * 5 + w * 3.2) * Math.PI * 2), crack = Math.pow(Math.abs(Math.sin((v * 11 + u * 2.5 + w * 1.8) * Math.PI * 2)), 0.15);
    const g = fbm(n1, u * 64, v * 64, 3), lic = fbm(n2, u * 32, v * 32, 4);
    let L = 0.78 + band * 0.07 + (g - 0.5) * 0.25 - (1 - crack) * 0.35;
    let c = [L * 0.96, L, L * 0.92];
    if (lic > 0.62) { const k = Math.min(1, (lic - 0.62) * 6); c = [c[0] + (1.05 - c[0]) * k * 0.55, c[1] + (1.02 - c[1]) * k * 0.55, c[2] + (0.86 - c[2]) * k * 0.55]; }
    if (w < 0.38) { const k = (0.38 - w) * 3; c = [c[0] * (1 + k * 0.35), c[1] * (1 + k * 0.08), c[2] * (1 - k * 0.15)]; }
    return [[Math.min(255, c[0] * 240), Math.min(255, c[1] * 240), Math.min(255, c[2] * 240)], band * 0.4 + crack * 1.5 + g * 0.8];
  }, 2.2, 24);
}

// asphalt: dark aggregate, pale stones, tar patches; tile 3 m
export function asphaltDetail(S = 256) {
  const n1 = noise2(31, 64), n2 = noise2(32, 16);
  return pair(S, (x, y, r) => {
    const u = x / S, v = y / S, g = r(), m = fbm(n1, u * 64, v * 64, 2), p = fbm(n2, u * 16, v * 16, 3);
    let L = 0.78 + (m - 0.5) * 0.4 + (p - 0.5) * 0.25; if (g > 0.97) L += 0.35; if (g < 0.02) L -= 0.2;
    return [[L * 230, L * 232, L * 235], m + (g > 0.97 ? 0.4 : 0)];
  }, 1.0, 33);
}

// rubble stone walling: irregular grey and buff stones in mortar (the knoll's retaining walls); tile 2 m x 2 m
export function wallDetail(S = 256) {
  const r = rng(41), seeds = [];
  for (let k = 0; k < 70; k++) seeds.push([r() * S, r() * S * 0.8 + S * 0.1 * 0, 0.7 + r() * 0.5, r() < 0.4 ? [1.0, 0.94, 0.84] : r() < 0.5 ? [0.85, 0.86, 0.84] : [0.95, 0.92, 0.88]]);
  return pair(S, (x, y) => {
    let d1 = 1e9, d2 = 1e9, best = null;
    for (const s of seeds) {
      let dx = Math.abs(x - s[0]); dx = Math.min(dx, S - dx); let dy = Math.abs(y - s[1]); dy = Math.min(dy, S - dy); dy *= 1.6;
      const d = Math.hypot(dx, dy) * s[2]; if (d < d1) { d2 = d1; d1 = d; best = s; } else if (d < d2) d2 = d;
    }
    const e = d2 - d1, mortar = e < 3.2;
    const c = mortar ? [0.62, 0.6, 0.56] : best[3].map((k) => k * (0.8 + Math.min(0.2, e * 0.01)));
    return [c.map((k) => Math.min(255, k * 235)), mortar ? 0 : Math.min(1.5, e * 0.12)];
  }, 2.0, 42);
}

// cut stone, concrete, plaster: nearly even, faint clouds and specks; tile S px
export function fineDetail(S = 256) {
  const a = noise2(81, 64), b = noise2(82, 16);
  return pair(S, (x, y, r) => { const u = x / S, v = y / S, k = 0.95 + (fbm(a, u * 64, v * 64, 3) - 0.5) * 0.1 + (fbm(b, u * 16, v * 16, 3) - 0.5) * 0.14 + (r() > 0.985 ? -0.07 : 0); return [[k * 250, k * 249, k * 246], k]; }, 0.7, 83);
}

// crazy paving of flat river stones in pale mortar (the plaza's floor, the stone tiers); tile S px
export function cobbleDetail(S = 512) {
  const r = rng(51), N = 15, pts = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) pts.push([(i + 0.15 + r() * 0.7) / N * S, (j + 0.15 + r() * 0.7) / N * S, r()]);
  const n = noise2(52, 64);
  return pair(S, (x, y) => {
    const ci = Math.floor(x / S * N), cj = Math.floor(y / S * N); let a = 1e9, b = 1e9, t = 0;
    for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const s = pts[((cj + q + N) % N) * N + (ci + p + N) % N]; let dx = Math.abs(x - s[0]), dy = Math.abs(y - s[1]); dx = Math.min(dx, S - dx); dy = Math.min(dy, S - dy); const d = Math.hypot(dx, dy); if (d < a) { b = a; a = d; t = s[2]; } else if (d < b) b = d; }
    const e = b - a, g = n(x * 64 / S, y * 64 / S) * 0.12, tone = 0.74 + t * 0.26 - g, c = t < 0.35 ? [1, 0.9, 0.86] : t < 0.7 ? [0.95, 0.95, 0.95] : [1, 0.96, 0.9];
    const m = Math.min(1, e / 5); return [c.map((k) => 255 * Math.min(1, m * tone * k + (1 - m) * 0.93)), Math.min(1.4, e * 0.12)];
  }, 1.6, 53);
}
// small paving bricks in running bond, a few darker and redder; tile S px = 12 courses
export function brickPaving(S = 512) {
  const n = noise2(61, 64), C = 12, W = 6;
  return pair(S, (x, y) => {
    const v = y / S * C, row = Math.floor(v), u = x / S * W + (row % 2) * 0.5, col = Math.floor(u) % W, fu = u - Math.floor(u), fv = v - row, h = Math.abs(Math.sin((row * 37.7 + col * 91.3 + 3.1) * 43.7)) % 1;
    const e = Math.min(fu * 2, (1 - fu) * 2, fv, 1 - fv), m = Math.min(1, e / 0.07), t = 0.82 + h * 0.16 - n(x * 64 / S, y * 64 / S) * 0.12, c = h > 0.72 ? [0.98, 0.86, 0.82] : [1, 0.98, 0.95];
    return [c.map((k) => 255 * (m * t * k + (1 - m) * 0.7)), m];
  }, 1.2, 62);
}
// corrugated sheet: ribs across, streaks of dirt
export function roofSheet(S = 128) {
  const n = noise2(71, 32); return pair(S, (x, y) => { const w = Math.sin(x / S * Math.PI * 2 * 8), k = 0.88 + w * 0.08 + (n(x * 32 / S, y * 8 / S) - 0.5) * 0.12; return [[k * 255, k * 255, k * 253], w * 0.5]; }, 1.5, 72);
}
