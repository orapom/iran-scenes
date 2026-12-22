// Canvas-made textures for the Dome of Soltaniyeh: the buff Ilkhanid brick of the walls (square bricks about 22 cm
// and 5 cm thick in running bond, thick pale joints, paler and pinker bricks, rows of square putlog holes left by the
// builders' scaffolding, salt blooms, rain-washed grime, patched repairs), the glazed tile panels that frame the
// gallery arches (turquoise, cobalt and white in an interlaced geometric pattern, bits fallen away to the brick
// beneath), and a tiling noise sheet for broad weathering. Albedo in RGB with roughness in A; normals from the relief.
// Nothing is loaded from files.
import { DataTexture, CanvasTexture, RepeatWrapping, LinearMipmapLinearFilter, LinearFilter, RGBAFormat, UnsignedByteType, NoColorSpace, SRGBColorSpace } from 'three';
import { rng, noise2, fbm } from '../../tex.js';

// broad noise worked out once on a coarse grid and read back smoothly (it has no detail finer than the grid)
function field(n, per, oct, N) {
  const g = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) g[y * N + x] = fbm(n, x / N * per, y / N * per, oct);
  return (u, v) => { const X = u * N, Y = v * N, i = Math.floor(X), j = Math.floor(Y), a = X - i, b = Y - j, i1 = (i + 1) % N, j1 = (j + 1) % N, p = i % N, q = j % N; return (g[q * N + p] * (1 - a) + g[q * N + i1] * a) * (1 - b) + (g[j1 * N + p] * (1 - a) + g[j1 * N + i1] * a) * b; };
}

export function dataTex(px, S, T = S, srgb = false) {
  const t = new DataTexture(px, S, T, RGBAFormat, UnsignedByteType);
  t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter;
  t.generateMipmaps = true; t.anisotropy = 8; t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace; t.needsUpdate = true;
  return t;
}

function normalTex(h, S, strength) {
  const nm = new Uint8Array(S * S * 4), at = (x, y) => h[((y + S) % S) * S + ((x + S) % S)];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * strength, dy = (at(x, y + 1) - at(x, y - 1)) * strength;
    const a = -dx, b = -dy, c = 1, l = Math.hypot(a, b, c);
    const i = (y * S + x) * 4; nm[i] = (a / l * 0.5 + 0.5) * 255; nm[i + 1] = (b / l * 0.5 + 0.5) * 255; nm[i + 2] = (c / l * 0.5 + 0.5) * 255; nm[i + 3] = 255;
  }
  return nm;
}

