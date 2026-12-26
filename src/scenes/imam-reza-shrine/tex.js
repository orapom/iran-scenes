// Canvas-free data textures for the shrine, all made at start-up: the polished courtyard marble (pale grey slabs with
// soft veins, fine joints and darker grey border strips), the gold cladding (gilded copper plates, each a little
// different in tone and polish, with the seams between them), and a tiling noise sheet for broad weathering.
// Albedo in RGB with roughness in A; normals from the relief. Nothing is loaded from files.
import { DataTexture, RepeatWrapping, LinearMipmapLinearFilter, LinearFilter, RGBAFormat, UnsignedByteType, NoColorSpace, SRGBColorSpace } from 'three';
import { rng, noise2, fbm } from '../../tex.js';
import { readyAhead } from '../../through.js';

export function dataTex(px, S, T = S, srgb = false) {
  const t = new DataTexture(px, S, T, RGBAFormat, UnsignedByteType);
  t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter;
  t.generateMipmaps = true; t.anisotropy = 8; t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace; t.needsUpdate = true;
  return t;
}

export function normalTex(h, S, strength, T = S) {
  const nm = new Uint8Array(S * T * 4), at = (x, y) => h[((y + T) % T) * S + ((x + S) % S)];
  for (let y = 0; y < T; y++) for (let x = 0; x < S; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * strength, dy = (at(x, y + 1) - at(x, y - 1)) * strength;
    let a = -dx, b = -dy, c = 1; const l = Math.hypot(a, b, c);
    const i = (y * S + x) * 4; nm[i] = (a / l * 0.5 + 0.5) * 255; nm[i + 1] = (b / l * 0.5 + 0.5) * 255; nm[i + 2] = (c / l * 0.5 + 0.5) * 255; nm[i + 3] = 255;
  }
  return nm;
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

// The courtyard paving (c5, c8): pale grey-white marble laid as long hexagonal slabs (about 1.2 x 0.7 m), each cut from
// a different block (a little warmer, greyer or whiter, its veins running its own way), with grey joints, and every
// 9.6 m a straight strip of darker grey stone each way, the lines that run across the courtyard in the photos.
// The texture spans MARBLE_M metres and repeats.
export const MARBLE_M = 9.6;
export const marbleTextures = readyAhead(marbleTexturesSteps);
export function* marbleTexturesSteps(S = 1024) {
  const r = rng(907); yield; const nA = noise2(71, 16); yield; const nB = noise2(72, 64); yield; const nC = noise2(73, 128); yield; const nW = noise2(74, 32); yield;
  const px = new Uint8Array(S * S * 4); const h = new Float32Array(S * S); yield;
  const COLS = 6, ROWS = 10, cw = 1 / COLS, rh = 1 / ROWS; yield;   // a hex lattice that tiles the sheet: columns 1.6 m, rows 0.96 m
  const tint = Array.from({ length: COLS * ROWS * 2 }, () => ({ v: 0.88 + r() * 0.12, w: r() * 0.05 - 0.025, ang: r() * Math.PI, o: r() * 50 })); yield;
  const bandW = 0.26 / MARBLE_M; yield;
  for (let y = 0; y < S; y++) { for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S;
    // nearest and second-nearest lattice centre (odd columns shifted half a row): the joint is where they tie
    let d1 = 9, d2 = 9, id = 0;
    const ci = Math.floor(u / cw);
    for (let di = -1; di <= 1; di++) {
      const c = ci + di, cx = (c + 0.5) * cw, off = ((c % 2) + 2) % 2 ? 0.5 : 0;
      const rj = Math.floor(v / rh - off);
      for (let dj = -1; dj <= 2; dj++) {
        const cy = (rj + dj + 0.5 + off) * rh;
        const dx = (u - cx) / cw * 0.87, dy = (v - cy) / rh;   // a hex a little longer than it is deep
        const dd = dx * dx + dy * dy;
        if (dd < d1) { d2 = d1; d1 = dd; id = (((c % COLS) + COLS) % COLS) * ROWS + (((rj + dj) % ROWS) + ROWS) % ROWS; } else if (dd < d2) d2 = dd;
      }
    }
    const t = tint[id % tint.length];
    const edge = (Math.sqrt(d2) - Math.sqrt(d1)) * rh * MARBLE_M;   // metres to the joint, roughly
    const bu = Math.min(u, 1 - u), bv = Math.min(v, 1 - v), band = bu < bandW / 2 || bv < bandW / 2;
    const ca = Math.cos(t.ang), sa = Math.sin(t.ang), q = (u * ca + v * sa) * 26 + t.o;
    const warp = fbm(nW, u * 10 + t.o, v * 10, 3) * 6;
    const vein = Math.pow(1 - Math.abs(Math.sin((q + warp) * 1.3)), 16);
    const cloud = fbm(nA, u * 12 + t.o, v * 12, 3), fine = nC(u * 128, v * 128);
    let L, R, G, B;
    if (band) { L = 0.6 + (cloud - 0.5) * 0.1 + (fine - 0.5) * 0.05 + vein * 0.08; R = L * 0.98; G = L; B = L * 1.03; }
    else { L = 0.88 * t.v + (cloud - 0.5) * 0.1 - vein * 0.14 + (fine - 0.5) * 0.04; R = L * (0.975 + t.w); G = L * (0.99 + t.w * 0.5); B = L * (1.0 - t.w * 0.2); }
    const jd = band ? Math.min(Math.abs(bu - bandW / 2), Math.abs(bv - bandW / 2)) * MARBLE_M * 100 : edge * 100;   // cm
    const jm = Math.min(1, Math.max(0, (jd - 0.4) / 0.9));
    const jc = band ? 0.36 : 0.42;
    R = R * jm + jc * (1 - jm); G = G * jm + jc * 0.98 * (1 - jm); B = B * jm + jc * 0.96 * (1 - jm);
    const wear = fbm(nB, u * 6, v * 6, 2), dirt = Math.max(0, wear - 0.58) * 0.45;
    R *= 1 - dirt; G *= 1 - dirt * 1.05; B *= 1 - dirt * 1.12;
    const k = (y * S + x) * 4;
    px[k] = Math.min(255, R * 255); px[k + 1] = Math.min(255, G * 255); px[k + 2] = Math.min(255, B * 255);
    px[k + 3] = Math.min(255, (0.1 + (1 - jm) * 0.2 + wear * 0.18 + (band ? 0.05 : 0)) * 255);
    h[y * S + x] = jm * 0.9 + (fine - 0.5) * 0.02;
  } yield; } yield;
  return { map: dataTex(px, S, S, true), normalMap: dataTex(normalTex(h, S, 1.2), S) };
}

