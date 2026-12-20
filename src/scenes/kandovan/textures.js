// Kandovan's textures, all drawn into canvases at start-up (no image files):
//  - the volcanic tuff of the cones: pale grey-tan pumice, pitted all over with small pores and scattered with the
//    larger dark cavities the wind scoops out, rain-stain streaks running down from them, faint horizontal ash layers;
//  - the house walls: an atlas of three bands (fired brick, rubble stone laid in mud, mud plaster);
//  - windows and doors: an atlas (white, blue and brown frames, wooden doors, a dark cave mouth, a wooden balcony rail)
//    with a glass mask for the lit windows at night;
//  - the ground: dry soil with grass tufts and pebbles;
//  - a soft round glow sprite for the lamps.
import { CanvasTexture, RepeatWrapping, ClampToEdgeWrapping, SRGBColorSpace, LinearMipmapLinearFilter, LinearFilter } from 'three';
import { rng, noise2, fbm } from '../../tex.js';

const clamp01 = (v) => Math.min(1, Math.max(0, v));
function canvasOf(W, H) { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }
function fromPixels(px, W, H) { const c = canvasOf(W, H); c.getContext('2d').putImageData(new ImageData(px, W, H), 0, 0); return c; }
function toTex(canvas, srgb, wrap = RepeatWrapping) {
  const t = new CanvasTexture(canvas);
  if (srgb) t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = wrap; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter;
  return t;
}
// tangent-space normals (OpenGL convention) from a height field that wraps both ways
function normalPixels(h, W, H, strength) {
  const out = new Uint8ClampedArray(W * H * 4), at = (x, y) => h[((y + H) % H) * W + (x + W) % W];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * strength, dy = (at(x, y + 1) - at(x, y - 1)) * strength;
    const l = Math.hypot(dx, dy, 1), i = (y * W + x) * 4;
    out[i] = (-dx / l * 0.5 + 0.5) * 255; out[i + 1] = (dy / l * 0.5 + 0.5) * 255; out[i + 2] = (1 / l * 0.5 + 0.5) * 255; out[i + 3] = 255;
  }
  return out;
}
function pack(alb, rough, W, H) {
  const ap = new Uint8ClampedArray(W * H * 4), rp = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    ap[i * 4] = clamp01(alb[i * 3]) * 255; ap[i * 4 + 1] = clamp01(alb[i * 3 + 1]) * 255; ap[i * 4 + 2] = clamp01(alb[i * 3 + 2]) * 255; ap[i * 4 + 3] = 255;
    const rr = clamp01(rough[i]) * 255; rp[i * 4] = rp[i * 4 + 1] = rp[i * 4 + 2] = rr; rp[i * 4 + 3] = 255;
  }
  return { ap, rp };
}

