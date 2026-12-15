// Canvas- and data-made textures for Dowlatabad: the buff kahgel (mud-and-straw plaster) of the pavilion and the
// windcatcher, the pale stone paving of the walks, a tiling noise sheet for broad weathering, the brick lattice of the
// balustrades and the orsi: the great sash window of the hashti, a wooden star lattice filled with coloured glass.
// Nothing is loaded from files. DataTextures: albedo (sRGB) + normal; canvases where drawing is easier.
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

// The balustrade lattice of the upper recesses: kahgel-covered brick in a grid of small crosses and diamonds
// (as in the photos: a fine pale lattice with dark holes). Alpha in the canvas; repeats every 0.6 m across.
export function latticeTexture() {
  const S = 128, c = canvas(S), g = c.getContext('2d');
  g.fillStyle = '#c5a47e'; g.fillRect(0, 0, S, S);
  g.globalCompositeOperation = 'destination-out';
  // two rows of openings per tile: a cross and a diamond, staggered
  for (const [cx, cy, k] of [[32, 32, 0], [96, 32, 1], [0, 96, 1], [64, 96, 0], [128, 96, 1]]) {
    g.beginPath();
    if (k === 0) { const a = 9, b = 22; g.rect(cx - a, cy - b, 2 * a, 2 * b); g.rect(cx - b, cy - a, 2 * b, 2 * a); }
    else { g.moveTo(cx, cy - 20); g.lineTo(cx + 20, cy); g.lineTo(cx, cy + 20); g.lineTo(cx - 20, cy); g.closePath(); }
    g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  const t = ctex(c, true); return t;
}

// The orsi: the hashti's tall sash window in the big pointed arch, W x H metres (the arch's width and apex height).
// Upper part: a fan and star lattice of thin dark wood holding coloured glass (red, cobalt, amber, green, clear);
// a transom; lower part: three tall sashes, each a grid of lattice with coloured panes above a wooden panel.
// Returns the colour map, a glow map (where light passes: the panes), and the outline (for the arch's shape).
export function orsiTextures(W, H, spring, archPts) {
  const PX = 160, CW = Math.round(W * PX / 2) * 2, CH = Math.round(H * PX);
  const ca = canvas(CW, CH), cg = canvas(CW, CH), a = ca.getContext('2d'), g = cg.getContext('2d'), r = rng(717);
  const X = (x) => (x + W / 2) * PX, Y = (y) => (H - y) * PX;
  const glass = ['#2a1210', '#12131f', '#2e2212', '#121a14', '#262624', '#2c1612', '#141a26', '#302812'];
  const glow = ['#ff4a3a', '#4a7aff', '#ffc040', '#58d070', '#fff4dc', '#ff7040', '#5aa0ff', '#ffe070'];
  const pts = archPts(-W / 2, W / 2, 0, spring);
  const path = (ctx) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)))); ctx.closePath(); };
  // dark wood ground everywhere (the frame), nothing glows
  a.fillStyle = '#3a2416'; a.fillRect(0, 0, CW, CH); g.fillStyle = '#000'; g.fillRect(0, 0, CW, CH);
  const TR = 3.55;   // the transom: top of the lower sashes
  const pane = (poly, k) => {
    for (const [ctx, colr] of [[a, glass[k]], [g, glow[k]]]) { ctx.fillStyle = colr; ctx.beginPath(); poly.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)))); ctx.closePath(); ctx.fill(); }
  };
  // ---- upper lattice: clip to the arch above the transom; a fan radiating from the middle of the transom, in rings
  // of wedge panes (more wedges in each outer ring), each pane inset in its wooden frame; a small star in each wedge
  a.save(); g.save(); path(a); path(g); a.clip(); g.clip();
  const cx0 = 0, cy0 = TR + 0.12, ringW = 0.38, mull = 0.035;
  for (let j = 0, r0 = 0.32; r0 < H; j++, r0 += ringW) {
    const r1 = r0 + ringW, n = 6 + j * 4;
    for (let i = 0; i < n; i++) {
      const t0 = Math.PI * i / n, t1 = Math.PI * (i + 1) / n, poly = [];
      const ra = r0 + mull, rb = r1 - mull, ta = t0 + mull / r0, tb = t1 - mull / r0;
      for (let k = 0; k <= 4; k++) { const t = ta + (tb - ta) * k / 4; poly.push([cx0 + Math.cos(t) * ra, cy0 + Math.sin(t) * ra]); }
      for (let k = 4; k >= 0; k--) { const t = ta + (tb - ta) * k / 4; poly.push([cx0 + Math.cos(t) * rb, cy0 + Math.sin(t) * rb]); }
      const k = (i + j) % 3 === 0 ? [0, 2][Math.floor(r() * 2)] : (i + j) % 3 === 1 ? [1, 6][Math.floor(r() * 2)] : [4, 3, 7][Math.floor(r() * 3)];
      pane(poly, k);
    }
  }
  // the hub: a half-sun of amber
  { const hub = []; for (let k = 0; k <= 12; k++) { const t = Math.PI * k / 12; hub.push([Math.cos(t) * 0.28, cy0 + Math.sin(t) * 0.28]); } pane(hub, 2); }
  a.restore(); g.restore();
  // the arch's moulded wooden frame and the transom
  a.lineJoin = 'round'; a.strokeStyle = '#2a170c'; a.lineWidth = 0.16 * PX; path(a); a.stroke();
  a.fillStyle = '#4a2c18'; a.fillRect(0, Y(TR + 0.12), CW, 0.14 * PX);
  // ---- lower: three sashes, each: a glazed lattice grid above a carved panel
  const sw = W / 3;
  for (let i = 0; i < 3; i++) {
    const x0 = -W / 2 + i * sw + 0.08, x1 = x0 + sw - 0.16;
    a.fillStyle = '#4a2c18'; a.fillRect(X(x0) - 4, Y(TR), (x1 - x0) * PX + 8, TR * PX);
    // glazed grid 1.35 m to TR - 0.1
    const gy0 = 1.35, gy1 = TR - 0.1, nx = 4, ny = 7, cw = (x1 - x0 - 0.12) / nx, chh = (gy1 - gy0) / ny;
    for (let yy = 0; yy < ny; yy++) for (let xx = 0; xx < nx; xx++) {
      const px0 = x0 + 0.06 + xx * cw + 0.025, py0 = gy0 + yy * chh + 0.025, w2 = cw - 0.05, h2 = chh - 0.05;
      const k = (xx + yy) % 2 ? [0, 2, 4][Math.floor(r() * 3)] : [1, 3, 6][Math.floor(r() * 3)];
      pane([[px0, py0], [px0 + w2, py0], [px0 + w2, py0 + h2], [px0, py0 + h2]], k);
      // a small diamond of wood in each pane
      a.fillStyle = '#3a2416'; a.beginPath(); a.moveTo(X(px0 + w2 / 2), Y(py0 + h2 * 0.2)); a.lineTo(X(px0 + w2 * 0.8), Y(py0 + h2 / 2)); a.lineTo(X(px0 + w2 / 2), Y(py0 + h2 * 0.8)); a.lineTo(X(px0 + w2 * 0.2), Y(py0 + h2 / 2)); a.fill();
      g.fillStyle = '#000'; g.beginPath(); g.moveTo(X(px0 + w2 / 2), Y(py0 + h2 * 0.2)); g.lineTo(X(px0 + w2 * 0.8), Y(py0 + h2 / 2)); g.lineTo(X(px0 + w2 / 2), Y(py0 + h2 * 0.8)); g.lineTo(X(px0 + w2 * 0.2), Y(py0 + h2 / 2)); g.fill();
    }
    // the carved wooden panel below, framed
    a.fillStyle = '#5a3820'; a.fillRect(X(x0 + 0.1), Y(1.25), (x1 - x0 - 0.2) * PX, 1.0 * PX);
    a.strokeStyle = '#2e1b0e'; a.lineWidth = 3; a.strokeRect(X(x0 + 0.18), Y(1.17), (x1 - x0 - 0.36) * PX, 0.84 * PX);
    for (let k = 0; k < 6; k++) { a.fillStyle = `rgba(30,18,8,${0.15 + r() * 0.1})`; a.fillRect(X(x0 + 0.2) + r() * (x1 - x0 - 0.4) * PX, Y(1.15), 2, 0.8 * PX); }
    a.strokeStyle = '#24140a'; a.lineWidth = 5; a.strokeRect(X(x0), Y(TR), (x1 - x0) * PX, TR * PX);
  }
  // weathering: the wood greyed and dusty low down; fine grain streaks
  for (let k = 0; k < 600; k++) { a.fillStyle = `rgba(${r() < 0.5 ? '190,160,120' : '20,12,6'},${0.03 + r() * 0.05})`; a.fillRect(r() * CW, r() * CH, 1 + r() * 2, 6 + r() * 40); }
  return { map: ctex(ca, true, false), glow: ctex(cg, true, false) };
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
