// Falak-ol-Aflak's textures, all drawn into canvases at start-up (no image files):
//  - brick: the honey-buff fired brick of the walls and the upper towers, laid in thick mud-lime mortar, with the
//    deeper levelling joints every metre or so that read as faint horizontal bands from below, patches of newer
//    paler brick from the restorations, small putlog holes, and dark rain streaks;
//  - stone: the rubble masonry of the lower towers and the base of the walls: rounded river and field stones, grey-buff,
//    set in courses in a pale mortar, with brick levelling courses between;
//  - rock: the conglomerate of the hill (pebbles in a pale cemented matrix) and its grey limestone;
//  - ground: soil with grass, and a leafy cover for the ivy on the slope (the vertex colour gives the hue);
//  - openings: an atlas of a dark arrow slit, a tall timber-latticed window, the gate's arched wooden door, the stone
//    plaque over it and a small square window;
//  - a soft round glow sprite.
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
function normalPixels(h, W, H, strength) {
  const out = new Uint8ClampedArray(W * H * 4), at = (x, y) => h[((y + H) % H) * W + (x + W) % W];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * strength, dy = (at(x, y + 1) - at(x, y - 1)) * strength;
    const l = Math.hypot(dx, dy, 1), i = (y * W + x) * 4;
    out[i] = (-dx / l * 0.5 + 0.5) * 255; out[i + 1] = (dy / l * 0.5 + 0.5) * 255; out[i + 2] = (1 / l * 0.5 + 0.5) * 255; out[i + 3] = 255;
  }
  return out;
}
function packRGB(alb, W, H) {
  const ap = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) { ap[i * 4] = clamp01(alb[i * 3]) * 255; ap[i * 4 + 1] = clamp01(alb[i * 3 + 1]) * 255; ap[i * 4 + 2] = clamp01(alb[i * 3 + 2]) * 255; ap[i * 4 + 3] = 255; }
  return ap;
}
function packGrey(v, W, H) {
  const p = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) { const g = clamp01(v[i]) * 255; p[i * 4] = p[i * 4 + 1] = p[i * 4 + 2] = g; p[i * 4 + 3] = 255; }
  return p;
}
const out = (alb, h, rough, S, T, strength) => ({
  map: toTex(fromPixels(packRGB(alb, S, T), S, T), true),
  normalMap: toTex(fromPixels(normalPixels(h, S, T, strength), S, T), false),
  roughnessMap: toTex(fromPixels(packGrey(rough, S, T), S, T), false),
});