// Brick: the texture spans 4 m square. 64 courses of 6.25 cm, 18 bricks a row (22 cm each).
export const BRICK_M = 4;
export function brickTextures(S = 1024) {
  const r = rng(1313), nA = noise2(141, 32), nB = noise2(142, 128), nC = noise2(143, 8), nD = noise2(144, 256), nE = noise2(145, 16);
  const rows = 64, cols = 18, ch = S / rows, cw = S / cols;
  const px = new Uint8Array(S * S * 4), h = new Float32Array(S * S);
  const bc = [], fA = field(nA, 32, 4, 512), fD = field(nD, 4, 3, 128), fE = field(nE, 16, 3, 256), fC = field(nC, 64, 2, 512);
  for (let j = 0; j < rows; j++) { const row = []; for (let i = 0; i <= cols; i++) {
    const k = r(); let c;
    if (k < 0.07) c = [0.77, 0.62, 0.45];          // over-fired, brown
    else if (k < 0.24) c = [0.87, 0.75, 0.56];     // pale, sun-bleached
    else if (k < 0.36) c = [0.82, 0.66, 0.49];     // pinkish
    else c = [0.84, 0.70, 0.51];                   // buff
    const v = 0.95 + r() * 0.09; row.push([c[0] * v, c[1] * v, c[2] * v * (0.96 + r() * 0.08), r()]);
  } bc.push(row); }
  // putlog holes: square sockets in rows about every 1.2 m (19 courses), every 1.3 m or so along them
  const holes = [];
  for (let j = 9; j < rows; j += 19) for (let x = r() * 80; x < S - 30; x += S * (0.26 + r() * 0.12)) if (r() < 0.3) holes.push([x, j * ch]);
  const holeRow = new Uint8Array(S); for (const [, hy] of holes) for (let y = Math.floor(hy - 8); y < hy + 8; y++) if (y >= 0 && y < S) holeRow[y] = 1;
  for (let y = 0; y < S; y++) {
    const j = Math.floor(y / ch), fy = (y - j * ch) / ch, off = (j % 2) * 0.5;
    for (let x = 0; x < S; x++) {
      const u = x / S, v = y / S, gx = x / cw + off, i = Math.floor(gx), fx = gx - i;
      const b = bc[j][((i % cols) + cols) % cols];
      const e = (fC(u, v) - 0.5) * 0.12;
      const jy = Math.min(fy, 1 - fy) * ch, jx = Math.min(fx, 1 - fx) * cw;
      const bed = 3.2 + e * 16, head = 2.8 + e * 14;
      const inBrick = Math.min((jy - bed * 0.5) / 1.3, (jx - head * 0.5) / 1.3);
      const m = Math.max(0, Math.min(1, inBrick + 0.5));
      const fine = fbm(nB, u * 128, v * 128, 3), broad = fA(u, v), huge = fD(u, v), mid = fE(u, v);
      let br = b[0] * (0.9 + fine * 0.2), bg = b[1] * (0.9 + fine * 0.2), bb = b[2] * (0.9 + fine * 0.2);
      const edge = Math.min(1, Math.min(jy, jx) / 4);
      br *= 0.9 + 0.1 * edge; bg *= 0.9 + 0.1 * edge; bb *= 0.9 + 0.1 * edge;
      // the mortar: pale gypsum-lime, a little grey, washed out in places so the joints read deep
      const mo = 0.78 + fine * 0.12;
      let R = br * m + mo * 0.94 * (1 - m), G = bg * m + mo * 0.88 * (1 - m), B = bb * m + mo * 0.78 * (1 - m);
      // repairs: patches of newer, more even, slightly pinker brick
      const patch = Math.max(0, Math.min(1, (mid - 0.64) * 8));
      R = R * (1 - patch * 0.25) + patch * 0.25 * (0.85 * m + 0.8 * (1 - m)); G = G * (1 - patch * 0.25) + patch * 0.25 * (0.68 * m + 0.76 * (1 - m)); B = B * (1 - patch * 0.25) + patch * 0.25 * (0.55 * m + 0.68 * (1 - m));
      const dirt = Math.max(0, broad - 0.55) * 1.2 + Math.max(0, huge - 0.6) * 0.8;
      R *= 1 - dirt * 0.32; G *= 1 - dirt * 0.35; B *= 1 - dirt * 0.38;
      const salt = Math.max(0, fine - 0.7) * Math.max(0, broad - 0.48) * 6;
      R += salt * 0.15; G += salt * 0.14; B += salt * 0.13;
      let hole = 0;
      if (holeRow[y]) for (const [hx, hy] of holes) { let dx = Math.abs(x - hx); dx = Math.min(dx, S - dx); const dy = Math.abs(y - hy); if (dx < 7 && dy < 7) { hole = Math.max(hole, Math.min(1, (7 - Math.max(dx, dy)) / 1.5)); } }
      R *= 1 - hole * 0.72; G *= 1 - hole * 0.74; B *= 1 - hole * 0.74;
      const k = (y * S + x) * 4;
      px[k] = Math.min(255, Math.max(0, R) * 255); px[k + 1] = Math.min(255, Math.max(0, G) * 255); px[k + 2] = Math.min(255, Math.max(0, B) * 255);
      px[k + 3] = (0.82 + (1 - m) * 0.14 + (fine - 0.5) * 0.08) * 255;
      h[y * S + x] = m * (0.75 + 0.25 * edge) + (fine - 0.5) * 0.18 * m + (b[3] - 0.5) * 0.08 * m - hole * 1.2;
    }
  }
  return { map: dataTex(px, S, S, true), normalMap: dataTex(normalTex(h, S, 1.7), S) };
}

