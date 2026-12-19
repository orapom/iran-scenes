// Canvas-free data textures for the shrine, all made at start-up: the polished courtyard marble (pale grey slabs with
// soft veins, fine joints and darker grey border strips), the gold cladding (gilded copper plates, each a little
// different in tone and polish, with the seams between them), and a tiling noise sheet for broad weathering.
// Albedo in RGB with roughness in A; normals from the relief. Nothing is loaded from files.
import { DataTexture, RepeatWrapping, LinearMipmapLinearFilter, LinearFilter, RGBAFormat, UnsignedByteType, NoColorSpace, SRGBColorSpace } from 'three';
import { rng, noise2, fbm } from '../../tex.js';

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

// The courtyard paving: the texture spans MARBLE_M metres. Big slabs of pale grey-white marble (each cut from a
// different block: a little warmer, greyer or whiter, the veins running its own way), hairline joints, and every
// fourth row and column a band of darker grey stone, as the paving lines of the courtyard show in the photos.
export const MARBLE_M = 9.6;
export function marbleTextures(S = 1024) {
  const r = rng(907), nA = noise2(71, 16), nB = noise2(72, 64), nC = noise2(73, 128), nW = noise2(74, 32);
  const px = new Uint8Array(S * S * 4), h = new Float32Array(S * S);
  const cells = 16, cs = S / cells;   // 0.6 m slabs (c8: small units)
  const tint = Array.from({ length: cells * cells }, () => ({ v: 0.9 + r() * 0.1, w: r() * 0.04 - 0.02, ang: r() * Math.PI, o: r() * 50, k: r() }));
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = Math.floor(x / cs), j = Math.floor(y / cs), t = tint[j * cells + i];
    const fx = x - i * cs, fy = y - j * cs, jd = Math.min(fx, cs - fx, fy, cs - fy);
    const band = (i % 8 === 0) || (j % 8 === 0);   // the darker grey strips (a slab wide) that frame each 4.8 m panel
    // veins: thin bright and grey lines from warped noise, running across the slab at its own angle
    const ca = Math.cos(t.ang), sa = Math.sin(t.ang), q = (u * ca + v * sa) * 18 + t.o;
    const warp = fbm(nW, u * 10 + t.o, v * 10, 3) * 6;
    const vein = Math.pow(1 - Math.abs(Math.sin((q + warp) * 1.3)), 18);
    const cloud = fbm(nA, u * 12 + t.o, v * 12, 3), fine = nC(u * 128, v * 128);
    let L, R, G, B;
    if (band) {
      L = 0.68 + (cloud - 0.5) * 0.1 + (fine - 0.5) * 0.05 + vein * 0.1;
      R = L * 0.98; G = L * 1.0; B = L * 1.03;
    } else {
      L = 0.86 * t.v + (cloud - 0.5) * 0.12 - vein * 0.16 + (fine - 0.5) * 0.04;
      R = L * (1 + t.w); G = L * (0.99 + t.w * 0.5); B = L * (0.97 - t.w * 0.2);
    }
    // the joint: a thin grey line of grout, a hair lower than the slabs
    const jm = Math.min(1, Math.max(0, (jd - 0.6) / 1.2));
    R = R * jm + 0.4 * (1 - jm); G = G * jm + 0.39 * (1 - jm); B = B * jm + 0.37 * (1 - jm);
    // grime and polish worn by feet: broad soft patches
    const wear = fbm(nB, u * 6, v * 6, 2);
    const dirt = Math.max(0, wear - 0.58) * 0.5;
    R *= 1 - dirt; G *= 1 - dirt * 1.05; B *= 1 - dirt * 1.12;
    const k = (y * S + x) * 4;
    px[k] = Math.min(255, R * 255); px[k + 1] = Math.min(255, G * 255); px[k + 2] = Math.min(255, B * 255);
    px[k + 3] = Math.min(255, (0.12 + (1 - jm) * 0.15 + wear * 0.2 + (band ? 0.04 : 0)) * 255);   // polished: low roughness
    h[y * S + x] = jm * 0.9 + (fine - 0.5) * 0.02;
  }
  return { map: dataTex(px, S, S, true), normalMap: dataTex(normalTex(h, S, 1.2), S) };
}

// Gold cladding: gilded copper plates (GOLD_M metres a texture) laid in courses like bricks, each plate a slightly
// different gold and polish, a little dark in the seams where dust lodges. RGB is a tint multiplied into the metal's
// gold; A is roughness.
export const GOLD_M = 1.6;
export function goldTextures(S = 512) {
  const r = rng(1201), nA = noise2(81, 32), nB = noise2(82, 128);
  const px = new Uint8Array(S * S * 4), h = new Float32Array(S * S);
  const rows = 8, cols = 6, ch = S / rows, cw = S / cols;
  const pl = Array.from({ length: rows * (cols + 1) }, () => [0.95 + r() * 0.05, 0.18 + r() * 0.08, r()]);
  for (let y = 0; y < S; y++) {
    const j = Math.floor(y / ch), fy = y - j * ch, off = (j % 2) * 0.5;
    for (let x = 0; x < S; x++) {
      const gx = x / cw + off, i = Math.floor(gx), fx = (gx - i) * cw, p = pl[j * (cols + 1) + (i % cols)];
      const jd = Math.min(fy, ch - fy, fx, cw - fx), m = Math.min(1, Math.max(0, (jd - 0.8) / 2.2));
      const u = x / S, v = y / S, broad = fbm(nA, u * 8, v * 8, 3), fine = fbm(nB, u * 64, v * 64, 2);
      const tone = p[0] * (0.95 + broad * 0.07) * (0.72 + 0.28 * m);
      const k = (y * S + x) * 4;
      px[k] = Math.min(255, tone * 255); px[k + 1] = Math.min(255, tone * 0.985 * 255); px[k + 2] = Math.min(255, tone * 0.95 * 255);
      px[k + 3] = Math.min(255, (p[1] + (1 - m) * 0.15 + (fine - 0.5) * 0.06 + Math.max(0, broad - 0.6) * 0.25) * 255);
      // each plate a little domed (hammered), the seams sunk
      const cx = (fx / cw - 0.5), cy = (fy / ch - 0.5);
      h[y * S + x] = m * (0.8 - (cx * cx + cy * cy) * 0.6) + (fine - 0.5) * 0.04 + (p[2] - 0.5) * 0.05;
    }
  }
  return { map: dataTex(px, S, S, true), normalMap: dataTex(normalTex(h, S, 0.7), S) };
}
