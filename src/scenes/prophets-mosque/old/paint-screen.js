// One cast leaf of the chamber's screen as a height drawing (p2-muw02, p2-muw04, p2-muw01): a hammered brass plate at the foot, a net of rings and pointed links, four double fields
// between bars, and the green boards over the screen and over the ways beside the mihrab. Both carry sacred texts in truth; here their fields are plain, in their true
// size and place, until the lettering can be drawn as the original has it (NOTES.md#old-hall-texts).
import { MeshStandardMaterial } from 'three';
import { sheet, texture, rect, line, disc } from './canvas.js';
export const meta = {
  id: 'prophets-mosque/paint-screen', name: { fa: 'شبکهٔ برنجی حجره و کتیبه‌هایش', en: "The screen's brass and its boards" }, kind: 'material', place: 'prophets-mosque', made: 'code', size: { w: 1.17, d: 0, h: 2.3 },
  sources: ['places/prophets-mosque/NOTES.md#old-hall-texts'], budget: { tris: 2, textures: '768x1510, 1024x1024' },
};
import { LEAF } from './cuts.js';
export function screenSheet() {
  const k = 768 / LEAF.w, H = Math.round(LEAF.h * k), g = sheet(768, H, '#080808'), Y = (y) => H - y * k, bar = '#c8c8c8';
  // the net between 0.42 and 1.22 m
  const y0 = 0.42, y1 = 1.20, n = 9, s = 768 / n, m = Math.round((y1 - y0) * k / (s * 1.05)), t = (y1 - y0) * k / m; g.lineCap = 'round';
  for (const [c, w] of [['#6a6a6a', 17], ['#b8b8b8', 11], ['#f2f2f2', 4]]) for (let j = 0; j < m; j++) for (let i = 0; i <= n; i++) { const x = i * s, y = Y(y0) - (j + 0.5) * t; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(x, y, s * 0.27, t * 0.30, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x, y - t * 0.30); g.lineTo(x, y - t * 0.7); g.moveTo(x + s * 0.27, y); g.lineTo(x + s * 0.73, y); g.moveTo(x + s * 0.5, y - t * 0.2); g.lineTo(x + s * 0.5, y + t * 0.2); g.stroke(); disc(g, x + s * 0.5, y - t * 0.24, w * 0.55, c, w * 0.9); }
  // four rows of two plain fields for the lettering
  const r0 = 1.22, r1 = 2.24, rh = (r1 - r0) / 4;
  for (let j = 0; j <= 4; j++) rect(g, 0, Y(r0 + j * rh) - 6, 768, 11, bar); rect(g, 380, Y(r1), 10, (r1 - r0) * k, bar);
  rect(g, 0, Y(0.42), 768, 0.42 * k, '#b0b0b0'); for (let i = 0; i < 260; i++) disc(g, (i * 137) % 768, Y((i * 0.0137) % 0.40), 10 + (i % 5) * 5, i % 2 ? 'rgba(255,255,255,.10)' : 'rgba(60,60,60,.10)', 9); rect(g, 0, Y(0.42) - 8, 768, 14, '#eeeeee'); for (const x of [0, 748]) rect(g, x, 0, 20, H, '#d8d8d8'); rect(g, 0, 0, 768, 16, '#d8d8d8');
  return texture(g, { srgb: false });
}
// five boards on one sheet (cuts.js, BOARD): west, middle and east bay of the south face, the Rawdah's gates, the other sides
export function boardSheet() {
  const g = sheet(1024, 1024, '#12492f'); for (let i = 0; i < 5; i++) { const y = i * 204; rect(g, 0, y, 1024, 204, '#b98d34'); rect(g, 9, y + 8, 1006, 188, '#6e5118'); rect(g, 16, y + 14, 992, 176, '#0f4a30'); line(g, [[26, y + 23], [998, y + 23], [998, y + 181], [26, y + 181]], '#b98d34', 3, true); }
  return texture(g);
}
// alone: the boards
export function build() { return new MeshStandardMaterial({ map: boardSheet() }); }
