// Carving as a texture: a height drawn on a canvas becomes the slope of its surface, the shade in its hollows and a mask
// for gilding, all in one map (r, g the slope; b the shade; a the mask: 0.5 plain, 1 gilt, 0 the coloured ground).
import { DataTexture, RGBAFormat, UnsignedByteType, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, ClampToEdgeWrapping } from 'three';

export const canvas = (w, h, fill) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); if (fill) { g.fillStyle = fill; g.fillRect(0, 0, w, h); } return g; };
// a box blur in both directions, `r` pixels to either side; running sums, so the cost does not grow with r
export function blur(src, W, H, r, wrap) {
  const t = new Float32Array(W * H), o = new Float32Array(W * H), n = 2 * r + 1, ix = (i, L) => (wrap ? (i + L * 4) % L : i < 0 ? 0 : i >= L ? L - 1 : i);
  for (let y = 0; y < H; y++) { let s = 0; const q = y * W; for (let k = -r; k <= r; k++) s += src[q + ix(k, W)]; for (let x = 0; x < W; x++) { t[q + x] = s / n; s += src[q + ix(x + r + 1, W)] - src[q + ix(x - r, W)]; } }
  for (let x = 0; x < W; x++) { let s = 0; for (let k = -r; k <= r; k++) s += t[ix(k, H) * W + x]; for (let y = 0; y < H; y++) { o[y * W + x] = s / n; s += t[ix(y + r + 1, H) * W + x] - t[ix(y - r, H) * W + x]; } }
  return o;
}
// `g` the height (grey), `m` the mask (grey, optional); `k` how steep, `ao` how dark the hollows, `round` pixels of rounding
export function reliefTexture(g, m, { k = 2.2, ao = 1.6, round = 2, wrap = false } = {}) {
  const W = g.canvas.width, H = g.canvas.height, d = g.getImageData(0, 0, W, H).data, md = m?.getImageData(0, 0, W, H).data;
  let h = new Float32Array(W * H); for (let i = 0; i < h.length; i++) h[i] = d[i * 4] / 255;
  const s = round ? blur(h, W, H, round, wrap) : h, wide = blur(s, W, H, Math.round(W / 90), wrap), px = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, x0 = x ? x - 1 : wrap ? W - 1 : 0, x1 = x < W - 1 ? x + 1 : wrap ? 0 : x, y0 = y ? y - 1 : wrap ? H - 1 : 0, y1 = y < H - 1 ? y + 1 : wrap ? 0 : y;
    const nx = (s[y * W + x0] - s[y * W + x1]) * k, ny = (s[y1 * W + x] - s[y0 * W + x]) * k, l = 1 / Math.sqrt(1 + nx * nx + ny * ny), a = 1 - ao * Math.max(0, wide[i] - s[i]), o = ((H - 1 - y) * W + x) * 4;
    px[o] = (nx * l * 0.5 + 0.5) * 255; px[o + 1] = (ny * l * 0.5 + 0.5) * 255; px[o + 2] = Math.max(0.15, Math.min(1, a)) * 255; px[o + 3] = md ? md[i * 4] : 128;
  }
  const t = new DataTexture(px, W, H, RGBAFormat, UnsignedByteType); t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8;
  t.wrapS = t.wrapT = wrap ? RepeatWrapping : ClampToEdgeWrapping; t.needsUpdate = true; return t;
}

