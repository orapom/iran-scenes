// Canvas-free data textures for Takht-e Soleyman, all made at start-up (no image files):
// detail(): a tiling RGBA noise sheet read at several scales: R fine grain, G streaks stretched along v (rain streaks
//   down the walls, runnels), B sparse speckles (grit, pebbles), A broad patches; and its normal map.
// masonry(): a 4.2 m tile of rubble masonry. R the stone's tone, G the mortar (1 in a joint), B a hue per stone, A height.
// brick(): a 2 m tile of fired brick (27 x 7 cm faces, 8 cm courses), same channels; stretched it serves as ashlar.
import { DataTexture, RepeatWrapping, LinearMipmapLinearFilter, LinearFilter, RGBAFormat, UnsignedByteType, NoColorSpace } from 'three';
import { noise2, fbm, rng } from '../../tex.js';
import { through } from '../../through.js';

function dataTex(px, S) {
  const t = new DataTexture(px, S, S, RGBAFormat, UnsignedByteType);
  t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter;
  t.generateMipmaps = true; t.anisotropy = 8; t.colorSpace = NoColorSpace; t.needsUpdate = true;
  return t;
}

function normalMap(H, S, k) {
  const nm = new Uint8Array(S * S * 4), at = (x, y) => H[((y + S) % S) * S + ((x + S) % S)];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * k, dy = (at(x, y + 1) - at(x, y - 1)) * k;
    let a = -dx, b = -dy, c = 1; const l = Math.hypot(a, b, c); a /= l; b /= l; c /= l;
    const i = (y * S + x) * 4; nm[i] = (a * 0.5 + 0.5) * 255; nm[i + 1] = (b * 0.5 + 0.5) * 255; nm[i + 2] = (c * 0.5 + 0.5) * 255; nm[i + 3] = 255;
  }
  return dataTex(nm, S);
}

export function detailTextures(...a) { return through(detailTexturesSteps(...a)); }
export function* detailTexturesSteps(S = 512) {
  const n1 = noise2(101, 64); yield; const n2 = noise2(202, 32); yield; const n3 = noise2(303, 16); yield; const n4 = noise2(404, 128); yield; const r = rng(55); yield;
  const R = new Float32Array(S * S); const G = new Float32Array(S * S); const B = new Float32Array(S * S); const A = new Float32Array(S * S); yield;
  for (let y = 0; y < S; y++) { for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = y * S + x;
    R[i] = fbm(n1, u * 64, v * 64, 4);
    G[i] = fbm(n2, u * 32, v * 4, 4) * 0.7 + fbm(n4, u * 128, v * 16, 2) * 0.3;
    A[i] = fbm(n3, u * 16, v * 16, 4);
  } yield; } yield;
  for (let k = 0; k < 7000; k++) {
    const cx = r() * S, cy = r() * S, rad = 0.7 + r() * 1.5, val = 0.5 + r() * 0.5;
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const d = Math.hypot(dx, dy) / rad; if (d > 1) continue;
      const x = ((Math.floor(cx) + dx) % S + S) % S, y = ((Math.floor(cy) + dy) % S + S) % S, i = y * S + x;
      B[i] = Math.max(B[i], val * (1 - d * d));
    }
   if (!(k & 4095)) yield; } yield;
  const px = new Uint8Array(S * S * 4); yield;
  const norm = (a) => { let lo = 1e9, hi = -1e9; for (const v of a) { lo = Math.min(lo, v); hi = Math.max(hi, v); } return (v) => (v - lo) / (hi - lo); }; yield;
  const nr = norm(R); yield; const ng = norm(G); yield; const na = norm(A); yield;
  const H = new Float32Array(S * S); yield;
  for (let i = 0; i < S * S; i++) {
    px[i * 4] = nr(R[i]) * 255; px[i * 4 + 1] = ng(G[i]) * 255; px[i * 4 + 2] = B[i] * 255; px[i * 4 + 3] = na(A[i]) * 255;
    H[i] = R[i] + A[i] * 0.5 + B[i] * 0.04;
   if (!(i & 4095)) yield; } yield;
  return { detail: dataTex(px, S), normal: normalMap(H, S, 9) };
}

// rough courses that sum exactly to the tile, so it wraps
function courses(r, total, lo, hi) {
  const out = []; let s = 0;
  while (s < total - lo) { const h = lo + r() * (hi - lo); out.push(h); s += h; }
  const k = total / s; return out.map((h) => h * k);
}

