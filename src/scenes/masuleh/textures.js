// Masuleh's textures, all drawn into canvases at start-up (no image files): the ochre clay plaster of the walls (with
// fallen patches, rising damp and drip streaks), the packed-earth roofs that are the streets of the row above, the
// dark wooden windows (an atlas of window, door, shutter, balcony and eave-rafter cells, with a glass mask for the
// lit windows at night) and a tileable noise for the drifting mist. The trees paint their own atlas (trees.js).
import { CanvasTexture, RepeatWrapping, ClampToEdgeWrapping, SRGBColorSpace, LinearMipmapLinearFilter, LinearFilter } from 'three';
import { rng, noise2, fbm } from '../../tex.js';

const clamp01 = (v) => Math.min(1, Math.max(0, v));

function toTex(canvas, srgb, wrapS = RepeatWrapping, wrapT = RepeatWrapping) {
  const t = new CanvasTexture(canvas);
  if (srgb) t.colorSpace = SRGBColorSpace;
  t.wrapS = wrapS; t.wrapT = wrapT; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter;
  return t;
}
function canvasOf(W, H) { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }
function fromPixels(px, W, H) { const c = canvasOf(W, H); c.getContext('2d').putImageData(new ImageData(px, W, H), 0, 0); return c; }

// tangent-space normals (OpenGL convention) from a height field; wraps in x, and in y when asked
function normalPixels(h, W, H, strength, wrapY) {
  const out = new Uint8ClampedArray(W * H * 4);
  const at = (x, y) => h[(wrapY ? (y + H) % H : Math.min(H - 1, Math.max(0, y))) * W + (x + W) % W];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * strength, dy = (at(x, y + 1) - at(x, y - 1)) * strength;
    let nx = -dx, ny = dy, nz = 1; const l = Math.hypot(nx, ny, nz);
    const i = (y * W + x) * 4;
    out[i] = (nx / l * 0.5 + 0.5) * 255; out[i + 1] = (ny / l * 0.5 + 0.5) * 255; out[i + 2] = (nz / l * 0.5 + 0.5) * 255; out[i + 3] = 255;
  }
  return out;
}