// ---- scrollwork: a region is packed with circles, biggest first, and each becomes a curling stem with leaves joined to its
// neighbour, the way the plaster of the halls is filled (halls-81, halls-54). `dist(x, y)` is how far inside the region a point lies
export function packCircles([x0, y0, x1, y1], dist, rMax, rMin, step) {
  const nx = Math.ceil((x1 - x0) / step), ny = Math.ceil((y1 - y0) / step), D = new Float32Array(nx * ny), out = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) D[j * nx + i] = dist(x0 + (i + 0.5) * step, y0 + (j + 0.5) * step);
  for (let n = 0; n < 400; n++) {
    let b = -1, bd = rMin; for (let i = 0; i < D.length; i++) { const v = D[i] > rMax ? rMax : D[i]; if (v > bd) { bd = v; b = i; } } if (b < 0) break;
    const x = x0 + (b % nx + 0.5) * step, y = y0 + (Math.floor(b / nx) + 0.5) * step; out.push([x, y, bd]);
    const reach = Math.ceil((bd + rMax) / step), bi = b % nx, bj = Math.floor(b / nx);
    for (let j = Math.max(0, bj - reach); j < Math.min(ny, bj + reach); j++) for (let i = Math.max(0, bi - reach); i < Math.min(nx, bi + reach); i++) { const q = j * nx + i, e = Math.hypot((i - bi) * step, (j - bj) * step) - bd * 0.97; if (e < D[q]) D[q] = e; }
  }
  return out;
}
export function scrolls(g, C, hi = '#fff', lo = '#b8b8b8') {
  g.lineCap = g.lineJoin = 'round';
  const curl = (x, y, r, a0, dir, w, col, turns = 1.45) => { let px = 0, py = 0; for (let i = 0; i <= 26; i++) { const t = i / 26, rr = r * (0.8 - 0.62 * t), a = a0 + dir * t * turns * 6.283, qx = x + Math.cos(a) * rr, qy = y + Math.sin(a) * rr; if (i) { g.strokeStyle = col; g.lineWidth = w * (1 - 0.45 * t); g.beginPath(); g.moveTo(px, py); g.lineTo(qx, qy); g.stroke(); } px = qx; py = qy; } };
  C.forEach(([x, y, r], n) => {
    let best = null, bd = 1e9; for (let k = 0; k < n; k++) { const e = Math.hypot(C[k][0] - x, C[k][1] - y) - C[k][2] - r; if (e < bd) { bd = e; best = C[k]; } }
    const a0 = best ? Math.atan2(best[1] - y, best[0] - x) : 1.2, dir = n % 2 ? 1 : -1;
    if (best) { const cx = Math.cos(a0), cy = Math.sin(a0); g.strokeStyle = hi; g.lineWidth = r * 0.42; g.beginPath(); g.moveTo(x + cx * r * 0.8, y + cy * r * 0.8); g.lineTo(best[0] - cx * best[2] * 0.72, best[1] - cy * best[2] * 0.72); g.stroke(); }
    curl(x, y, r, a0, dir, r * 0.44, hi); curl(x, y, r, a0, dir, r * 0.09, lo);
    g.fillStyle = hi; g.beginPath(); g.arc(x, y, r * 0.24, 0, 7); g.fill();
    // leaves thrown outward from the curl
    for (let i = 0; i < 4; i++) { const a = a0 + dir * (0.9 + i * 1.25), rr = r * (0.82 - i * 0.05); g.save(); g.translate(x + Math.cos(a) * rr, y + Math.sin(a) * rr); g.rotate(a + dir * 0.7); g.beginPath(); g.ellipse(r * 0.12, 0, r * 0.3, r * 0.15, 0, 0, 7); g.fill(); g.restore(); }
  });
}

// ---- the gilt roundel: the word «الله» in the halls' own square-cut letters inside a ring, drawn after the close-up halls-81
// (the same word on halls-03 and halls-23). Unit radius, y up; the letters from the right: alef, two lams, heh.
const LETTERS = [
  [[0.575, 0.38], [0.575, -0.32], [0.80, -0.32], [0.80, -0.17], [0.72, -0.17], [0.72, 0.2], [0.79, 0.22], [0.68, 0.4]],
  [[0.33, 0.68], [0.33, -0.46], [0.27, -0.57], [0.19, -0.56], [0.16, -0.46], [0.16, -0.17], [-0.10, -0.17], [-0.10, 0.52], [-0.02, 0.54], [-0.02, 0.6], [-0.14, 0.73], [-0.23, 0.72], [-0.23, -0.44], [-0.28, -0.54], [-0.36, -0.53], [-0.38, -0.44], [-0.38, 0.63], [-0.47, 0.6], [-0.63, 0.46], [-0.51, 0.44], [-0.51, 0.03], [-0.72, -0.28], [-0.51, -0.29], [-0.51, -0.5], [-0.45, -0.64], [-0.32, -0.7], [-0.19, -0.66], [-0.11, -0.5], [-0.10, -0.31], [0.01, -0.31], [0.02, -0.55], [0.1, -0.72], [0.24, -0.78], [0.38, -0.71], [0.46, -0.55], [0.47, 0.47], [0.55, 0.5], [0.44, 0.65]],
];
const EYE = [[-0.51, -0.04], [-0.585, -0.13], [-0.51, -0.14]];
export function roundel(g, m, x, y, r) {
  const poly = (c, P, f) => { c.fillStyle = f; c.beginPath(); P.forEach(([a, b], i) => (i ? c.lineTo(x + a * r, y + b * r) : c.moveTo(x + a * r, y + b * r))); c.closePath(); c.fill(); }, disc = (c, k, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r * k, 0, 7); c.fill(); };
  disc(g, 1.12, '#5a5a5a'); disc(g, 1, '#fff'); disc(g, 0.85, '#505050'); disc(m, 1, '#fff'); disc(m, 0.85, '#808080');
  for (const P of LETTERS) { poly(g, P, '#f4f4f4'); poly(m, P, '#fff'); } poly(g, EYE, '#505050'); poly(m, EYE, '#808080');
}
