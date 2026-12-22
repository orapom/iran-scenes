// Painted sheet of the felt maker's work (ava-4, koj-4): round felts with toothed dark edges and rosettes in red, orange and brown,
// a square toothed one, a finished rug, one half laid out in coloured wool, and the striped plastic sheet they are laid on.
import { CanvasTexture, SRGBColorSpace, Group } from 'three';
import { Bufs } from './geo.js';
import { rng } from '../../tex.js';
import { mats } from './mats.js';
export const meta = {
  id: 'kazerun-bazaar/felts', name: { fa: 'نقش نمدها', en: 'Patterns of the felts' }, kind: 'material', place: 'kazerun-bazaar', made: 'code',
  size: { w: 4, d: 0.1, h: 2 }, sources: ['places/kazerun-bazaar/NOTES.md#trades'], budget: { tris: 16, textures: 1 },
};
const RED = '#a5262a', ORANGE = '#d2622a', BROWN = '#4a3429', DARK = '#2b211c', PLUM = '#5a1c33', CREAM = '#cdb693', GREEN = '#2f6b4c', YELLOW = '#d8b63a', BLUE = '#2c4a78';
export function sheet() {
  const q = 512, c = document.createElement('canvas'), x = c.getContext('2d'), r = rng(77); c.width = q * 4; c.height = q * 2; x.lineCap = 'round'; x.lineJoin = 'round';
  const at = (k, f) => { x.save(); x.beginPath(); x.rect((k % 4) * q, (k >> 2) * q, q, q); x.clip(); x.translate((k % 4) * q + q / 2, (k >> 2) * q + q / 2); f(); x.restore(); };
  const ring = (R, col) => { x.fillStyle = col; x.beginPath(); x.arc(0, 0, R, 0, 7); x.fill(); };
  const teeth = (n, a, b, col) => { x.fillStyle = col; x.beginPath(); for (let i = 0; i < n * 2; i++) { const t = i * Math.PI / n, R = i % 2 ? a : b; x[i ? 'lineTo' : 'moveTo'](Math.cos(t) * R, Math.sin(t) * R); } x.closePath(); x.fill(); };
  const petals = (n, a, b, w, col, line = 0, t0 = 0) => { for (let i = 0; i < n; i++) { x.save(); x.rotate(t0 + i * 2 * Math.PI / n); x.beginPath(); x.moveTo(a, 0); x.quadraticCurveTo((a + b) / 2, w, b, 0); x.quadraticCurveTo((a + b) / 2, -w, a, 0); if (line) { x.strokeStyle = col; x.lineWidth = line; x.stroke(); } else { x.fillStyle = col; x.fill(); } x.restore(); } };
  const curls = (n, R, s, col, lw) => { x.strokeStyle = col; x.lineWidth = lw; for (let i = 0; i < n; i++) for (const e of [-1, 1]) { x.save(); x.rotate(i * 2 * Math.PI / n); x.translate(R, 0); x.scale(1, e); x.beginPath(); x.moveTo(-s, 0); x.bezierCurveTo(-s * 0.2, s * 0.2, s * 0.9, s * 0.5, s * 0.5, s * 1.1); x.bezierCurveTo(s * 0.2, s * 1.5, -s * 0.4, s * 1.2, -s * 0.1, s * 0.8); x.stroke(); x.restore(); } };
  const dots = (n, R, s, col) => { x.fillStyle = col; for (let i = 0; i < n; i++) { const t = (i + 0.5) * 2 * Math.PI / n; x.beginPath(); x.arc(Math.cos(t) * R, Math.sin(t) * R, s, 0, 7); x.fill(); } };
  // wool: short soft strokes over what is drawn, never beyond it
  const fuzz = (k) => at(k, () => { x.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 5200; i++) { const a = r() * 7, u = (r() - 0.5) * q, v = (r() - 0.5) * q, l = 4 + r() * 9; x.strokeStyle = r() < 0.5 ? 'rgba(255,235,205,.10)' : 'rgba(20,8,4,.13)'; x.lineWidth = 1 + r() * 1.6; x.beginPath(); x.moveTo(u, v); x.quadraticCurveTo(u + Math.cos(a) * l, v + Math.sin(a) * l, u + Math.cos(a + 0.7) * l * 1.7, v + Math.sin(a + 0.7) * l * 1.7); x.stroke(); } });
  [[BROWN, RED, ORANGE, DARK], [CREAM, RED, PLUM, ORANGE], [BROWN, ORANGE, RED, CREAM], [CREAM, ORANGE, BROWN, RED]].forEach(([E, F, G, H], k) => {
    at(k, () => {
      teeth(44, 228, 252, E); ring(214, E); ring(190, F); x.strokeStyle = DARK; x.lineWidth = 7; x.beginPath(); x.arc(0, 0, 190, 0, 7); x.stroke(); curls(10, 158, 24, k % 2 ? DARK : CREAM, 6); dots(10, 168, 7, G);
      ring(126, k === 1 ? ORANGE : G); x.lineWidth = 6; x.beginPath(); x.arc(0, 0, 126, 0, 7); x.stroke();
      if (k === 3) { teeth(8, 62, 120, RED); teeth(8, 40, 88, CREAM); teeth(8, 28, 62, ORANGE); } else { petals(8, 22, 118, 40, H); petals(8, 34, 100, 24, F); petals(8, 30, 112, 34, DARK, 5, Math.PI / 8); }
      ring(24, DARK); ring(16, YELLOW); ring(8, RED);
    }); fuzz(k);
  });
  at(4, () => { x.fillStyle = PLUM; x.beginPath(); for (let i = 0; i <= 160; i++) { const t = i / 40, s = Math.floor(t) % 4, f = (t % 1) * 2 - 1, R = 246 - (i % 2) * 14, p = [[f, -1], [1, f], [-f, 1], [-1, -f]][s]; x[i ? 'lineTo' : 'moveTo'](p[0] * R, p[1] * R); } x.fill();   // the finished rug: slanting yellow, red and black border, two lozenges
    for (let i = 0; i < 4; i++) { x.save(); x.rotate(i * Math.PI / 2); for (let j = -6; j < 6; j++) { x.strokeStyle = [YELLOW, RED, DARK][((j % 3) + 3) % 3]; x.lineWidth = 26; x.beginPath(); x.moveTo(j * 38, -222); x.lineTo(j * 38 + 34, -186); x.stroke(); } x.restore(); }
    x.fillStyle = RED; x.fillRect(-166, -166, 332, 332); for (const e of [-1, 1]) for (const [s, col] of [[86, ORANGE], [64, PLUM], [42, YELLOW], [22, GREEN]]) { x.fillStyle = col; x.beginPath(); x.moveTo(e * 80 - s, 0); x.lineTo(e * 80, -s * 1.5); x.lineTo(e * 80 + s, 0); x.lineTo(e * 80, s * 1.5); x.fill(); } for (const [a, b] of [[-130, -130], [0, -130], [130, -130], [-130, 130], [0, 130], [130, 130]]) { x.save(); x.translate(a, b); x.scale(0.22, 0.22); petals(6, 10, 120, 50, a ? GREEN : YELLOW); x.restore(); } }); fuzz(4);
  at(5, () => { x.strokeStyle = PLUM; x.lineWidth = 44; x.beginPath(); x.moveTo(-222, 40); x.lineTo(-222, -222); x.lineTo(222, -222); x.lineTo(222, 120); x.stroke();   // half laid: border on three sides, a rosette of lines, zigzags
    for (let j = -5; j < 6; j++) { x.strokeStyle = j % 2 ? YELLOW : RED; x.lineWidth = 24; x.beginPath(); x.moveTo(j * 40 - 14, -234); x.lineTo(j * 40 + 16, -208); x.stroke(); } for (const e of [-1, 1]) for (let j = -4; j < (e > 0 ? 3 : 1); j++) { x.strokeStyle = j % 2 ? YELLOW : RED; x.beginPath(); x.moveTo(e * 234, j * 40 - 14); x.lineTo(e * 208, j * 40 + 16); x.stroke(); }
    petals(8, 16, 116, 34, DARK, 9); petals(8, 16, 104, 30, ORANGE, 9, Math.PI / 8); dots(8, 142, 9, ORANGE); ring(15, BLUE); ring(8, ORANGE);
    x.strokeStyle = DARK; x.lineWidth = 7; for (const e of [-1, 1]) { x.beginPath(); for (let i = 0; i < 17; i++) x[i ? 'lineTo' : 'moveTo'](e * (i % 2 ? 160 : 184), -176 + i * 24); x.stroke(); x.strokeStyle = ORANGE; x.beginPath(); x.moveTo(e * 146, -170); x.lineTo(e * 146, 200); x.stroke(); x.strokeStyle = DARK; } x.beginPath(); for (let i = 0; i < 15; i++) x.lineTo(-168 + i * 24, i % 2 ? -160 : -182); x.stroke(); });
  at(6, () => { x.fillStyle = '#e4e0d2'; x.fillRect(-q / 2, -q / 2, q, q); const K = ['#c95a86', '#e4e0d2', '#5fa6c9', '#e8cf62', '#e4e0d2', '#7fb58a', '#d98a52', '#a886b8']; for (let i = 0; i < 48; i++) { x.globalAlpha = 0.72; x.fillStyle = K[i % 8]; x.fillRect(-q / 2 + i * q / 48, -q / 2, q / 48 - 2, q); } x.globalAlpha = 0.1; x.fillStyle = '#403830'; for (let i = 0; i < 128; i += 2) x.fillRect(-q / 2, -q / 2 + i * 4, q, 3); });
  at(7, () => { x.fillStyle = CREAM; x.beginPath(); for (let i = 0; i <= 112; i++) { const t = i / 28, s = Math.floor(t) % 4, f = (t % 1) * 2 - 1, R = i % 2 ? 250 : 226, p = [[f, -1], [1, f], [-f, 1], [-1, -f]][s]; x[i ? 'lineTo' : 'moveTo'](p[0] * R, p[1] * R); } x.fill(); x.lineWidth = 34; x.strokeStyle = BROWN; x.strokeRect(-190, -190, 380, 380); x.fillStyle = ORANGE; x.fillRect(-172, -172, 344, 344); teeth(8, 70, 158, RED); teeth(8, 46, 112, CREAM); petals(8, 10, 84, 26, PLUM); ring(18, YELLOW); }); fuzz(7);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
// corner uv of a sheet's cell: u, v 0..1, v upwards
export const cell = (k, u, v) => [(k % 4 + 0.006 + u * 0.988) / 4, 1 - ((k >> 2) + 0.006 + (1 - v) * 0.988) / 2];
export function build(ctx) { const B = new Bufs(); for (let k = 0; k < 8; k++) { const x = (k % 4) * 1.02 - 1.5, y = k < 4 ? 1.05 : 0; B.of('felt').quad([x - 0.5, y, 0], [x + 0.5, y, 0], [x + 0.5, y + 1, 0], [x - 0.5, y + 1, 0], { uv: [cell(k, 0, 0), cell(k, 1, 0), cell(k, 1, 1), cell(k, 0, 1)], sky: 1, lamp: 0.2 }); } return B.meshes(mats(ctx), new Group()); }
