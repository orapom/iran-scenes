// Canvas-made textures for Si-o-se-pol: the honey-coloured brick of the bridge (square-ish Safavid bricks in running
// bond, thick pale lime mortar, burnt and pale bricks, chipped arrises, soot and rain streaks), the grey-cream
// limestone of the piers and round towers (ashlar courses, tooling, pitting, water stains), and a tiling noise sheet
// for broad weathering. Albedo in RGB with roughness in A; normals from the relief. Nothing is loaded from files.
import { DataTexture, RepeatWrapping, LinearMipmapLinearFilter, LinearFilter, NearestFilter, RGBAFormat, UnsignedByteType, NoColorSpace, SRGBColorSpace } from 'three';
import { rng, noise2, fbm } from '../../tex.js';

function dataTex(px, S, T = S, srgb = false) {
  const t = new DataTexture(px, S, T, RGBAFormat, UnsignedByteType);
  t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter;
  t.generateMipmaps = true; t.anisotropy = 8; t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace; t.needsUpdate = true;
  return t;
}

function normalTex(h, S, strength) {
  const nm = new Uint8Array(S * S * 4), at = (x, y) => h[((y + S) % S) * S + ((x + S) % S)];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * strength, dy = (at(x, y + 1) - at(x, y - 1)) * strength;
    // DataTexture rows run bottom-up (flipY false): +y in the image is +v, which is "up" on the wall
    let a = -dx, b = -dy, c = 1; const l = Math.hypot(a, b, c);
    const i = (y * S + x) * 4; nm[i] = (a / l * 0.5 + 0.5) * 255; nm[i + 1] = (b / l * 0.5 + 0.5) * 255; nm[i + 2] = (c / l * 0.5 + 0.5) * 255; nm[i + 3] = 255;
  }
  return nm;
}

// Brick: the texture spans 3.2 m square. 48 courses (6.67 cm: a 5 cm brick and its joint), 13 bricks a row.
export const BRICK_M = 3.2;
export function brickTextures(S = 1024) {
  const r = rng(331), nA = noise2(41, 32), nB = noise2(42, 128), nC = noise2(43, 8), nD = noise2(44, 256);
  const rows = 48, cols = 13, ch = S / rows, cw = S / cols;
  const px = new Uint8Array(S * S * 4), h = new Float32Array(S * S);
  // one colour per brick: mostly honey/buff, some paler (lime-washed, sun-bleached), some darker (over-fired)
  const bc = [];
  for (let j = 0; j < rows; j++) { const row = []; for (let i = 0; i <= cols; i++) {
    const k = r(); let c;
    if (k < 0.08) c = [0.72, 0.58, 0.44];         // over-fired, brown
    else if (k < 0.22) c = [0.88, 0.80, 0.66];    // pale
    else if (k < 0.3) c = [0.78, 0.64, 0.48];     // ruddy
    else c = [0.82, 0.72, 0.59];                  // buff honey
    const v = 0.94 + r() * 0.12; row.push([c[0] * v, c[1] * v, c[2] * v * (0.96 + r() * 0.08), r()]);
  } bc.push(row); }
  for (let y = 0; y < S; y++) {
    const j = Math.floor(y / ch), fy = (y - j * ch) / ch, off = (j % 2) * 0.5;
    for (let x = 0; x < S; x++) {
      const u = x / S, v = y / S, gx = x / cw + off, i = Math.floor(gx), fx = gx - i;
      const b = bc[j][((i % cols) + cols) % cols];
      // the joint: ragged, wider at the bed (horizontal) joints, chipped corners
      const e = (fbm(nC, u * 64, v * 64, 2) - 0.5) * 0.12;
      const jy = Math.min(fy, 1 - fy) * ch, jx = Math.min(fx, 1 - fx) * cw;
      const bed = 3.4 + e * 18, head = 2.6 + e * 14;
      const inBrick = Math.min((jy - bed * 0.5) / 1.4, (jx - head * 0.5) / 1.4);
      const m = Math.max(0, Math.min(1, inBrick + 0.5));
      const fine = fbm(nB, u * 128, v * 128, 3), broad = fbm(nA, u * 32, v * 32, 4), huge = fbm(nD, u * 4, v * 4, 3);
      // brick face: speckled, slightly darker at its edges; mortar: pale lime, gritty
      let br = b[0] * (0.9 + fine * 0.2), bg = b[1] * (0.9 + fine * 0.2), bb = b[2] * (0.9 + fine * 0.2);
      const edge = Math.min(1, Math.min(jy, jx) / 4);
      br *= 0.9 + 0.1 * edge; bg *= 0.9 + 0.1 * edge; bb *= 0.9 + 0.1 * edge;
      const mo = 0.8 + fine * 0.12;
      let R = br * m + mo * 0.96 * (1 - m), G = bg * m + mo * 0.9 * (1 - m), B = bb * m + mo * 0.78 * (1 - m);
      // grime: dirt settles in broad patches; a few bright salt blooms
      const dirt = Math.max(0, broad - 0.55) * 1.2 + Math.max(0, huge - 0.6) * 0.8;
      R *= 1 - dirt * 0.35; G *= 1 - dirt * 0.37; B *= 1 - dirt * 0.4;
      const salt = Math.max(0, fine - 0.72) * Math.max(0, broad - 0.5) * 6;
      R += salt * 0.15; G += salt * 0.14; B += salt * 0.12;
      const k = (y * S + x) * 4;
      px[k] = Math.min(255, Math.pow(Math.max(0, R), 1) * 255); px[k + 1] = Math.min(255, G * 255); px[k + 2] = Math.min(255, B * 255);
      px[k + 3] = (0.78 + (1 - m) * 0.17 + (fine - 0.5) * 0.08) * 255; // roughness
      // relief: brick faces proud of the joints, worn rounded at the edges, pitted
      h[y * S + x] = m * (0.75 + 0.25 * edge) + (fine - 0.5) * 0.18 * m + (b[3] - 0.5) * 0.08 * m;
    }
  }
  return { map: dataTex(px, S, S, true), normalMap: dataTex(normalTex(h, S, 1.6), S) };
}

