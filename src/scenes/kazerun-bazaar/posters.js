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
export const cell = (k, u, v) => [((k % 3) + 0.01 + u * 0.98) / 3, 1 - ((Math.floor(k / 3) % 2) + 0.99 - v * 0.98) / 2];
export function sheet() {
  const W = 512, H = 384, c = document.createElement('canvas'), x = c.getContext('2d'), r = rng(12); c.width = W * 3; c.height = H * 2;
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
  ];
  P.forEach((f, k) => { x.save(); x.translate((k % 3) * W, Math.floor(k / 3) * H); x.beginPath(); x.rect(0, 0, W, H); x.clip(); f(); x.fillStyle = 'rgba(214,220,208,.24)'; x.fillRect(0, 0, W, H); for (let i = 1; i < 5; i++) { x.fillStyle = 'rgba(40,50,50,.22)'; x.fillRect(i * W / 5, 0, 2, H); } for (let i = 0; i < 26; i++) { const g = x.createLinearGradient(0, 0, 0, 90 + r() * 200); g.addColorStop(0, 'rgba(70,58,44,.3)'); g.addColorStop(1, 'rgba(70,58,44,0)'); x.fillStyle = g; x.fillRect(r() * W, 0, 2 + r() * 9, 300); } x.restore(); });   // faded, seams, drips
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
export function build(ctx) { const B = new Bufs(); for (let k = 0; k < 6; k++) { const a = (k % 3) * 4.6 - 6.8, y = 2.6 - Math.floor(k / 3) * 2.5; B.of('poster').quad([a, y, 0], [a + 4.4, y, 0], [a + 4.4, y + 2.4, 0], [a, y + 2.4, 0], { uv: [cell(k, 0, 0), cell(k, 1, 0), cell(k, 1, 1), cell(k, 0, 1)] }); } return B.meshes(mats(ctx), new Group()); }
