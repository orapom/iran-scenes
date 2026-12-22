// The painted and shallow plaster ornament of the bath, dark ink on cream plaster: bands of two rows of diamonds (r0042, r0044), scroll
// bands between lines and toothed bands in black and red (r0005, r0059), dense flowers on a dark ground (r0044), and the motifs of the
// warm room: the heart and crescent palmette of the walls (r0021) and the ewer of the vaults (r0005, r0015).
import { MeshStandardMaterial } from 'three';
import { rng, noise2 } from '../../../tex.js';
import { canvas, texture } from './canvas.js';

export const meta = {
  id: 'arg-karim-khan/bath-paint', name: { fa: 'نقش‌های گرمابه', en: 'Bath ornament' },
  kind: 'material', place: 'arg-karim-khan', made: 'code', size: { w: 2, d: 0, h: 0.15 }, sources: ['r0042, r0044 (diamonds, flowers), r0005, r0059, r0015 (bands, ewers), r0021 (palmette)'], budget: { tris: 2 },
};
export const INK = 'rgb(92,86,75)', CREAM = 'rgb(214,204,182)', RED = 'rgb(134,66,58)';
function worn(g, w, h, seed, amount = 1) {   // rubbed plaster: patches where the ink is gone, a slight mottle
  const im = g.getImageData(0, 0, w, h), n = noise2(seed, 32), r = rng(seed);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = (y * w + x) * 4; if (!im.data[p + 3]) continue; const k = Math.max(0, Math.min(.75, (n(x / 37, y / 37) * .7 + n(x / 9, y / 9) * .4 - .72) * 4)) * amount, l = .9 + .16 * n(x / 60, y / 60) + .06 * (r() - .5); for (let c = 0; c < 3; c++) im.data[p + c] = (im.data[p + c] * (1 - k) + [214, 204, 182][c] * k) * l; }
  g.putImageData(im, 0, 0);
}
const mat = (g, more = {}) => { const map = texture(g); map.anisotropy = 4; return new MeshStandardMaterial({ map, roughness: 1, ...more }); };
// bands: one tile is 2 m long
export function diamondBand(red = false) {
  const W = 2048, H = 160, g = canvas(W, H), n = 20, p = W / n; g.fillStyle = CREAM; g.fillRect(0, 0, W, H); g.fillStyle = INK; g.fillRect(0, 0, W, 9); g.fillRect(0, H - 9, W, 9);
  const d = (x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - a, y); g.lineTo(x, y - b); g.lineTo(x + a, y); g.lineTo(x, y + b); g.fill(); };
  for (let i = 0; i <= n; i++) { if (red) { d(i * p, H / 2, p * .43, 60, i % 2 ? INK : RED); continue; } for (const [y, o] of [[47, 0], [H - 47, .5]]) d((i + o) * p, y, p * .4, 31, INK); }
  worn(g, W, H, 811); return mat(g);
}
export function scrollBand() {
  const W = 2048, H = 160, g = canvas(W, H), n = 10, p = W / n; g.fillStyle = CREAM; g.fillRect(0, 0, W, H); g.strokeStyle = g.fillStyle = INK; for (const y of [6, 22, H - 22, H - 6]) { g.lineWidth = y === 6 || y === H - 6 ? 8 : 4; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.lineWidth = 9; g.beginPath(); for (let x = 0; x <= W; x += 4) g.lineTo(x, H / 2 + 24 * Math.sin(x / p * Math.PI)); g.stroke();
  for (let i = 0; i < n * 2; i++) { const x = (i + .5) * p / 2, s = i % 2 ? 1 : -1; for (const [dx, a, q] of [[-16, -.9, 34], [14, .7, 30], [30, -.3, 24]]) { g.save(); g.translate(x + dx, H / 2 + s * 6); g.rotate(a * s); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(q * .5, -q * .6, q, 0); g.quadraticCurveTo(q * .5, q * .35, 0, 0); g.fill(); g.restore(); } g.lineWidth = 6; g.beginPath(); g.arc(x, H / 2 - s * 20, 13, 0, 5); g.stroke(); }
  worn(g, W, H, 823); return mat(g);
}
export function toothBand() {
  const W = 2048, H = 128, g = canvas(W, H), n = 26, p = W / n; g.fillStyle = CREAM; g.fillRect(0, 0, W, H); g.fillStyle = INK; g.fillRect(0, 0, W, 8); g.fillRect(0, H - 8, W, 8);
  for (let i = 0; i <= n; i++) { g.fillStyle = INK; g.beginPath(); g.moveTo((i - .42) * p, 14); g.lineTo((i + .42) * p, 14); g.lineTo(i * p, 70); g.fill(); g.fillStyle = RED; g.beginPath(); g.moveTo((i + .08) * p, H - 14); g.lineTo((i + .92) * p, H - 14); g.lineTo((i + .5) * p, 58); g.fill(); }
  worn(g, W, H, 829, 1.1); return mat(g);
}
// flowers and leaves on a winding stem, cream on dark: one tile of 1 m
export function flowers() {
  const S = 768, g = canvas(S, S), r = rng(853); g.fillStyle = 'rgb(88,83,73)'; g.fillRect(0, 0, S, S); g.strokeStyle = g.fillStyle = 'rgb(206,197,176)'; g.lineWidth = 4;
  const all = (f) => { for (const a of [-S, 0, S]) for (const b of [-S, 0, S]) { g.save(); g.translate(a, b); f(); g.restore(); } };
  for (let i = 0; i < 26; i++) { const x = r() * S, y = r() * S, a = r() * 6.28, q = 50 + 40 * r(); all(() => { g.beginPath(); g.arc(x, y, q, a, a + 3.6); g.stroke(); }); }
  for (let i = 0; i < 250; i++) { const x = r() * S, y = r() * S, q = 11 + 11 * r(), a0 = r() * 6; if (r() < .55) all(() => { for (let k = 0; k < 6; k++) { const a = a0 + k / 6 * 6.283; g.beginPath(); g.ellipse(x + q * .62 * Math.cos(a), y + q * .62 * Math.sin(a), q * .46, q * .3, a, 0, 7); g.fill(); } g.fillStyle = 'rgb(88,83,73)'; g.beginPath(); g.arc(x, y, q * .22, 0, 7); g.fill(); g.fillStyle = 'rgb(206,197,176)'; }); else all(() => { g.save(); g.translate(x, y); g.rotate(a0); g.beginPath(); g.moveTo(-q, 0); g.quadraticCurveTo(0, -q * .7, q * 1.3, 0); g.quadraticCurveTo(0, q * .7, -q, 0); g.fill(); g.restore(); }); }
  worn(g, S, S, 857, .6); return mat(g);
}
// one half of a motif drawn twice, mirrored; the shape in ink with cream scrolls inside
function motif(w, h, shape, scrolls) {
  const g = canvas(w, h); for (const s of [1, -1]) { g.save(); g.translate(w / 2, 0); g.scale(s, 1); g.fillStyle = INK; g.beginPath(); shape(g); g.fill(); g.strokeStyle = CREAM; g.lineCap = 'round'; for (const [lw, ...c] of scrolls) { g.lineWidth = lw; g.beginPath(); g.moveTo(c[0], c[1]); for (let i = 2; i < c.length; i += 6) g.bezierCurveTo(...c.slice(i, i + 6)); g.stroke(); } g.restore(); }
  worn(g, w, h, 863, .5); return mat(g, { alphaTest: .5, side: 2 });
}
export const palmette = () => motif(512, 768, (g) => {
  // the small cap, the heart, the neck and the crescent
  g.moveTo(-1, 14); g.quadraticCurveTo(14, 44, 40, 48); g.quadraticCurveTo(76, 50, 88, 74); g.quadraticCurveTo(70, 92, 40, 90); g.quadraticCurveTo(26, 104, 24, 128); g.lineTo(26, 150); g.bezierCurveTo(60, 120, 140, 112, 158, 176); g.bezierCurveTo(176, 256, 96, 318, 44, 396); g.bezierCurveTo(28, 424, 26, 452, 60, 478); g.bezierCurveTo(100, 502, 140, 494, 128, 462); g.bezierCurveTo(118, 440, 92, 452, 96, 470); g.bezierCurveTo(76, 440, 116, 402, 158, 424); g.bezierCurveTo(222, 460, 214, 560, 146, 616); g.bezierCurveTo(98, 654, 34, 664, -1, 744); g.closePath();
}, [[9, 10, 190, 40, 130, 128, 130, 132, 190, 134, 246, 66, 246, 70, 200, 74, 170, 112, 176, 104, 204], [8, 8, 330, 30, 280, 92, 292, 104, 250], [7, 14, 210, 14, 236, 40, 236, 46, 262], [9, 4, 560, 60, 500, 180, 560, 184, 480], [8, 8, 640, 40, 580, 112, 596, 150, 540], [7, 10, 600, 40, 560, 90, 556, 100, 584], [6, 6, 66, 30, 60, 50, 66, 66, 74], [6, 60, 150, 90, 128, 140, 140, 146, 190], [6, 30, 300, 60, 270, 60, 240, 34, 236], [7, 60, 520, 90, 500, 140, 520, 176, 470], [6, 20, 690, 40, 640, 90, 630, 120, 600], [5, 30, 500, 46, 480, 80, 500, 96, 520], [5, 70, 160, 90, 170, 90, 200, 70, 206]]);
export const ewer = () => motif(384, 512, (g) => {
  g.moveTo(-1, 18); g.lineTo(54, 34); g.quadraticCurveTo(66, 48, 44, 60); g.lineTo(26, 84); g.lineTo(28, 128); g.bezierCurveTo(130, 150, 168, 220, 140, 290); g.bezierCurveTo(118, 344, 60, 366, 30, 390); g.lineTo(28, 420); g.quadraticCurveTo(90, 432, 98, 470); g.lineTo(-1, 474); g.closePath();
}, [[9, 6, 180, 50, 150, 118, 190, 108, 240, 96, 284, 40, 276, 50, 238], [8, 6, 340, 30, 290, 90, 320, 112, 270], [7, 8, 230, 20, 260, 20, 290, 8, 310], [6, 8, 452, 30, 440, 60, 446, 74, 460]]);
export function build() { return diamondBand(); }
