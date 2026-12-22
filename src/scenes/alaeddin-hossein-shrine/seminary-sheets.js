// Sheets of the seminary and the library: the plaster vaults with their brown net (ap-seminary-1), the brick patterns over the
// blind arches (mh-16), fan lights of coloured glass between white bars (mh-16, ap-library).
import { canvas, tex } from './sheets.js';
import { shared } from './context.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/seminary-sheets', name: { fa: 'گچ و شیشهٔ رنگی مدرسه و کتابخانه', en: 'Plaster nets and coloured fan lights' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 1, d: 1, h: 0 },
  sources: ['reference photos ap-seminary-1, mh-16, ap-library, ap-manuscripts (SOURCES.md)'],
  budget: { tris: 12, textures: 3 },
};
export function netPlaster() { const N = 512, [c, g] = canvas(N, N), q = N / 6; g.fillStyle = '#ddcfa4'; g.fillRect(0, 0, N, N); for (let j = 0; j <= 12; j++) for (let i = 0; i <= 6; i++) { const x = i * q + (j % 2 ? q / 2 : 0), y = j * q / 2, loz = (r) => { g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.closePath(); }; g.strokeStyle = 'rgba(112,84,54,0.85)'; g.lineWidth = 4; loz(q / 2); g.stroke(); g.fillStyle = (i + (j >> 1)) % 3 ? 'rgba(112,84,54,0.6)' : 'rgba(74,62,56,0.85)'; loz(q * 0.2); g.fill(); g.lineWidth = 2; loz(q * 0.33); g.stroke(); } return tex(c); }
// the corners over the garden's arches, by turns (ap-seminary-1): a fret of dark lozenges in white on turquoise, one repeat 0.42 m;
// and a pale turquoise panel of fine lozenges with a knot of nine dark ones in each corner (3.55 x 1.85 m)
export function fretTile() { const N = 256, [c, g] = canvas(N, N), loz = (x, y, r, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.closePath(); g.stroke(); }; g.fillStyle = '#86bab4'; g.fillRect(0, 0, N, N); for (const [x, y] of [[0, 0], [N, 0], [0, N], [N, N], [N / 2, N / 2]]) { loz(x, y, 74, 34, '#e6eae2'); loz(x, y, 74, 21, '#1d2c4c'); g.fillStyle = '#e6eae2'; g.beginPath(); g.moveTo(x, y - 26); g.lineTo(x + 26, y); g.lineTo(x, y + 26); g.lineTo(x - 26, y); g.fill(); } for (const [x, y] of [[N / 2, 0], [N / 2, N], [0, N / 2], [N, N / 2]]) { loz(x, y, 24, 20, '#e6eae2'); loz(x, y, 24, 12, '#1d2c4c'); } return tex(c); }
export const KNOT = { w: 3.55, h: 1.85 };
export function knotTile() { const u = 200, W = KNOT.w * u, H = KNOT.h * u, [c, g] = canvas(W, H), R = rng(83), s = 0.15 * u; for (let j = -1; j < H / s * 2 + 2; j++) for (let i = -1; i < W / s + 2; i++) { const x = i * s + (j % 2 ? s / 2 : 0), y = j * s / 2, v = 0.93 + R() * 0.12; g.fillStyle = `rgb(${150 * v | 0},${196 * v | 0},${184 * v | 0})`; g.beginPath(); g.moveTo(x, y - s / 2); g.lineTo(x + s / 2, y); g.lineTo(x, y + s / 2); g.lineTo(x - s / 2, y); g.fill(); g.strokeStyle = 'rgba(232,238,228,0.75)'; g.lineWidth = 2.5; g.stroke(); } for (const X of [0.42 * u, W - 0.42 * u]) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const x = X + (i + j) * 0.085 * u, y = 0.42 * u + (i - j) * 0.085 * u, q = 0.07 * u; g.fillStyle = '#e6eae2'; g.beginPath(); g.moveTo(x, y - q); g.lineTo(x + q, y); g.lineTo(x, y + q); g.lineTo(x - q, y); g.fill(); const p = q * 0.8; g.fillStyle = '#1d2c4c'; g.beginPath(); g.moveTo(x, y - p); g.lineTo(x + p, y); g.lineTo(x, y + p); g.lineTo(x - p, y); g.fill(); } return tex(c, false); }
export function bandBrick() { const N = 256, [c, g] = canvas(N, N); g.fillStyle = '#c9b184'; g.fillRect(0, 0, N, N); g.strokeStyle = 'rgba(96,70,42,0.75)'; g.lineWidth = 9; for (let i = -2; i < 5; i++) for (const s of [1, -1]) { g.beginPath(); for (let k = 0; k <= 16; k++) { const x = k * 16, y = i * 64 + s * x + (k % 2 ? 8 : 0); g.lineTo(x, y); } g.stroke(); } return tex(c); }
export function fanGlass() {
  const W = 512, H = 266, [c, g] = canvas(W, H), cx = W / 2, cy = H - 14, cols = ['#2c62a8', '#e2a02c', '#2f9a6a', '#cfe4ea', '#e2a02c', '#2c62a8', '#2f9a6a', '#cfe4ea']; g.fillStyle = '#bcd6de'; g.fillRect(0, 0, W, H);
  for (const [r0, r1, n, o] of [[0, 90, 8, 0], [90, 180, 8, 3], [180, 330, 16, 5]]) for (let i = 0; i < n; i++) { const a = -Math.PI * (i / n), b = -Math.PI * ((i + 1) / n); g.fillStyle = cols[(i + o) % 8]; g.globalAlpha = 0.86; g.beginPath(); g.arc(cx, cy, r1, a, b, true); g.arc(cx, cy, r0, b, a, false); g.fill(); g.globalAlpha = 1; g.strokeStyle = '#eceae2'; g.lineWidth = 8; g.stroke(); } g.fillStyle = '#eceae2'; g.fillRect(0, H - 14, W, 14); return tex(c, false);
}
export function build(ctx) { return shared(ctx).M.netPlaster; }