// Tile panels: 1 m square. A field of eight-pointed stars and crosses in cobalt on turquoise, outlined white, inside
// a border of white-on-cobalt; some tiles lost (bare brick and plaster). Drawn on a canvas, then read back.
export const TILE_M = 1;
export function tileTextures(S = 512) {
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rng(2027);
  g.fillStyle = '#2c9fae'; g.fillRect(0, 0, S, S);
  const n = 4, cell = S / n;
  const star = (cx, cy, R, rot, fill) => {
    g.beginPath();
    for (let k = 0; k < 16; k++) { const a = rot + k * Math.PI / 8, rr = k % 2 ? R * 0.62 : R; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
    g.closePath(); g.fillStyle = fill; g.fill(); g.lineWidth = S / 160; g.strokeStyle = '#e9efe6'; g.stroke();
  };
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    star(i * cell, j * cell, cell * 0.36, Math.PI / 8, '#1d3f8f');
    // the cross between the stars
    const cx = (i + 0.5) * cell, cy = (j + 0.5) * cell, a = cell * 0.2, b = cell * 0.07;
    g.fillStyle = '#e8ecdf'; g.fillRect(cx - a, cy - b, 2 * a, 2 * b); g.fillRect(cx - b, cy - a, 2 * b, 2 * a);
    g.fillStyle = '#5cc3c9'; g.fillRect(cx - a * 0.7, cy - b * 0.5, 1.4 * a, b); g.fillRect(cx - b * 0.5, cy - a * 0.7, b, 1.4 * a);
  }
  // glaze variation, crazing and losses
  const img = g.getImageData(0, 0, S, S), d = img.data, nA = noise2(301, 16), nB = noise2(302, 64), px = new Uint8Array(S * S * 4), h = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = ((S - 1 - y) * S + x) * 4, o = (y * S + x) * 4, u = x / S, v = y / S;
    const a = fbm(nA, u * 16, v * 16, 3), f = fbm(nB, u * 64, v * 64, 2);
    const loss = a > 0.7 ? Math.min(1, (a - 0.7) * 12) : 0;
    const k = 0.86 + f * 0.24;
    let R = d[i] / 255 * k, G = d[i + 1] / 255 * k, B = d[i + 2] / 255 * k;
    R = R * (1 - loss) + 0.74 * loss; G = G * (1 - loss) + 0.62 * loss; B = B * (1 - loss) + 0.5 * loss;
    px[o] = R * 255; px[o + 1] = G * 255; px[o + 2] = B * 255; px[o + 3] = (0.32 + loss * 0.6 + f * 0.08) * 255;
    h[y * S + x] = -loss * 0.8 + (f - 0.5) * 0.05;
  }
  void r;
  return { map: dataTex(px, S, S, true), normalMap: dataTex(normalTex(h, S, 1.2), S) };
}

// The gallery's spandrel tile: a turquoise field with stepped cobalt diamonds on a diagonal grid, fine joints. 1 m square.
export function spandrelTextures(S = 512) {
  const px = new Uint8Array(S * S * 4), h = new Float32Array(S * S), n = noise2(311, 32), n2 = noise2(312, 64), N = 32, r = rng(55);
  const tone = Array.from({ length: N * N }, () => r());
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = Math.floor(u * N), j = Math.floor(v * N), t = tone[j * N + i], o = (y * S + x) * 4;
    // motif: stepped cobalt diamonds, a turquoise tile in their middle, half a metre apart
    const a = (i + (j >> 4) * 8) % 16 - 7.5, b = j % 16 - 7.5, d = Math.abs(a) + Math.abs(b);
    const c0 = d < 1.1 ? [0.20, 0.62, 0.68] : d < 3.2 ? [0.07, 0.16, 0.40] : t > 0.9 ? [0.40, 0.72, 0.70] : [0.20, 0.60, 0.67];
    const f = 0.8 + t * 0.26 + (fbm(n, u * 32, v * 32, 3) - 0.5) * 0.3, fx = u * N - i, fy = v * N - j, g = Math.min(fx, 1 - fx, fy, 1 - fy) < 0.07 ? 1 : 0;
    const loss = fbm(n2, u * 64 * 0.25, v * 64 * 0.25, 3) > 0.79 ? 1 : 0;
    const k = (q, m) => Math.max(0, Math.min(1, (c0[q] * f * (1 - g * 0.35) + g * 0.1) * (1 - loss) + m * loss));
    px[o] = k(0, 0.74) * 255; px[o + 1] = k(1, 0.64) * 255; px[o + 2] = k(2, 0.48) * 255; px[o + 3] = 255; h[y * S + x] = -g * 0.3 - loss * 0.6 + t * 0.1;
  }
  return { map: dataTex(px, S, S, true), normalMap: dataTex(normalTex(h, S, 1.0), S) };
}