// The tuff: one tile is 8 m x 8 m of cone surface (u around, v up; canvas row 0 is the top).
export function tuffTextures(S = 512) {
  const r = rng(501), n1 = noise2(502, 32), n2 = noise2(503, 128), n3 = noise2(504, 16), n4 = noise2(505, 64);
  const h = new Float32Array(S * S), alb = new Float32Array(S * S * 3), rough = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = y * S + x;
    const big = fbm(n1, u * 8, v * 8, 4), grain = fbm(n2, u * 128, v * 128, 2), layer = fbm(n3, u * 2, v * 16, 3);
    const pore = n4(u * 64 * 3.1, v * 64 * 3.1);   // small pores: dark specks where the noise dips
    const p = pore < 0.12 ? (0.12 - pore) * 2.5 : 0;
    h[i] = big * 0.6 + grain * 0.25 - p * 0.5 + (layer - 0.5) * 0.3 + Math.abs(Math.sin(v * 40 + big * 6)) * 0.08;
    const k = 0.95 + (big - 0.5) * 0.2 + (grain - 0.5) * 0.12 + (layer - 0.5) * 0.08 - p * 0.45;
    alb[i * 3] = k * 1.0; alb[i * 3 + 1] = k * 0.97; alb[i * 3 + 2] = k * 0.92;
    rough[i] = 0.9 + (grain - 0.5) * 0.1;
  }
  // the cavities: elliptical hollows (taller than wide), dark deep inside, a pale lip, and a stain running down
  for (let k = 0; k < 7; k++) {
    const cx = r() * S, cy = r() * S, s = Math.pow(r(), 2.6);
    const rx = 3 + s * 22, ry = rx * (0.8 + r() * 1.0), depth = 0.5 + r() * 0.6, ph = r() * 9;
    const x0 = Math.floor(cx - rx * 1.4), x1 = Math.ceil(cx + rx * 1.4), y0 = Math.floor(cy - ry * 1.4), y1 = Math.ceil(cy + ry * 1.4 + ry * 3);
    for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) {
      const x = (xx + S) % S, y = (yy + S) % S, i = y * S + x;
      const dx = (xx - cx) / rx, dy = (yy - cy) / ry, d = Math.hypot(dx, dy) * (1 + 0.35 * Math.sin(Math.atan2(dy, dx) * 3 + ph) * Math.cos(Math.atan2(dy, dx) * 2 - ph));
      if (d < 1) {
        const dd = 1 - d * d; h[i] -= depth * dd * 0.7;
        const shade = 1 - (0.35 + 0.25 * clamp01(-dy + 0.3)) * Math.pow(dd, 0.6);   // the upper inside is in shadow
        for (let c = 0; c < 3; c++) alb[i * 3 + c] *= shade;
        rough[i] = 0.97;
      } else if (d < 1.35) { const e = 1 - (d - 1) / 0.35; h[i] += 0.08 * e; }
      else if (dy > 1 && Math.abs(dx) < 0.7) {   // the streak below: darker, fading down
        const f = (1 - Math.abs(dx) / 0.7) * Math.exp(-(dy - 1) / 2.4) * 0.16;
        for (let c = 0; c < 3; c++) alb[i * 3 + c] *= 1 - f * (c === 2 ? 0.8 : 1);
      }
    }
  }
  // long vertical rain streaks and fine flutes
  for (let k = 0; k < 120; k++) {
    const x0 = r() * S, y0 = r() * S, len = 30 + r() * 220, w = 1 + r() * 4, dark = (r() - 0.35) * 0.12;
    for (let s = 0; s < len; s++) for (let dx = -w; dx <= w; dx++) {
      const x = (Math.round(x0 + dx + Math.sin(s * 0.05 + k) * 1.5) + S) % S, y = (Math.round(y0 + s) + S) % S, i = y * S + x;
      const f = (1 - Math.abs(dx) / (w + 0.5)) * (1 - s / len);
      for (let c = 0; c < 3; c++) alb[i * 3 + c] *= 1 - dark * f; h[i] -= 0.06 * f * Math.sign(dark || 1);
    }
  }
  const { ap, rp } = pack(alb, rough, S, S);
  return { map: toTex(fromPixels(ap, S, S), true), normalMap: toTex(fromPixels(normalPixels(h, S, S, 5), S, S), false), roughnessMap: toTex(fromPixels(rp, S, S), false) };
}

