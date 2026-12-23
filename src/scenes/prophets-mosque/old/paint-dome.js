// The painting of the hall's small domes and of the bouquets in their corners (p2-raw06, p2-raw07, p2-ott03). A dome from its foot up: a green line, a chain of
// leaves, a dark blue belt of cartouches with knots between them, another chain, a garland of roses on grey, long tapering panels with a vase of flowers each, a
// rosette. The belts carry verses in truth, not readable in the photos: here white scrolls. One eighth of the round, two colourings side by side.
import { MeshStandardMaterial } from 'three';
import { sheet, texture, rect, line, disc, poly, rose, leaf, acanthus } from './canvas.js';
export const meta = {
  id: 'prophets-mosque/paint-dome', name: { fa: 'نقاشی گنبدچه‌ها', en: 'Painting of the small domes' }, kind: 'material', place: 'prophets-mosque', made: 'code', size: { w: 1.5, d: 0, h: 3.3 },
  sources: ['places/prophets-mosque/NOTES.md#old-hall-inside'], budget: { tris: 2, textures: '1024x1024, 512x512' },
};
const W = 512, H = 1024;
export function* domeSheet() {
  const g = sheet(W * 2, H);
  for (const [k, C] of [{ belt: '#12193c', grey: '#8f9594', grey2: '#aab0ac', green: '#17594a', pan: '#9a8a66', scr: '#d7d9d2' }, { belt: '#15161d', grey: '#7f8a8b', grey2: '#a5aca6', green: '#1a4f55', pan: '#8d8f7d', scr: '#c9cfc9' }].entries()) {
    g.save(); g.translate(k * W, 0); g.beginPath(); g.rect(0, 0, W, H); g.clip(); const Y = (v) => H * (1 - v), band = (a, b, c) => rect(g, 0, Y(b), W, Y(a) - Y(b) + 1, c), edge = (v, c, w) => rect(g, 0, Y(v) - w / 2, W, w, c);
    band(0, 1, C.grey); band(0, 0.03, C.green); edge(0.03, '#d3d2c8', 5); edge(0.037, '#1a1c20', 3);
    const chain = (a, b, s) => { band(a, b, C.green); const n = 16, w = W / n, m = (Y(a) + Y(b)) / 2, h = Y(a) - Y(b); for (let i = 0; i < n; i++) { poly(g, [[i * w, m + s * h / 2], [(i + 0.5) * w, m - s * h * 0.42], [(i + 1) * w, m + s * h / 2]], C.grey2); disc(g, (i + 0.5) * w, m + s * h * 0.18, w * 0.17, '#1a2430', h * 0.2); } edge(a, '#dcdbd0', 4); edge(b, '#dcdbd0', 4); edge(a - 0.004, '#17191d', 3); edge(b + 0.004, '#17191d', 3); };
    chain(0.045, 0.075, 1); band(0.08, 0.25, C.grey2);
    // the belt, its cartouches plain (lettered in truth): one cartouche to an eighth, its ends rounded, a knot in the gap
    { const y0 = Y(0.243), y1 = Y(0.087), h = y1 - y0, x0 = W * 0.09, x1 = W * 0.91, cart = () => { g.beginPath(); g.moveTo(x0 + h * 0.42, y0); g.lineTo(x1 - h * 0.42, y0); g.bezierCurveTo(x1 - h * 0.05, y0 + h * 0.06, x1, y0 + h * 0.3, x1, y0 + h / 2); g.bezierCurveTo(x1, y1 - h * 0.3, x1 - h * 0.05, y1 - h * 0.06, x1 - h * 0.42, y1); g.lineTo(x0 + h * 0.42, y1); g.bezierCurveTo(x0 + h * 0.05, y1 - h * 0.06, x0, y1 - h * 0.3, x0, y0 + h / 2); g.bezierCurveTo(x0, y0 + h * 0.3, x0 + h * 0.05, y0 + h * 0.06, x0 + h * 0.42, y0); g.closePath(); };
      cart(); g.fillStyle = C.belt; g.fill(); cart(); g.strokeStyle = '#e4e2d8'; g.lineWidth = 5; g.stroke();
      for (const x of [0, W]) { for (let i = 0; i < 4; i++) acanthus(g, x + (i % 2 ? 1 : -1) * 15, (y0 + y1) / 2 + (i < 2 ? -1 : 1) * h * 0.24, 13, i < 2 ? 1.6 : 4.7, i % 3 ? 1 : -1, ['#4a5158', '#d9dad2']); disc(g, x, (y0 + y1) / 2, 11, '#30363e'); disc(g, x, (y0 + y1) / 2, 6, '#d9dad2'); } }
    yield; chain(0.255, 0.285, -1); edge(0.30, '#dcdbd0', 4);
    // the garland
    const yg = Y(0.375), P = Array.from({ length: 65 }, (_, i) => [i / 64 * W, yg + Math.sin(i / 64 * 8 * Math.PI) * 9]); line(g, P, '#2b4a3c', 6);
    for (let i = 0; i < 8; i++) { const x = (i + 0.5) * W / 8; for (const s of [-1, 1]) for (const q of [-1, 1]) { leaf(g, x + q * 13, yg + s * 8, s * (1.2 + q * 0.5) + (q > 0 ? 0 : 0), 30, '#22303c', q * s > 0 ? '#4a6a72' : '#3f6a52'); } if (i % 2) for (let j = 0; j < 5; j++) disc(g, x + (j - 2) * 8, yg - 12 - (j % 2) * 8, 5, j % 2 ? '#6a88a0' : '#31506a'); else rose(g, x, yg + 2, 27, k ? '#6d2030' : '#7c1a26', '#b03440', '#e0a09a'); }
    yield; edge(0.455, '#17191d', 3); edge(0.463, '#dcdbd0', 6); edge(0.471, C.green, 5);
    // two long panels, their sides closing with the round (the sheet narrows by itself), each a frame in a frame with a vase of flowers
    for (const i of [0, 1]) { const x = (i + 0.5) * W / 2; let a = W * 0.225, y0 = Y(0.485), y1 = Y(0.875); for (const c of ['#17191d', '#dcdbd0', C.green, '#dcdbd0', '#17191d', C.pan]) { poly(g, [[x - a, y0], [x + a, y0], [x + a, y1], [x - a, y1]], c); const d = c === C.green ? 13 : 5; a -= d; y0 -= d * 0.8; y1 += d * 0.8; }
      for (let j = 0; j < 6; j++) { const y = y0 - 70 - j * 46, s = 1 + j * 0.16; for (const q of [-1, 1]) { leaf(g, x, y + 24, -Math.PI / 2 + q * 0.95, 46 * s, '#22382f', '#466a50', 0.3); } if (j % 2) disc(g, x, y, 13 * s, '#3b5b78', 11); else rose(g, x, y, 17 * s, '#5a1c28', '#94313a', '#cf9a90'); }
      poly(g, [[x - 14, y0 - 8], [x + 14, y0 - 8], [x + 8, y0 - 20], [x + 28, y0 - 40], [x + 20, y0 - 62], [x - 20, y0 - 62], [x - 28, y0 - 40], [x - 8, y0 - 20]], '#2c4964'); disc(g, x, y0 - 42, 12, '#9db4bd', 9); }
    band(0.885, 1, C.belt); edge(0.888, '#dcdbd0', 7); for (let i = 0; i < 4; i++) poly(g, [[i * W / 4, Y(0.9)], [(i + 0.5) * W / 4, Y(0.955)], [(i + 1) * W / 4, Y(0.9)]], C.grey2); band(0.96, 1, '#a8842f'); edge(0.96, '#dcdbd0', 5); g.restore(); yield; }
  return texture(g, { u: true });
}
export function bloomSheet() {
  const g = sheet(512, 512), S = ['#16243c', '#33567a', '#8fa9b8'];   // clear outside the drawing
  for (const s of [-1, 1]) { g.save(); g.translate(256, 0); g.scale(s, 1); acanthus(g, 70, 330, 62, 2.0, -1, S); acanthus(g, 120, 236, 38, 2.6, -1, S, 1.0); acanthus(g, 36, 420, 34, 1.0, -1, S, 0.9); leaf(g, 60, 180, -0.5, 120, '#174436', '#3f8063', 0.36); leaf(g, 90, 190, 0.1, 118, '#133a30', '#357458', 0.32); leaf(g, 24, 120, -1.1, 92, '#174436', '#3f8063', 0.34); leaf(g, 6, 466, 0.9, 50, '#6a1a22', '#a83a40', 0.4); g.restore(); }
  leaf(g, 256, 470, 1.57, 40, '#6a1a22', '#a83a40', 0.4); for (const [x, y, r] of [[256, 178, 58], [196, 236, 40], [316, 236, 40], [256, 270, 36], [256, 96, 30]]) rose(g, x, y, r, '#6f1420', '#b3262f', '#e58a80');
  for (const [x, y] of [[214, 130], [300, 130], [170, 190], [342, 190]]) { disc(g, x, y, 12, '#e6dfce'); disc(g, x, y, 5, '#b98a2e'); }
  g.fillStyle = 'rgba(0,0,0,0)'; return texture(g);
}
// alone
export function build() { const it = domeSheet(); let r; do r = it.next(); while (!r.done); return new MeshStandardMaterial({ map: r.value }); }