// Straight-line star strapwork (lines along 0, 45, 90, 135 degrees weaving eight-pointed stars): distance to the nearest
// line, 0 on it. Used for the hall's star panels (cream straps, turquoise edges) and the pierced timber screens.
export const strap = (u, v) => {
  const l = (q, w) => Math.abs(q - Math.round(q)) * w, a = 0.2071;
  return Math.min(l(u + a, 1), l(u - a, 1), l(v + a, 1), l(v - a, 1), l(u + v + a * 1.41, 0.7071), l(u + v - a * 1.41, 0.7071), l(u - v + a * 1.41, 0.7071), l(u - v - a * 1.41, 0.7071));
};
export function starTextures(S = 512) {   // 1 x 1 m, two repeats
  const px = new Uint8Array(S * S * 4), h = new Float32Array(S * S), n = noise2(321, 64), n2 = noise2(322, 8);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, d = strap(u * 2, v * 2), f = fbm(n, u * 64, v * 64, 2), w = fbm(n2, u * 8, v * 8, 3), o = (y * S + x) * 4;
    let c = d < 0.034 ? [0.80, 0.70, 0.54] : d < 0.062 ? [0.10, 0.44, 0.56] : [0.66, 0.56, 0.42].map((q) => q * (0.7 + (Math.sin(u * 420) * Math.sin(v * 420) > 0 ? 0.35 : 0)));
    if (w > 0.7) c = [0.72, 0.64, 0.5];
    c = c.map((q) => Math.min(1, q * (0.82 + f * 0.36)));
    px[o] = c[0] * 255; px[o + 1] = c[1] * 255; px[o + 2] = c[2] * 255; px[o + 3] = 255; h[y * S + x] = d < 0.034 ? 1 : d < 0.062 ? 0.3 : 0.5 + f * 0.2;
  }
  return { map: dataTex(px, S, S, true), normalMap: dataTex(normalTex(h, S, 1.4), S) };
}
export function latticeTexture(S = 256) {   // timber screen: opaque straps, open between
  const px = new Uint8Array(S * S * 4), n = noise2(331, 32);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S, v = y / S, d = strap(u, v), f = 0.8 + 0.4 * fbm(n, u * 32, v * 8, 3), o = (y * S + x) * 4; px[o] = 118 * f; px[o + 1] = 74 * f; px[o + 2] = 46 * f; px[o + 3] = d < 0.05 ? 255 : d < 0.065 ? 128 : 0; }
  return dataTex(px, S, S, true);
}