// The brick: one tile is 4 m x 4 m of wall (u along, v up; canvas row 0 is the top). Albedo near the real colour: the
// vertex colour only shades it.
export const BRICK_TILE = 4;
export function brickTextures(S = 512) {
  const r = rng(301), n1 = noise2(302, 16), n2 = noise2(303, 128), n3 = noise2(304, 64), n4 = noise2(305, 8);
  const h = new Float32Array(S * S), alb = new Float32Array(S * S * 3), rough = new Float32Array(S * S);
  const px = S / BRICK_TILE;                       // pixels per metre (128)
  const course = 0.075 * px, bandEvery = 14;       // a course 7.5 cm (brick and joint); a deep levelling joint every 14 courses
  const nC = Math.round(S / course), cH = S / nC;
  // per brick: colour and depth, by row and by a running offset
  const bw = 0.24 * px;                            // brick face length (24 cm)
  // restoration patches: square-edged areas of newer, paler and crisper brick (cells of ~0.9 x 0.6 m, merged in runs)
  const patchAt = (x, y) => { const cx = Math.floor(x / (0.9 * px)), cy = Math.floor(y / (0.6 * px)); const q = Math.sin(cx * 41.3 + cy * 17.9 + Math.floor(cx / 3) * 5.1) * 9173.1; return (q - Math.floor(q)) < 0.025; };
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = y * S + x, u = x / S, v = y / S;
      // the courses are hand-laid: they wander up and down along the wall and vary in height
      const wave = (fbm(n1, u * 1.5 + 5, v * 3, 3) - 0.5) * cH * 1.1 + (fbm(n3, u * 4, v * 2 + 3, 2) - 0.5) * cH * 0.3;
      const yy = y + wave, row = Math.floor(yy / cH), fy = (yy - row * cH) / cH, off = (row % 2) * bw * 0.5 + (((row * 7.31) % 1 + 1) % 1) * 3;
      const band = ((row % bandEvery) + bandEvery) % bandEvery === 0;
      const bx = (x + off) / bw, bi = Math.floor(bx), fx = bx - bi;
      const seed = Math.sin((bi * 127.1 + row * 311.7)) * 43758.5453, br = seed - Math.floor(seed);
      const big = fbm(n1, u * 4, v * 4, 4), grain = fbm(n2, u * 128, v * 128, 2), patch = fbm(n4, u * 2 + 9, v * 2, 3), mot = fbm(n3, u * 16, v * 16, 3);
      const restored = patchAt(x, y) ? 1 : smoothstep(0.6, 0.64, patch) * 0.6;
      // eroded joints: the mortar washed out more in some areas, so the bricks read rounded and the joints dark
      const wash = smoothstep(0.45, 0.7, fbm(n3, u * 5 + 2, v * 5, 3)) * (1 - restored);
      const joint = fy < 0.2 + wash * 0.1 || fx < 0.06 + wash * 0.04;
      // the buff mud-brick colour, mottled; restorations paler and pinker
      let R0 = 0.67, G0 = 0.545, B0 = 0.405;
      // a few broad bands of browner brick where courses of another firing were laid: irregular, not a stripe pattern
      const bn = fbm(n4, row * 0.021 + 3.3, u * 0.6, 3), dband = 1 - 0.14 * smoothstep(0.6, 0.7, bn) - 0.06 * smoothstep(0.45, 0.55, fbm(n1, row * 0.05, u * 1.5 + 7, 2));
      R0 += (br - 0.5) * 0.08 + (big - 0.5) * 0.09; G0 += (br - 0.5) * 0.07 + (big - 0.5) * 0.08; B0 += (br - 0.5) * 0.055 + (big - 0.5) * 0.065;
      R0 = R0 * (1 - restored) + (0.73 + (br - 0.5) * 0.05) * restored; G0 = G0 * (1 - restored) + (0.585 + (br - 0.5) * 0.05) * restored; B0 = B0 * (1 - restored) + (0.45 + (br - 0.5) * 0.04) * restored;
      R0 *= dband; G0 *= dband * 0.985; B0 *= dband * 0.96;
      let k = 0.93 + (grain - 0.5) * 0.18 + (mot - 0.5) * 0.12;
      let hh = 0.6 + (grain - 0.5) * 0.15 + (br - 0.5) * 0.1 - wash * 0.08 * (1 - Math.min(fx, 1 - fx) * 2);
      if (joint) {   // mortar: paler and greyer when full, dark where washed out
        const m = 0.84 + (grain - 0.5) * 0.2, d = 1 - wash * 0.35; R0 = 0.68 * m * d; G0 = 0.585 * m * d; B0 = 0.46 * m * d; hh = 0.25 - wash * 0.2; k = 1;
      }
      if (band && fy < 0.45 && !restored) { R0 *= 0.9; G0 *= 0.88; B0 *= 0.86; hh = 0.18; }  // the deeper levelling joint
      alb[i * 3] = R0 * k; alb[i * 3 + 1] = G0 * k; alb[i * 3 + 2] = B0 * k; h[i] = hh;
      rough[i] = joint ? 0.98 : 0.86 + (grain - 0.5) * 0.1;
    }
  }
  // putlog holes (the scaffold sockets) in rows, dark and deep
  for (let k = 0; k < 4; k++) {
    const y0 = Math.floor(r() * nC) * cH + cH * 0.3, x0 = r() * S, w = 0.12 * px, hh = 0.1 * px;
    for (let yy = 0; yy < hh; yy++) for (let xx = 0; xx < w; xx++) {
      const x = (Math.round(x0 + xx) + S) % S, y = (Math.round(y0 + yy) + S) % S, i = y * S + x;
      alb[i * 3] *= 0.25; alb[i * 3 + 1] *= 0.23; alb[i * 3 + 2] *= 0.22; h[i] = -0.4;
    }
  }
  // rain streaks: long faint vertical darkenings and a few pale lime runs
  for (let k = 0; k < 90; k++) {
    const x0 = r() * S, y0 = r() * S, len = 40 + r() * 300, w = 2 + r() * 7, dark = r() < 0.8 ? 0.05 + r() * 0.1 : -0.06;
    for (let s = 0; s < len; s++) for (let dx = -w; dx <= w; dx++) {
      const x = (Math.round(x0 + dx) + S) % S, y = (Math.round(y0 + s) + S) % S, i = y * S + x;
      const f = (1 - Math.abs(dx) / (w + 0.5)) * (1 - s / len);
      for (let c = 0; c < 3; c++) alb[i * 3 + c] *= 1 - dark * f;
      if (dark > 0.09) h[i] -= 0.25 * f;   // the deeper streaks are runnels the rain has cut
    }
  }
  return out(alb, h, rough, S, S, 5);
}

