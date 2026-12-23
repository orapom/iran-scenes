// Twigs with their leaves, drawn in code: the cards the gorge's trees are made of close by (willow.js, broadleaf.js), so that a leaf has a
// leaf's true size. Four pictures side by side, each a twig growing up from the middle of its lower edge: 0 willow and oleander (narrow, 10 cm;
// f148, f308), 1 broad leaves (plane, thorn, orange; b101), 2 tamarisk (feathery; f156), 3 bark, without gaps. Grey-green on a clear ground.
import { DataTexture, RGBAFormat, SRGBColorSpace, LinearFilter, LinearMipmapLinearFilter, MeshStandardMaterial } from 'three';
import { mulberry } from '../palace/plan.js';

export const meta = {
  id: 'bishapur/gorge-sprigs', name: { fa: 'شاخه‌های برگ‌دار تنگ چوگان', en: 'Leafy twigs of the gorge' },
  kind: 'material', place: 'bishapur', made: 'code', size: { w: 0.5, d: 0.01, h: 0.5 },
  sources: ['f148', 'f308', 'b101', 'f156'], budget: { tris: 2 },
};
let one = null;
export function sprigTex(S = 256) {
  if (one) return one; const c = document.createElement('canvas'); c.width = S * 4; c.height = S; const g = c.getContext('2d', { willReadFrequently: true }), r = mulberry(7411), k = S / 256; g.lineCap = 'round';
  const leaf = (x, y, a, L, W, tone) => { g.save(); g.translate(x, y); g.rotate(a); const p = new Path2D(); p.moveTo(0, 0); p.bezierCurveTo(W, -L * 0.25, W * 0.8, -L * 0.7, 0, -L); p.bezierCurveTo(-W * 0.8, -L * 0.7, -W, -L * 0.25, 0, 0); const v = Math.round(255 * tone); g.fillStyle = `rgb(${v * 0.97},${v},${v * 0.88})`; g.fill(p); g.clip(p); g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(0, -L, W * 2, L); g.strokeStyle = 'rgba(255,255,220,0.45)'; g.lineWidth = Math.max(0.8, W * 0.12); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -L); g.stroke(); g.restore(); };
  const cell = (n, f) => { g.save(); g.beginPath(); g.rect(n * S, 0, S, S); g.clip(); g.translate(n * S + S / 2, S); g.scale(k, k); f(); g.restore(); };
  const stem = (pts, w) => { g.strokeStyle = 'rgb(150,120,90)'; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  const twig = (x0, y0, a0, len, n, bend) => { const P = [[x0, y0]]; let x = x0, y = y0, a = a0; for (let i = 0; i < n; i++) { a += bend + (r() - 0.5) * 0.12; x += Math.sin(a) * len / n; y -= Math.cos(a) * len / n; P.push([x, y, a]); } return P; };
  cell(0, () => { for (const [a, b, L] of [[0, 0.02, 205], [-0.42, -0.05, 150], [0.45, 0.05, 145]]) { const P = twig(0, -4, a, L, 9, b); stem(P, 2.4); P.slice(1).forEach(([x, y, q], i) => { for (const s of [-1, 1]) leaf(x, y, q + s * (0.55 + r() * 0.35), 42 + r() * 16, 5 + r() * 2.2, 0.62 + r() * 0.38); if (i === 8) leaf(x, y, q, 46, 5.5, 0.95); }); } });
  cell(1, () => { for (const [a, b, L] of [[0.03, -0.02, 190], [-0.6, 0.02, 140], [0.6, -0.02, 140]]) { const P = twig(0, -4, a, L, 6, b); stem(P, 3); P.slice(1).forEach(([x, y, q], i) => { for (const s of [-1, 1]) leaf(x, y, q + s * (0.7 + r() * 0.6), 34 + r() * 14, 13 + r() * 5, 0.58 + r() * 0.42); if (i === 5) leaf(x, y, q, 42, 15, 0.95); }); } });
  cell(2, () => { for (let t = 0; t < 7; t++) { const P = twig(0, -4 - t * 9, (t - 3) * 0.24 + (r() - 0.5) * 0.15, 200 - Math.abs(t - 3) * 14 - t * 5, 22, (t - 3) * 0.008); stem(P, 1.6); for (const [x, y, q] of P.slice(2)) for (const s of [-1, 1]) for (let i = 0; i < 2; i++) leaf(x + (r() - 0.5) * 4, y + (r() - 0.5) * 6, q + s * (0.35 + r() * 0.5), 15 + r() * 9, 2 + r() * 0.9, 0.62 + r() * 0.38); } });
  cell(3, () => { g.fillStyle = 'rgb(205,200,190)'; g.fillRect(-128, -256, 256, 256); for (let i = 0; i < 260; i++) { const v = 90 + r() * 165; g.strokeStyle = `rgba(${v},${v * 0.96},${v * 0.9},0.35)`; g.lineWidth = 1 + r() * 4; const x = r() * 256 - 128, y = -r() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 10, y - 20 - r() * 60); g.stroke(); } });
  // no dark fringe: the clear ground takes the leaves' own mean colour; rows turned over, as a texture's v runs upwards
  const d = g.getImageData(0, 0, S * 4, S).data, o = new Uint8Array(d.length); for (let y = 0; y < S; y++) for (let x = 0; x < S * 4; x++) { const i = (y * S * 4 + x) * 4, j = ((S - 1 - y) * S * 4 + x) * 4, a = d[i + 3]; if (a > 8) { o[j] = d[i]; o[j + 1] = d[i + 1]; o[j + 2] = d[i + 2]; } else { o[j] = 196; o[j + 1] = 204; o[j + 2] = 178; } o[j + 3] = a; }
  const t = new DataTexture(o, S * 4, S, RGBAFormat); t.colorSpace = SRGBColorSpace; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return (one = t);
}
// the place on the sheet: kind 0..3, u across, v up (kept off the neighbours)
export const at = (kind, u, v) => [(kind + 0.02 + 0.96 * u) / 4, 0.01 + 0.98 * v];
export function build() { return new MeshStandardMaterial({ map: sprigTex(), alphaTest: 0.4, side: 2 }); }