// Gold cladding: gilded copper plates (GOLD_M metres a texture) laid in courses like bricks, each plate a slightly
// different gold and polish, a little dark in the seams where dust lodges. RGB is a tint multiplied into the metal's
// gold; A is roughness.
export const GOLD_M = 4.8;
export const goldTextures = readyAhead(goldTexturesSteps);
export function* goldTexturesSteps(S = 512) {
  const r = rng(1201); yield; const nA = noise2(81, 32); yield; const nB = noise2(82, 256); yield;
  const px = new Uint8Array(S * S * 4); const h = new Float32Array(S * S); yield;
  const rows = 24, cols = 18, ch = S / rows, cw = S / cols; yield;
  const pl = Array.from({ length: rows * (cols + 1) }, () => [0.8 + Math.pow(r(), 0.6) * 0.2, 0.16 + r() * 0.12, r(), r()]); yield;
  for (let y = 0; y < S; y++) {
    const j = Math.floor(y / ch), fy = y - j * ch, off = (j % 2) * 0.5;
    for (let x = 0; x < S; x++) {
      const gx = x / cw + off, i = Math.floor(gx), fx = (gx - i) * cw, p = pl[j * (cols + 1) + (i % cols)];
      const jd = Math.min(fy, ch - fy, fx, cw - fx), m = Math.min(1, Math.max(0, (jd - 0.8) / 2.2));
      const u = x / S, v = y / S, broad = fbm(nA, u * 8, v * 8, 3), fine = fbm(nB, u * 64, v * 64, 2);
      const tone = p[0] * (0.98 + broad * 0.025) * (0.76 + 0.24 * m);
      const k = (y * S + x) * 4;
      // each gilded tile its own tint (photos: some warmer and redder, some paler and greener)
      px[k] = Math.min(255, tone * 255); px[k + 1] = Math.min(255, tone * (0.95 + 0.06 * p[3]) * 255); px[k + 2] = Math.min(255, tone * (0.86 + 0.12 * p[3]) * 255);
      px[k + 3] = Math.min(255, (p[1] + (1 - m) * 0.15 + (fine - 0.5) * 0.06 + Math.max(0, broad - 0.6) * 0.06) * 255);
      // each plate a little domed (hammered), the seams sunk
      const cx = (fx / cw - 0.5), cy = (fy / ch - 0.5);
      h[y * S + x] = m * (0.8 - (cx * cx + cy * cy) * 0.6) + (fine - 0.5) * 0.04 + (p[2] - 0.5) * 0.05;
    }
   yield; } yield;
  return { map: dataTex(px, S, S, true), normalMap: dataTex(normalTex(h, S, 0.7), S) };
}

// worn gilding on a flat field (c2's iwan back wall): gilded tiles about 0.46 m with darker seams, the gold worn and
// mottled in broad soft patches (rubbed bright here, browned there), tile to tile a slightly different tone; tint in
// RGB, roughness in A, repeating every `metres` of the box uvs
export function wornGoldTextures(S = 512) {
  const r = rng(1777), nA = noise2(91, 16), nB = noise2(92, 64);
  const px = new Uint8Array(S * S * 4), n = 24, c = S / n;
  const tone = Array.from({ length: n * n }, () => 0.95 + r() * 0.05);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = Math.floor(x / c), j = Math.floor(y / c);
    const fx = x - i * c, fy = y - j * c, jd = Math.min(fx, c - fx, fy, c - fy), seam = Math.min(1, Math.max(0, (jd - 0.6) / 1.6));
    const broad = fbm(nA, u * 4, v * 4, 4), fine = fbm(nB, u * 32, v * 32, 2);
    const t = tone[j * n + i] * (0.72 + 0.36 * broad) * (0.95 + 0.07 * fine) * (0.93 + 0.07 * seam);
    const k = (y * S + x) * 4, brown = Math.max(0, 0.55 - broad) * 0.5;
    px[k] = Math.min(255, t * 255); px[k + 1] = Math.min(255, t * (0.93 - brown * 0.3) * 255); px[k + 2] = Math.min(255, t * (0.82 - brown * 0.5) * 255);
    px[k + 3] = Math.min(255, (0.3 + (1 - broad) * 0.35 + (1 - seam) * 0.2) * 255);
  }
  return { map: dataTex(px, S, S, true), normalMap: null };
}
