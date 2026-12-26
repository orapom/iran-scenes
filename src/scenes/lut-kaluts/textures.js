// Canvas-made textures for the Kaluts, all drawn at start-up (no image files):
// detail(): a tiling RGBA noise sheet the land shader reads at several scales — R fine grain, G streaks stretched along
//   v (rain and sand-blast streaks down the walls), B sparse speckles (grit, pebbles), A broad patches — and its normal map;
// cracks(): a tiling sheet of cracked clay — R the crack lines (1 in a crack), G a tone per plate, B the plate's curl
//   (edges lift a little as the mud dries), A a normal-ish slope for the curl.
import { DataTexture, RepeatWrapping, LinearMipmapLinearFilter, LinearFilter, RGBAFormat, UnsignedByteType, NoColorSpace } from 'three';
import { noise2, fbm, rng } from '../../tex.js';
import { readyAhead } from '../../through.js';

function dataTex(px, S) {
  const t = new DataTexture(px, S, S, RGBAFormat, UnsignedByteType);
  t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter;
  t.generateMipmaps = true; t.anisotropy = 8; t.colorSpace = NoColorSpace; t.needsUpdate = true;
  return t;
}

export function detailTextures(S = 512) {
  const n1 = noise2(101, 64), n2 = noise2(202, 32), n3 = noise2(303, 16), n4 = noise2(404, 128), r = rng(55);
  const R = new Float32Array(S * S), G = new Float32Array(S * S), B = new Float32Array(S * S), A = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = y * S + x;
    R[i] = fbm(n1, u * 64, v * 64, 4);
    G[i] = fbm(n2, u * 32, v * 4, 4) * 0.7 + fbm(n4, u * 128, v * 16, 2) * 0.3;
    A[i] = fbm(n3, u * 16, v * 16, 4);
  }
  for (let k = 0; k < 7000; k++) {
    const cx = r() * S, cy = r() * S, rad = 0.7 + r() * 1.5, val = 0.5 + r() * 0.5;
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const d = Math.hypot(dx, dy) / rad; if (d > 1) continue;
      const x = ((Math.floor(cx) + dx) % S + S) % S, y = ((Math.floor(cy) + dy) % S + S) % S, i = y * S + x;
      B[i] = Math.max(B[i], val * (1 - d * d));
    }
  }
  const px = new Uint8Array(S * S * 4), nm = new Uint8Array(S * S * 4);
  const norm = (a) => { let lo = 1e9, hi = -1e9; for (const v of a) { lo = Math.min(lo, v); hi = Math.max(hi, v); } return (v) => (v - lo) / (hi - lo); };
  const nr = norm(R), ng = norm(G), na = norm(A);
  for (let i = 0; i < S * S; i++) { px[i * 4] = nr(R[i]) * 255; px[i * 4 + 1] = ng(G[i]) * 255; px[i * 4 + 2] = B[i] * 255; px[i * 4 + 3] = na(A[i]) * 255; }
  const H = (x, y) => { x = (x + S) % S; y = (y + S) % S; const i = y * S + x; return R[i] * 1.0 + A[i] * 0.5 + B[i] * 0.04; };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = (H(x + 1, y) - H(x - 1, y)) * 9, dy = (H(x, y + 1) - H(x, y - 1)) * 9;
    let a = -dx, b = -dy, c = 1; const l = Math.hypot(a, b, c); a /= l; b /= l; c /= l;
    const i = (y * S + x) * 4; nm[i] = (a * 0.5 + 0.5) * 255; nm[i + 1] = (b * 0.5 + 0.5) * 255; nm[i + 2] = (c * 0.5 + 0.5) * 255; nm[i + 3] = 255;
  }
  return { detail: dataTex(px, S), normal: dataTex(nm, S) };
}

// Voronoi plates: F2 - F1 gives the distance to the nearest crack; cracks are thin, a little wider where three meet.
export const crackTexture = readyAhead(crackTextureSteps);
export function* crackTextureSteps(S = 512, cells = 15) {
  const r = rng(808); yield; const pts = []; yield;
  for (let j = 0; j < cells; j++) { for (let i = 0; i < cells; i++) pts.push([(i + 0.15 + r() * 0.7) / cells, (j + 0.15 + r() * 0.7) / cells, r()]); yield; } yield;
  const nn = noise2(77, 32); yield;
  const px = new Uint8Array(S * S * 4); yield;
  for (let y = 0; y < S; y++) { for (let x = 0; x < S; x++) {
    // a little warp so the cracks wander
    const u = x / S + (fbm(nn, x / S * 32, y / S * 32, 2) - 0.5) * 0.012, v = y / S + (fbm(nn, x / S * 32 + 9, y / S * 32, 2) - 0.5) * 0.012;
    const ci = Math.floor(u * cells), cj = Math.floor(v * cells);
    let d1 = 9, d2 = 9, tone = 0;
    for (let oj = -2; oj <= 2; oj++) for (let oi = -2; oi <= 2; oi++) {
      const ii = ((ci + oi) % cells + cells) % cells, jj = ((cj + oj) % cells + cells) % cells, p = pts[jj * cells + ii];
      const qx = p[0] + Math.floor((ci + oi) / cells) * 1, qy = p[1] + Math.floor((cj + oj) / cells) * 1;
      const d = Math.hypot(u - qx, v - qy);
      if (d < d1) { d2 = d1; d1 = d; tone = p[2]; } else if (d < d2) d2 = d;
    }
    const e = (d2 - d1) * cells;                      // 0 on a crack, ~0.5+ at a plate's middle
    const crack = 1 - Math.min(1, Math.max(0, (e - 0.025) / 0.045));
    const curl = Math.max(0, 1 - e / 0.22);           // plates lift at their edges
    const i = (y * S + x) * 4;
    px[i] = crack * 255; px[i + 1] = tone * 255; px[i + 2] = curl * 255; px[i + 3] = Math.min(1, e * 2) * 255;
  } yield; } yield;
  return dataTex(px, S);
}
