// The pictures on the big boards over the bazaar's front (com-shohada-square-of-kazerun-1, -2): faded prints in sea green and grey blue,
// a tea glass, packets, hills and a tree, grey patches where firms' names stand in the photos. No word and no mark is drawn.
import { CanvasTexture, SRGBColorSpace, Group } from 'three';
import { Bufs } from './geo.js';
import { rng } from '../../tex.js';
import { mats } from './mats.js';
export const meta = {
  id: 'kazerun-bazaar/posters', name: { fa: 'تصویر تابلوهای بام', en: 'Pictures on the roof boards' }, kind: 'material', place: 'kazerun-bazaar', made: 'code',
  size: { w: 14, d: 0.1, h: 5 }, sources: ['places/kazerun-bazaar/SOURCES.md'], budget: { tris: 12, textures: 1 },
};
export const KINDS = 12;
export const cell = (k, u, v) => [((k % 4) + 0.01 + u * 0.98) / 4, 1 - ((Math.floor(k / 4) % 3) + 0.99 - v * 0.98) / 3];
export function sheet() {
  const W = 512, H = 384, c = document.createElement('canvas'), x = c.getContext('2d'), r = rng(12); c.width = W * 4; c.height = H * 3;
  const grad = (a, b, d) => { const g = x.createLinearGradient(0, 0, d ? W : 0, H); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, W, H); };
  const hills = (y, h, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, H); let p = r() * 9; for (let i = 0; i <= W; i += 8) x.lineTo(i, y - h * (0.5 + 0.3 * Math.sin(i / 61 + p) + 0.2 * Math.sin(i / 23 + p * 2))); x.lineTo(W, H); x.fill(); };
  const badge = (a, b, w, h, col) => { x.fillStyle = col; x.strokeStyle = 'rgba(235,225,215,.7)'; x.lineWidth = 6; x.beginPath(); x.ellipse(a, b, w, h, 0, 0, 7); x.fill(); x.stroke(); };
  const packet = (a, b, w, h, col, top) => { x.fillStyle = col; x.fillRect(a, b, w, h); x.fillStyle = top; x.beginPath(); x.moveTo(a, b); x.lineTo(a + w * 0.3, b - h * 0.22); x.lineTo(a + w * 1.3, b - h * 0.22); x.lineTo(a + w, b); x.fill(); x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.moveTo(a + w, b); x.lineTo(a + w * 1.3, b - h * 0.22); x.lineTo(a + w * 1.3, b + h * 0.78); x.lineTo(a + w, b + h); x.fill(); x.strokeStyle = '#c9b06a'; x.lineWidth = 4; x.strokeRect(a + 10, b + 10, w - 20, h - 20); };
  const glass = (a, b, s) => { x.fillStyle = 'rgba(120,40,16,.85)'; x.beginPath(); x.moveTo(a - s * 0.5, b); x.quadraticCurveTo(a - s * 0.2, b + s * 0.7, a - s * 0.42, b + s * 1.4); x.lineTo(a + s * 0.42, b + s * 1.4); x.quadraticCurveTo(a + s * 0.2, b + s * 0.7, a + s * 0.5, b); x.fill(); x.fillStyle = 'rgba(240,240,235,.8)'; x.beginPath(); x.ellipse(a, b + s * 1.45, s * 0.75, s * 0.13, 0, 0, 7); x.fill(); };
  const P = [
    () => { grad('#b9cbbd', '#4f9187'); hills(300, 60, '#3f8078'); packet(110, 190, 150, 110, '#233f6b', '#6f86a8'); badge(390, 90, 80, 36, '#8b4a54'); },
    () => { grad('#d5d3c4', '#7aa79b'); badge(130, 90, 92, 46, '#7c3f4b'); glass(360, 170, 70); x.fillStyle = 'rgba(240,236,225,.75)'; x.fillRect(290, 40, 170, 300); glass(375, 160, 62); },
    () => { grad('#1f5c56', '#2e7a6b', 1); packet(120, 130, 130, 190, '#d8d0bb', '#ece6d6'); badge(390, 110, 78, 40, '#80424c'); },
    () => { grad('#c9d6cf', '#a9c0a5'); hills(250, 120, '#8fa79d'); hills(310, 60, '#6d9071'); hills(360, 40, '#4c7a58'); x.fillStyle = '#4a5a3a'; for (let i = 0; i < 70; i++) { x.beginPath(); x.arc(90 + (r() - 0.5) * 110, 180 + (r() - 0.5) * 90, 9 + r() * 12, 0, 7); x.fill(); } x.fillRect(84, 200, 12, 110); },
    () => { grad('#5f8aa0', '#b7c9c2'); hills(230, 150, '#7f98a0'); x.fillStyle = 'rgba(230,240,240,.6)'; x.beginPath(); x.moveTo(260, 230); x.quadraticCurveTo(300, 300, 200, 384); x.lineTo(340, 384); x.quadraticCurveTo(330, 300, 280, 230); x.fill(); hills(380, 60, '#5b7f5f'); },
    () => { grad('#7f3d49', '#b79a92', 1); packet(80, 150, 140, 170, '#d9d2bf', '#efe9da'); glass(380, 130, 78); },
    () => { grad('#a8c3b6', '#d9d6bd'); hills(290, 40, '#5e9a92'); packet(210, 130, 90, 170, '#2a2422', '#54463c'); badge(255, 210, 34, 20, '#8b4a54'); x.fillStyle = 'rgba(235,245,240,.5)'; for (let i = 0; i < 9; i++) x.fillRect(r() * W, 300 + i * 9, 60 + r() * 150, 3); },
    () => { grad('#dcd6c0', '#c0c9ab', 1); packet(150, 170, 220, 130, '#26406e', '#7c93b4'); for (let i = 0; i < 6; i++) { x.fillStyle = '#e9e4d2'; x.beginPath(); x.arc(190 + (i % 3) * 66, 210 + Math.floor(i / 3) * 52, 22, 0, 7); x.fill(); x.fillStyle = '#9c5a34'; x.beginPath(); x.arc(190 + (i % 3) * 66, 210 + Math.floor(i / 3) * 52, 14, 0, 7); x.fill(); } },
    () => { grad('#123f3e', '#1e5f58'); for (let i = 0; i < 3; i++) packet(60 + i * 72, 120 + i * 26, 66, 190 - i * 22, ['#3d6f8f', '#2f5a80', '#4b7f97'][i], '#cfd8d4'); x.strokeStyle = 'rgba(220,214,190,.5)'; x.lineWidth = 5; for (const y of [250, 290]) { x.beginPath(); x.moveTo(330, y); x.lineTo(470, y); x.stroke(); } badge(400, 120, 86, 50, '#8a4650'); },
    () => { grad('#3f94c4', '#a9d4e4'); for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(245,250,250,${0.12 + r() * 0.2})`; x.beginPath(); x.ellipse(r() * W, 60 + r() * 250, 30 + r() * 70, 12 + r() * 24, 0, 0, 7); x.fill(); } badge(90, 180, 66, 62, '#1d2d58'); badge(422, 180, 66, 62, '#1d2d58'); x.strokeStyle = '#a02a2e'; x.lineWidth = 13; x.beginPath(); x.moveTo(190, 200); x.bezierCurveTo(230, 120, 270, 260, 325, 160); x.stroke(); },
    () => { grad('#cbd3cf', '#8fa6a4'); x.fillStyle = 'rgba(90,110,112,.55)'; for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(110 + i * 80, 170 + 30 * Math.sin(i * 2), 74, 40, 0.3, 0, 7); x.fill(); } hills(330, 50, '#6f8a7c'); x.fillStyle = 'rgba(238,236,224,.85)'; x.fillRect(0, 336, W, 48); },
    () => { grad('#e2dfd0', '#cfcab6'); for (let i = 0; i < 7; i++) { x.fillStyle = `rgba(120,96,66,${0.1 + r() * 0.16})`; x.fillRect(i * W / 7, 0, 4 + r() * 20, H); } },   // a bare sheet, its print washed off
  ];
  P.forEach((f, k) => {   // faded, seams, creases, drips of rust; some sheets torn off, the grey tin and its ribs behind them
    x.save(); x.translate((k % 4) * W, Math.floor(k / 4) * H); x.beginPath(); x.rect(0, 0, W, H); x.clip(); f(); x.fillStyle = `rgba(214,220,208,${0.16 + 0.2 * r()})`; x.fillRect(0, 0, W, H);
    for (let i = 1; i < 5; i++) { x.fillStyle = 'rgba(40,50,50,.22)'; x.fillRect(i * W / 5, 0, 2, H); }
    for (let i = 0; i < 9; i++) { const a = r() * W, g = x.createLinearGradient(a, 0, a + 26, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,250,.13)'); g.addColorStop(0.55, 'rgba(20,30,30,.13)'); g.addColorStop(1, 'rgba(20,30,30,0)'); x.fillStyle = g; x.fillRect(a, 0, 26, H); }
    if (k % 3 !== 1) { const e = k % 2, a0 = e ? W : 0, s = e ? -1 : 1, w = 50 + r() * 110, h = 70 + r() * 120, top = r() < 0.5, y = (v) => (top ? v : H - v), edge = [[a0, 0], [a0 + s * w, 0]]; for (let i = 1; i < 9; i++) edge.push([a0 + s * w * (1 - i / 9) * (0.8 + r() * 0.4), h * i / 9 * (0.85 + r() * 0.3)]); edge.push([a0, h]);
      const path = (o) => { x.beginPath(); edge.forEach(([p, q], i) => (i ? x.lineTo(p + o, y(q) + o) : x.moveTo(p + o, y(q) + o))); x.closePath(); }; path(5); x.fillStyle = 'rgba(20,24,24,.35)'; x.fill(); path(0); x.fillStyle = '#7d8280'; x.fill(); x.save(); path(0); x.clip(); for (let i = 0; i < W; i += 18) { x.fillStyle = i % 36 ? 'rgba(40,44,44,.35)' : 'rgba(230,232,228,.2)'; x.fillRect(i, 0, 5, H); } x.fillStyle = 'rgba(120,64,30,.35)'; for (let i = 0; i < 14; i++) x.fillRect(r() * W, r() * H, 4 + r() * 22, 20 + r() * 80); x.restore(); path(0); x.strokeStyle = 'rgba(240,238,230,.8)'; x.lineWidth = 3; x.stroke(); }
    for (let i = 0; i < 26; i++) { const g = x.createLinearGradient(0, 0, 0, 90 + r() * 200); g.addColorStop(0, i % 4 ? 'rgba(70,58,44,.3)' : 'rgba(126,66,30,.4)'); g.addColorStop(1, 'rgba(70,58,44,0)'); x.fillStyle = g; x.fillRect(r() * W, 0, 2 + r() * 9, 300); } x.restore(); });
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
export function build(ctx) { const B = new Bufs(); for (let k = 0; k < KINDS; k++) { const a = (k % 4) * 4.6 - 9.1, y = 5.1 - Math.floor(k / 4) * 2.5; B.of('poster').quad([a, y, 0], [a + 4.4, y, 0], [a + 4.4, y + 2.4, 0], [a, y + 2.4, 0], { uv: [cell(k, 0, 0), cell(k, 1, 0), cell(k, 1, 1), cell(k, 0, 1)] }); } return B.meshes(mats(ctx), new Group()); }