// Rubble stone: one tile is 4 m x 4 m. Rounded stones of many sizes in rough courses, pale mortar between, a course
// of brick every ~1.1 m to level the work.
export function stoneTextures(S = 512) {
  const r = rng(401), n1 = noise2(402, 32), n2 = noise2(403, 128);
  const px = S / BRICK_TILE;
  const h = new Float32Array(S * S), alb = new Float32Array(S * S * 3), rough = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {   // the mortar bed
    const i = y * S + x, u = x / S, v = y / S, g = fbm(n2, u * 96, v * 96, 2), b = fbm(n1, u * 6, v * 6, 3);
    const m = 0.8 + (g - 0.5) * 0.2 + (b - 0.5) * 0.1;
    alb[i * 3] = 0.7 * m; alb[i * 3 + 1] = 0.62 * m; alb[i * 3 + 2] = 0.5 * m; h[i] = 0.1 + g * 0.08; rough[i] = 0.97;
  }
  const levelEvery = 2.0 * px;
  const stone = (cx, cy, rx, ry, col) => {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1), y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    const wob = r() * 6.28, wa = 0.12 + r() * 0.12;
    for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) {
      const dx = (xx - cx) / rx, dy = (yy - cy) / ry, a = Math.atan2(dy, dx), d = Math.max(Math.abs(dx) * 0.75 + Math.abs(dy) * 0.45, Math.hypot(dx, dy) * 0.9) * (1 + wa * Math.sin(a * 3 + wob) + 0.08 * Math.sin(a * 7 + wob * 2));
      if (d > 1) continue;
      const x = (xx + S) % S, y = (yy + S) % S, i = y * S + x, g = fbm(n2, x / S * 128, y / S * 128, 2);
      const dome = Math.sqrt(1 - d * d), lit = 0.96 + 0.04 * clamp01(-dy * 0.6 - dx * 0.2 + 0.4) * dome;   // a touch of top light
      const k = lit * (0.9 + (g - 0.5) * 0.25);
      alb[i * 3] = col[0] * k; alb[i * 3 + 1] = col[1] * k; alb[i * 3 + 2] = col[2] * k;
      h[i] = 0.3 + Math.min(1, dome * 2.2) * 0.45; rough[i] = 0.88;
    }
  };
  const SC = [[0.66, 0.575, 0.465], [0.7, 0.61, 0.49], [0.61, 0.54, 0.45], [0.64, 0.55, 0.43], [0.57, 0.515, 0.44], [0.54, 0.48, 0.41], [0.73, 0.645, 0.53]];
  for (let band = 0; band < Math.ceil(S / levelEvery); band++) {
    const yb = band * levelEvery;
    // the brick levelling course (3 courses of brick)
    for (let y0 = Math.floor(yb); y0 < Math.min(S, yb + 0.13 * px); y0++) for (let x = 0; x < S; x++) {
      if (fbm(n1, x / S * 5 + band, 3.7, 2) < 0.42) continue;   // the course breaks off where the rubble was rebuilt
      const y = (y0 + Math.round((fbm(n1, x / S * 3, band * 1.7, 2) - 0.5) * 14) + S) % S;
      const i = y * S + x, row = Math.floor((y0 - yb) / (0.067 * px)), f = ((y0 - yb) % (0.067 * px)) / (0.067 * px);
      const bi = Math.floor((x + row * 15) / (0.24 * px)), j = f < 0.25 || ((x + row * 15) % (0.24 * px)) < 2;
      const s = Math.sin(bi * 91.7 + row * 13.1) * 9137.1, br = s - Math.floor(s);
      if (j) { alb[i * 3] = 0.72; alb[i * 3 + 1] = 0.64; alb[i * 3 + 2] = 0.52; h[i] = 0.15; }
      else { alb[i * 3] = 0.7 + br * 0.06; alb[i * 3 + 1] = 0.55 + br * 0.05; alb[i * 3 + 2] = 0.39 + br * 0.04; h[i] = 0.55; }
    }
    // the stones of this band, packed in two or three rough rows
    for (let y = yb + 0.16 * px; y < yb + levelEvery - 0.08 * px;) {
      const rowH = (0.18 + r() * 0.16) * px;
      for (let x = r() * 20; x < S + 20;) {
        const rx = (0.12 + r() * 0.22) * px, ry = Math.min(rowH * 0.5, rx * (0.5 + r() * 0.4));
        stone(x + rx, y + rowH * 0.5 + (r() - 0.5) * 6, rx, ry, ((k, t) => SC[k].map((c) => c * t))(Math.floor(r() * SC.length), 0.9 + r() * 0.2));
        x += rx * 2 + 4 + r() * 9;
      }
      y += rowH + 2;
    }
  }
  return out(alb, h, rough, S, S, 3.5);
}

