// Canvas-made textures for the Dome of Soltaniyeh: the buff Ilkhanid brick of the walls (square bricks about 22 cm
// and 5 cm thick in running bond, thick pale joints, paler and pinker bricks, rows of square putlog holes left by the
// builders' scaffolding, salt blooms, rain-washed grime, patched repairs), the glazed tile panels that frame the
// gallery arches (turquoise, cobalt and white in an interlaced geometric pattern, bits fallen away to the brick
// beneath), and a tiling noise sheet for broad weathering. Albedo in RGB with roughness in A; normals from the relief.
// Nothing is loaded from files.
import { DataTexture, RepeatWrapping, LinearMipmapLinearFilter, LinearFilter, RGBAFormat, UnsignedByteType, NoColorSpace, SRGBColorSpace } from 'three';
import { rng, noise2, fbm } from '../../tex.js';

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
  const bc = [];
  for (let j = 0; j < rows; j++) { const row = []; for (let i = 0; i <= cols; i++) {
    const k = r(); let c;
    if (k < 0.07) c = [0.70, 0.55, 0.43];          // over-fired, brown
    else if (k < 0.24) c = [0.86, 0.76, 0.62];     // pale, sun-bleached
    else if (k < 0.36) c = [0.80, 0.63, 0.50];     // pinkish
    else c = [0.82, 0.69, 0.54];                   // buff
    const v = 0.93 + r() * 0.13; row.push([c[0] * v, c[1] * v, c[2] * v * (0.96 + r() * 0.08), r()]);
  } bc.push(row); }
  // putlog holes: square sockets in rows about every 1.2 m (19 courses), every 1.3 m or so along them
  const holes = [];
  for (let j = 9; j < rows; j += 19) for (let x = r() * 80; x < S - 30; x += S * (0.26 + r() * 0.12)) if (r() < 0.8) holes.push([x, j * ch]);
  for (let y = 0; y < S; y++) {
    const j = Math.floor(y / ch), fy = (y - j * ch) / ch, off = (j % 2) * 0.5;
    for (let x = 0; x < S; x++) {
      const u = x / S, v = y / S, gx = x / cw + off, i = Math.floor(gx), fx = gx - i;
      const b = bc[j][((i % cols) + cols) % cols];
      const e = (fbm(nC, u * 64, v * 64, 2) - 0.5) * 0.12;
      const jy = Math.min(fy, 1 - fy) * ch, jx = Math.min(fx, 1 - fx) * cw;
      const bed = 3.2 + e * 16, head = 2.8 + e * 14;
      const inBrick = Math.min((jy - bed * 0.5) / 1.3, (jx - head * 0.5) / 1.3);
      const m = Math.max(0, Math.min(1, inBrick + 0.5));
      const fine = fbm(nB, u * 128, v * 128, 3), broad = fbm(nA, u * 32, v * 32, 4), huge = fbm(nD, u * 4, v * 4, 3), mid = fbm(nE, u * 16, v * 16, 3);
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
      for (const [hx, hy] of holes) { let dx = Math.abs(x - hx); dx = Math.min(dx, S - dx); const dy = Math.abs(y - hy); if (dx < 7 && dy < 7) { hole = Math.max(hole, Math.min(1, (7 - Math.max(dx, dy)) / 1.5)); } }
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
