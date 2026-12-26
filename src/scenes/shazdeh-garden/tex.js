// Canvas- and data-made textures for Shazdeh Garden (the helpers adapted from the Dowlatabad scene): lime plaster of
// the pavilion, the pale paving of the walks, the river-cobble terrace walls, stone copings, garden soil, a tiling noise
// sheet for broad weathering. Nothing is loaded from files. DataTextures: albedo (sRGB) + normal; canvases where drawing
// is easier.
import {
  DataTexture, CanvasTexture, RepeatWrapping, ClampToEdgeWrapping, LinearMipmapLinearFilter, LinearFilter, RGBAFormat, UnsignedByteType,
  NoColorSpace, SRGBColorSpace,
} from 'three';
import { rng, noise2, fbm } from '../../tex.js';
import { readyAhead } from '../../through.js';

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
    const a = -dx, b = -dy, c = 1, l = Math.hypot(a, b, c), i = (y * S + x) * 4;
    nm[i] = (a / l * 0.5 + 0.5) * 255; nm[i + 1] = (b / l * 0.5 + 0.5) * 255; nm[i + 2] = (c / l * 0.5 + 0.5) * 255; nm[i + 3] = 255;
  }
  return nm;
}
const canvas = (W, H = W) => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const ctex = (c, srgb, wrap = true) => {
  const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter;
  t.wrapS = t.wrapT = wrap ? RepeatWrapping : ClampToEdgeWrapping; return t;
};

export const KAH_M = 3.0;   // metres spanned by the plaster texture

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

// Paving: big pale slabs of warm grey-buff stone laid in courses across the walk (0.6 m rows, 0.6-1.2 m long),
// each its own shade, worn smooth, dusty joints, a few cracks, chips and darker damp patches. Spans PAVE_M metres.
export const PAVE_M = 6;
export const pavingTextures = readyAhead(pavingTexturesSteps);
export function* pavingTexturesSteps(seed = 77) {
  const S = 1024; const M = PAVE_M; const P = S / M; const r = rng(seed); yield; const R = (a, b) => a + r() * (b - a); yield;
  const ca = canvas(S); yield; const cd = canvas(S); yield; const a = ca.getContext('2d'); yield; const d = cd.getContext('2d'); yield;
  a.fillStyle = '#a08d78'; yield; a.fillRect(0, 0, S, S); yield; d.fillStyle = 'rgb(0,210,40)'; yield; d.fillRect(0, 0, S, S); yield;
  const rowH = 0.4; yield;
  for (let j = 0; j < M / rowH; j++) {
    let x = -R(0, 0.9); const y = j * rowH;
    while (x < M) {
      const w = [0.36, 0.5, 0.66][Math.floor(r() * 3)], L = R(172, 206), t = R(-5, 5);
      const draw = (xx) => {
        a.fillStyle = `rgb(${L + 10 + t},${L - 6 + t * 0.6},${L - 24})`; a.fillRect(xx * P + 1.5, y * P + 1.5, w * P - 3, rowH * P - 3);
        d.fillStyle = `rgb(0,${Math.round(R(170, 215))},${Math.round(R(150, 175))})`; d.fillRect(xx * P + 1.5, y * P + 1.5, w * P - 3, rowH * P - 3);
      };
      draw(x); if (x + w > M) draw(x - M);
      for (let k = 0; k < 40; k++) { a.fillStyle = `rgba(${r() < 0.5 ? '120,110,95' : '240,232,215'},${R(0.03, 0.09)})`; a.beginPath(); a.arc((x + R(0, w)) * P, (y + R(0, rowH)) * P, R(3, 22), 0, 6.28); a.fill(); }
      if (r() < 0.12) { a.strokeStyle = 'rgba(95,85,72,.5)'; a.lineWidth = 1.2; a.beginPath(); let cx = (x + R(0, w)) * P, cy = y * P; a.moveTo(cx, cy); for (let k = 0; k < 6; k++) { cx += R(-12, 12); cy += rowH * P / 6; a.lineTo(cx, cy); } a.stroke(); }
      x += w;
    }
   yield; } yield;
  for (let k = 0; k < 260; k++) { a.fillStyle = `rgba(110,98,80,${R(0.02, 0.06)})`; a.beginPath(); a.ellipse(R(0, S), R(0, S), R(10, 80), R(6, 40), R(0, 3), 0, 6.28); a.fill();  yield; } yield;
  const map = ctex(ca, true); yield; const rough = ctex(cd, false); yield; const nrm = ctex(normalCanvas(cd, 2.0), false); yield;
  return { map, roughnessMap: rough, normalMap: nrm };
}

