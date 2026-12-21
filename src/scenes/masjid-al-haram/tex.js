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
export function marbleTextures(S = 1024) {
  const r = rng(4411), nA = noise2(41, 16), nC = noise2(43, 128), nW = noise2(44, 32), nB = noise2(45, 8);
  const px = new Uint8Array(S * S * 4), h = new Float32Array(S * S);
  const rows = 8, cols = 4, rh = S / rows, cw = S / cols;   // slabs 1.2 m x 0.6 m
  const tint = Array.from({ length: rows * (cols + 1) }, () => ({ v: 0.93 + r() * 0.07, w: r() * 0.03 - 0.015, ang: r() * Math.PI, o: r() * 40, vk: 0.4 + r() * 0.8 }));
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
  }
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

// --- the kiswa ---------------------------------------------------------------------------------------------------
// One canvas per face: W metres wide (along the face), H = KAABA.h tall, PX pixels a metre. Colour canvas (sRGB) and
// a data canvas: R = gold mask (metal), G = roughness, B = sheen pattern. y = 0 at the bottom of the canvas = floor.
const PX = 96;
function strokeScript(g, x0, y0, w, h, seed, dense = 1) {
  // ornament, not writing: a scrolling vine (arabesque) running along the band, curling into spirals with small
  // leaves, and a rosette now and then. The real bands carry Quranic text; this scene shows none (no text may be
  // invented or broken), so the gold work is drawn as plain ornament of the same density and rhythm.
  const r = rng(seed);
  g.save(); g.strokeStyle = g.fillStyle; g.beginPath(); g.rect(x0, y0, w, h); g.clip();
  g.lineCap = 'round'; g.lineJoin = 'round';
  const per = h * 1.15 / Math.max(0.6, dense), mid = y0 + h / 2, amp = h * 0.26;
  g.lineWidth = Math.max(1.5, h * 0.07);
  g.beginPath();
  for (let x = x0; x <= x0 + w; x += 2) { const y = mid + Math.sin((x - x0) / per * Math.PI * 2) * amp; x === x0 ? g.moveTo(x, y) : g.lineTo(x, y); }
  g.stroke();
  for (let x = x0 + per * 0.25, k = 0; x < x0 + w; x += per / 2, k++) {
    // a curl off each crest and trough, alternating up and down, with a leaf
    const up = k % 2 === 0, cy = mid + (up ? -amp : amp), sr = h * 0.17;
    g.lineWidth = Math.max(1.2, h * 0.05);
    g.beginPath(); g.arc(x + per * 0.12, cy + (up ? sr * 0.4 : -sr * 0.4), sr, up ? Math.PI : 0, up ? Math.PI * 2.6 : Math.PI * 1.6); g.stroke();
    g.beginPath(); g.ellipse(x - per * 0.1, cy + (up ? sr * 0.9 : -sr * 0.9), h * 0.06, h * 0.13, up ? -0.6 : 0.6, 0, Math.PI * 2); g.fill();
    if (r() < 0.18) { g.beginPath(); g.arc(x + per * 0.25, mid, h * 0.1, 0, Math.PI * 2); g.fill(); }
  }
  g.restore();
}
function goldFill(g, d, x, y, w, h) { g.fillRect(x, y, w, h); d.fillRect(x, y, w, h); }

