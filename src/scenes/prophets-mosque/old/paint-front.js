// The face of the mihrab in the Rawdah, 2.5 x 3.4 m (p2-raw01, p2-ott04, p2-raw08): grey-white marble, black slabs either side of the niche, over them two gilded plates, a gilded border
// round a black field with white flower scrolls, and two rings of lobed stones, black and white by turns, over the arch. Beside it on the sheet: the star
// net of the niche, and the black and white strapwork of the block's sides. Plates and border carry verses in truth: scrolls here.
import { MeshStandardMaterial } from 'three';
import { sheet, texture, rect, line, disc, poly, acanthus } from './canvas.js';
export const meta = {
  id: 'prophets-mosque/paint-front', name: { fa: 'نمای محراب نبوی', en: 'Face of the mihrab' }, kind: 'material', place: 'prophets-mosque', made: 'code', size: { w: 2.5, d: 0, h: 3.4 },
  sources: ['places/prophets-mosque/NOTES.md#mihrab'], budget: { tris: 2, textures: '1536x1360' },
};
import { FRONT } from './cuts.js';
const M = 400, W = 1536, H = 1360;
export function* frontSheet() {
  const g = sheet(W, H, '#c9c6bd'), X = (x) => (x + 1.25) * M, Y = (y) => H - y * M, vein = (x0, y0, w, h, n) => { g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); for (let i = 0; i < n; i++) { g.strokeStyle = `rgba(90,94,96,${0.08 + (i % 4) * 0.05})`; g.lineWidth = 1 + i % 3; g.beginPath(); let x = x0 + (i * 71) % w, y = y0; while (y < y0 + h) { g.lineTo(x, y); x += Math.sin(i + y * 0.013) * 22 + 6; y += 28; } g.stroke(); } g.restore(); };
  vein(0, 0, 1000, H, 26);
  // the gilt bands and plates carry verses in truth: plain dark green grounds in gilt frames here (NOTES.md#old-hall-texts)
  const gilt = (x0, y0, x1, y1) => { rect(g, X(x0), Y(y1), (x1 - x0) * M, (y1 - y0) * M, '#1c2a20'); line(g, [[X(x0), Y(y0)], [X(x1), Y(y0)], [X(x1), Y(y1)], [X(x0), Y(y1)]], '#c99b38', 6, true); };
  // black slabs, plates, border
  for (const s of [-1, 1]) { const a = s < 0 ? -1.13 : 0.72, b = s < 0 ? -0.72 : 1.13; rect(g, X(a) - 8, Y(1.52), (b - a) * M + 16, 1.40 * M, '#8f8d86'); rect(g, X(a), Y(1.50), (b - a) * M, 1.36 * M, '#dedbd2'); rect(g, X(a) + 32, Y(1.44), (b - a) * M - 64, 1.24 * M, '#0b0b0c'); gilt(s < 0 ? -1.15 : 0.50, 1.58, s < 0 ? -0.50 : 1.15, 1.86); }
  yield; gilt(-1.15, 1.90, -0.99, 3.32); yield; gilt(0.99, 1.90, 1.15, 3.32); gilt(-0.99, 3.15, 0.99, 3.32); rect(g, X(-0.97), Y(3.13), 1.94 * M, 1.23 * M, '#101010');
  yield;
  // round the arch: a toothed border, white scrolls in black corners, two rings of interlocking black and white stones
  const cx = X(0), cy = Y(FRONT.sp), WH = '#dcd9cf', BK = '#0e0e0f', lobes = (x, y, r, c) => { for (const [a, b] of [[0, 0], [0.8, 0], [-0.8, 0], [0, 0.8], [0, -0.8]]) disc(g, x + a * r, y + b * r, r * 0.62, c); };
  rect(g, X(-0.97), Y(3.13), 1.94 * M, 1.23 * M, WH); for (let i = 0; i < 17; i++) if (i % 2) lobes(X(-0.97 + (i + 0.5) * 1.94 / 17), Y(3.07), 0.052 * M, BK); for (let i = 0; i < 10; i++) for (const s of [-1, 1]) if (i % 2) lobes(X(s * 0.915), Y(3.02 - (i + 0.2) * 0.115), 0.052 * M, BK);
  g.save(); g.beginPath(); g.rect(X(-0.85), Y(3.0), 1.70 * M, 1.10 * M); g.clip(); rect(g, X(-0.85), Y(3.0), 1.70 * M, 1.10 * M, BK); g.strokeStyle = WH; g.lineWidth = 9; g.strokeRect(X(-0.83), Y(2.98), 1.66 * M, 1.2 * M);
  for (const s of [-1, 1]) for (const [x, y, r, a, d] of [[0.66, 2.83, 0.095, 1.9, 1], [0.44, 2.90, 0.05, 3, -1], [0.76, 2.62, 0.05, 0.4, -1], [0.27, 2.925, 0.028, 2.4, 1]]) acanthus(g, X(s * x), Y(y), r * M, s > 0 ? a : Math.PI - a, s * d, [WH], 1.25);
  const pie = (r, c) => { g.fillStyle = c; g.beginPath(); g.arc(cx, cy, r * M, Math.PI, 0); g.lineTo(cx + r * M, cy + 60); g.lineTo(cx - r * M, cy + 60); g.fill(); };
  const ring = (r0, r1, n, off) => { pie(r1, WH); for (let i = 0; i < n; i++) { const a0 = Math.PI + i / n * Math.PI, a1 = a0 + Math.PI / n; if ((i + off) % 2) { g.fillStyle = BK; g.beginPath(); g.arc(cx, cy, r1 * M, a0, a1); g.arc(cx, cy, r0 * M, a1, a0, true); g.fill(); } }
    for (let i = 1; i < n; i++) { const a = Math.PI + i / n * Math.PI, c = (i + off) % 2 ? BK : WH, q = (r1 - r0) * M; for (const [t, k, e] of [[0.28, c, -1], [0.72, c === BK ? WH : BK, 1]]) { const rr = r0 * M + q * t; disc(g, cx + Math.cos(a) * rr + Math.sin(a) * e * 3, cy + Math.sin(a) * rr - Math.cos(a) * e * 3, q * 0.17, k); } } };
  pie(0.835, WH); pie(0.815, BK); ring(0.60, 0.80, 21, 1); pie(0.60, BK); ring(0.40, 0.585, 15, 0); g.restore(); rect(g, X(-0.83), Y(2.03), 1.66 * M, 0.02 * M, WH); yield; gilt(-1.15, 1.88, 1.15, 2.0);
  g.strokeStyle = '#c99b38'; g.lineWidth = 7; g.beginPath(); g.arc(cx, cy, 0.405 * M, Math.PI, 0); g.stroke();
  yield;
  // the niche's star net, black on white: eight-pointed stars in squares
  { const x0 = 1024, n = 5, s = 512 / n; rect(g, x0, 0, 512, 512, '#d9d5c9'); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * s, y = (j + 0.5) * s; for (const [r, c] of [[0.5, '#17171a'], [0.36, '#d9d5c9'], [0.24, '#17171a'], [0.10, '#d9d5c9']]) { const P = []; for (let q = 0; q < 16; q++) { const a = q * Math.PI / 8 + Math.PI / 8, k = (q % 2 ? 1 : 0.72) * r * s; P.push([x + Math.cos(a) * k, y + Math.sin(a) * k]); } poly(g, P, c); } poly(g, [[x + s / 2, y + s / 2 - 13], [x + s / 2 + 13, y + s / 2], [x + s / 2, y + s / 2 + 13], [x + s / 2 - 13, y + s / 2]], '#17171a'); } }
  { const x0 = 1024, y0 = 520, w = 512, h = H - 520; rect(g, x0, y0, w, h, '#101011'); line(g, [[x0 + 26, y0 + 26], [x0 + w - 26, y0 + 26], [x0 + w - 26, y0 + h - 26], [x0 + 26, y0 + h - 26]], '#d9d5c9', 10, true); for (let j = 0; j < 3; j++) { const cy2 = y0 + (j + 0.5) * h / 3, cx2 = x0 + w / 2; for (const r of [118, 88, 58, 28]) for (const t of [0, Math.PI / 4]) { const P = []; for (let q = 0; q < 4; q++) P.push([cx2 + Math.cos(t + q * Math.PI / 2) * r, cy2 + Math.sin(t + q * Math.PI / 2) * r]); line(g, P, '#d9d5c9', 9, true); } for (const s of [-1, 1]) line(g, [[cx2 + s * 118, cy2], [cx2 + s * 215, cy2]], '#d9d5c9', 9); } }
  return texture(g);
}
// alone
export function build() { const it = frontSheet(); let r; do r = it.next(); while (!r.done); return new MeshStandardMaterial({ map: r.value }); }
