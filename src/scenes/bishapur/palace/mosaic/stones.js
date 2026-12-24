// The mosaics' stones: a drawing made with plain shapes is laid again in small cut stones, about 8 mm each (report II, plates A, IX, XII, XIV: some 40 rows to a head), in rows that bend a little, each stone with its
// own tone, a dusty joint round it. Colours are those the report names panel by panel (pp. 38-60); its two colour plates were looked at for their tone.
import { CanvasTexture, SRGBColorSpace } from 'three';
import { mulberry } from '../plan.js';

export const PPM = 500;   // points of a canvas to a metre: a stone is 4 of them, 8 mm
export const C = { white: '#ece4d2', cream: '#dfcfa9', black: '#2e2c2e', grey: '#77767a', pale: '#b9b8b2', brown: '#5c3322', tan: '#a9713f', ochre: '#c99a45', gold: '#d8b552', red: '#a33a2b', garnet: '#6e2025', rose: '#d99583', blush: '#e8c3ac', skin: '#efd5bb', brick: '#b8603f', jade: '#5d8a78', green: '#93ab8c', leaf: '#c4d0b4', blue: '#a9c3c9', sky: '#7f9fab', mauve: '#9a7583', violet: '#6b4557' };

export const STONE = 4 / PPM;
export function board(w, h) {   // w, h in metres; drawn on in metres
  const c = document.createElement('canvas'); c.width = Math.round(w * PPM); c.height = Math.round(h * PPM); const g = c.getContext('2d', { willReadFrequently: true });
  g.scale(PPM, PPM); g.lineCap = 'round'; g.lineJoin = 'round'; g.fillStyle = C.white; g.fillRect(0, 0, w, h); return [c, g];
}
export function lay(c, seed = 1, scale = 1) {
  const g = c.getContext('2d'), w = c.width, h = c.height, S = g.getImageData(0, 0, w, h).data, out = g.createImageData(w, h), D = out.data, r = mulberry(seed), q = 4 * scale, N = 4096, tone = new Float32Array(N), warm = new Float32Array(N), jit = new Float32Array(N);
  for (let i = 0; i < N; i++) { tone[i] = 0.86 + r() * 0.24; warm[i] = (r() - 0.5) * 0.06; jit[i] = r(); }
  const bend = new Float32Array(w), lean = new Float32Array(h); for (let x = 0; x < w; x++) bend[x] = Math.sin(x * 0.021 + seed) * 1.7 + Math.sin(x * 0.0083 + seed * 2.1) * 2.6; for (let y = 0; y < h; y++) lean[y] = Math.sin(y * 0.031 + seed) * 1.3;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = (y + bend[x]) / q + 64, row = Math.floor(v), fv = v - row, u = (x + lean[y]) / q + jit[(row * 7) & 4095] + 64, col0 = Math.floor(u), k0 = (row * 131 + col0 * 17) & 4095, cut = 0.16 * jit[k0], fu = u - col0;   // each stone a little narrower or wider than the next
    const col = fu < cut ? col0 - 1 : col0, k = (row * 131 + col * 17) & 4095, a = fu < cut ? fu + 1 : fu, cx = Math.min(w - 1, Math.max(0, Math.round((col + 0.55 - 64 - jit[(row * 7) & 4095]) * q - lean[y]))), cy = Math.min(h - 1, Math.max(0, Math.round((row + 0.5 - 64) * q - 1)));   // (the picture bends with its rows)
    const s = (cy * w + cx) * 4, i = (y * w + x) * 4, edge = Math.max(0, 1 - Math.min(fv, 1 - fv, a - cut, 1 + 0.16 * jit[(k + 17) & 4095] - a) * q / 0.85) * 0.62, m = tone[k];
    for (let b = 0; b < 3; b++) { const col1 = S[s + b] * m * (1 + (b === 0 ? warm[k] : b === 2 ? -warm[k] : 0)), joint = [142, 128, 108][b]; D[i + b] = col1 * (1 - edge) + joint * edge; } D[i + 3] = 255;
  }
  g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(out, 0, 0); return c;
}
export function texture(c) { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 16; return t; }
// a drawing clipped to a rectangle, in its own frame: rows of stones round it from the edge inwards, then the picture
export function panel(g, x, y, w, h, frame, draw, ground = C.white) {
  g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, w, h); g.clip(); let e = 0; for (const [c, rows] of frame) { g.fillStyle = c; g.fillRect(e, e, w - 2 * e, h - 2 * e); e += rows * STONE; } g.fillStyle = ground; g.fillRect(e, e, w - 2 * e, h - 2 * e);
  g.beginPath(); g.rect(e, e, w - 2 * e, h - 2 * e); g.clip(); g.translate(e, e); draw(g, w - 2 * e, h - 2 * e); g.restore();
}