// The hill's rock: a pale buff conglomerate (cemented gravel and pebbles) and grey limestone. One tile = 6 m.
export function rockTextures(S = 512) {
  const r = rng(501), n1 = noise2(502, 16), n2 = noise2(503, 128), n3 = noise2(504, 32);
  const h = new Float32Array(S * S), alb = new Float32Array(S * S * 3), rough = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x, u = x / S, v = y / S, big = fbm(n1, u * 4, v * 4, 5), g = fbm(n2, u * 128, v * 128, 2), bed = fbm(n3, u * 2, v * 24, 3);
    const k = 0.88 + (big - 0.5) * 0.3 + (g - 0.5) * 0.15 + (bed - 0.5) * 0.12;
    alb[i * 3] = 0.74 * k; alb[i * 3 + 1] = 0.71 * k; alb[i * 3 + 2] = 0.64 * k; h[i] = big * 0.8 + g * 0.2 + bed * 0.3; rough[i] = 0.93;
  }
  for (let k = 0; k < 1500; k++) {   // the pebbles
    const cx = r() * S, cy = r() * S, rad = 1.2 + Math.pow(r(), 3) * 6, l = 0.8 + r() * 0.3, warm = r() < 0.5;
    for (let yy = -Math.ceil(rad); yy <= Math.ceil(rad); yy++) for (let xx = -Math.ceil(rad); xx <= Math.ceil(rad); xx++) {
      const d = Math.hypot(xx, yy * 1.2) / rad; if (d > 1) continue;
      const x = (Math.round(cx + xx) + S) % S, y = (Math.round(cy + yy) + S) % S, i = y * S + x, dome = Math.sqrt(1 - d * d);
      const s = l * (0.85 + 0.25 * dome * clamp01(0.5 - yy / rad));
      alb[i * 3] = (warm ? 0.74 : 0.62) * s; alb[i * 3 + 1] = (warm ? 0.67 : 0.62) * s; alb[i * 3 + 2] = (warm ? 0.57 : 0.6) * s;
      h[i] += dome * 0.25 * rad / 8;
    }
  }
  return out(alb, h, rough, S, S, 3);
}

// The ground: soil and grass, scattered with small leaf-like blobs that read as ivy where the vertex colour is green.
export function groundTextures(S = 256) {
  const r = rng(601), n1 = noise2(602, 32), n2 = noise2(603, 128);
  const h = new Float32Array(S * S), alb = new Float32Array(S * S * 3), rough = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = y * S + x, big = fbm(n1, u * 8, v * 8, 4), grain = fbm(n2, u * 64, v * 64, 2);
    const k = 0.85 + (big - 0.5) * 0.25 + (grain - 0.5) * 0.25;
    alb[i * 3] = k; alb[i * 3 + 1] = k * 0.98; alb[i * 3 + 2] = k * 0.93; h[i] = big * 0.5 + grain * 0.5; rough[i] = 0.96;
  }
  // leaves (ivy) and tufts: little bright and dark blobs that read as a leafy cover where the vertex colour is green
  for (let k = 0; k < 2600; k++) {
    const x0 = r() * S, y0 = r() * S, rad = 1 + r() * 2.6, l = r() < 0.5 ? 1.15 + r() * 0.2 : 0.6 + r() * 0.2;
    for (let yy = -4; yy <= 4; yy++) for (let xx = -4; xx <= 4; xx++) {
      const d = Math.hypot(xx, yy) / rad; if (d > 1) continue;
      const x = (Math.round(x0 + xx) + S) % S, y = (Math.round(y0 + yy) + S) % S, i = y * S + x;
      alb[i * 3] *= l; alb[i * 3 + 1] *= l; alb[i * 3 + 2] *= l; h[i] += (1 - d) * 0.5 * (l > 1 ? 1 : -0.5);
    }
  }
  return out(alb, h, rough, S, S, 4);
}