// a masonry tile `M` metres square at S px: courses of height lo..hi m, stones lenLo..lenHi long, joints `gap` m
function masonryTile(seed, S, M, { lo, hi, lenLo, lenHi, gap, dome, wobble, regular = false }) {
  const r = rng(seed), nW = noise2(seed + 1, 64), nF = noise2(seed + 2, 128);
  const rows = courses(r, M, lo, hi), rowY = []; let acc = 0;
  for (const h of rows) { rowY.push(acc); acc += h; }
  const stones = rows.map((h, j) => {
    const len = []; let s = 0;
    const off = regular ? (j % 2) * (lenLo / 2) : r() * lenHi;
    while (s < M - lenLo) { const l = regular ? lenLo : lenLo + Math.pow(r(), 1.3) * (lenHi - lenLo); len.push(l); s += l; }
    const k = M / s; let x = off; const xs = [];
    for (const l of len) { xs.push([x, l * k, r(), r(), regular ? 0 : (r() - 0.5) * h * 0.25]); x += l * k; }
    return xs;
  });
  const px = new Uint8Array(S * S * 4), Hh = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const U = x / S * M, V = y / S * M;
    // a wobble on the joints so no line is straight
    const wu = (fbm(nW, x / S * 16, y / S * 16, 3) - 0.5) * wobble, wv = (fbm(nW, x / S * 16 + 7, y / S * 16 + 3, 3) - 0.5) * wobble;
    const u = ((U + wu) % M + M) % M, v = ((V + wv) % M + M) % M;
    let j = 0; while (j < rows.length - 1 && rowY[j + 1] <= v) j++;
    const h = rows[j]; let lv = v - rowY[j];
    const row = stones[j];
    let st = row[0], lu = 0;
    for (const s of row) { const du = ((u - s[0]) % M + M) % M; if (du < s[1]) { st = s; lu = du; break; } }
    lv -= st[4] * (lu / st[1] - 0.5);            // stones sit a little askew
    const ex = Math.min(lu, st[1] - lu), ey = Math.min(lv, h - lv);
    const e = Math.min(ex, ey * 1.2);            // distance to the nearest joint, m
    const g = gap * (0.8 + 0.5 * st[3]);
    const fine = fbm(nF, x / S * 64, y / S * 64, 3);
    const inStone = Math.min(1, Math.max(0, (e - g) / (g * 0.6 + 0.004)));
    const prof = Math.min(1, Math.max(0, (e - g) / (dome * Math.min(h, st[1])))), dm = Math.sqrt(prof);
    const height = inStone * (0.55 + 0.45 * dm + (st[2] - 0.5) * 0.25) + (fine - 0.5) * 0.18;
    const i = (y * S + x) * 4;
    px[i] = Math.min(255, Math.max(0, (st[2] * 0.8 + fine * 0.4) * 255));
    px[i + 1] = (1 - inStone) * 255; px[i + 2] = st[3] * 255; px[i + 3] = Math.min(255, Math.max(0, height * 230));
    Hh[y * S + x] = height;
  }
  return { map: dataTex(px, S), normal: normalMap(Hh, S, S / M * 0.009) };
}

// a tile of rubble masonry as the ruins show it close up (NOTES.md, "Masonry"): rounded field stones of every size,
// 10-45 cm, packed in rough courses, in thick lime and mud mortar weathered back between them. Same channels.
function* rubbleTileSteps(seed, S, M, cw, ch) {
  const r = rng(seed); yield; const nx = Math.round(M / cw); yield; const ny = Math.round(M / ch); yield; const C = []; yield;
  for (let j = 0; j < ny; j++) { for (let i = 0; i < nx; i++)
    C.push([(i + 0.5 + (j % 2) * 0.5 + (r() - 0.5) * 0.75) / nx, (j + 0.5 + (r() - 0.5) * 0.6) / ny, r(), r(), r() < 0.16 ? 0.35 : r() * 0.16, 0.75 + r() * 0.5]); yield; } yield;
  const nF = noise2(seed + 2, 128); yield; const nW = noise2(seed + 1, 64); yield;
  const px = new Uint8Array(S * S * 4); const H = new Float32Array(S * S); yield;
  for (let y = 0; y < S; y++) { for (let x = 0; x < S; x++) {
    const fine = fbm(nF, x / S * 128, y / S * 128, 3), w1 = fbm(nW, x / S * 64, y / S * 64, 2) - 0.5, w2 = fbm(nW, x / S * 64 + 9, y / S * 64 + 5, 2) - 0.5;
    const u = x / S * nx + w1 * 0.35, v = y / S * ny + w2 * 0.35, jc = Math.floor(v), ic = Math.floor(u);
    let d1 = 9, d2 = 9, b = C[0];
    for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 1; di++) {
      const j = ((jc + dj) % ny + ny) % ny, i = ((ic + di) % nx + nx) % nx, c = C[j * nx + i];
      let ex = c[0] * nx - u, ey = (c[1] * ny - v) * c[5];
      ex -= Math.round(ex / nx) * nx; if (Math.abs(ey) > ny / 2) ey -= Math.sign(ey) * ny * c[5];
      const d = Math.pow(ex * ex * ex * ex + ey * ey * ey * ey + 1.2 * ex * ex * ey * ey, 0.25) - c[4];
      if (d < d1) { d2 = d1; d1 = d; b = c; } else if (d < d2) d2 = d;
    }
    const e = d2 - d1, st = Math.min(1, Math.max(0, (e - 0.05) / 0.16)), dome = Math.sqrt(Math.min(1, Math.max(0, (e - 0.08) / 0.75)));
    const h = st * (0.45 + 0.5 * dome + (b[2] - 0.5) * 0.25) + (fine - 0.5) * 0.45, i = (y * S + x) * 4;
    px[i] = Math.min(255, Math.max(0, (b[2] * 0.7 + fine * 0.5) * 255)); px[i + 1] = (1 - st) * 255; px[i + 2] = b[3] * 255; px[i + 3] = Math.min(255, Math.max(0, h * 230));
    H[y * S + x] = h;
  } yield; } yield;
  return { map: dataTex(px, S), normal: normalMap(H, S, S / M * 0.013) };
}

export const MASONRY_M = 4.2, BRICK_M = 2;
export function masonry() { return through(masonrySteps()); }
export function masonrySteps() { return rubbleTileSteps(4242, 512, MASONRY_M, 0.247, 0.183); }
export function brick() { return masonryTile(777, 512, BRICK_M, { lo: 0.08, hi: 0.08, lenLo: 0.286, lenHi: 0.286, gap: 0.011, dome: 0.25, wobble: 0.014, regular: true }); }