// Limestone ashlar: 3.2 m square, 8 courses of 40 cm, blocks 45-110 cm long, fine joints.
export const STONE_M = 3.2;
export function stoneTextures(S = 512) {
  const r = rng(517), nA = noise2(51, 32), nB = noise2(52, 128), nC = noise2(53, 16);
  const rows = 8, rh = S / rows, px = new Uint8Array(S * S * 4), h = new Float32Array(S * S);
  // blocks per course: cut points along the row (tile-safe: they wrap)
  const cuts = [], tint = [];
  for (let j = 0; j < rows; j++) {
    const c = []; let x = r() * 60;
    while (x < S + 60) { c.push(x); x += S * (0.14 + r() * 0.2); }
    cuts.push(c.map((v) => v % S).sort((a, b) => a - b));
    tint.push(Array.from({ length: c.length + 1 }, () => [0.94 + r() * 0.1, r()]));
  }
  for (let y = 0; y < S; y++) {
    const j = Math.floor(y / rh), fy = (y - j * rh) / rh, c = cuts[j];
    for (let x = 0; x < S; x++) {
      const u = x / S, v = y / S;
      let bi = 0, d = 1e9; for (let q = 0; q < c.length; q++) { const dd = Math.abs(x - c[q]); d = Math.min(d, dd, S - dd); if (x >= c[q]) bi = q + 1; }
      if (bi >= c.length) bi = 0;
      const t = tint[j][bi], jy = Math.min(fy, 1 - fy) * rh;
      const m = Math.max(0, Math.min(1, Math.min(jy, d) / 1.6 - 0.4));
      const fine = fbm(nB, u * 128, v * 128, 3), broad = fbm(nA, u * 32, v * 32, 4), tool = fbm(nC, u * 16 + t[1] * 7, v * 64, 2);
      let L = (0.76 + fine * 0.12 + (tool - 0.5) * 0.05) * t[0];
      const pit = fine < 0.3 ? (0.3 - fine) * 1.6 : 0;
      L *= 1 - pit * 0.5 - Math.max(0, broad - 0.6) * 0.35;
      const edge = Math.min(1, Math.min(jy, d) / 6);
      L *= 0.93 + 0.07 * edge;
      const jl = 0.62;
      const R = (L * 1.0) * m + jl * (1 - m), G = (L * 0.97) * m + jl * 0.95 * (1 - m), B = (L * 0.9) * m + jl * 0.88 * (1 - m);
      const k = (y * S + x) * 4;
      px[k] = Math.min(255, R * 255); px[k + 1] = Math.min(255, G * 255); px[k + 2] = Math.min(255, B * 255);
      px[k + 3] = (0.7 + (1 - m) * 0.2 + pit * 0.2) * 255;
      h[y * S + x] = m * (0.8 + 0.2 * edge) - pit * 0.3 + (fine - 0.5) * 0.1;
    }
  }
  return { map: dataTex(px, S, S, true), normalMap: dataTex(normalTex(h, S, 1.6), S) };
}