// Openings atlas: 4 x 2 cells of 128 x 256 px. 0 slit, 1 tall latticed window, 2 arched gate door, 3 plaque,
// 4 small square window, 5 arched niche window, 6 floodlight fixture, 7 lantern.
export const CELL = { slit: 0, tall: 1, door: 2, plaque: 3, square: 4, arch: 5, flood: 6, lantern: 7 };
export function openingTextures() {
  const CW = 128, CH = 256, W = CW * 4, H = CH * 2;
  const c = canvasOf(W, H), g = c.getContext('2d'), r = rng(701);
  g.clearRect(0, 0, W, H);
  const origin = (k) => [(k % 4) * CW, Math.floor(k / 4) * CH];
  const dark = (x, y, w, hh) => { const gr = g.createLinearGradient(x, y, x, y + hh); gr.addColorStop(0, '#0e0b09'); gr.addColorStop(1, '#2a221b'); g.fillStyle = gr; g.fillRect(x, y, w, hh); };
  const archPath = (x, y, w, hh) => { g.beginPath(); g.moveTo(x, y + hh); g.lineTo(x, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w, y + hh); g.closePath(); };
  { // an arrow slit: a narrow dark slot in a reveal of brick
    const [x, y] = origin(CELL.slit);
    g.fillStyle = '#8a6a4a'; g.fillRect(x + 34, y + 20, 60, 216);
    dark(x + 50, y + 34, 28, 188);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 34, y + 20, 60, 10);
  }
  { // the tall window of the gate block: a deep brick reveal, timber lattice over the dark
    const [x, y] = origin(CELL.tall);
    g.fillStyle = '#7d5f42'; g.fillRect(x + 6, y + 6, CW - 12, CH - 12);
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x + 6, y + 6, CW - 12, 14); g.fillRect(x + 6, y + 6, 10, CH - 12);
    dark(x + 18, y + 22, CW - 36, CH - 40);
    g.strokeStyle = '#5a3d25'; g.lineWidth = 4;
    for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(x + 18 + k * (CW - 36) / 4, y + 22); g.lineTo(x + 18 + k * (CW - 36) / 4, y + CH - 18); g.stroke(); }
    for (let k = 1; k < 9; k++) { g.beginPath(); g.moveTo(x + 18, y + 22 + k * (CH - 40) / 9); g.lineTo(x + CW - 18, y + 22 + k * (CH - 40) / 9); g.stroke(); }
    g.fillStyle = '#c9b291'; g.fillRect(x + 2, y + CH - 14, CW - 4, 10);
  }
  { // the gate: a pointed arch of cut brick around a heavy wooden door studded with iron
    const [x, y] = origin(CELL.door);
    g.fillStyle = '#a07a52'; archPath(x + 4, y + 30, CW - 8, CH - 30); g.fill();
    g.fillStyle = '#3a2716'; archPath(x + 18, y + 48, CW - 36, CH - 48); g.fill();
    for (let k = 0; k < 6; k++) { g.fillStyle = `rgba(${90 + r() * 30 | 0},${60 + r() * 20 | 0},${35 + r() * 10 | 0},.9)`; g.fillRect(x + 20 + k * 15, y + 92, 13, CH - 94); }
    g.fillStyle = '#1c1209'; g.fillRect(x + CW / 2 - 1, y + 80, 2, CH - 80);
    for (let yy = 0; yy < 8; yy++) for (let xx = 0; xx < 5; xx++) { g.fillStyle = '#16100a'; g.beginPath(); g.arc(x + 26 + xx * 19, y + 110 + yy * 18, 2, 0, 6.28); g.fill(); }
  }
  { // the carved pediment over the door: a pointed gable of cut brick, a pale carved tympanum with a rosette and scrolls
    const [x, y] = origin(CELL.plaque);
    g.fillStyle = '#a27c55'; g.beginPath(); g.moveTo(x + 2, y + 200); g.lineTo(x + 2, y + 120); g.lineTo(x + CW / 2, y + 56); g.lineTo(x + CW - 2, y + 120); g.lineTo(x + CW - 2, y + 200); g.closePath(); g.fill();
    g.fillStyle = '#c8b392'; g.beginPath(); g.moveTo(x + 14, y + 192); g.lineTo(x + 14, y + 126); g.lineTo(x + CW / 2, y + 74); g.lineTo(x + CW - 14, y + 126); g.lineTo(x + CW - 14, y + 192); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(80,58,38,.8)'; g.lineWidth = 2; g.stroke();
    g.fillStyle = '#9c8a6c'; g.beginPath(); g.arc(x + CW / 2, y + 140, 20, 0, 6.28); g.fill();
    g.fillStyle = '#d6c6a8'; for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28; g.beginPath(); g.ellipse(x + CW / 2 + Math.cos(a) * 11, y + 140 + Math.sin(a) * 11, 6, 3, a, 0, 6.28); g.fill(); }
    g.strokeStyle = 'rgba(90,70,48,.7)'; g.lineWidth = 3;
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(x + CW / 2 + sd * 24, y + 160); g.bezierCurveTo(x + CW / 2 + sd * 40, y + 180, x + CW / 2 + sd * 46, y + 140, x + CW / 2 + sd * 34, y + 128); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 2, y + 196, CW - 4, 6);
  }
  { // a small square window, dark, in a brick frame
    const [x, y] = origin(CELL.square);
    g.fillStyle = '#86664a'; g.fillRect(x + 14, y + 60, CW - 28, 140);
    dark(x + 26, y + 72, CW - 52, 116);
    g.fillStyle = 'rgba(70,45,25,.9)'; g.fillRect(x + CW / 2 - 2, y + 72, 4, 116);
  }
  { // an arched window of a tower: a deep brick reveal under a segmental arch, a timber lattice over the dark
    const [x, y] = origin(CELL.arch);
    g.fillStyle = '#7d5f42'; archPath(x + 10, y + 20, CW - 20, CH - 30); g.fill();
    g.fillStyle = 'rgba(0,0,0,.35)'; archPath(x + 10, y + 20, CW - 20, 40); g.fill();
    g.fillStyle = '#100c09'; archPath(x + 24, y + 36, CW - 48, CH - 56); g.fill();
    g.save(); archPath(x + 24, y + 36, CW - 48, CH - 56); g.clip(); g.strokeStyle = '#4e3520'; g.lineWidth = 3;
    for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(x + 24 + k * (CW - 48) / 4, y + 30); g.lineTo(x + 24 + k * (CW - 48) / 4, y + CH); g.stroke(); }
    for (let k = 1; k < 9; k++) { g.beginPath(); g.moveTo(x, y + 60 + k * 20); g.lineTo(x + CW, y + 60 + k * 20); g.stroke(); }
    g.restore();
    g.fillStyle = '#b89a76'; g.fillRect(x + 6, y + CH - 14, CW - 12, 8);
  }
  { // the two pointed brick hoods over the gate windows: pointed arches of cut brick with their spandrels, side by side
    const [x, y] = origin(CELL.flood);
    g.fillStyle = '#a07b55'; g.fillRect(x, y + 60, CW, 136);
    for (const cx of [x + CW * 0.27, x + CW * 0.73]) {
      const hw = CW * 0.2;
      g.fillStyle = '#7a5a3c'; g.beginPath(); g.moveTo(cx - hw, y + 196); g.lineTo(cx - hw, y + 140); g.quadraticCurveTo(cx - hw, y + 92, cx, y + 70); g.quadraticCurveTo(cx + hw, y + 92, cx + hw, y + 140); g.lineTo(cx + hw, y + 196); g.closePath(); g.fill();
      g.fillStyle = '#5c4129'; g.beginPath(); g.moveTo(cx - hw + 7, y + 196); g.lineTo(cx - hw + 7, y + 142); g.quadraticCurveTo(cx - hw + 7, y + 102, cx, y + 84); g.quadraticCurveTo(cx + hw - 7, y + 102, cx + hw - 7, y + 142); g.lineTo(cx + hw - 7, y + 196); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(210,180,140,.35)'; g.lineWidth = 1.5; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(cx - hw + 3, y + 150 + k * 9); g.lineTo(cx + hw - 3, y + 150 + k * 9); g.stroke(); }
    }
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x, y + 60, CW, 5);
  }
  { // a low blind arch in the curtain, its brick infill dark and eroded at the edges
    const [x, y] = origin(CELL.lantern);
    g.fillStyle = 'rgba(70,50,32,.85)'; archPath(x + 4, y + 30, CW - 8, CH - 34); g.fill();
    g.fillStyle = 'rgba(38,27,18,.92)'; archPath(x + 14, y + 44, CW - 28, CH - 50); g.fill();
    for (let k = 0; k < 120; k++) { g.fillStyle = `rgba(${60 + r() * 50 | 0},${42 + r() * 30 | 0},${26 + r() * 20 | 0},${0.3 + r() * 0.4})`; g.fillRect(x + 14 + r() * (CW - 28), y + 90 + r() * (CH - 100), 6 + r() * 10, 3); }
  }
  const map = toTex(c, true, ClampToEdgeWrapping);
  const cell = (k) => [(k % 4) / 4, 1 - (Math.floor(k / 4) + 1) / 2];
  return { map, cell };
}