// A normal map (as a canvas) from the B channel of a data canvas.
export function normalCanvas(cd, strength = 2.5) {
  const W = cd.width, H = cd.height, src = cd.getContext('2d').getImageData(0, 0, W, H).data;
  const out = new ImageData(W, H), o = out.data;
  const at = (x, y) => src[(((y + H) % H) * W + ((x + W) % W)) * 4 + 2] / 255;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * strength, dy = (at(x, y + 1) - at(x, y - 1)) * strength;
    const nx = -dx, ny = dy, nz = 1, l = Math.hypot(nx, ny, nz), i = (y * W + x) * 4;
    o[i] = (nx / l * 0.5 + 0.5) * 255; o[i + 1] = (ny / l * 0.5 + 0.5) * 255; o[i + 2] = (nz / l * 0.5 + 0.5) * 255; o[i + 3] = 255;
  }
  const c = canvas(W, H); c.getContext('2d').putImageData(out, 0, 0); return c;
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

// Lime plaster (the pavilion): near-white with a faint warm cast, broad trowelled patches, repairs a shade greyer or
// creamier, fine pits, hairline cracks. Same layout as the kahgel above, its own palette. Spans KAH_M metres.
export function plasterTextures(S = 512, seed = 431) {
  const r = rng(seed), nA = noise2(seed + 1, 16), nB = noise2(seed + 2, 64), nC = noise2(seed + 3, 128), nD = noise2(seed + 4, 8);
  const px = new Uint8Array(S * S * 4), h = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S;
    const broad = fbm(nA, u * 16, v * 16, 4), mid = fbm(nB, u * 64, v * 64, 3), fine = fbm(nC, u * 128, v * 128, 2), patch = fbm(nD, u * 8, v * 8, 3);
    const tr = Math.sin((u * 7 + broad * 2.0) * 6.283 + v * 3) * 0.5 + 0.5;
    let L = 0.9 + (broad - 0.5) * 0.08 + (mid - 0.5) * 0.05 + (fine - 0.5) * 0.04;
    const rep = patch > 0.62 ? Math.min(1, (patch - 0.62) * 8) : 0;
    let R = 0.93 * L, G = 0.905 * L, B = 0.85 * L;
    R -= rep * 0.03; G -= rep * 0.025; B -= rep * 0.01;
    const pit = fine < 0.26 ? (0.26 - fine) * 2.2 : 0;
    R *= 1 - pit * 0.3; G *= 1 - pit * 0.3; B *= 1 - pit * 0.3;
    const k = y * S + x, i = k * 4;
    px[i] = Math.min(255, R * 255); px[i + 1] = Math.min(255, G * 255); px[i + 2] = Math.min(255, B * 255); px[i + 3] = 255;
    h[k] = tr * 0.15 + (mid - 0.5) * 0.4 + (fine - 0.5) * 0.25 - pit * 0.5 + rep * 0.08;
  }
  for (let k = 0; k < 7; k++) {
    let x = r() * S, y = r() * S, a = r() * 6.28;
    for (let t = 0; t < 50 + r() * 100; t++) {
      a += (r() - 0.5) * 0.7; x += Math.cos(a); y += Math.sin(a);
      const j = (Math.floor(y + S) % S) * S + (Math.floor(x + S) % S);
      px[j * 4] *= 0.8; px[j * 4 + 1] *= 0.8; px[j * 4 + 2] *= 0.8; h[j] -= 0.7;
    }
  }
  return { map: dataTex(px, S, S, true), normalMap: dataTex(normalTex(h, S, 1.0), S) };
}

