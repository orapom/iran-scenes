// Sheets of the seminary and the library: the plaster vaults with their brown net (ap-seminary-1), the brick patterns over the
// blind arches (mh-16), fan lights of coloured glass between white bars (mh-16, ap-library).
import { canvas, tex } from './sheets.js';
import { shared } from './context.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/seminary-sheets', name: { fa: 'گچ و شیشهٔ رنگی مدرسه و کتابخانه', en: 'Plaster nets and coloured fan lights' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 1, d: 1, h: 0 },
  sources: ['reference photos ap-seminary-1, mh-16, ap-library, ap-manuscripts (SOURCES.md)'],
  budget: { tris: 0, textures: 3 },
};
export function netPlaster() { const N = 256, [c, g] = canvas(N, N); g.fillStyle = '#d9cba0'; g.fillRect(0, 0, N, N); g.strokeStyle = 'rgba(122,92,58,0.8)'; g.lineWidth = 5; for (const [a, b, p, q] of [[0, 128, 128, 0], [128, 0, 256, 128], [256, 128, 128, 256], [128, 256, 0, 128]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(p, q); g.stroke(); } g.lineWidth = 2.5; for (const [x, y] of [[128, 128], [0, 0], [256, 0], [0, 256], [256, 256]]) { g.beginPath(); for (let i = 0; i <= 8; i++) { const a = i / 8 * 6.2832, r = i % 2 ? 26 : 48; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke(); } return tex(c); }
export function bandBrick() { const N = 256, [c, g] = canvas(N, N); g.fillStyle = '#c9b184'; g.fillRect(0, 0, N, N); g.strokeStyle = 'rgba(96,70,42,0.75)'; g.lineWidth = 9; for (let i = -2; i < 5; i++) for (const s of [1, -1]) { g.beginPath(); for (let k = 0; k <= 16; k++) { const x = k * 16, y = i * 64 + s * x + (k % 2 ? 8 : 0); g.lineTo(x, y); } g.stroke(); } return tex(c); }
export function fanGlass() {
  const W = 512, H = 266, [c, g] = canvas(W, H), cx = W / 2, cy = H - 14, cols = ['#2c62a8', '#e2a02c', '#2f9a6a', '#cfe4ea', '#e2a02c', '#2c62a8', '#2f9a6a', '#cfe4ea']; g.fillStyle = '#bcd6de'; g.fillRect(0, 0, W, H);
  for (const [r0, r1, n, o] of [[0, 90, 8, 0], [90, 180, 8, 3], [180, 330, 16, 5]]) for (let i = 0; i < n; i++) { const a = -Math.PI * (i / n), b = -Math.PI * ((i + 1) / n); g.fillStyle = cols[(i + o) % 8]; g.globalAlpha = 0.86; g.beginPath(); g.arc(cx, cy, r1, a, b, true); g.arc(cx, cy, r0, b, a, false); g.fill(); g.globalAlpha = 1; g.strokeStyle = '#eceae2'; g.lineWidth = 8; g.stroke(); } g.fillStyle = '#eceae2'; g.fillRect(0, H - 14, W, 14); return tex(c, false);
}
export function build(ctx) { return shared(ctx).M.netPlaster; }