export function glowSprite() {
  const c = canvasOf(64, 64), g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (let i = 0; i <= 10; i++) { const t = i / 10; gr.addColorStop(t, `rgba(255,255,255,${(Math.exp(-t * 5) - Math.exp(-5)) / (1 - Math.exp(-5))})`); }
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new CanvasTexture(c);
}

function smoothstep(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }

// The retaining walls of the ramp and the park: coursed blocks of buff limestone, 0.25-0.35 m high and 0.4-0.9 m
// long, in a grey cement joint, the faces pitched (rough), stained dark at the foot and streaked under the coping.
// One tile = 4 m x 4 m.
export function blockTextures(S = 512) {
  const r = rng(801), n1 = noise2(802, 16), n2 = noise2(803, 128), n3 = noise2(804, 32);
  const px = S / 4, h = new Float32Array(S * S), alb = new Float32Array(S * S * 3), rough = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) { alb[i * 3] = 0.5; alb[i * 3 + 1] = 0.48; alb[i * 3 + 2] = 0.44; h[i] = 0.1; rough[i] = 0.98; }
  const J = 2.2;   // joint width in px (~1.7 cm)
  for (let y = 0; y < S;) {
    const ch = Math.round((0.25 + r() * 0.1) * px); const yy1 = Math.min(S, y + ch);
    for (let x = -r() * 60; x < S;) {
      const bl = (0.4 + r() * 0.5) * px, tone = 0.86 + r() * 0.2, warm = (r() - 0.5) * 0.06, dish = r();
      for (let yy = y; yy < yy1; yy++) for (let xx = Math.max(0, Math.floor(x)); xx < Math.min(S, Math.floor(x + bl)); xx++) {
        const i = yy * S + xx, ex = Math.min(xx - x, x + bl - xx), ey = Math.min(yy - y, yy1 - yy);
        if (ex < J || ey < J) continue;
        const u = xx / S, v = yy / S, g = fbm(n2, u * 128, v * 128, 3), pit = fbm(n3, u * 24 + dish * 7, v * 24, 3);
        const edge = Math.min(1, Math.min(ex, ey) / 7);                                    // the pitched face bulges
        const k = tone * (0.9 + (g - 0.5) * 0.25 + (pit - 0.5) * 0.18) * (0.9 + 0.1 * edge);
        alb[i * 3] = (0.7 + warm) * k; alb[i * 3 + 1] = 0.63 * k; alb[i * 3 + 2] = (0.5 - warm * 0.5) * k;
        h[i] = 0.35 + edge * 0.35 + pit * 0.25 + g * 0.1; rough[i] = 0.9;
      }
      x += bl;
    }
    y = yy1;
  }
  // stains: dark damp at random places, faint streaks down from the top
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x, u = x / S, v = y / S, b = fbm(n1, u * 3, v * 3, 4), st = fbm(n3, u * 40, v * 2, 2);
    const k = 1 - 0.28 * Math.max(0, b - 0.52) * 3 - 0.12 * Math.max(0, st - 0.55) * 3;
    alb[i * 3] *= k; alb[i * 3 + 1] *= k; alb[i * 3 + 2] *= k * 0.98;
  }
  return out(alb, h, rough, S, S, 4);
}

