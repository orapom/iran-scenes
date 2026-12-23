// The marble faces of the panelled columns, one face of the octagon to each half of the sheet (p2-ott04, p2-raw03: rose-brown inlays and round medallions; p2-raw01, p2-raw05,
// p2-muw05: white fields with a dark eye and a gilded plate at the foot); every inlay is edged by a gilded line beside a green one.
import { MeshStandardMaterial } from 'three';
import { sheet, texture, rect, line, disc, poly, ogee } from './canvas.js';
export const meta = {
  id: 'prophets-mosque/paint-marble', name: { fa: 'قاب‌های مرمرین ستون‌ها', en: 'Marble panels of the columns' }, kind: 'material', place: 'prophets-mosque', made: 'code', size: { w: 0.51, d: 0, h: 2.25 },
  sources: ['places/prophets-mosque/NOTES.md#old-columns'], budget: { tris: 2, textures: '768x1536' },
};
const W = 384, H = 1536;
export function marbleSheet() {
  const g = sheet(W * 2, H), Y = (y) => H * (1 - y / 2.25), GO = '#b98d2c', GR = '#234c38';
  for (const k of [0, 1]) { g.save(); g.translate(k * W, 0); g.beginPath(); g.rect(0, 0, W, H); g.clip(); const base = g.createLinearGradient(0, 0, W, 0); base.addColorStop(0, '#c3bba9'); base.addColorStop(0.08, '#dcd6c8'); base.addColorStop(0.92, '#dcd6c8'); base.addColorStop(1, '#c3bba9'); g.fillStyle = base; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(128,124,116,${0.05 + (i % 5) * 0.022})`; g.lineWidth = 1 + (i % 4) * 1.6; g.beginPath(); let x = ((i * 97) % W), y = (i * 211) % H; g.moveTo(x, y); for (let j = 0; j < 7; j++) { x += Math.sin(i * 2.1 + j * 1.7) * 60; y += 30 + ((i * 31 + j * 17) % 60); g.lineTo(x, y); } g.stroke(); }
    const edge = (P, w = 9) => { line(g, P, GR, w * 2.2, true); line(g, P, GO, w, true); };
    if (k === 0) { // rose-brown inlays above and below a medallion
      const B = '#7d4335', inlay = (y0, y1, up) => { const P = ogee(118, 0, W - 118, Y(y0) - Y(y1), 60).map(([x, y]) => [x, up ? Y(y1) + y : Y(y0) - y]); poly(g, P, B); g.save(); g.beginPath(); P.forEach(([x, y]) => g.lineTo(x, y)); g.clip(); for (let i = 0; i < 40; i++) disc(g, 118 + (i * 53) % 150, Y(y1) + (i * 137) % (Y(y0) - Y(y1)), 3 + (i % 5) * 2.4, i % 3 ? 'rgba(170,110,92,.35)' : 'rgba(70,28,22,.35)', 3); g.restore(); edge(P); };
      edge([[62, Y(2.17)], [W - 62, Y(2.17)], [W - 62, Y(0.80)], [62, Y(0.80)]], 10); edge([[96, Y(2.13)], [W - 96, Y(2.13)], [W - 96, Y(2.0)], [96, Y(2.0)]], 6); inlay(1.56, 1.96, true); inlay(0.85, 1.25, false);
      disc(g, W / 2, Y(1.405), 74, GR); disc(g, W / 2, Y(1.405), 66, GO); disc(g, W / 2, Y(1.405), 55, '#e0dacb'); disc(g, W / 2, Y(1.405), 40, GO); disc(g, W / 2, Y(1.405), 34, '#cdb9a4'); }
    else { const P = ogee(66, Y(2.18), W - 66, Y(0.80), 110); edge(P, 10); line(g, ogee(96, Y(2.10), W - 96, Y(0.84), 90), GO, 5, true); disc(g, W / 2, Y(1.52), 72, GR, 50); disc(g, W / 2, Y(1.52), 66, GO, 45); disc(g, W / 2, Y(1.52), 48, '#e0dacb', 32); disc(g, W / 2, Y(1.52), 40, '#0c0b0b', 26); disc(g, W / 2 - 12, Y(1.52) - 8, 9, '#55504a', 5);
      const T = ogee(112, Y(1.16), W - 112, Y(0.87), 44); poly(g, T, GO); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { disc(g, 138 + j * 36, Y(1.05) + i * 26, 9, '#7a5a18'); disc(g, 138 + j * 36 - 3, Y(1.05) + i * 26 - 3, 4, '#e0b95a'); } }
    // the foot course: a black (or plain) field under a small arch in a gilded line
    rect(g, 0, Y(0.735), W, 10, '#a89f8d'); rect(g, 0, Y(0.70), W, 5, '#efeadd'); const F = ogee(92, Y(0.62), W - 92, Y(0.13), 80); poly(g, F, k ? '#d3ccbc' : '#0d0c0c'); edge(F, 10); g.restore(); }
  return texture(g);
}
// alone
export function build() { return new MeshStandardMaterial({ map: marbleSheet() }); }