// Walls: three texture sets (indexed by WALL), each 6 m wide and 4 m tall in the world: fired brick, rubble stone,
// mud plaster. Near-neutral so each house's own tint (a vertex colour) shows through.
export const WALL = { brick: 0, stone: 1, mud: 2 };
export function wallTextures(W = 384, H = 768) {
  const r = rng(601), n1 = noise2(602, 32), n2 = noise2(603, 128);
  const BH = H / 3, h = new Float32Array(W * H), alb = new Float32Array(W * H * 3), rough = new Float32Array(W * H);
  const pxm = W / 6;   // pixels per metre
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, band = 2 - Math.floor(y / BH), yb = y % BH, u = x / W, v = y / H;
    const big = fbm(n1, u * 6, v * 12, 3), grain = fbm(n2, u * 96, v * 192, 2);
    let k = 0.82 + (big - 0.5) * 0.2 + (grain - 0.5) * 0.12, hh = grain * 0.2, cr = 1, cg = 1, cb = 1;
    if (band === 0) {   // brick: 22 x 6.5 cm courses, offset each row, mortar joints, a few burnt or pale bricks
      const ch = 0.072 * pxm, row = Math.floor(yb / ch), bw = 0.23 * pxm, off = (row % 2) * bw * 0.5;
      const col = Math.floor((x + off) / bw), fy = (yb % ch) / ch, fx = ((x + off) % bw) / bw;
      const joint = fy < 0.16 || fx < 0.07;
      const rb = rng(row * 997 + col * 31)();
      if (joint) { k = 0.78 + (grain - 0.5) * 0.1; cr = 1; cg = 0.97; cb = 0.9; hh -= 0.4; }
      else { k *= 0.8 + rb * 0.3; cr = 1.06; cg = 0.92; cb = 0.82; if (rb > 0.9) { cr = 0.95; cg = 0.8; cb = 0.7; k *= 0.75; } }
    } else if (band === 1) {   // rubble: rounded field stones in mud, grey-brown
      const cell = 0.34 * pxm, cx = Math.floor(x / cell), cy = Math.floor(yb / (cell * 0.7));
      let best = 9, best2 = 9, id = 0;
      for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
        const rr = rng((cx + ox + 50) * 7919 + (cy + oy + 50) * 104729), px = (cx + ox + 0.2 + rr() * 0.6) * cell, py = (cy + oy + 0.2 + rr() * 0.6) * cell * 0.7;
        const d = Math.hypot((x - px) / (cell * 0.75), (yb - py) / (cell * 0.5));
        if (d < best) { best2 = best; best = d; id = rr(); } else if (d < best2) best2 = d;
      }
      const edge = best2 - best;
      if (edge < 0.12) { k = 0.62 + (grain - 0.5) * 0.15; cr = 1.06; cg = 0.95; cb = 0.82; hh -= 0.5; }
      else { k *= 0.72 + id * 0.45; hh += Math.min(0.6, edge) * 0.8; cr = 1 + (id - 0.5) * 0.1; cg = 0.98; cb = 0.92 - (id - 0.5) * 0.08; }
    } else {   // mud plaster: smooth with straw flecks, cracks and patches
      const crack = Math.abs(n1(u * 40, v * 80) - 0.5) < 0.012 ? 0.85 : 1;
      k *= crack * (0.97 + (big - 0.5) * 0.15); cr = 1.04; cg = 0.95; cb = 0.82;
      if (r() < 0.004) k *= 1.15;
      const ym = yb / pxm; if (ym > 3.2) k *= 0.9 + (4 - ym) * 0.12;   // rising damp at the foot (row 0 = top)
    }
    alb[i * 3] = k * cr; alb[i * 3 + 1] = k * cg; alb[i * 3 + 2] = k * cb; h[i] = hh; rough[i] = 0.92;
  }
  const { ap } = pack(alb, rough, W, H), np = normalPixels(h, W, H, 3);
  // one texture set per band (each tiles on its own); canvas row 0 is the top, so the mud band is first
  const slice = (px, b) => px.slice((2 - b) * BH * W * 4, (3 - b) * BH * W * 4);
  return [0, 1, 2].map((b) => ({ map: toTex(fromPixels(slice(ap, b), W, BH), true), normalMap: toTex(fromPixels(slice(np, b), W, BH), false) }));
}