// the paving of the courts, halls and roofs: square bricks a quarter of a metre wide in a sandy joint, each a little
// different in tone and worn at the edges. One tile = 2 m x 2 m; near white, the vertex colour gives the hue.
export function paverTextures(S = 512) {
  const r = rng(901), n1 = noise2(902, 16), n2 = noise2(903, 128), P = S / 8, J = 2.4, tone = Array.from({ length: 64 }, () => 0.8 + r() * 0.22);
  const h = new Float32Array(S * S), alb = new Float32Array(S * S * 3), rough = new Float32Array(S * S).fill(0.92);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x, w = (fbm(n1, x / S * 8, y / S * 8, 2) - 0.5) * 3, bx = Math.floor(x / P), by = Math.floor(y / P), ex = Math.min(x - bx * P, (bx + 1) * P - x) + w, ey = Math.min(y - by * P, (by + 1) * P - y) - w;
    const e = Math.min(ex, ey), g = fbm(n2, x / S * 64, y / S * 64, 3), b = fbm(n1, x / S * 4, y / S * 4, 3), k = e < J ? 0.6 : tone[by * 8 + bx] * (0.9 + (g - 0.5) * 0.3 + (b - 0.5) * 0.2);
    alb[i * 3] = k; alb[i * 3 + 1] = k * 0.985; alb[i * 3 + 2] = k * 0.96; h[i] = Math.min(1, Math.max(0, (e - J) / 5)) * 0.6 + g * 0.2;
  }
  return out(alb, h, rough, S, S, 2.5);
}
// a window's pane: a close timber lattice, brown on what lies behind it (white: the colour is the material's)
export function latticeTexture() {
  const c = canvasOf(256, 384), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 384);
  for (let k = 0; k <= 8; k++) { g.fillStyle = '#3a2413'; g.fillRect(k * 31 - 1, 0, 11, 384); g.fillStyle = 'rgba(255,220,170,.2)'; g.fillRect(k * 31 - 1, 0, 2, 384); }
  for (let k = 0; k <= 13; k++) { g.fillStyle = '#412916'; g.fillRect(0, k * 29 - 1, 256, 10); g.fillStyle = 'rgba(255,220,170,.22)'; g.fillRect(0, k * 29 - 1, 256, 2); }
  g.fillStyle = '#331f10'; for (const [x, y, w, h] of [[0, 0, 12, 384], [244, 0, 12, 384], [0, 370, 256, 14]]) g.fillRect(x, y, w, h);
  return toTex(c, true, ClampToEdgeWrapping);
}