// The painted gallery vault, one bay: red plaster incised as brickwork, cream strapwork: groin bands from the corners, a
// six-pointed star round a rosette, small stars in the field.
export function vaultTexture(S = 1024) {
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rng(1309), T = Math.PI * 2, m = S / 2;
  g.fillStyle = '#a2573e'; g.fillRect(0, 0, S, S);
  for (let j = 0; j < 64; j++) for (let i = 0; i < 18; i++) { const l = r(); g.fillStyle = l < 0.2 ? '#c08a6a' : l < 0.6 ? '#9b4f39' : '#aa6046'; g.fillRect((i + (j % 2) * 0.5) * S / 18, j * S / 64, S / 18 - 3, S / 64 - 3); }
  const cream = '#dcc8a0', dk = '#5a2a22';
  const poly = (n, R0, R1, rot, w, fill) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, q = i % 2 ? R1 : R0; g.lineTo(m + Math.cos(a) * q, m + Math.sin(a) * q); } g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } g.lineWidth = w + 6; g.strokeStyle = dk; g.stroke(); g.lineWidth = w; g.strokeStyle = cream; g.stroke(); };
  const star = (x, y, R) => { g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, q = i % 2 ? R * 0.55 : R; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fillStyle = cream; g.fill(); g.beginPath(); g.arc(x, y, R * 0.3, 0, T); g.fillStyle = '#7d3a2c'; g.fill(); };
  for (const [a, b] of [[0, 0], [S, 0], [0, S], [S, S]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(m + (a - m) * 0.62, m + (b - m) * 0.62); g.lineWidth = 34; g.strokeStyle = dk; g.stroke(); g.lineWidth = 26; g.strokeStyle = cream; g.stroke(); g.lineWidth = 8; g.setLineDash([12, 10]); g.strokeStyle = '#8e4a36'; g.stroke(); g.setLineDash([]); }
  poly(4, m * 0.88, m * 0.625, 0, 20, '#9a4a36');
  for (let k = 0; k < 90; k++) { const a = r() * T, q = Math.sqrt(r()) * m * 0.66; star(m + Math.cos(a) * q, m + Math.sin(a) * q, 9 + r() * 8); }
  poly(6, m * 0.6, m * 0.36, 0.52, 14, '#8f4030');
  for (let k = 0; k < 12; k++) for (const q of [0.29, 0.4]) star(m + Math.cos(k * T / 12 + q) * m * q, m + Math.sin(k * T / 12 + q) * m * q, 13);
  g.beginPath(); g.arc(m, m, m * 0.19, 0, T); g.fillStyle = cream; g.fill(); g.lineWidth = 8; g.strokeStyle = dk; g.stroke();
  for (let k = 0; k < 10; k++) { const a = k * T / 10; g.beginPath(); g.ellipse(m + Math.cos(a) * m * 0.12, m + Math.sin(a) * m * 0.12, m * 0.05, m * 0.02, a, 0, T); g.fillStyle = '#8a3f30'; g.fill(); } star(m, m, m * 0.07);
  // wear: plaster lost, stains
  for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(${190 + r() * 30},${150 + r() * 20},115,${0.08 + r() * 0.2})`; g.beginPath(); g.ellipse(r() * S, r() * S, 6 + r() * 40, 4 + r() * 20, r() * 3, 0, T); g.fill(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}

// Square brick pavers, 3.2 m a side, ten by ten: brown, buff and rust, pale worn joints.
export const PAVE_M = 3.2;
export function pavingTextures(S = 1024) {
  const N = 10, r = rng(404), n = noise2(341, 64), n2 = noise2(342, 16), px = new Uint8Array(S * S * 4), h = new Float32Array(S * S), T = Array.from({ length: N * N }, () => [r(), r()]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S * N, v = y / S * N, i = Math.floor(u), j = Math.floor(v), [a, b] = T[j * N + i], e = Math.min(u - i, i + 1 - u, v - j, j + 1 - v), f = fbm(n, u * 6.4, v * 6.4, 3), w = fbm(n2, u * 1.6, v * 1.6, 3), jn = e < 0.03 + f * 0.02 ? 1 : 0;
    const c = a < 0.25 ? [0.60, 0.45, 0.33] : a < 0.6 ? [0.67, 0.55, 0.42] : a < 0.8 ? [0.58, 0.48, 0.38] : [0.70, 0.60, 0.48], k = (0.82 + b * 0.16 + (f - 0.5) * 0.35) * (1 - Math.max(0, w - 0.55) * 0.7), o = (y * S + x) * 4;
    for (let q = 0; q < 3; q++) px[o + q] = Math.min(1, jn ? [0.72, 0.67, 0.58][q] * (0.8 + f * 0.3) : c[q] * k) * 255; px[o + 3] = 255; h[y * S + x] = jn ? 0 : 0.8 + (f - 0.5) * 0.25 + Math.min(0.2, e);
  }
  return { map: dataTex(px, S, S, true), normalMap: dataTex(normalTex(h, S, 1.5), S) };
}

// Broad noise: R, G, B, A are independent fbm fields at different scales (tiles).
export function noiseTexture(S = 256) {
  const n = [noise2(161, 8), noise2(162, 16), noise2(163, 32), noise2(164, 64)], px = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, k = (y * S + x) * 4;
    px[k] = fbm(n[0], u * 8, v * 8, 4) * 255; px[k + 1] = fbm(n[1], u * 16, v * 16, 4) * 255;
    px[k + 2] = fbm(n[2], u * 32, v * 32, 3) * 255; px[k + 3] = fbm(n[3], u * 64, v * 64, 2) * 255;
  }
  return dataTex(px, S);
}