// Windows and doors: a 4 x 2 atlas of 128 x 256 px cells. The alpha of `glassMap` marks the glass that glows at night.
export const CELL = { white: 0, blue: 1, wood: 2, door: 3, bdoor: 4, cave: 5, rail: 6, shop: 7, nwin: 8, ndoor: 9, hole: 10, nblue: 11 };
export function windowTextures() {
  const CW = 128, CH = 256, W = CW * 4, H = CH * 3;
  const c = canvasOf(W, H), g = c.getContext('2d'), gc = canvasOf(W, H), gg = gc.getContext('2d'), r = rng(701);
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H); gg.fillStyle = '#000'; gg.fillRect(0, 0, W, H);
  const origin = (k) => [(k % 4) * CW, Math.floor(k / 4) * CH];
  const glassPane = (x, y, w, h) => {
    const gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, '#46525a'); gr.addColorStop(0.5, '#28323a'); gr.addColorStop(1, '#1b2228');
    g.fillStyle = gr; g.fillRect(x, y, w, h);
    g.fillStyle = 'rgba(255,240,215,.10)'; g.fillRect(x + w * 0.1, y + h * 0.05, w * 0.25, h * 0.9);  // a curtain behind some
    gg.fillStyle = `rgb(${200 + r() * 55 | 0},${170 + r() * 60 | 0},${110 + r() * 50 | 0})`; gg.fillRect(x, y, w, h);
  };
  const frameWin = (k, frame, mull) => {
    const [x, y] = origin(k);
    g.fillStyle = '#6f6458'; g.fillRect(x, y, CW, CH);                     // the reveal in the wall
    g.fillStyle = frame; g.fillRect(x + 10, y + 30, CW - 20, CH - 70);      // the frame
    const px = x + 18, py = y + 38, pw = CW - 36, ph = CH - 86;
    glassPane(px, py, pw, ph);
    g.fillStyle = frame; g.fillRect(px + pw / 2 - 3, py, 6, ph); g.fillRect(px, py + ph * 0.33 - 3, pw, 6);
    if (mull) g.fillRect(px, py + ph * 0.66 - 3, pw, 6);
    g.fillStyle = '#d8d2c6'; g.fillRect(x + 4, y + CH - 40, CW - 8, 10);    // the sill
  };
  frameWin(CELL.white, '#e9e6df', false);
  frameWin(CELL.blue, '#3f7fb4', true);
  frameWin(CELL.wood, '#6b4a2c', true);
  { // a plain wooden plank door, brown, with a little window above
    const [x, y] = origin(CELL.door);
    g.fillStyle = '#5d4a38'; g.fillRect(x, y, CW, CH);
    for (let i = 0; i < 6; i++) { const l = 120 + r() * 50; g.fillStyle = `rgb(${l * 0.85 | 0},${l * 0.62 | 0},${l * 0.4 | 0})`; g.fillRect(x + 12 + i * 17, y + 40, 16, CH - 44); }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 12, y + 90, CW - 24, 5); g.fillRect(x + 12, y + 180, CW - 24, 5);
    glassPane(x + 20, y + 8, CW - 40, 26);
  }
  { // a blue-painted iron door
    const [x, y] = origin(CELL.bdoor);
    g.fillStyle = '#6f6458'; g.fillRect(x, y, CW, CH);
    g.fillStyle = '#2f79a8'; g.fillRect(x + 10, y + 30, CW - 20, CH - 30);
    g.fillStyle = '#245f86'; g.fillRect(x + 20, y + 44, CW - 40, 80); g.fillRect(x + 20, y + 140, CW - 40, 100);
    glassPane(x + 26, y + 52, CW - 52, 64);
  }
  { // a cave mouth: a rough dark opening with a hint of a wooden lintel
    const [x, y] = origin(CELL.cave);
    const gr = g.createRadialGradient(x + CW / 2, y + CH * 0.6, 4, x + CW / 2, y + CH * 0.6, CW * 0.7);
    gr.addColorStop(0, '#0d0b09'); gr.addColorStop(0.7, '#1e1915'); gr.addColorStop(1, '#4a4038'); g.fillStyle = gr; g.fillRect(x, y, CW, CH);
    g.fillStyle = 'rgba(70,52,36,.9)'; g.fillRect(x + 8, y + 22, CW - 16, 10);
    gg.fillStyle = 'rgb(160,110,60)'; gg.fillRect(x + 30, y + 80, CW - 60, CH - 110);
  }
  { // a wooden balcony rail (transparent between the slats)
    const [x, y] = origin(CELL.rail);
    g.clearRect(x, y, CW, CH);
    g.fillStyle = '#5b4330'; g.fillRect(x, y, CW, 16); g.fillRect(x, y + CH - 16, CW, 16);
    for (let i = 0; i < 7; i++) g.fillRect(x + 4 + i * 19, y, 9, CH);
  }
  { // a shop front: a rolled-up shutter over a lit doorway
    const [x, y] = origin(CELL.shop);
    g.fillStyle = '#8f9396'; g.fillRect(x, y, CW, CH);
    for (let i = 0; i < 18; i++) { g.fillStyle = i % 2 ? '#a3a7aa' : '#80858a'; g.fillRect(x, y + i * 5, CW, 5); }
    glassPane(x + 6, y + 100, CW - 12, CH - 104);
  }
  // openings dug into the tuff: an irregular niche (transparent outside, so the outline is not a square), its reveal
  // in deep shadow at the top and left where the overhang hides the sun, and the frame set far back in it
  const blob = (x, y, w, h, arch, seed) => {   // an irregular rounded outline path
    const rr = rng(seed); g.beginPath();
    for (let i = 0; i <= 28; i++) {
      const a = i / 28 * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      const k = 1 + (rr() - 0.5) * 0.12, top = sa < 0 ? arch : 1;
      const px = x + w / 2 + ca * w / 2 * k * (sa > 0 ? 1.04 : 1), py = y + h * 0.55 + sa * h * (sa < 0 ? 0.55 : 0.45) * k * top;
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.closePath();
  };
  const niche = (k, inner, seed, arch = 1) => {
    const [x, y] = origin(k);
    g.clearRect(x, y, CW, CH);
    g.save(); blob(x + 6, y + 6, CW - 12, CH - 12, arch, seed); g.clip();
    const gr = g.createLinearGradient(x, y, x + CW * 0.4, y + CH * 0.35);
    gr.addColorStop(0, '#2a221c'); gr.addColorStop(1, '#5a4c40'); g.fillStyle = gr; g.fillRect(x, y, CW, CH);   // the reveal
    g.fillStyle = 'rgba(20,15,12,.55)'; g.fillRect(x, y, CW, CH * 0.18);   // the overhang's shadow
    inner(x + 24, y + 40, CW - 44, CH - 64);
    g.restore();
  };
  niche(CELL.nwin, (x, y, w, h) => {
    const fy = y + h * 0.18, fh = h * 0.55;
    g.fillStyle = '#4a3423'; g.fillRect(x, fy, w, fh);
    glassPane(x + 7, fy + 7, w - 14, fh - 14);
    g.fillStyle = '#4a3423'; g.fillRect(x + w / 2 - 3, fy, 6, fh); g.fillRect(x, fy + fh * 0.45, w, 6);
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x, fy, w, 10);
  }, 11);
  niche(CELL.nblue, (x, y, w, h) => {
    const fy = y + h * 0.18, fh = h * 0.55;
    g.fillStyle = '#3a6f9c'; g.fillRect(x, fy, w, fh);
    glassPane(x + 7, fy + 7, w - 14, fh - 14);
    g.fillStyle = '#3a6f9c'; g.fillRect(x + w / 2 - 3, fy, 6, fh); g.fillRect(x, fy + fh * 0.45, w, 6);
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x, fy, w, 10);
  }, 23, 0.9);
  niche(CELL.ndoor, (x, y, w, h) => {
    g.fillStyle = '#3d2c1f'; g.fillRect(x - 4, y + 10, w + 8, h + 30);
    for (let i = 0; i < 5; i++) { const l = 95 + r() * 45; g.fillStyle = `rgb(${l * 0.88 | 0},${l * 0.7 | 0},${l * 0.5 | 0})`; g.fillRect(x + 1 + i * (w / 5), y + 16, w / 5 - 2, h + 30); }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y + h * 0.35, w, 4); g.fillRect(x, y + h * 0.75, w, 4);
    g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x - 4, y + 10, w + 8, 14);
  }, 37, 1.15);
  { // a hollow: a rounded dark hole, black deep inside, its lower lip catching light
    const [x, y] = origin(CELL.hole);
    g.clearRect(x, y, CW, CH);
    // a lumpy outline (wider at the floor, scooped up at one side), the far wall lit faintly, the floor catching light
    const rr = rng(53); g.save(); g.beginPath();
    for (let i = 0; i <= 36; i++) {
      const a = i / 36 * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), k = 1 + (rr() - 0.5) * 0.28 + 0.12 * Math.sin(a * 3 + 1);
      const px = x + CW / 2 + ca * (CW / 2 - 6) * k * (sa > 0 ? 1.06 : 0.9), py = y + CH * 0.52 + sa * (CH * 0.36) * k * (sa > 0 ? 0.8 : 1);
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.closePath(); g.clip();
    const gr = g.createRadialGradient(x + CW * 0.42, y + CH * 0.4, 4, x + CW / 2, y + CH / 2, CW * 0.7);
    gr.addColorStop(0, '#120e0b'); gr.addColorStop(0.5, '#241c16'); gr.addColorStop(0.8, '#43372d'); gr.addColorStop(1, '#6a5b4e');
    g.fillStyle = gr; g.fillRect(x, y, CW, CH);
    const fl = g.createLinearGradient(x, y + CH * 0.62, x, y + CH * 0.9); fl.addColorStop(0, 'rgba(110,92,76,0)'); fl.addColorStop(1, 'rgba(120,100,82,.75)');
    g.fillStyle = fl; g.fillRect(x, y + CH * 0.6, CW, CH * 0.35);
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x, y, CW, CH * 0.3);
    g.restore();
    gg.fillStyle = 'rgb(140,95,50)'; gg.fillRect(x + 34, y + 90, CW - 68, CH - 150);
  }
  const map = toTex(c, true, ClampToEdgeWrapping), glassMap = toTex(gc, true, ClampToEdgeWrapping);
  const cell = (k) => [(k % 4) / 4, 1 - (Math.floor(k / 4) + 1) / 3];   // uv origin (bottom-left) of a cell
  return { map, glassMap, cell };
}