// the brickwork seen from close by, in the courts and rooms: courses of 7.7 cm in a pale recessed joint, every brick its
// own tone from buff to brown, chipped at the arrises. One tile = 2 m x 2 m.
export function courseTextures(S = 1024) {
  const n1 = noise2(1002, 16), n2 = noise2(1003, 256), n3 = noise2(1004, 64), h = new Float32Array(S * S), alb = new Float32Array(S * S * 3), rough = new Float32Array(S * S);
  const NC = 26, NB = 9, cH = S / NC, bW = S / NB, hs = (a, b) => { const q = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return q - Math.floor(q); };
  for (let y = 0; y < S; y++) {
    const row = Math.floor(y / cH);
    for (let x = 0; x < S; x++) {
      const i = y * S + x, g = n2(x / S * 256, y / S * 256), m = fbm(n3, x / S * 32, y / S * 32, 3), w = (m - 0.5) * 7;
      const off = (row % 2) * 0.5 * bW + (hs(row, 3) - 0.5) * 12, xx = (x + off + S) % S, bi = Math.floor(xx / bW) % NB, ex = Math.min(xx % bW, bW - xx % bW) + w, ey = Math.min(y - row * cH, (row + 1) * cH - y) + w * 0.7;
      const e = Math.min(ex, ey), t = hs(bi + 1, row + 1), u = hs(bi + 7, row + 5), big = fbm(n1, x / S * 4, y / S * 4, 3);
      if (e < 5.5) { const k = 0.86 + (g - 0.5) * 0.2 + (big - 0.5) * 0.15; alb[i * 3] = 0.72 * k; alb[i * 3 + 1] = 0.63 * k; alb[i * 3 + 2] = 0.52 * k; h[i] = 0.1 + g * 0.08; rough[i] = 0.97; continue; }
      const k = (0.82 + t * 0.26) * (0.94 + (g - 0.5) * 0.22 + (m - 0.5) * 0.22) * (0.92 + big * 0.16), dk = u < 0.12 ? 0.8 : 1;
      alb[i * 3] = 0.76 * k * dk; alb[i * 3 + 1] = (0.595 + (u - 0.5) * 0.05) * k * dk; alb[i * 3 + 2] = (0.445 + (u - 0.5) * 0.07) * k * dk; h[i] = 0.35 + Math.min(1, (e - 5.5) / 6) * 0.4 + g * 0.1 + (t - 0.5) * 0.1; rough[i] = 0.9;
    }
  }
  return out(alb, h, rough, S, S, 3);
}
// the town's blocks: rows of windows in plain render, one cell = 3.2 m x 3.2 m
export function townTexture() {
  const c = canvasOf(128, 128), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(90,85,80,.35)'; g.fillRect(0, 120, 128, 4);
  g.fillStyle = '#e8e4dc'; g.fillRect(30, 34, 68, 60); g.fillStyle = '#4a5560'; g.fillRect(34, 38, 60, 52); g.fillStyle = '#e8e4dc'; g.fillRect(62, 38, 4, 52); g.fillStyle = 'rgba(180,200,215,.35)'; g.fillRect(34, 38, 28, 22); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(30, 94, 68, 5);
  return toTex(c, true);
}
