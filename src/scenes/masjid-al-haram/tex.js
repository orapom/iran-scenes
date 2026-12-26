// Textures for the Masjid al-Haram, all made at start-up in code (nothing loaded, no photo used):
// - the mataf marble: white slabs about 1.2 x 0.6 m, each a little different, with fine grey veins and thin joints;
// - the cream stone of the arcades: limestone-like ashlar with soft mottling and joints;
// - the kiswa, one sheet per face of the Kaaba: black silk woven with tone-on-tone bands (the jacquard rows of
//   calligraphy show only as a change of sheen), the gold belt two-thirds up, the row of gold panels and roundels
//   under it, the gold roundels down the corners, and on the door face the door curtain (sitara).
//   All gold "writing" here is made of abstract strokes far too small to read from the camera: no text is written.
import { DataTexture, RepeatWrapping, LinearMipmapLinearFilter, LinearFilter, RGBAFormat, UnsignedByteType, NoColorSpace, SRGBColorSpace, CanvasTexture, ClampToEdgeWrapping } from 'three';
import { rng, noise2, fbm } from '../../tex.js';
import { KAABA } from './plan.js';
import { through } from '../../through.js';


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
    const a = -dx, b = -dy, c = 1, l = Math.hypot(a, b, c), i = (y * S + x) * 4;
    nm[i] = (a / l * 0.5 + 0.5) * 255; nm[i + 1] = (b / l * 0.5 + 0.5) * 255; nm[i + 2] = (c / l * 0.5 + 0.5) * 255; nm[i + 3] = 255;
  }
  return nm;
}

// The mataf: white marble slabs (MARBLE_M metres a sheet) in running courses, each slab its own tint and vein
// direction; joints thin and pale grey; A = roughness (polished, worn duller where feet pass).
export const MARBLE_M = 4.8;
export function marbleTextures(...a) { return through(marbleTexturesSteps(...a)); }
export function* marbleTexturesSteps(S = 1024) {
  const r = rng(4411); yield; const nA = noise2(41, 16); yield; const nC = noise2(43, 128); yield; const nW = noise2(44, 32); yield; const nB = noise2(45, 8); yield;
  const px = new Uint8Array(S * S * 4); const h = new Float32Array(S * S); yield;
  const rows = 8, cols = 4, rh = S / rows, cw = S / cols; yield;   // slabs 1.2 m x 0.6 m
  const tint = Array.from({ length: rows * (cols + 1) }, () => ({ v: 0.93 + r() * 0.07, w: r() * 0.03 - 0.015, ang: r() * Math.PI, o: r() * 40, vk: 0.4 + r() * 0.8 })); yield;
  for (let y = 0; y < S; y++) {
    const j = Math.floor(y / rh), fy = y - j * rh, off = (j % 2) * 0.5;
    for (let x = 0; x < S; x++) {
      const gx = x / cw + off, i = Math.floor(gx), fx = (gx - i) * cw, t = tint[j * (cols + 1) + (i % cols)];
      const u = x / S, v = y / S;
      const ca = Math.cos(t.ang), sa = Math.sin(t.ang), q = (u * ca + v * sa) * 18 + t.o;
      const warp = fbm(nW, u * 8 + t.o, v * 8, 3) * 5;
      const vein = Math.pow(1 - Math.abs(Math.sin((q + warp) * 1.2)), 22) * t.vk;
      const cloud = fbm(nA, u * 10 + t.o, v * 10, 3), fine = nC(u * 128, v * 128);
      let L = 0.94 * t.v + (cloud - 0.5) * 0.05 - vein * 0.1 + (fine - 0.5) * 0.025;
      const jd = Math.min(fy, rh - fy, fx, cw - fx) * MARBLE_M / S * 100;   // cm to the joint
      const jm = Math.min(1, Math.max(0, (jd - 0.15) / 0.5));
      L = L * jm + 0.7 * (1 - jm);
      const wear = fbm(nB, u * 4, v * 4, 3);
      const k = (y * S + x) * 4;
      px[k] = Math.min(255, L * (0.985 + t.w) * 255); px[k + 1] = Math.min(255, L * (0.99 + t.w * 0.4) * 255); px[k + 2] = Math.min(255, L * 1.0 * 255);
      px[k + 3] = Math.min(255, (0.08 + (1 - jm) * 0.3 + wear * 0.14) * 255);
      h[y * S + x] = jm * 0.6 + (fine - 0.5) * 0.01;
    }
   yield; } yield;
  return { map: dataTex(px, S, S, true), normalMap: dataTex(normalTex(h, S, 1.4), S) };
}

// Cream stone ashlar (STONE_M metres a sheet): courses 0.6 m high, blocks 0.9-1.5 m, soft mottling, faint joints.
// RGB is a tint multiplied into the material colour, A = roughness.
export const STONE_M = 6;
export function stoneTextures(S = 512, seed = 7) {
  const r = rng(seed), nA = noise2(seed + 1, 16), nB = noise2(seed + 2, 64), nC = noise2(seed + 3, 4);
  const px = new Uint8Array(S * S * 4), h = new Float32Array(S * S);
  const rows = 10, rh = S / rows;
  const rowsB = Array.from({ length: rows }, () => { const b = []; let x = 0; while (x < 1) { const w = (0.15 + r() * 0.1); b.push([x, Math.min(1, x + w), 0.93 + r() * 0.07]); x += w; } return b; });
  for (let y = 0; y < S; y++) {
    const j = Math.floor(y / rh), fy = y - j * rh;
    for (let x = 0; x < S; x++) {
      const u = x / S, v = y / S, row = rowsB[j];
      let blk = row[row.length - 1]; for (const b of row) if (u >= b[0] && u < b[1]) { blk = b; break; }
      const fx = Math.min(u - blk[0], blk[1] - u) * S;
      const jd = Math.min(fy, rh - fy, fx), jm = Math.min(1, Math.max(0, (jd - 0.5) / 1.5));
      const m = fbm(nA, u * 8, v * 8, 4), f = nB(u * 64, v * 64), big = fbm(nC, u * 2, v * 2, 2);
      let L = blk[2] * (0.9 + (m - 0.5) * 0.12 + (f - 0.5) * 0.05 + (big - 0.5) * 0.06);
      L = L * (0.82 + 0.18 * jm);
      const k = (y * S + x) * 4;
      px[k] = Math.min(255, L * 255); px[k + 1] = Math.min(255, L * 0.985 * 255); px[k + 2] = Math.min(255, L * 0.95 * 255);
      px[k + 3] = Math.min(255, (0.55 + (1 - jm) * 0.25 + (f - 0.5) * 0.1) * 255);
      h[y * S + x] = jm + (f - 0.5) * 0.08;
    }
  }
  return { map: dataTex(px, S, S, true), normalMap: dataTex(normalTex(h, S, 0.9), S) };
}