// The ground: dry soil, sparse grass, pebbles. One tile is 6 m.
export function groundTextures(S = 256) {
  const r = rng(801), n1 = noise2(802, 32), n2 = noise2(803, 128);
  const h = new Float32Array(S * S), alb = new Float32Array(S * S * 3), rough = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = y * S + x, big = fbm(n1, u * 8, v * 8, 4), grain = fbm(n2, u * 64, v * 64, 2);
    const k = 0.85 + (big - 0.5) * 0.25 + (grain - 0.5) * 0.2;
    alb[i * 3] = k; alb[i * 3 + 1] = k * 0.98; alb[i * 3 + 2] = k * 0.93; h[i] = big * 0.5 + grain * 0.5; rough[i] = 0.96;
  }
  for (let k = 0; k < 1400; k++) { // pebbles and grass tufts
    const x0 = r() * S, y0 = r() * S, rad = 0.8 + r() * 2.2, peb = r() < 0.5, l = peb ? 0.95 + r() * 0.2 : 0.7;
    for (let yy = -3; yy <= 3; yy++) for (let xx = -3; xx <= 3; xx++) {
      const d = Math.hypot(xx, yy) / rad; if (d > 1) continue;
      const x = (Math.round(x0 + xx) + S) % S, y = (Math.round(y0 + yy) + S) % S, i = y * S + x;
      if (peb) { alb[i * 3] *= l; alb[i * 3 + 1] *= l; alb[i * 3 + 2] *= l; h[i] += (1 - d) * 0.6; }
      else { alb[i * 3] *= 0.8; alb[i * 3 + 1] *= 0.9; alb[i * 3 + 2] *= 0.65; h[i] += (1 - d) * 0.3; }
    }
  }
  const { ap, rp } = pack(alb, rough, S, S);
  return { map: toTex(fromPixels(ap, S, S), true), normalMap: toTex(fromPixels(normalPixels(h, S, S, 4), S, S), false) };
}

export function glowSprite() {
  const c = canvasOf(64, 64), g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (let i = 0; i <= 10; i++) { const t = i / 10; gr.addColorStop(t, `rgba(255,255,255,${(Math.exp(-t * 5) - Math.exp(-5)) / (1 - Math.exp(-5))})`); }
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new CanvasTexture(c);
}
