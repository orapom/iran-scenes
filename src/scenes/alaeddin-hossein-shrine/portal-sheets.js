// The enamel of the gold doorway in the great iwan (dh-gold-door, straight on; bl11 by day): the tympanum of gold scrolls on lapis blue round a turquoise medallion, the rim of long cartouches, the
// inlaid wooden frames of the two sheets beside it. What the medallion and the sheets say is on no picture legible: both stay plain.
import { rng } from '../../tex.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/portal-sheets', name: { fa: 'میناکاری سردر طلا', en: "The gold doorway's enamel" },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 1.58, d: 0, h: 0.7 },
  sources: ['reference photos dh-gold-door, bl11 (SOURCES.md)'], budget: { tris: 0, textures: 3 },
};
const TAU = Math.PI * 2, BLUE = '#2c37a6', GOLD = '#e0b548', PALE = '#f0dc9c';
const curl = (g, x, y, r, a0, s, w, turns = 5.4) => { for (const [k, col] of [[1.9, '#6d4c12'], [1.25, GOLD], [0.45, PALE]]) { g.strokeStyle = col; g.lineWidth = w * k; g.beginPath(); for (let i = 0; i <= 26; i++) { const t = i / 26, q = r * (1 - 0.8 * t), a = a0 + s * t * turns; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.stroke(); } };
const leaf = (g, x, y, l, a, col = GOLD) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.42, l * 0.4, 0, l); g.quadraticCurveTo(-l * 0.42, l * 0.4, 0, 0); g.fillStyle = col; g.fill(); g.strokeStyle = '#6d4c12'; g.lineWidth = l * 0.06; g.stroke(); g.restore(); };
export function tympanum(k = 1) {
  const w = 1.58, h = 0.7, px = 900 * k, [c, g] = canvas(Math.round(w * px), Math.round(h * px)); g.setTransform(px, 0, 0, -px, 0, c.height); g.lineCap = g.lineJoin = 'round'; g.fillStyle = BLUE; g.fillRect(0, 0, w, h); const R = rng(12);
  for (let i = 0; i < 520; i++) { g.fillStyle = R() < 0.5 ? '#7f8fe0' : '#3f4fc0'; g.beginPath(); g.arc(R() * w, R() * h, 0.004 + R() * 0.004, 0, TAU); g.fill(); }
  // the fine under-scroll, white on lapis: small coils side by side, each with a flower, left and right alike
  for (const s of [-1, 1]) { const q = rng(23); g.lineCap = 'round'; for (let j = 0; j < 13; j++) for (let i = 0; i < 15; i++) { const x = 0.03 + i * 0.054 + (j % 2) * 0.027, y = 0.03 + j * 0.05, d = q() < 0.5 ? 1 : -1, a0 = q() * TAU, X = w / 2 + s * x; g.strokeStyle = '#aab6f0'; g.lineWidth = 0.0026; g.beginPath(); for (let t = 0; t <= 14; t++) { const e = 0.027 * (1 - t / 17), a = (s > 0 ? a0 : Math.PI - a0) + s * d * t * 0.42; g.lineTo(X + Math.cos(a) * e, y + Math.sin(a) * e); } g.stroke(); for (let t = 0; t < 5; t++) leaf(g, X, y, 0.0115, t / 5 * TAU + a0, i % 3 ? '#e6e8f6' : '#e8c7cf'); } }
  for (const s of [-1, 1]) { const X = (v) => w / 2 + s * v; for (const [x, y, r, a, d] of [[0.27, 0.15, 0.1, 0, 1], [0.46, 0.17, 0.095, 3, -1], [0.62, 0.11, 0.075, 1, 1], [0.3, 0.34, 0.09, 4, -1], [0.46, 0.34, 0.07, 2, 1], [0.14, 0.055, 0.045, 1, -1], [0.22, 0.49, 0.065, 0, 1], [0.12, 0.58, 0.04, 2, -1], [0.71, 0.05, 0.04, 0, -1], [0.36, 0.05, 0.04, 2, 1], [0.55, 0.24, 0.035, 5, 1]]) { curl(g, X(x), y, r, s > 0 ? a : Math.PI - a, s * d, 0.009); for (let q = 0; q < 6; q++) { const t = (s > 0 ? a : Math.PI - a) + s * d * q * 0.62; leaf(g, X(x) + Math.cos(t) * r * (1 - q * 0.06), y + Math.sin(t) * r * (1 - q * 0.06), 0.036, t - Math.PI / 2 + (q % 2 ? 0.8 : -0.5) * s, q % 3 ? GOLD : PALE); } for (let q = 0; q < 5; q++) leaf(g, X(x), y, r * 0.24, q / 5 * TAU, '#e9e6f2'); }
    g.strokeStyle = GOLD; g.lineWidth = 0.008; g.beginPath(); g.moveTo(X(0.76), 0.03); g.bezierCurveTo(X(0.5), 0.02, X(0.42), 0.27, X(0.2), 0.27); g.stroke(); }
  const lob = (r) => { g.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU, q = r * (1 + 0.09 * Math.cos(a * 8)) * (1 + 0.16 * Math.abs(Math.sin(a)) ** 14); g.lineTo(w / 2 + Math.cos(a) * q * 0.78, 0.34 + Math.sin(a) * q); } g.closePath(); }; lob(0.235); g.fillStyle = '#6d4c12'; g.fill(); lob(0.226); g.fillStyle = GOLD; g.fill(); lob(0.205); g.fillStyle = '#2f9f9c'; g.fill(); g.save(); lob(0.2); g.clip(); for (let i = 0; i < 40; i++) curl(g, w / 2 + (R() - 0.5) * 0.34, 0.14 + R() * 0.42, 0.02 + R() * 0.018, R() * 7, R() < 0.5 ? 1 : -1, 0.0026); g.restore();
  g.fillStyle = GOLD; g.fillRect(0, 0, w, 0.012); return tex(c, false);
}
// 0.12 m across (u), one long and one short field every 0.36 m along (v)
export function enamelRim(k = 1) {
  const w = 0.12, h = 0.36, px = 1000 * k, [c, g] = canvas(Math.round(w * px), Math.round(h * px)); g.setTransform(px, 0, 0, -px, 0, c.height); g.fillStyle = '#d2a53c'; g.fillRect(0, 0, w, h); const R = rng(4); for (let i = 0; i < 260; i++) { g.fillStyle = R() < 0.5 ? '#f3dd96' : '#8d6620'; g.beginPath(); g.arc(R() * w, R() * h, 0.0022, 0, TAU); g.fill(); }
  for (const x of [0.007, w - 0.007]) for (let i = 0; i < 40; i++) { g.fillStyle = i % 2 ? '#f6e6ac' : '#9a7224'; g.beginPath(); g.arc(x, (i + 0.5) * h / 40, 0.0045, 0, TAU); g.fill(); }
  for (const [y, l] of [[0.125, 0.108], [0.3, 0.042]]) { const P = () => { g.beginPath(); for (let i = 0; i <= 80; i++) { const a = i / 80 * TAU, C = Math.cos(a), S = Math.sin(a), u = Math.sign(C) * Math.abs(C) ** 0.45 * 0.033, v = Math.sign(S) * Math.abs(S) ** 0.7 * l; g.lineTo(w / 2 + u * (1 - 0.35 * Math.max(0, Math.abs(v) / l - 0.75) / 0.25), y + v); } g.closePath(); }; P(); g.strokeStyle = '#7a5616'; g.lineWidth = 0.007; g.stroke(); P(); g.fillStyle = BLUE; g.fill(); const n = l > 0.1 ? 5 : 1; for (let i = 0; i < n; i++) { const Y = y + (i - (n - 1) / 2) * 0.042; for (let q = 0; q < 5; q++) leaf(g, w / 2, Y, 0.0125, q / 5 * TAU, i % 2 ? '#e9e6f2' : '#f3dd96'); if (i) curl(g, w / 2 + (i % 2 ? 0.013 : -0.013), Y - 0.021, 0.009, 0, i % 2 ? 1 : -1, 0.0016); } }
  const t = tex(c); t.repeat.set(1 / w, 1 / h); return t;
}
// dark wood inlaid with a chain of pale lozenges, 0.06 m broad and long
export function inlaid() { const [c, g] = canvas(96, 96); g.fillStyle = '#3b2616'; g.fillRect(0, 0, 96, 96); const L = (r, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(48 - r, 48); g.lineTo(48, 48 - r); g.lineTo(48 + r, 48); g.lineTo(48, 48 + r); g.fill(); }; L(40, '#d9c08a'); L(30, '#6b4424'); L(18, '#efe2bc'); L(8, '#2a6a4e'); g.fillStyle = '#c9a866'; for (const q of [0, 90]) { g.fillRect(q, 0, 6, 96); g.fillRect(0, q, 96, 6); } const t = tex(c); t.repeat.set(1 / 0.06, 1 / 0.06); return t; }