// The terrace walls: split field stones, angular, 12-40 cm, fitted close with sunk mortar joints (r03, r18, r22, r54):
// buff, ochre, pinkish brown and grey, each face flat with broken edges. A cell pattern (nearest and second nearest of
// jittered, uneven seeds) gives the stones and their joints. RUB_M metres square.
export const RUB_M = 2.6;
export const rubbleTextures = readyAhead(rubbleTexturesSteps);
export function* rubbleTexturesSteps(S = 768, seed = 501) {
  const N = 14; const r = rng(seed); yield; const px = new Uint8Array(S * S * 4); const h = new Float32Array(S * S); yield;
  const nB = noise2(seed + 2, 64); yield; const nC = noise2(seed + 3, 16); yield; const seeds = []; yield;
  const cols = [[150, 118, 86], [166, 134, 98], [138, 110, 88], [152, 128, 108], [176, 148, 114], [128, 104, 86], [146, 134, 120], [160, 120, 92], [120, 98, 80]]; yield;
  for (let j = 0; j < N; j++) { for (let i = 0; i < N; i++) {
    const c = cols[Math.floor(r() * cols.length)], L = 0.94 + r() * 0.24;
    seeds.push({ x: (i + (j % 2) * 0.5 + 0.12 + r() * 0.76) / N, y: (j + 0.12 + r() * 0.76) / N, w: 0.75 + r() * 0.6, c: c.map((v, i) => (v * 0.62 + [158, 130, 101][i] * 0.38) * L * 1.12), a: r() * 6.28, t: r() * 0.35 });
  } yield; } yield;
  for (let y = 0; y < S; y++) { for (let x = 0; x < S; x++) {
    const u0 = x / S, v0 = y / S, wob = fbm(nC, u0 * 16, v0 * 16, 3) - 0.5, wob2 = fbm(nC, u0 * 16 + 5, v0 * 16 + 9, 3) - 0.5;
    const u = u0 + wob * 0.035, v = v0 + wob2 * 0.035, ci = Math.floor(u * N), cj = Math.floor(v * N);
    let d1 = 9, d2 = 9, b = null, bx = 0, by = 0;
    for (let q = -1; q <= 1; q++) for (let p = -2; p <= 1; p++) {
      const s = seeds[((cj + q + N) % N) * N + ((ci + p + N) % N)];
      let dx = u - s.x, dy = v - s.y; dx -= Math.round(dx); dy -= Math.round(dy);
      const d = Math.hypot(dx, dy * 1.35) * N / s.w;
      if (d < d1) { d2 = d1; d1 = d; b = s; bx = dx; by = dy; } else if (d < d2) d2 = d;
    }
    const e = d2 - d1, m = Math.min(1, Math.max(0, (e - 0.045) / 0.08)), edge = Math.min(1, Math.max(0, (e - 0.045) / 0.4));
    const fine = fbm(nB, u0 * 64, v0 * 64, 3), k = (y * S + x) * 4, face = (Math.cos(b.a) * bx + Math.sin(b.a) * by) * N * b.t;
    const L = (0.9 + 0.5 * fine) * (0.9 + 0.12 * edge) * (1 + face * 0.4), ml = 0.62 + 0.3 * fine;
    for (let c = 0; c < 3; c++) px[k + c] = Math.min(255, b.c[c] * L * 1.06 * m + [178, 152, 122][c] * ml * (1 - m));
    px[k + 3] = 255; h[y * S + x] = m * (0.55 + 0.45 * Math.sqrt(edge)) + face * m * 0.8 + (fine - 0.5) * 0.22;
  } yield; } yield;
  return { map: dataTex(px, S, S, true), normalMap: dataTex(normalTex(h, S, 2.0), S) };
}