// Wall plaster: 6 m wide (tiles across), 12 m tall from the house's foot (v = 0 at the street, clamped below).
// Near-white so each house's own ochre (a vertex colour) shows through. Row 0 of the canvas is the top (v = 1).
export function plasterTextures(W = 256, H = 512) {
  const r = rng(301), n1 = noise2(302, 32), n2 = noise2(303, 128), n3 = noise2(304, 16);
  const h = new Float32Array(W * H), alb = new Float32Array(W * H * 3);
  const mPerPx = 12 / H;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, ym = (H - 1 - y) * mPerPx, i = y * W + x; // ym: metres above the street
    const big = fbm(n1, u * 8, y / H * 16, 4), grain = fbm(n2, u * 64, y / H * 128, 3);
    // fallen plaster: the mud-and-straw wall under it shows, a little sunk
    const patch = fbm(n3, u * 4 + 7, y / H * 8, 4);
    const fallen = clamp01((patch - 0.8) * 10) * 0.35;
    // rising damp: darker and greyer up to ~1.3 m, with a ragged tide line
    const tide = 1.0 + (fbm(n1, u * 20, 3.3, 3) - 0.5) * 1.1;
    const damp = clamp01((tide - ym) / 0.5);
    // drip streaks: thin vertical runs, strongest high on the wall (from the eaves) and fading downward
    const streak = Math.pow(clamp01(fbm(n2, u * 40, y / H * 2, 2) * 1.6 - 0.55), 2) * (0.4 + 0.6 * clamp01((ym - 1.5) / 6));
    let L = 0.92 + (big - 0.5) * 0.07 + (grain - 0.5) * 0.07 - streak * 0.12 - damp * 0.12;
    let R = L, G = L, B = L * 0.97;
    if (fallen > 0) { const m = 0.7 + (grain - 0.5) * 0.25; R = R * (1 - fallen) + m * 0.92 * fallen; G = G * (1 - fallen) + m * 0.86 * fallen; B = B * (1 - fallen) + m * 0.8 * fallen; }
    if (damp > 0) { G -= damp * 0.02; R -= damp * 0.04; } // a faint green-grey of the damp
    // the stone plinth at the foot of the wall (0 – 0.55 m): rough grey stones with dark joints
    if (ym < 0.55) {
      const sx = u * 6 / 0.45, sy = ym / 0.27, row = Math.floor(sy), off = (row % 2) * 0.5;
      const fx = sx + off - Math.floor(sx + off), fy = sy - row;
      const joint = Math.min(fx, 1 - fx, (fy) * 0.8, (1 - fy) * 0.8) < 0.08 ? 1 : 0;
      const st = 0.55 + (fbm(n2, Math.floor(sx + off) * 3.1, row * 7.7, 1) - 0.5) * 0.35 + (grain - 0.5) * 0.15;
      R = G = B = joint ? 0.28 : st; B *= 0.97;
      h[i] = joint ? 0 : 0.6 + grain * 0.2;
    } else h[i] = 0.5 + grain * 0.35 + big * 0.2 - fallen * 0.25 - streak * 0.05;
    alb[i * 3] = R; alb[i * 3 + 1] = G; alb[i * 3 + 2] = B;
  }
  // a few fine cracks
  for (let k = 0; k < 14; k++) {
    let x = r() * W, y = r() * H * 0.85; const len = 20 + r() * 70; let a = Math.PI / 2 + (r() - 0.5) * 1.2;
    for (let s = 0; s < len; s++) { a += (r() - 0.5) * 0.5; x += Math.cos(a); y += Math.sin(a); const i = (Math.round(y) % H + H) % H * W + ((Math.round(x) % W) + W) % W; for (let c = 0; c < 3; c++) alb[i * 3 + c] *= 0.85; h[i] -= 0.2; }
  }
  const px = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) { px[i * 4] = clamp01(alb[i * 3]) * 255; px[i * 4 + 1] = clamp01(alb[i * 3 + 1]) * 255; px[i * 4 + 2] = clamp01(alb[i * 3 + 2]) * 255; px[i * 4 + 3] = 255; }
  return {
    map: toTex(fromPixels(px, W, H), true, RepeatWrapping, ClampToEdgeWrapping),
    normalMap: toTex(fromPixels(normalPixels(h, W, H, 3.2, false), W, H), false, RepeatWrapping, ClampToEdgeWrapping),
  };
}

// Packed earth on the flat roofs and terraces: grey-brown mud with pebbles, worn paths and tufts of grass. 6 m tiles.
export function earthTextures(S = 256) {
  const r = rng(401), n1 = noise2(402, 32), n2 = noise2(403, 128);
  const h = new Float32Array(S * S), px = new Uint8ClampedArray(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = y * S + x;
    const big = fbm(n1, u * 6, v * 6, 4), grain = fbm(n2, u * 64, v * 64, 3);
    const grass = clamp01((fbm(n1, u * 10 + 3, v * 10 + 9, 4) - 0.6) * 6);
    let L = 0.66 + (big - 0.5) * 0.25 + (grain - 0.5) * 0.12;
    let R = L * 1.02, G = L * 0.95, B = L * 0.86;
    R = R * (1 - grass) + (0.36 + grain * 0.1) * grass; G = G * (1 - grass) + (0.42 + grain * 0.12) * grass; B = B * (1 - grass) + 0.22 * grass;
    h[i] = big * 0.6 + grain * 0.4 + grass * 0.2;
    px[i * 4] = clamp01(R) * 255; px[i * 4 + 1] = clamp01(G) * 255; px[i * 4 + 2] = clamp01(B) * 255; px[i * 4 + 3] = 255;
  }
  const g = fromPixels(px, S, S), ctx = g.getContext('2d');
  for (let k = 0; k < 500; k++) { const x = r() * S, y = r() * S, s = 0.6 + r() * 1.6, l = 90 + r() * 90; ctx.fillStyle = `rgb(${l},${l * 0.96},${l * 0.9})`; ctx.beginPath(); ctx.ellipse(x, y, s, s * 0.8, r() * 3, 0, 7); ctx.fill(); }
  return { map: toTex(g, true), normalMap: toTex(fromPixels(normalPixels(h, S, S, 4, true), S, S), false) };
}

