// Canvas- and data-made textures for Shazdeh Garden (the helpers adapted from the Dowlatabad scene): lime plaster of
// the pavilion, the pale paving of the walks, the river-cobble terrace walls, stone copings, garden soil, a tiling noise
// sheet for broad weathering. Nothing is loaded from files. DataTextures: albedo (sRGB) + normal; canvases where drawing
// is easier.
import {
  DataTexture, CanvasTexture, RepeatWrapping, ClampToEdgeWrapping, LinearMipmapLinearFilter, LinearFilter, RGBAFormat, UnsignedByteType,
  NoColorSpace, SRGBColorSpace,
} from 'three';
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

// Kahgel: the texture spans KAH_M metres. A warm buff ground, broad trowelled patches (some newer, a shade pinker or
// paler, from repairs), chopped straw showing as short gold and dark flecks, fine pits, a few hairline cracks.
export const KAH_M = 3.0;
export function kahgelTextures(S = 512, seed = 401) {
  const r = rng(seed), nA = noise2(seed + 1, 16), nB = noise2(seed + 2, 64), nC = noise2(seed + 3, 128), nD = noise2(seed + 4, 8);
  const px = new Uint8Array(S * S * 4), h = new Float32Array(S * S), col = new Float32Array(S * S * 3);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S;
    const broad = fbm(nA, u * 16, v * 16, 4), mid = fbm(nB, u * 64, v * 64, 3), fine = fbm(nC, u * 128, v * 128, 2), patch = fbm(nD, u * 8, v * 8, 3);
    // trowel strokes: soft sweeping ridges
    const tr = Math.sin((u * 9 + broad * 2.2) * 6.283 + v * 4) * 0.5 + 0.5;
    let L = 0.93 + (broad - 0.5) * 0.16 + (mid - 0.5) * 0.08 + (fine - 0.5) * 0.06;
    const rep = patch > 0.6 ? Math.min(1, (patch - 0.6) * 8) : 0;   // repaired patches: a touch pinker and smoother
    let R = 0.80 * L, G = 0.645 * L, B = 0.475 * L;
    R += rep * 0.025; G -= rep * 0.006; B -= rep * 0.012;
    const pit = fine < 0.28 ? (0.28 - fine) * 2.5 : 0;
    R *= 1 - pit * 0.25; G *= 1 - pit * 0.27; B *= 1 - pit * 0.3;
    const k = y * S + x; col[k * 3] = R; col[k * 3 + 1] = G; col[k * 3 + 2] = B;
    h[k] = tr * 0.25 + (mid - 0.5) * 0.6 + (fine - 0.5) * 0.35 - pit * 0.6 + rep * 0.1;
  }
  // straw: short flecks, gold (catching light) or brown (in shadow), a little raised
  for (let k = 0; k < S * S / 90; k++) {
    const x0 = r() * S, y0 = r() * S, a = r() * Math.PI, len = 3 + r() * 9, gold = r() < 0.6;
    for (let t = 0; t < len; t++) {
      const x = Math.floor(x0 + Math.cos(a) * t + S) % S, y = Math.floor(y0 + Math.sin(a) * t + S) % S, i = y * S + x;
      if (gold) { col[i * 3] = col[i * 3] * 0.6 + 0.88 * 0.4; col[i * 3 + 1] = col[i * 3 + 1] * 0.6 + 0.76 * 0.4; col[i * 3 + 2] = col[i * 3 + 2] * 0.6 + 0.5 * 0.4; }
      else { col[i * 3] *= 0.8; col[i * 3 + 1] *= 0.78; col[i * 3 + 2] *= 0.75; }
      h[i] += 0.25;
    }
  }
  // hairline cracks: wandering, branching once or twice
  for (let k = 0; k < 9; k++) {
    let x = r() * S, y = r() * S, a = r() * 6.28;
    for (let t = 0; t < 60 + r() * 120; t++) {
      a += (r() - 0.5) * 0.7; x += Math.cos(a); y += Math.sin(a);
      const i = (Math.floor(y + S) % S) * S + (Math.floor(x + S) % S);
      col[i * 3] *= 0.72; col[i * 3 + 1] *= 0.7; col[i * 3 + 2] *= 0.68; h[i] -= 0.8;
    }
  }
  for (let i = 0; i < S * S; i++) {
    px[i * 4] = Math.min(255, col[i * 3] * 255); px[i * 4 + 1] = Math.min(255, col[i * 3 + 1] * 255); px[i * 4 + 2] = Math.min(255, col[i * 3 + 2] * 255); px[i * 4 + 3] = 255;
  }
  return { map: dataTex(px, S, S, true), normalMap: dataTex(normalTex(h, S, 1.2), S) };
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

