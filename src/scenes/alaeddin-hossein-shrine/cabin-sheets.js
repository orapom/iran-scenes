// What is printed on the entrance cabins (photos bl08, bl07, nd22, samanu-20): the two blue signs, «ورودی خواهران» for women
// and «ورودی برادران» for men, as read there; the pull-up panels, whose own wording is not legible: plain bands stand for it.
import { canvas, tex } from './sheets.js';
import { GLYPHS, TEXTS } from './letters/signs.js';
import { withWords } from './written.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/cabin-sheets', name: { fa: 'تابلوها و پرده‌های ورودی', en: 'Entrance signs and printed panels' },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 1.7, d: 0, h: 0.58 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#inscriptions', 'reference photos bl08, bl07, nd22, samanu-20 (SOURCES.md)'],
  budget: { tris: 0, textures: 2 },
};
// two rows: women above (v 0.5-1), men below (v 0-0.5)
export function signSheet() {
  const [c, g] = canvas(640, 448);
  ['women', 'men'].forEach((k, i) => { const y = i * 224, r = TEXTS[k][0]; g.fillStyle = '#8fb2cc'; g.fillRect(0, y, 640, 224); g.fillStyle = '#3a6a9c'; for (let x = 0; x < 40; x++) for (const q of [y + 4, y + 212]) g.fillRect(x * 16 + 4, q, 8, 8); for (let q = 1; q < 14; q++) for (const x of [4, 628]) g.fillRect(x, y + q * 16, 8, 8);
    const P = [[18, 60], [60, 20], [580, 20], [622, 60], [622, 164], [580, 204], [60, 204], [18, 164]]; g.fillStyle = '#1f3a72'; g.strokeStyle = '#eef0ea'; g.lineWidth = 5; g.beginPath(); P.forEach(([x, q]) => g.lineTo(x, y + q)); g.closePath(); g.fill(); g.stroke();
    const s = 500 / r.w; g.save(); g.translate(70, y + 128); g.scale(s, s * 1.15); g.fillStyle = g.strokeStyle = '#f6f4ea'; g.lineWidth = 16; for (let n = 0; n < r.g.length; n += 3) { const p = new Path2D(GLYPHS[r.g[n]]); g.save(); g.translate(r.g[n + 1], r.g[n + 2]); g.fill(p); g.stroke(p); g.restore(); } g.restore();
    g.fillStyle = '#f6f4ea'; g.font = 'bold 17px Arial, sans-serif'; g.textAlign = 'left'; if (!i) g.fillText("LADIES' ENTRANC", 110, y + 187); });   // the second line in Arabic and English, so spelt on the women's (os1990); the men's English is too small to read
  const t = tex(c, false); withWords(c, t, (_, say) => ['mnisa', 'mrijal'].forEach((id, i) => say(id, 455, i * 224 + 181, 190, 40, '#f6f4ea'))); return t;
}
// three panels side by side: the dark one with golden domes, the blue board with its rows of little pictures, the white one with flowers
export function printSheet() {
  const [c, g] = canvas(768, 512), bar = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x - w / 2, y, w, h); }, rows = (x, y, n, w, col) => { for (let i = 0; i < n; i++) bar(x, y + i * 17, w * (0.72 + 0.28 * Math.abs(Math.sin(i * 2.3 + x))), 7, col); };
  { const q = g.createLinearGradient(0, 0, 0, 512); q.addColorStop(0, '#23272b'); q.addColorStop(0.7, '#1a1c20'); q.addColorStop(1, '#3a2a18'); g.fillStyle = q; g.fillRect(0, 0, 256, 512); bar(128, 50, 150, 34, '#c9a96a'); rows(128, 112, 4, 170, '#b9b4a4'); bar(128, 200, 176, 22, '#c08a3a'); rows(128, 246, 3, 130, '#a9a494');
    for (const [x, r] of [[92, 34], [158, 42]]) { const d = g.createRadialGradient(x - 8, 420, 4, x, 428, r * 1.3); d.addColorStop(0, '#f2c766'); d.addColorStop(1, '#7c4c14'); g.fillStyle = d; g.beginPath(); g.moveTo(x, 372 - r * 0.3); g.quadraticCurveTo(x + r * 1.3, 410, x + r * 0.8, 456); g.lineTo(x - r * 0.8, 456); g.quadraticCurveTo(x - r * 1.3, 410, x, 372 - r * 0.3); g.fill(); g.fillRect(x - r * 0.75, 456, r * 1.5, 14); } }
  { g.fillStyle = '#5f97b4'; g.fillRect(256, 0, 256, 512); g.fillStyle = '#23508e'; g.beginPath(); g.moveTo(268, 150); g.quadraticCurveTo(270, 96, 384, 36); g.quadraticCurveTo(498, 96, 500, 150); g.lineTo(500, 500); g.lineTo(268, 500); g.fill(); g.strokeStyle = '#dfe9ee'; g.lineWidth = 4; g.beginPath(); g.arc(384, 96, 22, 0, 7); g.stroke(); rows(384, 130, 3, 190, '#d5e2ea'); for (let i = 0; i < 6; i++) { const y = 192 + i * 50; g.fillStyle = i % 2 ? '#58b0da' : '#3f96c8'; g.fillRect(276, y, 158, 42); g.fillStyle = '#eef2f2'; g.fillRect(440, y, 52, 42); g.fillStyle = '#4a6a80'; g.beginPath(); g.ellipse(466, y + 21, 15, 8, i, 0, 7); g.fill(); rows(352, y + 9, 2, 130, '#e6f1f6'); } }
  { g.fillStyle = '#efefec'; g.fillRect(512, 0, 256, 512); g.fillStyle = '#d6dbe2'; g.fillRect(512, 0, 256, 60); bar(640, 24, 190, 16, '#8a90a0'); rows(640, 96, 6, 170, '#9aa0ac'); rows(640, 222, 2, 100, '#c08a8a'); for (const [x, y, r] of [[600, 390, 34], [650, 360, 38], [690, 405, 32], [640, 430, 36], [580, 440, 24]]) for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; g.fillStyle = i % 2 ? '#555a70' : '#8d92a8'; g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, r * 0.5, r * 0.27, a, 0, 7); g.fill(); } }
  return tex(c, false);
}
