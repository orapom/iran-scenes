// The coloured glass of the lattice windows as it glows from inside (r0251, r0255; palette also r0345): big cream (some
// amber) rosettes of sixteen petals with a scalloped red rim, on a blue and violet ground set with small white-and-blue
// flowers and green stars; a border of small rosettes between red and white lines. Lit by the sky outside: a basic
// material whose brightness the part sets for day and night.
import { MeshBasicMaterial } from 'three';
import { noise2 } from '../../../tex.js';
import { canvas, texture } from './canvas.js';

export const meta = {
  id: 'arg-karim-khan/orosi-glass', name: { fa: 'شیشهٔ رنگی ارسی', en: 'Coloured orosi glass' },
  kind: 'material', place: 'arg-karim-khan', made: 'code',
  sources: ['inventory #41: r0251 (whole head and border), r0255 (with the three lower panels), r0345 (stick and glass detail)'],
};
const C = { blue: '#2438a8', violet: '#4a3596', red: '#c02a26', cream: '#f4e6b4', amber: '#e9c766', green: '#2f7f56', white: '#e8ecf0', sky: '#6f9bd8', stick: '#2a1a12' }, TAU = Math.PI * 2;
const vary = (g, w, h, seed) => { const r = noise2(seed, 32), im = g.getImageData(0, 0, w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = (y * w + x) * 4, l = .82 + .36 * r(x / w * 32, y / h * 32); for (let c = 0; c < 3; c++) im.data[p + c] *= l; } g.putImageData(im, 0, 0); };
// petals: n wedges from r0 to r1 with rounded ends, each outlined by the lattice stick
function petals(g, x, y, r0, r1, n, col, stick, a0 = 0) {
  for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, d = Math.PI / n, e = r1 * (1 - .9 * Math.sin(d));
    g.beginPath(); g.moveTo(x + r0 * Math.cos(a), y + r0 * Math.sin(a)); g.lineTo(x + e * Math.cos(a - d), y + e * Math.sin(a - d)); g.arc(x + e * Math.cos(d) * Math.cos(a), y + e * Math.cos(d) * Math.sin(a), e * Math.sin(d), a - Math.PI / 2, a + Math.PI / 2); g.closePath();
    g.fillStyle = typeof col === 'function' ? col(i) : col; g.fill(); if (stick) { g.lineWidth = stick; g.strokeStyle = C.stick; g.stroke(); } }
}
// 0.92 x 0.84 m: a big rosette in the middle and at the corners
export function orosiField() {
  const W = 1024, H = 936, g = canvas(W, H), k = W / .92;
  g.fillStyle = C.blue; g.fillRect(0, 0, W, H);
  // ground: a net of small kites, blue, violet, a few green
  const s = W / 20, sy = H / 18;
  for (let j = 0; j < 18; j++) for (let i = 0; i < 20; i++) { const x = (i + .5) * s, y = (j + .5) * sy; g.fillStyle = (i + j) % 2 ? C.violet : (i * 3 + j * 5) % 7 === 0 ? C.green : C.blue; g.beginPath(); g.moveTo(x - s / 2, y); g.lineTo(x, y - sy / 2); g.lineTo(x + s / 2, y); g.lineTo(x, y + sy / 2); g.closePath(); g.fill(); g.lineWidth = 4; g.strokeStyle = C.stick; g.stroke(); }
  const flower = (x, y, R) => { g.fillStyle = C.violet; g.beginPath(); g.arc(x, y, R * 1.12, 0, 7); g.fill(); petals(g, x, y, R * .55, R * 1.1, 10, (i) => (i % 2 ? C.blue : C.sky), 4); petals(g, x, y, 0, R * .66, 8, C.white, 4); g.fillStyle = C.amber; g.beginPath(); g.arc(x, y, R * .16, 0, 7); g.fill(); };
  const big = (x, y, mid) => {
    petals(g, x, y, .2 * k, .31 * k, 16, C.red, 6, Math.PI / 16);
    petals(g, x, y, 0, .235 * k, 16, mid, 5);
    g.fillStyle = C.stick; g.beginPath(); g.arc(x, y, .012 * k, 0, 7); g.fill();
  };
  for (const [u, v] of [[.5, 0], [.5, 1], [0, .5], [1, .5]]) flower(u * W, v * H, .098 * k);
  for (const [u, v] of [[.25, .25], [.75, .25], [.25, .75], [.75, .75]]) { flower(u * W, v * H, .062 * k); }
  for (const [u, v] of [[.5, .24], [.5, .76], [.22, .5], [.78, .5]]) { petals(g, u * W, v * H, 0, .035 * k, 6, C.green, 3); }
  for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) big(u * W, v * H, C.cream);
  big(W / 2, H / 2, C.amber);
  vary(g, W, H, 8111);
  return new MeshBasicMaterial({ map: texture(g) });
}
// the border strip, 0.24 m a repeat, u along it
export function orosiStrip() {
  const g = canvas(256, 256); g.fillStyle = C.violet; g.fillRect(0, 0, 256, 256);
  for (const x of [0, 256]) petals(g, x, 128, 0, 62, 8, C.sky, 5);
  petals(g, 128, 128, 52, 96, 12, (i) => (i % 2 ? C.blue : C.violet), 5); petals(g, 128, 128, 0, 60, 10, C.white, 5); g.fillStyle = C.amber; g.beginPath(); g.arc(128, 128, 15, 0, 7); g.fill();
  for (const y of [10, 246]) { g.fillStyle = C.red; g.fillRect(0, y - 14, 256, 28); g.fillStyle = C.cream; for (let i = 0; i < 8; i++) g.fillRect(i * 32 + 9, y - 7, 14, 14); }
  g.fillStyle = C.stick; for (const y of [0, 24, 228, 252]) g.fillRect(0, y, 256, 5);
  vary(g, 256, 256, 8117);
  return new MeshBasicMaterial({ map: texture(g) });
}
// a lower panel from inside: borders of small rosettes round a red-and-green frame and bright clear panes
export function orosiPanel() {
  const W = 512, H = 955, g = canvas(W, H), t = 64; g.fillStyle = '#3a2417'; g.fillRect(0, 0, W, H);
  const x0 = 48, y0 = 61, ny = 13;
  g.fillStyle = '#2a2f86'; g.fillRect(x0, y0, W - 2 * x0, H - 2 * y0);
  g.fillStyle = C.red; for (const [x, y, w, h] of [[x0, y0, W - 2 * x0, 7], [x0, H - y0 - 7, W - 2 * x0, 7], [x0, y0, 7, H - 2 * y0], [W - x0 - 7, y0, 7, H - 2 * y0]]) g.fillRect(x, y, w, h);
  for (let j = 0; j < ny; j++) for (let i = 0; i < 7; i++) { if (j > 1 && j < ny - 2 && i > 1 && i < 5) continue; const x = x0 + (i + .5) * (W - 2 * x0) / 7, y = y0 + (j + .5) * t; petals(g, x, y, 14, 31, 10, (q) => (q % 2 ? C.blue : C.red), 2.5); petals(g, x, y, 0, 18, 8, C.white, 2.5); }
  const fx = x0 + 2 * (W - 2 * x0) / 7, fy = y0 + 2 * t, fw = W - 2 * fx, fh = H - 2 * fy;
  g.fillStyle = C.red; g.fillRect(fx - 4, fy - 4, fw + 8, fh + 8); g.fillStyle = C.green; for (let j = 0; j < 14; j++) for (const x of [fx + 6, fx + fw - 6]) { g.beginPath(); g.moveTo(x, fy + (j + .1) * fh / 14); g.lineTo(x + 8, fy + (j + .5) * fh / 14); g.lineTo(x, fy + (j + .9) * fh / 14); g.lineTo(x - 8, fy + (j + .5) * fh / 14); g.fill(); }
  g.fillStyle = C.stick; g.fillRect(fx + 16, fy + 10, fw - 32, fh - 20);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const a = fx + 20 + i * (fw - 38) / 4, b = fy + 15 + j * (fh - 28) / 8; g.fillStyle = `rgb(${j < 3 ? '222,232,240' : j < 6 ? '196,208,204' : '176,184,168'})`; g.fillRect(a, b, (fw - 38) / 4 - 5, (fh - 28) / 8 - 5); }
  vary(g, W, H, 8123);
  return new MeshBasicMaterial({ map: texture(g) });
}
// bright clear glass from inside: the pale sky above, the green of the court below
export function brightPane() {
  const g = canvas(64, 256), q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, '#dfe8ee'); q.addColorStop(.55, '#d5dfe2'); q.addColorStop(1, '#aebaa0'); g.fillStyle = q; g.fillRect(0, 0, 64, 256);
  return new MeshBasicMaterial({ map: texture(g) });
}
export function build() { return orosiField(); }
