// The tiles of the qibla wall (p2-ott02, p2-ott03, p2-raw03, p2-ott04), one row under the other on a sheet 4 m wide that repeats: the small panels of flowers over the shelves, the
// marble course with its red plates and roundels, the green band, the blue border, the crimson band, the blue field to the vaults. The green and the crimson
// bands, the red plates and the roundels carry inscriptions in truth: here they are plain glazed grounds in their true size, ready for the lettering (NOTES.md#old-hall-texts).
import { MeshStandardMaterial } from 'three';
import { haftRangUnit } from '../../../lib/shrine/haft-rang.js';
import { sheet, texture, rect, line, disc, poly } from './canvas.js';
export const meta = {
  id: 'prophets-mosque/paint-wall', name: { fa: 'کاشی‌های دیوار قبله', en: 'Tiles of the qibla wall' }, kind: 'material', place: 'prophets-mosque', made: 'code', size: { w: 4, d: 0, h: 4 },
  sources: ['places/prophets-mosque/NOTES.md#qibla-courses'], budget: { tris: 2, textures: '2048x2048' },
};
import { S, R } from './rows.js';
export function* wallSheet() {
  const g = sheet(S, S, '#7a8a70'), row = (k, f) => { const [y, h] = R[k]; g.save(); g.beginPath(); g.rect(0, y - 1, S, h + 2); g.clip(); g.translate(0, y); f(h); g.restore(); };
  const wave = (h, a, b, n, w) => { for (const s of [0, 1]) { g.strokeStyle = s ? a : b; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= n * 8; i++) g.lineTo(i / (n * 8) * S, h / 2 + Math.sin(i / 8 * Math.PI + s * Math.PI) * h * 0.28); g.stroke(); } };
  // a plain glazed ground of 20 cm tiles, no two quite alike
  const plain = (h, c, dark, pale) => { rect(g, 0, 0, S, h, c); const n = 20, m = Math.max(1, Math.round(h / (S / n))); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const q = ((i * 37 + j * 91) * 2654435761 >>> 0) / 4294967296; g.globalAlpha = 0.05 + 0.13 * Math.abs(q - 0.5); rect(g, i * S / n, j * h / m, S / n, h / m, q > 0.5 ? pale : dark); } g.globalAlpha = 1; };
  row('green', (h) => { plain(h, '#3f8a50', '#235f38', '#8fbf74'); rect(g, 0, 0, S, 10, '#1d3f7a'); rect(g, 0, h - 10, S, 10, '#1d3f7a'); rect(g, 0, 10, S, 5, '#d9e0c0'); rect(g, 0, h - 15, S, 5, '#d9e0c0'); }); yield;
  row('crimson', (h) => { plain(h, '#6a1615', '#400a0b', '#9a3a26'); rect(g, 0, 0, S, 12, '#caa24e'); rect(g, 0, h - 12, S, 12, '#caa24e'); }); yield;
  row('border', (h) => { rect(g, 0, 0, S, h, '#1b2f6b'); wave(h, '#e6e6da', '#4ea0ad', 24, 7); for (let i = 0; i < 48; i++) { disc(g, (i + 0.5) * S / 48, h / 2, 8, '#e6e6da'); disc(g, (i + 0.5) * S / 48, h / 2, 4, '#a23a2a'); } rect(g, 0, 0, S, 6, '#e6e6da'); rect(g, 0, h - 6, S, 6, '#e6e6da'); });
  row('blue', (h) => { // 20 cm tiles: a white star with a turquoise heart, blue flowers in the corners; the whole reads as a small dark blue net (p2-ott02)
    const t = sheet(128, 128, '#1c3478'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; t.save(); t.translate(64, 64); t.rotate(a); disc(t, 27, 0, 17, '#e3e6df', 8); disc(t, 27, 0, 9, i % 2 ? '#2f56a8' : '#3b9aa6', 3.5); t.restore(); } disc(t, 64, 64, 11, '#1c3478'); disc(t, 64, 64, 6, '#e3e6df'); for (const [x, y] of [[0, 0], [128, 0], [0, 128], [128, 128]]) { disc(t, x, y, 26, '#3b9aa6'); disc(t, x, y, 18, '#e3e6df'); disc(t, x, y, 10, '#1c3478'); } for (const [x, y] of [[64, 0], [64, 128], [0, 64], [128, 64]]) disc(t, x, y, 9, '#7fa6d8');
    for (let j = 0; j < 4; j++) for (let i = 0; i < 20; i++) g.drawImage(t.canvas, i * S / 20, j * h / 4, S / 20 + 0.5, h / 4 + 0.5); }); yield;
  row('marble', (h) => { rect(g, 0, 0, S, h, '#d8d0bf'); const n = 4, w = S / n, RED = '#6b2116';
    for (let i = 0; i < n; i++) { const x = i * w, y0 = 52, y1 = h - 52; rect(g, x + 24, y0 - 10, w * 0.58 + 20, y1 - y0 + 20, '#b0935a'); rect(g, x + 28, y0 - 6, w * 0.58 + 12, y1 - y0 + 12, '#e4dccb'); rect(g, x + 34, y0, w * 0.58, y1 - y0, RED);
      const cx = x + w * 0.84, cy = h / 2; disc(g, cx, cy, 78, '#b0935a'); disc(g, cx, cy, 73, '#e4dccb'); disc(g, cx, cy, 65, RED);
      rect(g, x + w * 0.685, 14, 3, h - 28, '#a99f8c'); rect(g, x + 1, 14, 3, h - 28, '#a99f8c'); } rect(g, 0, 0, S, 12, '#b9ae98'); rect(g, 0, h - 14, S, 14, '#b9ae98'); }); yield;
  row('flowers', (h) => { rect(g, 0, 0, S, h, '#d6cfbf'); const n = 4, w = S / n, u = haftRangUnit(256, 0.5, { seed: 21, pal: { ground: '#e6e6de', isl: '#2b4fa0', islIn: '#5a9ab4', islIn2: '#e6e6de', stem: '#2f6a5a', rim: '#2b4fa0', petal: '#a8322a', petal2: '#5a86c4', heart: '#e6e6de', leaf: '#2f7a68', leaf2: '#7fb8a4', line: '#1c2c5c' } });
    for (let i = 0; i < n; i++) { const x = i * w + 50, q = w - 100; rect(g, x - 16, 8, q + 32, h - 16, '#1d5a46'); rect(g, x - 9, 15, q + 18, h - 30, '#cfe0cf'); g.save(); g.beginPath(); g.rect(x - 4, 20, q + 8, h - 40); g.clip(); g.drawImage(u, x + q / 2 - 240, h / 2 - 120, 240, 240); g.drawImage(u, x + q / 2, h / 2 - 120, 240, 240); g.restore(); } });
  return texture(g, { u: true });
}
// alone
export function build() { const it = wallSheet(); let r; do r = it.next(); while (!r.done); return new MeshStandardMaterial({ map: r.value }); }
