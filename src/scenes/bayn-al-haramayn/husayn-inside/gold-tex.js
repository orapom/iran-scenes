// The relief of the gold iwan as normal maps, drawn as height pictures: square plates (ho78), a net of ten-pointed stars (ho81), a vase with
// scrolls above it (ho82; its small medallion of writing is left out).
import { CanvasTexture, RepeatWrapping } from 'three';
import { sheet } from '../front-tiles.js';

export const meta = { id: 'bayn-al-haramayn/gold-tex', name: { fa: 'نقش برجستهٔ طلا', en: 'Relief of the gold walls' }, kind: 'material', place: 'bayn-al-haramayn', made: 'code', sources: ['refs ho78, ho81, ho82'], budget: { tris: 0, textures: 3 } };

export function normals(c, k) {
  const w = c.width, h = c.height, s = c.getContext('2d').getImageData(0, 0, w, h).data, o = new ImageData(w, h), at = (x, y) => s[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (at(x + 1, y) - at(x - 1, y)) * k, dy = (at(x, y + 1) - at(x, y - 1)) * k, l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4; o.data[i] = (-dx / l * 0.5 + 0.5) * 255; o.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; o.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; o.data[i + 3] = 255; }
  const q = document.createElement('canvas'); q.width = w; q.height = h; q.getContext('2d').putImageData(o, 0, 0); const t = new CanvasTexture(q); t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; return t;
}
const grey = (v) => `rgb(${v},${v},${v})`;
export function* goldNormals() {      // one relief between two yields
  const plates = sheet(512, 512, (x) => { x.fillStyle = grey(150); x.fillRect(0, 0, 512, 512); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const g = x.createLinearGradient(i * 128, j * 128, i * 128 + 128, j * 128 + 128), a = 130 + ((i * 7 + j * 5) % 5) * 9; g.addColorStop(0, grey(a)); g.addColorStop(1, grey(a + 30)); x.fillStyle = g; x.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); x.strokeStyle = grey(70); x.lineWidth = 4; x.strokeRect(i * 128, j * 128, 128, 128); } });
  const stars = sheet(512, 512, (x) => { x.fillStyle = grey(120); x.fillRect(0, 0, 512, 512); const P = []; for (const [a, b] of [[0, 0], [512, 0], [0, 512], [512, 512], [256, 256]]) P.push([a, b, 74, 10]); for (const [a, b] of [[256, 0], [0, 256], [512, 256], [256, 512]]) P.push([a, b, 52, 5]);
    for (const [a, b, r, n] of P) { for (let k = 0; k < n; k++) { const t = k / n * 6.2832, c = Math.cos(t), s = Math.sin(t), R = r * 2.35; x.fillStyle = grey(168); x.strokeStyle = grey(60); x.lineWidth = 7; x.beginPath(); x.moveTo(a + c * r * 0.9, b + s * r * 0.9); x.quadraticCurveTo(a + Math.cos(t + 0.34) * R * 0.78, b + Math.sin(t + 0.34) * R * 0.78, a + c * R, b + s * R); x.quadraticCurveTo(a + Math.cos(t - 0.34) * R * 0.78, b + Math.sin(t - 0.34) * R * 0.78, a + c * r * 0.9, b + s * r * 0.9); x.fill(); x.stroke(); }
      x.fillStyle = grey(232); x.beginPath(); for (let k = 0; k <= n * 2; k++) { const t = k * Math.PI / n, q = k % 2 ? r * 0.55 : r; x.lineTo(a + Math.cos(t) * q, b + Math.sin(t) * q); } x.fill(); x.stroke(); } });
  const vase = sheet(512, 1024, (x, w, h) => { x.fillStyle = grey(120); x.fillRect(0, 0, w, h); x.strokeStyle = grey(76); x.lineWidth = 5; for (let j = 0; j < 9; j++) { x.beginPath(); x.moveTo(0, j * 114); x.lineTo(w, j * 114); x.stroke(); } for (const a of [128, 256, 384]) { x.beginPath(); x.moveTo(a, 0); x.lineTo(a, h); x.stroke(); }
    const shape = (l) => { x.fillStyle = grey(222); x.strokeStyle = grey(60); x.lineWidth = 6; x.beginPath(); l.forEach(([a, b], i) => (i ? x.lineTo(256 + a, b) : x.moveTo(256 + a, b))); for (const [a, b] of [...l].reverse()) x.lineTo(256 - a, b); x.closePath(); x.fill(); x.stroke(); };
    shape([[95, 985], [80, 950], [30, 905], [18, 870], [60, 830], [112, 760], [118, 700], [80, 655], [40, 640], [30, 610], [62, 560], [70, 545]]); shape([[20, 540], [30, 500], [110, 470], [150, 400], [185, 380], [150, 370], [100, 410], [40, 400], [18, 360]]); shape([[12, 350], [46, 315], [12, 280]]);
    for (let i = 0; i < 60; i++) { const a = 150 + (i % 6) * 40, b = 680 + Math.floor(i / 6) * 13; x.fillStyle = grey(i % 2 ? 160 : 245); x.beginPath(); x.arc(a + (i % 3) * 7, b, 9, 0, 7); x.fill(); } });
  yield; const N = { plates: normals(plates, 2.2) }; yield; N.stars = normals(stars, 3); yield; N.vase = normals(vase, 3); return N;
}
export function build() { const s = goldNormals(); let r; do r = s.next(); while (!r.done); return r.value; }