// Paving: big pale slabs of warm grey-buff stone laid in courses across the walk (0.6 m rows, 0.6-1.2 m long),
// each its own shade, worn smooth, dusty joints, a few cracks, chips and darker damp patches. Spans PAVE_M metres.
export const PAVE_M = 6;
export function pavingTextures(seed = 77) {
  const S = 1024, M = PAVE_M, P = S / M, r = rng(seed), R = (a, b) => a + r() * (b - a);
  const ca = canvas(S), cd = canvas(S), a = ca.getContext('2d'), d = cd.getContext('2d');
  a.fillStyle = '#8f877a'; a.fillRect(0, 0, S, S); d.fillStyle = 'rgb(0,210,40)'; d.fillRect(0, 0, S, S);
  const rowH = 0.6;
  for (let j = 0; j < M / rowH; j++) {
    let x = -R(0, 0.9); const y = j * rowH;
    while (x < M) {
      const w = [0.6, 0.9, 1.2][Math.floor(r() * 3)], L = R(176, 204), t = R(-5, 5);
      const draw = (xx) => {
        a.fillStyle = `rgb(${L + 8 + t},${L + t * 0.6},${L - 12})`; a.fillRect(xx * P + 1.5, y * P + 1.5, w * P - 3, rowH * P - 3);
        d.fillStyle = `rgb(0,${Math.round(R(170, 215))},${Math.round(R(150, 175))})`; d.fillRect(xx * P + 1.5, y * P + 1.5, w * P - 3, rowH * P - 3);
      };
      draw(x); if (x + w > M) draw(x - M);
      for (let k = 0; k < 40; k++) { a.fillStyle = `rgba(${r() < 0.5 ? '120,110,95' : '240,232,215'},${R(0.03, 0.09)})`; a.beginPath(); a.arc((x + R(0, w)) * P, (y + R(0, rowH)) * P, R(3, 22), 0, 6.28); a.fill(); }
      if (r() < 0.12) { a.strokeStyle = 'rgba(95,85,72,.5)'; a.lineWidth = 1.2; a.beginPath(); let cx = (x + R(0, w)) * P, cy = y * P; a.moveTo(cx, cy); for (let k = 0; k < 6; k++) { cx += R(-12, 12); cy += rowH * P / 6; a.lineTo(cx, cy); } a.stroke(); }
      x += w;
    }
  }
  for (let k = 0; k < 260; k++) { a.fillStyle = `rgba(110,98,80,${R(0.02, 0.06)})`; a.beginPath(); a.ellipse(R(0, S), R(0, S), R(10, 80), R(6, 40), R(0, 3), 0, 6.28); a.fill(); }
  const map = ctex(ca, true), rough = ctex(cd, false), nrm = ctex(normalCanvas(cd, 2.0), false);
  for (const t of [map, rough, nrm]) t.repeat.set(1 / M, 1 / M);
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

// The terrace walls: river cobbles, rounded and flattish, 8-25 cm, set in a pale lime mortar that stands almost flush
// with them (r01, r20): browns, ochres, grey and a few dark or reddish stones, each with its own sheen and a shadowed
// lower rim. COB_M metres square; the B channel of the data canvas holds the height (for the normal map), G the roughness.
export const COB_M = 2.0;
export function cobbleTextures(seed = 501) {
  const S = 1024, P = S / COB_M, r = rng(seed), R = (a, b) => a + r() * (b - a);
  const ca = canvas(S), cd = canvas(S), a = ca.getContext('2d'), d = cd.getContext('2d');
  a.fillStyle = '#bcaa8c'; a.fillRect(0, 0, S, S);
  d.fillStyle = 'rgb(0,235,60)'; d.fillRect(0, 0, S, S);
  // mortar: blotchy, sandy
  for (let k = 0; k < 2500; k++) { a.fillStyle = `rgba(${r() < 0.5 ? '150,136,112' : '222,212,192'},${R(0.05, 0.18)})`; a.fillRect(R(0, S), R(0, S), R(1, 4), R(1, 4)); }
  const cols = [[138, 112, 86], [122, 104, 88], [160, 132, 98], [142, 136, 126], [104, 92, 80], [170, 150, 118], [118, 86, 66], [150, 140, 128], [92, 80, 72], [176, 160, 136]];
  // one stone: shaded ellipse, speckles, and its height in the bump canvas (wrapped at the edges)
  const stone = (cx, cy, w, hh, rot) => {
    const c = cols[Math.floor(r() * cols.length)], L = R(1.0, 1.25);
    for (const [ox, oy] of [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S]]) {
      const X = cx + ox, Y = cy + oy;
      if (X < -w || X > S + w || Y < -hh || Y > S + hh) continue;
      a.save(); a.translate(X, Y); a.rotate(rot);
      const gr = a.createRadialGradient(-w * 0.12, -hh * 0.2, 1, 0, 0, Math.max(w, hh) * 0.6);
      gr.addColorStop(0, `rgb(${Math.min(255, c[0] * L * 1.15)},${Math.min(255, c[1] * L * 1.15)},${Math.min(255, c[2] * L * 1.15)})`);
      gr.addColorStop(1, `rgb(${c[0] * L * 0.84},${c[1] * L * 0.84},${c[2] * L * 0.84})`);
      a.fillStyle = gr; a.beginPath(); a.ellipse(0, 0, w / 2, hh / 2, 0, 0, 6.283); a.fill();
      for (let q = 0; q < 10; q++) { a.fillStyle = `rgba(${r() < 0.5 ? '40,32,26' : '235,225,205'},${R(0.08, 0.2)})`; a.fillRect(R(-w / 2.5, w / 2.5), R(-hh / 2.5, hh / 2.5), 2, 2); }
      const hg = d.createRadialGradient(0, 0, 1, 0, 0, Math.max(w, hh) * 0.55);
      hg.addColorStop(0, `rgb(0,${Math.round(R(120, 170))},255)`); hg.addColorStop(1, 'rgb(0,200,110)');
      d.save(); d.translate(X, Y); d.rotate(rot); d.fillStyle = hg; d.beginPath(); d.ellipse(0, 0, w / 2, hh / 2, 0, 0, 6.283); d.fill(); d.restore();
      a.restore();
    }
  };
  // small pebbles first: they show in the gaps between the big stones (the walls are rubble, not neat courses, r01, r35)
  for (let k = 0; k < 900; k++) { const w = R(0.03, 0.08) * P; stone(R(0, S), R(0, S), w, w * R(0.6, 1.0), R(-1.5, 1.5)); }
  // then the big field stones, in rough courses of uneven height, some on edge, some big and round
  for (let y = -40; y < S + 40; y += R(48, 100)) {
    for (let x = -40 + R(0, 30); x < S + 40;) {
      const big = r() < 0.12, w = (big ? R(0.2, 0.32) : R(0.06, 0.22)) * P, hh = (big ? R(0.14, 0.22) : R(0.05, 0.15)) * P;
      stone(x + w / 2, y + R(-16, 16), w, hh, R(-0.5, 0.5));
      x += w + R(2, 18);
    }
  }
  // lime bloom and dark wet streaks running down from the coping
  for (let k = 0; k < 60; k++) { const x = R(0, S); a.fillStyle = `rgba(${r() < 0.6 ? '60,52,44' : '230,226,214'},${R(0.03, 0.08)})`; a.fillRect(x, 0, R(6, 30), R(60, S)); }
  const map = ctex(ca, true), rough = ctex(cd, false), nrm = ctex(normalCanvas(cd, 3.0), false);
  return { map, roughnessMap: rough, normalMap: nrm };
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

// A flower sprite sheet (2 x 2 cells): a clump of geranium-like heads, a mass of small white flowers (r02), marigolds,
// petunias, each in its own colour over dark leaves; the instance colour only varies the shade. Alpha for the gaps.
export function flowerTexture(seed = 61) {
  const S = 512, c = canvas(S), g = c.getContext('2d'), r = rng(seed), H = S / 2;
  for (let cell = 0; cell < 4; cell++) {
    const ox = (cell % 2) * H, oy = Math.floor(cell / 2) * H;
    // leaves: dark green rounded blobs, low
    for (let k = 0; k < 70; k++) { const x = ox + 20 + r() * (H - 40), y = oy + H * 0.45 + r() * H * 0.5; g.fillStyle = `rgb(${40 + r() * 30},${70 + r() * 40},${30 + r() * 20})`; g.beginPath(); g.ellipse(x, y, 8 + r() * 10, 6 + r() * 7, r() * 3, 0, 6.28); g.fill(); }
    const n = [14, 60, 26, 30][cell], rad = [16, 6, 11, 10][cell];
    for (let k = 0; k < n; k++) {
      const x = ox + 25 + r() * (H - 50), y = oy + 20 + r() * H * 0.7, L = 0.8 + r() * 0.2;
      const base = [[214, 40, 48], [246, 244, 236], [236, 140, 30], [200, 70, 150]][cell];
      g.fillStyle = `rgb(${Math.round(base[0] * L)},${Math.round(base[1] * L)},${Math.round(base[2] * L)})`;
      for (let p = 0; p < 6; p++) { const a = p / 6 * 6.28 + r(); g.beginPath(); g.arc(x + Math.cos(a) * rad * 0.5, y + Math.sin(a) * rad * 0.5, rad * 0.55, 0, 6.28); g.fill(); }
      g.fillStyle = 'rgba(80,60,20,.5)'; g.beginPath(); g.arc(x, y, rad * 0.22, 0, 6.28); g.fill();
    }
  }
  const t = ctex(c, true, false); return t;
}