export function kiswaFace(W, kind, seed) {
  const H = KAABA.h, cw = Math.round(W * PX), ch = Math.round(H * PX);
  const c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const e = document.createElement('canvas'); e.width = cw; e.height = ch;
  const g = c.getContext('2d'), d = e.getContext('2d');
  const Y = (m) => ch - m * PX, X = (m) => m * PX;   // metres (from the floor, from the face's left edge) to pixels
  // black silk with the woven rows: each row 0.98 m (the width of a kiswa piece), a zig-zag of panels in the weave
  g.fillStyle = '#0c0c0d'; g.fillRect(0, 0, cw, ch);
  d.fillStyle = 'rgb(0,150,0)'; d.fillRect(0, 0, cw, ch);
  const r = rng(seed);
  for (let yy = 0; yy < H; yy += 0.98) {
    for (let xx = -0.5; xx < W; xx += 1.4) {
      // tone-on-tone: a lozenge and a band of woven script, only the sheen differs
      d.fillStyle = 'rgba(0,135,170,0.35)';
      d.beginPath(); d.moveTo(X(xx), Y(yy + 0.49)); d.lineTo(X(xx + 0.7), Y(yy + 0.9)); d.lineTo(X(xx + 1.4), Y(yy + 0.49)); d.lineTo(X(xx + 0.7), Y(yy + 0.08)); d.closePath(); d.fill();
      d.fillStyle = 'rgba(0,120,140,0.4)'; d.strokeStyle = 'rgba(0,120,140,0.4)'; strokeScript(d, X(xx + 0.2), Y(yy + 0.72), X(1.0), 0.44 * PX, (seed * 31 + xx * 7 + yy * 13) | 0, 0.7);
      g.fillStyle = 'rgba(30,30,32,0.5)'; g.fillRect(X(xx + 0.68), Y(yy + 0.9), 2, 0.82 * PX);
    }
  }
  // the kiswa is sewn from pieces 0.98 m wide hanging from the roof: faint vertical seams
  for (let xx = 0.98; xx < W; xx += 0.98) { g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(X(xx) - 1, 0, 2, ch); d.fillStyle = 'rgba(0,200,0,0.5)'; d.fillRect(X(xx) - 1, 0, 2, ch); }
  // the belt (hizam): gold embroidered band, a thin raised border, four pieces a face with roundels between
  const gold = '#cfa64e', goldD = '#8a6a2a';
  const b0 = KAABA.beltY - KAABA.beltW / 2, b1 = KAABA.beltY + KAABA.beltW / 2;
  g.fillStyle = gold; g.fillRect(0, Y(b1), cw, KAABA.beltW * PX);
  d.fillStyle = 'rgb(255,75,0)'; d.fillRect(0, Y(b1), cw, KAABA.beltW * PX);
  // the embroidered band reads as gold: dense gold thread with the black silk showing only between the letters
  g.fillStyle = '#1c150c'; g.strokeStyle = '#1c150c';
  g.fillRect(0, Y(b1 - 0.06), cw, 0.025 * PX); g.fillRect(0, Y(b0 + 0.085), cw, 0.025 * PX);
  for (let k = 0; k < 4; k++) {
    const x0 = W * k / 4 + 0.2, x1 = W * (k + 1) / 4 - 0.2;
    g.globalAlpha = 0.75; strokeScript(g, X(x0), Y(b1 - 0.1), X(x1 - x0), (KAABA.beltW - 0.2) * PX, seed * 7 + k, 1.6); g.globalAlpha = 1;
    if (k) { const cx = X(W * k / 4); g.fillStyle = '#1c150c'; g.beginPath(); g.arc(cx, Y(KAABA.beltY), 0.3 * PX, 0, Math.PI * 2); g.fill(); g.fillStyle = gold; g.beginPath(); g.arc(cx, Y(KAABA.beltY), 0.24 * PX, 0, Math.PI * 2); g.fill(); g.fillStyle = '#1c150c'; }
  }
  // under the belt: a row of gold panels (about 1.1 x 0.55 m) with small roundels between them
  const py = KAABA.beltY - 1.25;
  const nP = kind === 'door' ? 2 : 3;
  const slots = kind === 'door' ? [0.53, 0.82] : [0.18, 0.5, 0.82];
  for (let k = 0; k < nP; k++) {
    const cx = W * slots[k];
    g.fillStyle = goldD; d.fillStyle = 'rgb(255,80,0)'; goldFill(g, d, X(cx - 0.6), Y(py + 0.3), 1.2 * PX, 0.6 * PX);
    g.fillStyle = gold; g.fillRect(X(cx - 0.55), Y(py + 0.25), 1.1 * PX, 0.5 * PX);
    g.fillStyle = '#1c150c'; g.strokeStyle = '#1c150c'; g.globalAlpha = 0.75;
    strokeScript(g, X(cx - 0.5), Y(py + 0.22), 1.0 * PX, 0.44 * PX, seed * 13 + k, 1.5); g.globalAlpha = 1;
  }
  for (let k = 0; k <= nP; k++) {
    const cx = kind === 'door' ? W * [0.395, 0.675, 0.96][k] : W * (k === 0 ? 0.04 : k === nP ? 0.96 : (slots[k - 1] + slots[k]) / 2);
    if (cx === undefined || Number.isNaN(cx)) continue;
    g.fillStyle = gold; d.fillStyle = 'rgb(255,80,0)';
    g.beginPath(); g.ellipse(X(cx), Y(py), 0.17 * PX, 0.24 * PX, 0, 0, Math.PI * 2); g.fill();
    d.beginPath(); d.ellipse(X(cx), Y(py), 0.17 * PX, 0.24 * PX, 0, 0, Math.PI * 2); d.fill();
  }
  // the door curtain: 3.5 m wide, from 1.6 m to the belt, black ground almost covered in gold: framed panels, an
  // arched head and rows of script; the gold door shows under its lower edge
  if (kind === 'door') {
    const zc = W / 2 - KAABA.doorZ,   // u runs from the east (Black Stone) corner on the left
      x0 = zc - KAABA.sitaraW / 2, y0 = 1.55, y1 = KAABA.beltY + 0.62;
    g.fillStyle = gold; d.fillStyle = 'rgb(255,85,0)'; goldFill(g, d, X(x0), Y(y1), KAABA.sitaraW * PX, (y1 - y0) * PX);
    g.fillStyle = '#0d0c0b'; d.fillStyle = 'rgb(0,140,0)';
    const inset = (a, b, c2, dd) => { g.fillRect(X(a), Y(dd), (c2 - a) * PX, (dd - b) * PX); d.fillRect(X(a), Y(dd), (c2 - a) * PX, (dd - b) * PX); };
    // stacked panels of script
    const rowsY = [[y0 + 0.12, y0 + 0.75], [y0 + 0.9, y0 + 1.5], [y0 + 1.65, y0 + 4.2], [y0 + 4.35, y0 + 5.0], [y0 + 5.15, y0 + 6.6], [y0 + 6.75, y1 - 0.12]];
    rowsY.forEach(([a, b], i) => {
      inset(x0 + 0.12, a, x0 + KAABA.sitaraW - 0.12, b);
      g.fillStyle = gold; d.fillStyle = 'rgb(255,70,0)'; g.strokeStyle = gold; d.strokeStyle = 'rgb(255,70,0)';
      if (i === 2 || i === 4) {
        // the big central field: an arch with a roundel and flanking columns of script
        const ax = x0 + KAABA.sitaraW / 2;
        g.beginPath(); g.ellipse(X(ax), Y((a + b) / 2 + 0.1), 0.55 * PX, 0.55 * PX, 0, 0, Math.PI * 2); g.fill();
        d.beginPath(); d.ellipse(X(ax), Y((a + b) / 2 + 0.1), 0.55 * PX, 0.55 * PX, 0, 0, Math.PI * 2); d.fill();
        for (const sx of [x0 + 0.2, x0 + KAABA.sitaraW - 0.75]) for (let q = a + 0.15; q < b - 0.3; q += 0.36) { strokeScript(g, X(sx), Y(q + 0.3), 0.55 * PX, 0.28 * PX, (q * 100 + sx) | 0, 1.6); strokeScript(d, X(sx), Y(q + 0.3), 0.55 * PX, 0.28 * PX, (q * 100 + sx) | 0, 1.6); }
      } else {
        strokeScript(g, X(x0 + 0.2), Y(b - 0.05), (KAABA.sitaraW - 0.4) * PX, (b - a - 0.1) * PX, seed * 17 + i, 1.4);
        strokeScript(d, X(x0 + 0.2), Y(b - 0.05), (KAABA.sitaraW - 0.4) * PX, (b - a - 0.1) * PX, seed * 17 + i, 1.4);
      }
    });
    // dense gold work round the edges (the photos: the curtain reads as a gold panel with black lines in it)
    g.globalAlpha = 0.35; g.fillStyle = '#e8c878';
    for (let q = 0; q < 1400; q++) { const xx = x0 + 0.05 + r() * (KAABA.sitaraW - 0.1), yy = y0 + r() * (y1 - y0); g.fillRect(X(xx), Y(yy), 1 + r() * 3, 1 + r() * 3); }
    g.globalAlpha = 1;
  }
  // gold roundels down the corners under the belt (r21, f07): four on each corner, one face carries each column
  g.fillStyle = gold; d.fillStyle = 'rgb(255,80,0)';
  for (const cx of [0.32, W - 0.32]) for (let q = 0; q < 3; q++) {
    const yy = KAABA.beltY - 2.3 - q * 1.15;
    g.beginPath(); g.ellipse(X(cx), Y(yy), 0.16 * PX, 0.32 * PX, 0, 0, Math.PI * 2); g.fill();
    d.beginPath(); d.ellipse(X(cx), Y(yy), 0.16 * PX, 0.32 * PX, 0, 0, Math.PI * 2); d.fill();
  }
  // a little dust and handling at the hem, where hands touch it
  const hem = g.createLinearGradient(0, Y(2.2), 0, Y(0));
  hem.addColorStop(0, 'rgba(60,55,50,0)'); hem.addColorStop(1, 'rgba(60,55,50,0.25)');
  g.fillStyle = hem; g.fillRect(0, Y(2.2), cw, 2.2 * PX);
  const tex = (cv, srgb) => { const t = new CanvasTexture(cv); t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = ClampToEdgeWrapping; t.minFilter = LinearMipmapLinearFilter; return t; };
  return { map: tex(c, true), data: tex(e, false) };
}
