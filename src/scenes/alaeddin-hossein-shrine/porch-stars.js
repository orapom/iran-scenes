// The star tile of the porch's back wall and the beaded line round its arches, drawn after dh-permission-frame (os0571, 186 px a metre): twelve-rayed white stars with a red eye in rings of navy petals, 0.195 m apart
// and 0.24 m from row to row (by the brick courses beside it); between every four of them a smaller light blue ring round a yellow star with a green heart; green bows and small red squares fill what is left. The line: navy quatrefoils and
// long lozenges by turns on white between two threads of turquoise, 0.07 m broad.
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/porch-stars', name: { fa: 'کاشی ستاره‌ای دیوار پیش‌ایوان', en: 'Star tile of the porch’s back wall' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 0.585, d: 0, h: 0.48 },
  sources: ['reference photo dh-permission-frame (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#surfaces'], budget: { tris: 0, textures: 2 },
};
const T = Math.PI * 2, PX = 0.195, PY = 0.24, NX = 3, NY = 2;
export function porchStars(k = 1) {
  const w = PX * NX, h = PY * NY, W = Math.round(1000 * k), H = Math.round(W * h / w), [c, g] = canvas(W, H); g.setTransform(W / w, 0, 0, H / h, 0, 0); g.fillStyle = '#e4e6e6'; g.fillRect(0, 0, w, h);
  const poly = (P, col) => { g.beginPath(); for (const [x, y] of P) g.lineTo(x, y); g.closePath(); g.fillStyle = col; g.fill(); };
  const ring = (x, y, r0, r1, n, col, a0 = 0) => { for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * T + a0, at = (r, d) => [x + Math.sin(a + d) * r, y - Math.cos(a + d) * r], e = Math.PI / n; poly([at(r0, 0), at((r0 + r1) / 2, e * 0.72), at(r1 * 0.95, e * 0.8), at(r1, e * 0.4), at(r1, -e * 0.4), at(r1 * 0.95, -e * 0.8), at((r0 + r1) / 2, -e * 0.72)], col); } };
  const star = (x, y, r, q, n, col, a = 0) => poly(Array.from({ length: n * 2 }, (_, i) => { const t = a + i / n * Math.PI, z = i % 2 ? r * q : r; return [x + Math.sin(t) * z, y - Math.cos(t) * z]; }), col);
  for (let j = -1; j <= NY; j++) for (let i = -1; i <= NX; i++) {
    const x = (i + 0.5) * PX, y = (j + 0.5) * PY, X = x + PX / 2, Y = y + PY / 2;
    // bows of green over and under each great star, a red square in their middle; the same lying down between two small ones
    for (const [bx, by, u] of [[x, Y, 0], [X, y, 1], [x + PX / 2, Y, 2]]) { if (u === 2) continue; if (u === 1) continue; for (const s of [-1, 1]) poly([[bx + s * 0.005, by - 0.004], [bx + s * 0.02, by - 0.017], [bx + s * 0.031, by - 0.008], [bx + s * 0.031, by + 0.008], [bx + s * 0.02, by + 0.017], [bx + s * 0.005, by + 0.004]], '#4b7a3c'); star(bx, by, 0.0075, 0.72, 4, '#a5383c', 0.785); for (const s of [-1, 1]) for (const e of [-1, 1]) star(bx + s * 0.012, by + e * 0.026, 0.0065, 0.72, 4, '#a5383c', 0.785); }
    for (const s of [-1, 1]) { poly([[X - 0.004, y + s * 0.012], [X - 0.013, y + s * 0.03], [X - 0.006, y + s * 0.044], [X + 0.006, y + s * 0.044], [X + 0.013, y + s * 0.03], [X + 0.004, y + s * 0.012]], '#4b7a3c'); } star(X, y, 0.0085, 0.72, 4, '#a5383c', 0.785);
    ring(x, y, 0.047, 0.0935, 14, '#241f63'); star(x, y, 0.034, 0.9, 14, '#e4e6e6'); g.fillStyle = '#b02c37'; g.beginPath(); g.arc(x, y, 0.0275, 0, 7); g.fill(); star(x, y, 0.0285, 0.93, 14, '#b02c37');
    g.fillStyle = '#e4e6e6'; g.beginPath(); g.arc(X, Y, 0.066, 0, 7); g.fill(); ring(X, Y, 0.034, 0.063, 10, '#4a8fb4'); star(X, Y, 0.046, 0.5, 10, '#dcae2c'); star(X, Y, 0.019, 0.85, 10, '#4b7a3c'); }
  g.fillStyle = 'rgba(28,24,30,0.16)'; for (let i = 0; i < 4; i++) g.fillRect(0, i * h / 4, w, 0.0016); for (let i = 0; i < 4; i++) g.fillRect(i * w / 4, 0, 0.0016, h);
  for (let i = 0; i < 16; i++) { const v = Math.sin(i * 91.7) ; g.fillStyle = v < 0 ? `rgba(14,14,22,${-v * 0.09})` : `rgba(255,252,240,${v * 0.07})`; g.fillRect((i % 4) * w / 4, (i >> 2) * h / 4, w / 4, h / 4); }
  const t = tex(c); t.repeat.set(1 / w, 1 / h); return t;
}
export const BEAD = [0.07, 0.17];
export function beadSheet(k = 1) {   // across: the line's breadth; along: 0.17 m, one of each
  const [w, h] = BEAD, W = Math.round(140 * k), H = Math.round(W * h / w), [c, g] = canvas(W, H); g.setTransform(W / w, 0, 0, H / h, 0, 0); g.fillStyle = '#e2e4e6'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a8f96'; for (const x of [0, w - 0.006]) g.fillRect(x, 0, 0.006, h);
  g.fillStyle = '#26225e'; const m = w / 2; for (const [y, a, b] of [[0.045, 0.021, 0.022], [0.128, 0.017, 0.036]]) { g.beginPath(); g.moveTo(m, y - b); g.quadraticCurveTo(m + a * 0.35, y - b * 0.45, m + a, y - b * 0.3); g.quadraticCurveTo(m + a * 0.7, y, m + a, y + b * 0.3); g.quadraticCurveTo(m + a * 0.35, y + b * 0.45, m, y + b); g.quadraticCurveTo(m - a * 0.35, y + b * 0.45, m - a, y + b * 0.3); g.quadraticCurveTo(m - a * 0.7, y, m - a, y - b * 0.3); g.quadraticCurveTo(m - a * 0.35, y - b * 0.45, m, y - b); g.fill(); }
  const t = tex(c); t.repeat.set(1 / w, 1 / h); return t;
}
export function build() { return porchStars(); }