// Brick on edge (the steps' risers and treads, and, wet and dark, the walls behind the cascades): narrow buff bricks,
// 6-7 cm wide and 20 cm long, side by side. BRK_M metres square.
export const BRK_M = 1.6;
export function brickTreadTextures(S = 512, seed = 611) {
  const r = rng(seed), rows = 8, nx = 22, px = new Uint8Array(S * S * 4), h = new Float32Array(S * S), nB = noise2(seed + 1, 64);
  const tone = Array.from({ length: rows * nx }, () => [0.8 + r() * 0.32, r()]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const j = Math.floor(y / S * rows), fy = y / S * rows - j, uu = x / S * nx + (j % 2) * 0.5, i = Math.floor(uu) % nx, fx = uu - Math.floor(uu);
    const d = Math.min(Math.min(fx, 1 - fx) * 7, Math.min(fy, 1 - fy) * 20), m = Math.min(1, Math.max(0, d - 0.35) / 0.6), t = tone[j * nx + i];
    const n = fbm(nB, x / S * 64, y / S * 64, 3), L = t[0] * (0.78 + 0.4 * n), k = (y * S + x) * 4;
    const c = t[1] < 0.2 ? [216, 178, 146] : [226, 200, 168];
    for (let q = 0; q < 3; q++) px[k + q] = Math.min(255, c[q] * L * m + [178, 156, 130][q] * (0.8 + 0.3 * n) * (1 - m));
    px[k + 3] = 255; h[y * S + x] = m * 0.8 + (n - 0.5) * 0.3;
  }
  return { map: dataTex(px, S, S, true), normalMap: dataTex(normalTex(h, S, 2.0), S) };
}

// A clipped hedge's face: small leaves edge to edge over dark gaps, lighter shoot tips (r03, r54). HDG_M metres square.
export const HDG_M = 1.4;
export function hedgeTexture(S = 512, seed = 71) {
  const c = canvas(S), g = c.getContext('2d'), r = rng(seed);
  g.fillStyle = '#18240e'; g.fillRect(0, 0, S, S);
  for (let k = 0; k < 7000; k++) {
    const x = r() * S, y = r() * S, L = 0.45 + 0.75 * (k / 7000) * (0.6 + 0.6 * r()), yel = r() * 0.25;
    g.fillStyle = `rgb(${Math.round((66 + 60 * yel) * L)},${Math.round(104 * L)},${Math.round(38 * L)})`;
    const len = 5 + r() * 5, a = r() * 6.28;
    for (const [ox, oy] of [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S]]) {
      if (x + ox < -12 || x + ox > S + 12 || y + oy < -12 || y + oy > S + 12) continue;
      g.beginPath(); g.ellipse(x + ox, y + oy, len, len * 0.5, a, 0, 6.28); g.fill();
    }
  }
  return ctex(c, true);
}

// Garden soil under the trees: dusty buff earth, darker where watered, a thin cover of grass and weeds in patches,
// fallen leaves and twigs (the beds along the axis, r01, r02). SOIL_M metres square.
export const SOIL_M = 8;
export function soilTexture(seed = 88) {
  const S = 1024, c = canvas(S), g = c.getContext('2d'), r = rng(seed);
  g.fillStyle = '#86704f'; g.fillRect(0, 0, S, S);
  for (let k = 0; k < 1600; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '98,80,56' : '160,138,104'},${0.06 + r() * 0.14})`; g.beginPath(); g.ellipse(r() * S, r() * S, 4 + r() * 40, 3 + r() * 22, r() * 3, 0, 6.28); g.fill(); }
  for (let k = 0; k < 16000; k++) {
    const x = r() * S, y = r() * S, patch = Math.sin(x * 0.012) * Math.cos(y * 0.015) + Math.sin(x * 0.031 + y * 0.022) * 0.7;
    if (patch < 0.0 && r() < 0.8) continue;
    const L = 0.55 + r() * 0.6; g.strokeStyle = `rgba(${Math.round(78 * L)},${Math.round(108 * L)},${Math.round(44 * L)},.9)`; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 5, y - 3 - r() * 7); g.stroke();
  }
  for (let k = 0; k < 2400; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '128,100,58' : '96,74,46'},.55)`; const x = r() * S, y = r() * S; g.beginPath(); g.ellipse(x, y, 2 + r() * 4, 1.5 + r() * 2, r() * 3, 0, 6.28); g.fill(); }
  const t = ctex(c, true); return t;
}