// The windows. A 4 x 4 atlas of 256 px cells:
//  0 two-leaf sash, 3 x 2 panes      1 lattice (diagonal wooden grid)   2 panelled door         3 shop shutters (planks)
//  4 balcony railing (alpha)         5 orsi band: panes under a transom 6 closed shutters        7 eave rafters (alpha)
//  8 arched sash (alpha round head)  9 small window, four panes        10 dark opening (no glass) 11 blue-painted sash
// 12 washing on a line (alpha)      13 timber boards (cladding)        14 barred window           15 shop window, goods
// Returns albedo (alpha for 4 and 7), a normal map (the frames stand out) and a glass mask for the lit windows.
export const CELL = { sash: 0, lattice: 1, door: 2, shop: 3, rail: 4, orsi: 5, shut: 6, rafters: 7, arch: 8, small: 9, dark: 10, blue: 11, laundry: 12, planks: 13, grille: 14, goods: 15 };
export function windowTextures() {
  const CW = 256, W = CW * 4, H = CW * 4;
  const alb = canvasOf(W, H), glass = canvasOf(W, H), hgt = canvasOf(W, H);
  const A = alb.getContext('2d'), G = glass.getContext('2d'), Hh = hgt.getContext('2d');
  G.fillStyle = '#000'; G.fillRect(0, 0, W, H); Hh.fillStyle = '#000'; Hh.fillRect(0, 0, W, H);
  const r = rng(501);
  const wood = (k = 0) => { const l = 96 + k + (r() - 0.5) * 16; return `rgb(${l + 14},${l - 8},${l - 34})`; };
  const cellXY = (i) => [(i % 4) * CW, Math.floor(i / 4) * CW];
  // glass: dark, with a faint sky reflection toward the top; on the mask, white (lit) with a curtain shadow now and then
  const pane = (x, y, w, h) => {
    const gr = A.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#a3abab'); gr.addColorStop(0.4, '#5d6566'); gr.addColorStop(1, '#33383a');
    A.fillStyle = gr; A.fillRect(x, y, w, h);
    const lit = 200 + r() * 55; G.fillStyle = `rgb(${lit},${lit},${lit})`; G.fillRect(x, y, w, h);
    if (r() < 0.5) { G.fillStyle = 'rgba(0,0,0,.45)'; G.fillRect(x + (r() < 0.5 ? 0 : w * 0.55), y, w * 0.45, h); }
  };
  const frame = (x, y, w, h, t, k = 0) => { A.fillStyle = wood(k); A.fillRect(x, y, w, h); Hh.fillStyle = '#aaa'; Hh.fillRect(x, y, w, h); A.fillStyle = 'rgba(0,0,0,.35)'; A.fillRect(x + t, y + t, w - 2 * t, h - 2 * t); };
  const bar = (x, y, w, h, k = 0) => { A.fillStyle = wood(k); A.fillRect(x, y, w, h); Hh.fillStyle = '#ddd'; Hh.fillRect(x, y, w, h); };
  const grainLines = (x, y, w, h, vertical) => { A.strokeStyle = 'rgba(0,0,0,.18)'; A.lineWidth = 1; for (let k = 0; k < (vertical ? w : h); k += 3 + r() * 4) { A.beginPath(); if (vertical) { A.moveTo(x + k, y); A.lineTo(x + k + (r() - 0.5) * 3, y + h); } else { A.moveTo(x, y + k); A.lineTo(x + w, y + k + (r() - 0.5) * 3); } A.stroke(); } };
  // 0 sash: outer frame, two leaves of 3 x 2 panes, a sill
  { const [x, y] = cellXY(0); frame(x, y, CW, CW, 22); const t = 22, lw = (CW - 2 * t) / 2;
    for (let l = 0; l < 2; l++) { const lx = x + t + l * lw; for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) pane(lx + 10 + i * (lw - 20) / 2 + 5, y + t + 10 + j * (CW - 2 * t - 20) / 3 + 5, (lw - 20) / 2 - 10, (CW - 2 * t - 20) / 3 - 10);
      bar(lx, y + t, 8, CW - 2 * t); bar(lx + lw - 8, y + t, 8, CW - 2 * t); bar(lx, y + t, lw, 8); bar(lx, y + CW - t - 8, lw, 8);
      for (let j = 1; j < 3; j++) bar(lx, y + t + 8 + j * (CW - 2 * t - 16) / 3 - 3, lw, 6); bar(lx + lw / 2 - 3, y + t, 6, CW - 2 * t); }
    bar(x - 2, y + CW - 12, CW + 4, 12, 10); }
  // 1 lattice: glass behind a diagonal wooden grid in a heavy frame
  { const [x, y] = cellXY(1); frame(x, y, CW, CW, 16); pane(x + 16, y + 16, CW - 32, CW - 32);
    A.save(); A.beginPath(); A.rect(x + 16, y + 16, CW - 32, CW - 32); A.clip(); Hh.save(); Hh.beginPath(); Hh.rect(x + 16, y + 16, CW - 32, CW - 32); Hh.clip(); G.save(); G.beginPath(); G.rect(x + 16, y + 16, CW - 32, CW - 32); G.clip();
    for (let k = -CW; k < CW * 2; k += 26) for (const s of [1, -1]) { for (const [C, st] of [[A, wood(-6)], [Hh, '#ccc'], [G, '#000']]) { C.strokeStyle = st; C.lineWidth = 6; C.beginPath(); C.moveTo(x + k, y + (s > 0 ? 0 : CW)); C.lineTo(x + k + CW, y + (s > 0 ? CW : 0)); C.stroke(); } }
    A.restore(); Hh.restore(); G.restore(); bar(x + CW / 2 - 5, y, 10, CW); }
  // 2 door: two planked leaves with raised panels
  { const [x, y] = cellXY(2); frame(x, y, CW, CW, 12, -6);
    for (let l = 0; l < 2; l++) { const lx = x + 12 + l * (CW - 24) / 2, lw = (CW - 24) / 2; A.fillStyle = wood(-10); A.fillRect(lx + 3, y + 12, lw - 6, CW - 12); grainLines(lx + 3, y + 12, lw - 6, CW - 12, true);
      for (let j = 0; j < 3; j++) { const py = y + 26 + j * 74; A.strokeStyle = 'rgba(0,0,0,.45)'; A.lineWidth = 3; A.strokeRect(lx + 12, py, lw - 24, 60); Hh.fillStyle = '#888'; Hh.fillRect(lx + 12, py, lw - 24, 60); } }
    A.fillStyle = '#c9a24a'; A.fillRect(x + CW / 2 - 10, y + CW * 0.52, 5, 10); A.fillRect(x + CW / 2 + 6, y + CW * 0.52, 5, 10); }
  // 3 shop shutters: horizontal planks, a little worn
  { const [x, y] = cellXY(3); frame(x, y, CW, CW, 10, -4); for (let j = 0; j < 14; j++) { const py = y + 10 + j * 17.5; A.fillStyle = wood(-14 + (r() - 0.5) * 16); A.fillRect(x + 10, py, CW - 20, 16); Hh.fillStyle = '#999'; Hh.fillRect(x + 10, py + 1, CW - 20, 14); grainLines(x + 10, py, CW - 20, 16, false); } }
  // 4 railing: top and bottom rails with turned balusters, transparent between
  { const [x, y] = cellXY(4); A.clearRect(x, y, CW, CW);
    bar(x, y + 6, CW, 18, 6); bar(x, y + CW - 30, CW, 18, 6);
    for (let k = 0; k < 9; k++) { const bx = x + 6 + k * (CW - 12) / 8 - 5; A.fillStyle = wood(-4); A.fillRect(bx, y + 24, 10, CW - 54); A.fillRect(bx - 3, y + 60, 16, 10); A.fillRect(bx - 3, y + CW - 80, 16, 10); Hh.fillStyle = '#ccc'; Hh.fillRect(bx, y + 24, 10, CW - 54); }
    // (plain balusters: no cross bracing, which read as a frieze from afar)
    A.clearRect(x, y, CW, 4); A.clearRect(x, y + CW - 12, CW, 12); }
  // 5 orsi: three tall leaves of small panes under a transom of little squares (the long window bands)
  { const [x, y] = cellXY(5); frame(x, y, CW, CW, 18, 4); const t = 18, tr = 62;
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) pane(x + t + 4 + i * (CW - 2 * t - 8) / 6 + 2, y + t + 4 + j * (tr - 8) / 2 + 2, (CW - 2 * t - 8) / 6 - 4, (tr - 8) / 2 - 4);
    bar(x + t, y + t + tr - 6, CW - 2 * t, 10, 6);
    const lw = (CW - 2 * t) / 3; for (let l = 0; l < 3; l++) { const lx = x + t + l * lw; for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) pane(lx + 8 + i * (lw - 16) / 2 + 2, y + t + tr + 8 + j * (CW - t * 2 - tr - 16) / 4 + 2, (lw - 16) / 2 - 4, (CW - t * 2 - tr - 16) / 4 - 4); bar(lx, y + t + tr, 8, CW - 2 * t - tr); bar(lx + lw - 8, y + t + tr, 8, CW - 2 * t - tr); }
    bar(x - 2, y + CW - 12, CW + 4, 12, 10); }
  // 6 shutters, closed: two leaves of vertical boards with Z braces
  { const [x, y] = cellXY(6); frame(x, y, CW, CW, 12, -2); for (let l = 0; l < 2; l++) { const lx = x + 12 + l * (CW - 24) / 2, lw = (CW - 24) / 2; for (let k = 0; k < 5; k++) { A.fillStyle = wood(-12 + (r() - 0.5) * 14); A.fillRect(lx + 2 + k * (lw - 4) / 5, y + 12, (lw - 4) / 5 - 2, CW - 24); }
      A.strokeStyle = wood(-2); A.lineWidth = 12; A.beginPath(); A.moveTo(lx + 6, y + 50); A.lineTo(lx + lw - 6, y + 50); A.lineTo(lx + 6, y + CW - 50); A.lineTo(lx + lw - 6, y + CW - 50); A.stroke(); Hh.strokeStyle = '#ccc'; Hh.lineWidth = 12; Hh.beginPath(); Hh.moveTo(lx + 6, y + 50); Hh.lineTo(lx + lw - 6, y + 50); Hh.lineTo(lx + 6, y + CW - 50); Hh.lineTo(lx + lw - 6, y + CW - 50); Hh.stroke(); } }
  // 7 eave rafters: a dense row of square beam ends under a fascia, transparent between them
  { const [x, y] = cellXY(7); A.clearRect(x, y, CW, CW); bar(x, y, CW, 70, -14); for (let k = 0; k < 16; k++) { const bx = x + k * 16 + 2; A.fillStyle = wood(-16); A.fillRect(bx, y + 70, 11, CW - 70); A.fillStyle = 'rgba(0,0,0,.4)'; A.fillRect(bx + 8, y + 70, 3, CW - 70); Hh.fillStyle = '#bbb'; Hh.fillRect(bx, y + 70, 11, CW - 70); } }
  // 8 arched sash: two leaves of 2 x 4 panes under a round head (outside the arch is transparent)
  { const [x, y] = cellXY(8); frame(x, y, CW, CW, 20, -4); const t = 20, lw = (CW - 2 * t) / 2;
    for (let l = 0; l < 2; l++) { const lx = x + t + l * lw; for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) pane(lx + 8 + i * (lw - 16) / 2 + 3, y + t + 8 + j * (CW - 2 * t - 16) / 4 + 3, (lw - 16) / 2 - 6, (CW - 2 * t - 16) / 4 - 6);
      bar(lx, y + t, 7, CW - 2 * t); bar(lx + lw - 7, y + t, 7, CW - 2 * t); for (let j = 1; j < 4; j++) bar(lx, y + t + 8 + j * (CW - 2 * t - 16) / 4 - 3, lw, 6); }
    bar(x - 2, y + CW - 12, CW + 4, 12, 10);
    const corners = (C) => { C.beginPath(); C.rect(x, y, CW, CW / 2); C.moveTo(x + CW, y + CW / 2); C.arc(x + CW / 2, y + CW / 2, CW / 2, 0, Math.PI, true); C.closePath(); };
    A.save(); A.strokeStyle = wood(-6); A.lineWidth = 22; A.beginPath(); A.arc(x + CW / 2, y + CW / 2, CW / 2 - 11, Math.PI, 0); A.stroke(); A.restore();
    A.save(); corners(A); A.globalCompositeOperation = 'destination-out'; A.fill('evenodd'); A.restore();
    for (const C of [G, Hh]) { C.save(); corners(C); C.fillStyle = '#000'; C.fill('evenodd'); C.restore(); } }
  // 9 small window: a heavy frame and a cross of glazing bars, four panes
  { const [x, y] = cellXY(9); frame(x, y, CW, CW, 30, -8); const t = 30, pw = (CW - 2 * t) / 2;
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) pane(x + t + i * pw + 6, y + t + j * pw + 6, pw - 12, pw - 12);
    bar(x + CW / 2 - 7, y + t, 14, CW - 2 * t); bar(x + t, y + CW / 2 - 7, CW - 2 * t, 14); bar(x - 2, y + CW - 14, CW + 4, 14, 8); }
  // 10 a dark opening: the shadowed room behind an open door or an empty window (no glass, never lit)
  { const [x, y] = cellXY(10); const gr = A.createLinearGradient(0, y, 0, y + CW); gr.addColorStop(0, '#151412'); gr.addColorStop(0.75, '#22201c'); gr.addColorStop(1, '#3a352d');
    A.fillStyle = gr; A.fillRect(x, y, CW, CW); for (let k = 0; k < 30; k++) { A.fillStyle = `rgba(${60 + r() * 40},${55 + r() * 30},${45 + r() * 25},.25)`; A.fillRect(x + r() * CW, y + CW * (0.3 + r() * 0.7), 4 + r() * 30, 4 + r() * 40); } }
  // 11 blue-painted sash: the same two leaves, frames painted a faded blue-green
  { const [x, y] = cellXY(11); const paint = () => { const l = r() * 14; return `rgb(${62 + l},${110 + l},${118 + l})`; };
    A.fillStyle = paint(); A.fillRect(x, y, CW, CW); Hh.fillStyle = '#aaa'; Hh.fillRect(x, y, CW, CW); const t = 20, lw = (CW - 2 * t) / 2;
    for (let l = 0; l < 2; l++) { const lx = x + t + l * lw; for (let j = 0; j < 3; j++) pane(lx + 10, y + t + 8 + j * (CW - 2 * t - 16) / 3 + 4, lw - 20, (CW - 2 * t - 16) / 3 - 8); }
    A.fillStyle = paint(); A.fillRect(x + CW / 2 - 5, y, 10, CW); }
  // 12 washing hung on a line: cloths and shirts in many colours (transparent around them)
  { const [x, y] = cellXY(12); A.clearRect(x, y, CW, CW); A.fillStyle = '#4a4540'; A.fillRect(x, y + 10, CW, 3);
    const cols = ['#c8352e', '#2f5fa8', '#e9e5dc', '#3c8a4c', '#d88aa8', '#e0b23a', '#6b3f86', '#f2f0ea', '#24324a', '#a6602e'];
    for (let px = x + 4; px < x + CW - 20;) { const w = 18 + r() * 40, h = 50 + r() * 150; A.fillStyle = cols[Math.floor(r() * cols.length)]; A.fillRect(px, y + 12, w, h);
      if (r() < 0.4) { A.fillRect(px - 8, y + 12, w + 16, 22); } A.fillStyle = 'rgba(0,0,0,.18)'; A.fillRect(px + w * 0.6, y + 12, w * 0.4, h); px += w + 3 + r() * 14; } }
  // 13 timber boards: vertical planks of an enclosed wooden storey, weathered grey-brown
  { const [x, y] = cellXY(13); for (let k = 0; k < 12; k++) { const bx = x + k * CW / 12; A.fillStyle = wood(-14 + (r() - 0.5) * 22); A.fillRect(bx, y, CW / 12 - 2, CW); A.fillStyle = 'rgba(0,0,0,.5)'; A.fillRect(bx + CW / 12 - 2, y, 2, CW); Hh.fillStyle = '#999'; Hh.fillRect(bx, y, CW / 12 - 3, CW); grainLines(bx, y, CW / 12 - 2, CW, true); } }
  // 14 barred window: dark glass behind iron bars in a wooden frame
  { const [x, y] = cellXY(14); frame(x, y, CW, CW, 22, -6); pane(x + 22, y + 22, CW - 44, CW - 44);
    for (let k = 0; k < 6; k++) { const bx = x + 34 + k * (CW - 68) / 5; A.fillStyle = '#2c2b2a'; A.fillRect(bx - 4, y + 22, 8, CW - 44); G.fillStyle = '#000'; G.fillRect(bx - 4, y + 22, 8, CW - 44); }
    for (const by of [y + 70, y + CW - 70]) { A.fillStyle = '#2c2b2a'; A.fillRect(x + 22, by - 4, CW - 44, 8); } }
  // 15 shop window: glass in a thin frame, shelves of bright goods behind (lit at night)
  { const [x, y] = cellXY(15); frame(x, y, CW, CW, 10, -8); A.fillStyle = '#4b463e'; A.fillRect(x + 10, y + 10, CW - 20, CW - 20);
    const cols = ['#c8352e', '#2f5fa8', '#e9e5dc', '#3c8a4c', '#d88aa8', '#e0b23a', '#b85f2a', '#7a4a8e', '#f0dc9a'];
    for (let j = 0; j < 4; j++) { const sy = y + 20 + j * 56; A.fillStyle = '#6a5a44'; A.fillRect(x + 10, sy + 46, CW - 20, 6); for (let px = x + 14; px < x + CW - 24;) { const w = 6 + r() * 18, h = 14 + r() * 30; A.fillStyle = cols[Math.floor(r() * cols.length)]; A.fillRect(px, sy + 46 - h, w, h); px += w + 1 + r() * 4; } }
    G.fillStyle = '#f0f0f0'; G.fillRect(x + 10, y + 10, CW - 20, CW - 20); A.fillStyle = 'rgba(200,210,215,.12)'; A.fillRect(x + 10, y + 10, CW - 20, CW - 20); }
  // the wood's age: a fine grain and grime over everything that is opaque
  { const d = A.getImageData(0, 0, W, H), n = noise2(505, 64);
    for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) { const i = (yy * W + xx) * 4; if (!d.data[i + 3]) continue; const k = 0.85 + fbm(n, xx / 8, yy / 40, 2) * 0.3; d.data[i] *= k; d.data[i + 1] *= k; d.data[i + 2] *= k; }
    A.putImageData(d, 0, 0); }
  const hd = Hh.getImageData(0, 0, W, H).data, hf = new Float32Array(W * H); for (let i = 0; i < W * H; i++) hf[i] = hd[i * 4] / 255;
  const map = toTex(alb, true), normalMap = toTex(fromPixels(normalPixels(hf, W, H, 2.2, false), W, H), false), glassMap = toTex(glass, false);
  for (const t of [map, normalMap, glassMap]) t.wrapS = t.wrapT = ClampToEdgeWrapping;
  return { map, normalMap, glassMap, cell: (i) => [(i % 4) / 4, 1 - Math.floor(i / 4) / 4 - 0.25] }; // uv of a cell's bottom-left corner; a cell is 0.25 x 0.25
}

// Mist: two tileable fbm fields (R coarse, G finer and more wispy).
export function mistTexture(S = 256) {
  const a = noise2(701, 8), b = noise2(702, 32), px = new Uint8ClampedArray(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = (y * S + x) * 4;
    px[i] = clamp01(fbm(a, u * 8, v * 8, 5) * 1.25 - 0.12) * 255;
    px[i + 1] = clamp01(Math.pow(fbm(b, u * 32, v * 32, 4), 1.4) * 1.6) * 255;
    px[i + 2] = 0; px[i + 3] = 255;
  }
  const t = toTex(fromPixels(px, S, S), false); return t;
}

// A soft round glow for window light and lamps.
export function glowSprite() {
  const c = canvasOf(64, 64), g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (let i = 0; i <= 10; i++) { const t = i / 10; gr.addColorStop(t, `rgba(255,255,255,${(Math.exp(-t * 5) - Math.exp(-5)) / (1 - Math.exp(-5))})`); }
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new CanvasTexture(c); return t;
}
