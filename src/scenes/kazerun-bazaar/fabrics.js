// Printed and woven stuffs for the clothes, scarves and bolts: one drawn sheet of sixteen patterns in white and greys, coloured
// by the piece: plain, stripes, checks, small and large flowers, dots, paisley, hems.
import { CanvasTexture, SRGBColorSpace, Group } from 'three';
import { Bufs } from './geo.js';
import { rng } from '../../tex.js';
import { mats } from './mats.js';

export const meta = {
  id: 'kazerun-bazaar/fabrics', name: { fa: 'نقش پارچه‌ها', en: 'Patterns of the cloth' }, kind: 'material', place: 'kazerun-bazaar', made: 'code',
  size: { w: 1.6, d: 0.1, h: 1.6 }, sources: ['places/kazerun-bazaar/NOTES.md#trades'], budget: { tris: 1200 },
};
export function sheet() {
  const n = 1024, q = n / 4, c = document.createElement('canvas'), x = c.getContext('2d'), r = rng(57); c.width = c.height = n;
  const flower = (a, b, s, k) => { for (let i = 0; i < 5; i++) { const t = i * 1.257 + a; x.beginPath(); x.ellipse(a + Math.cos(t) * s, b + Math.sin(t) * s, s * 0.8, s * 0.5, t, 0, 7); x.fill(); } x.save(); x.fillStyle = k; x.beginPath(); x.arc(a, b, s * 0.45, 0, 7); x.fill(); x.restore(); };
  for (let k = 0; k < 16; k++) {
    const X = (k % 4) * q, Y = Math.floor(k / 4) * q, line = (v, h) => x.fillRect(X, Y + q * v, q, q * h), col = (u, w) => x.fillRect(X + q * u, Y, q * w, q);
    x.save(); x.beginPath(); x.rect(X, Y, q, q); x.clip(); x.fillStyle = k === 7 || k === 12 ? '#777' : '#e9e9e9'; x.fillRect(X, Y, q, q); x.fillStyle = '#4a4a4a';
    if (k === 1) for (let i = 0; i < 22; i++) col(i / 22, 0.016); if (k === 2) for (let i = 0; i < 20; i++) line(i / 20, 0.022);
    if (k === 3) { x.globalAlpha = 0.45; for (let i = 0; i < 14; i++) { col(i / 14, 0.034); line(i / 14, 0.024); } }
    if (k === 4 || k === 7) { x.fillStyle = k === 7 ? '#fff' : '#555'; for (let i = 0; i < 190; i++) flower(X + r() * q, Y + r() * q, 2.6 + r() * 2.4, k === 7 ? '#c9a' : '#ccc'); }
    if (k === 5) for (let j = 0; j < 26; j++) for (let i = 0; i < 16; i++) { x.beginPath(); x.arc(X + (i + 0.5 * (j % 2) + 0.25) * q / 16, Y + (j + 0.5) * q / 26, 2.2, 0, 7); x.fill(); }
    if (k === 6) { for (let i = 0; i < 46; i++) { x.fillStyle = i % 2 ? '#666' : '#fff'; flower(X + r() * q, Y + r() * q, 7 + r() * 6, i % 2 ? '#fff' : '#555'); } }
    if (k === 8) { line(0.72, 0.03); line(0.78, 0.1); line(0.91, 0.03); x.fillStyle = '#ddd'; for (let i = 0; i < 12; i++) { x.beginPath(); x.arc(X + (i + 0.5) * q / 12, Y + q * 0.83, 7, 0, 7); x.fill(); } }   // a worked hem
    if (k === 9) { x.lineWidth = 2; x.strokeStyle = '#555'; for (let j = 0; j < 14; j++) for (let i = 0; i < 11; i++) { const a = X + (i + 0.5 * (j % 2) + 0.3) * q / 11, b = Y + (j + 0.6) * q / 14; x.beginPath(); x.arc(a, b, 5, 0.3, 5.2); x.quadraticCurveTo(a + 3, b - 11, a + 7, b - 9); x.stroke(); x.beginPath(); x.arc(a, b, 1.6, 0, 7); x.fill(); } }
    if (k === 10) { col(0.1, 0.05); col(0.85, 0.05); x.fillStyle = '#fff'; col(0.16, 0.02); col(0.82, 0.02); }   // sports stripes
    if (k === 11) { x.globalAlpha = 0.35; for (let i = 0; i < 60; i++) line(r(), 0.004 + r() * 0.012); for (let i = 0; i < 60; i++) col(r(), 0.004 + r() * 0.012); }
    if (k === 12) { x.fillStyle = '#f2f2f2'; for (let i = 0; i < 260; i++) x.fillRect(X + r() * q, Y + r() * q, 3, 3); line(0.86, 0.02); line(0.9, 0.05); }   // sequins on a dark ground
    if (k === 13) { x.fillStyle = '#8a8a8a'; x.fillRect(X + q * 0.3, Y + q * 0.2, q * 0.4, q * 0.3); x.fillStyle = '#fff'; x.beginPath(); x.arc(X + q * 0.5, Y + q * 0.35, q * 0.1, 0, 7); x.fill(); }   // a print on the chest
    if (k === 14) { x.fillRect(X + q * 0.49, Y, 4, q); for (let i = 0; i < 8; i++) { x.beginPath(); x.arc(X + q * 0.52, Y + (i + 0.5) * q / 8, 4, 0, 7); x.fill(); } x.globalAlpha = 0.4; line(0.6, 0.012); }   // buttoned
    x.globalAlpha = 0.1; x.fillStyle = '#000'; for (let i = 0; i < 26; i++) { const a = r(); x.fillRect(X + a * q, Y, 2 + r() * 9, q); } x.restore();
  }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
// the place on the sheet of a point u, v (0..1, v downwards) of pattern k
export const cell = (k, u, v) => [(k % 4 + 0.015 + u * 0.97) / 4, 1 - (Math.floor(k / 4) + 0.015 + v * 0.97) / 4];
export function build(ctx) { const B = new Bufs(); for (let i = 0; i < 16; i++) B.of('print').sheet(1, 1, (u, v) => ({ p: [(i % 4) * 0.42 + u * 0.4, 1.6 - Math.floor(i / 4) * 0.4 - v * 0.38, 0], uv: cell(i, u, v), sky: 0.9, lamp: 0.2 }), { col: [0.8, 0.5, 0.4], flip: true }); return B.meshes(mats(ctx), new Group()); }