// A flower sprite sheet (3 x 2 cells): red geraniums, small white daisies, yellow and orange marigolds; purple and yellow
// pansies, plain green leaves, pink and cream roses. Leaves low and all through, blossoms on top.
export function flowerTexture(seed = 61) {
  const H = 256, c = canvas(H * 3, H * 2), g = c.getContext('2d'), r = rng(seed);
  const K = [[16, 13, [[206, 34, 40], [190, 26, 44]]], [80, 6, [[248, 246, 238], [236, 236, 224]]], [44, 10, [[246, 190, 30], [236, 140, 24]]], [44, 9, [[84, 40, 130], [238, 200, 40], [150, 60, 150]]], [0, 0, [[0, 0, 0]]], [20, 13, [[226, 130, 140], [244, 226, 196], [180, 24, 50]]]];
  for (let cell = 0; cell < 6; cell++) {
    const ox = (cell % 3) * H, oy = Math.floor(cell / 3) * H, [n, rad, cols] = K[cell];
    g.save(); g.beginPath(); g.rect(ox + 2, oy + 2, H - 4, H - 4); g.clip();
    for (let k = 0; k < 12; k++) { g.strokeStyle = 'rgb(58,74,30)'; g.lineWidth = 2; g.beginPath(); g.moveTo(ox + H * (0.35 + r() * 0.3), oy + H); g.lineTo(ox + H * (0.1 + r() * 0.8), oy + H * (0.15 + r() * 0.4)); g.stroke(); }
    for (let k = 0; k < 230; k++) {
      const u = r(), x = ox + H * (0.08 + u * 0.84), dome = 0.12 + 0.55 * Math.pow(Math.abs(u - 0.5) * 2, 2), y = oy + H * (dome + r() * (1 - dome)), L = 0.55 + 0.6 * (1 - (y - oy) / H) + r() * 0.25;
      g.fillStyle = `rgb(${Math.round((66 + r() * 26) * L)},${Math.round((104 + r() * 22) * L)},${Math.round(44 * L)})`; g.beginPath(); g.ellipse(x, y, 6 + r() * 7, 3.5 + r() * 4, r() * 3, 0, 6.28); g.fill();
    }
    for (let k = 0; k < n; k++) {
      const u = r(), x = ox + H * (0.1 + u * 0.8), y = oy + H * (0.1 + 0.45 * Math.pow(Math.abs(u - 0.5) * 2, 2) + r() * 0.45), b = cols[Math.floor(r() * cols.length)], L = 0.78 + r() * 0.24;
      g.fillStyle = `rgb(${Math.round(b[0] * L)},${Math.round(b[1] * L)},${Math.round(b[2] * L)})`;
      for (let p = 0; p < 6; p++) { const a = p / 6 * 6.28 + r(); g.beginPath(); g.arc(x + Math.cos(a) * rad * 0.5, y + Math.sin(a) * rad * 0.5, rad * 0.55, 0, 6.28); g.fill(); }
      g.fillStyle = 'rgba(60,30,20,.35)'; g.beginPath(); g.arc(x, y, rad * 0.3, 0, 6.28); g.fill();
    }
    g.restore();
  }
  return ctex(c, true, false);
}