// Broad noise: R, G, B, A are independent fbm fields at different scales (tiles).
export function noiseTexture(S = 256) {
  const n = [noise2(61, 8), noise2(62, 16), noise2(63, 32), noise2(64, 64)], px = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, k = (y * S + x) * 4;
    px[k] = fbm(n[0], u * 8, v * 8, 4) * 255; px[k + 1] = fbm(n[1], u * 16, v * 16, 4) * 255;
    px[k + 2] = fbm(n[2], u * 32, v * 32, 3) * 255; px[k + 3] = fbm(n[3], u * 64, v * 64, 2) * 255;
  }
  return dataTex(px, S);
}

// One texel per brick (x: bricks along the course, y: courses), 512 x 256 = 123 m x 17 m of wall before it repeats.
// Sampled with nearest texels up close (every brick its own tone) and through mipmaps far off, so the wall keeps its
// mottled brick look at any distance instead of fading to one flat colour. Values are display colours (the shader
// linearises them). Tones from close-ups of the bridge: buff and honey bricks, some pinker, pale lime-washed and grey
// ones, a few burnt dark ones, and patches of newer, more even brick where the face was repaired.
export function brickToneTexture() {
  const SX = 512, SY = 256, r = rng(517), px = new Uint8Array(SX * SY * 4), nP = noise2(71, 16), nQ = noise2(72, 64);
  const pal = [[0.79, 0.69, 0.57, 40], [0.81, 0.66, 0.56, 14], [0.86, 0.81, 0.71, 12], [0.71, 0.67, 0.61, 11], [0.60, 0.50, 0.42, 6], [0.83, 0.73, 0.56, 12], [0.74, 0.62, 0.52, 5]];
  const tot = pal.reduce((s, p) => s + p[3], 0);
  for (let y = 0; y < SY; y++) for (let x = 0; x < SX; x++) {
    let q = r() * tot, p = pal[0]; for (const c of pal) { if ((q -= c[3]) < 0) { p = c; break; } }
    const v = 0.9 + 0.2 * r();
    // repaired patches: newer brick, more even and a little redder
    const patch = fbm(nP, x / SX * 16, y / SY * 8, 3) > 0.64, mott = 0.94 + 0.12 * fbm(nQ, x / SX * 64, y / SY * 32, 2);
    const c = patch ? [0.80 * (0.97 + 0.06 * r()), 0.66 * (0.97 + 0.06 * r()), 0.55 * (0.97 + 0.06 * r())] : [p[0] * v, p[1] * v, p[2] * v];
    const k = (y * SX + x) * 4;
    const base = [0.79, 0.69, 0.57];
    for (let j = 0; j < 3; j++) px[k + j] = Math.min(255, (base[j] + (c[j] - base[j]) * 0.7) * mott * 255);
    px[k + 3] = 255;
  }
  const t = new DataTexture(px, SX, SY, RGBAFormat, UnsignedByteType);
  t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = NearestFilter;
  t.generateMipmaps = true; t.anisotropy = 8; t.colorSpace = NoColorSpace; t.needsUpdate = true;
  return t;
}
