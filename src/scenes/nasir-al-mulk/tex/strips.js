// The pier strips of the Nasir al-Mulk fronts (r14, r30, r35, r37), 0.5 x 1.24 m, repeating upward. Two colourings: 'gold', an ochre ground full of
// fine blue scrolls, on it by turns a low turquoise cartouche of roses, a small oval with a landscape and a tall white cartouche with a
// bowl heaped with roses; 'pale', the same chain on a white ground with purple and blue leaves (the portal's outer strips). A border of little
// blossoms on both edges. basketHeap() and landscape() are used by the larger panels too.
import { rng } from "../../../noise.js";
import { canvas, tex } from "./sheet.js";
import { TAU, INK, PAL, rose, blossom, leaf, scrolls, chain, glaze } from "./arabesque.js";

export const STRIP = { w: 0.5, h: 1.24 };
export const DUST = [['#a84f68', '#d08d9c', '#6a2338'], ['#b9647b', '#e0aab4', '#7b2f48'], ['#c07a52', '#e3b98a', '#7c4326']];
export const PLUM = { ground: '#3c3a63', stem: ['#b98f8f', '#d9c08a'], leaf: ['#6f8fb0', '#b98aa0', '#7aa6a0', '#d8cdb4'], flower: [DUST[0], DUST[1], [INK.sky, INK.cream, INK.cobalt]], small: ['#d08d9c', '#e8dcc0', '#c9a24e', '#8fb0c8'], eye: INK.gold };
export const WHITE = { ground: '#e9dfcb', stem: ['#5d6f9c', '#7d5b7e'], leaf: ['#4f7f86', '#5d6f9c', '#7a8f5e', '#a84f68'], flower: [DUST[0], DUST[1], [INK.blue, INK.sky, INK.cobalt]], small: ['#a84f68', '#5d6f9c', '#c9a24e', '#4f7f86'], eye: INK.gold };
export const OCHRE = { ground: '#cfae62', stem: ['#4a5a8c', '#7a4560'], leaf: ['#4a6f86', '#5a6a9c', '#5f7f52', '#a84f68'], flower: [DUST[0], [INK.blue, INK.sky, INK.cobalt], DUST[1]], small: ['#a84f68', '#3f4f86', '#efe4cc', '#4f8f90'], eye: '#f0dca0' };

// roses heaped up from a flat bowl, w wide, its foot at (x, y), y up (r30: 3-4-3-2 full roses, irises over them)
export function basketHeap(g, x, y, w, body = '#5d6f9c', top = true) {
  if (top) for (let i = -3; i <= 3; i++) { const a = Math.PI / 2 - i * 0.24, L = w * (0.98 - 0.05 * Math.abs(i)); g.strokeStyle = '#4f6f52'; g.lineWidth = w * 0.02; g.beginPath(); g.moveTo(x, y + w * 0.4); g.lineTo(x + Math.cos(a) * L * 0.75, y + w * 0.3 + Math.sin(a) * L * 0.75); g.stroke(); leaf(g, x + Math.cos(a) * L * 0.4, y + w * 0.3 + Math.sin(a) * L * 0.4, w * 0.42, a, i % 2 ? '#5f7f52' : '#4a6f86'); blossom(g, x + Math.cos(a) * L * 0.8, y + w * 0.3 + Math.sin(a) * L * 0.8, w * 0.07, i % 2 ? '#d08d9c' : '#5d6f9c', INK.cream, 5, i); }
  for (const e of [-1, 1]) for (let i = 0; i < 3; i++) leaf(g, x + e * w * 0.3, y + w * (0.3 + i * 0.13), w * 0.26, e > 0 ? 0.3 + i * 0.4 : Math.PI - 0.3 - i * 0.4, i % 2 ? '#4a6f86' : '#5f7f52');
  [4, 5, 4, 2].forEach((n, j) => { for (let i = 0; i < n; i++) rose(g, x + (i - (n - 1) / 2) * w * 0.19, y + w * (0.3 + j * 0.145), w * 0.105, DUST[(i + j) % 5 === 4 ? 1 : 0], i * 1.3 + j); });
  g.fillStyle = body; g.beginPath(); g.moveTo(x - w * 0.42, y + w * 0.3); g.quadraticCurveTo(x - w * 0.36, y + w * 0.1, x - w * 0.1, y + w * 0.08); g.lineTo(x - w * 0.2, y); g.lineTo(x + w * 0.2, y); g.lineTo(x + w * 0.1, y + w * 0.08); g.quadraticCurveTo(x + w * 0.36, y + w * 0.1, x + w * 0.42, y + w * 0.3); g.closePath(); g.fill();
  g.strokeStyle = '#e8dcc0'; g.lineWidth = w * 0.022; g.stroke(); for (let i = -2; i <= 2; i++) blossom(g, x + i * w * 0.12, y + w * 0.2, w * 0.035, '#d08d9c', INK.gold, 4, i);
}
// a small oval landscape: sky, hills, a house among trees by the water (r30, r37), half sizes a, b
export function landscape(g, x, y, a, b, k = 0) {
  g.save(); g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.closePath(); g.fillStyle = '#d8dccb'; g.fill(); g.clip();
  g.fillStyle = '#a9b8bd'; g.beginPath(); g.moveTo(x - a, y); g.quadraticCurveTo(x - a * 0.4, y + b * (0.5 + 0.2 * k), x, y + b * 0.1); g.quadraticCurveTo(x + a * 0.5, y + b * 0.45, x + a, y); g.lineTo(x + a, y - b); g.lineTo(x - a, y - b); g.fill();
  g.fillStyle = '#7d8a5c'; g.fillRect(x - a, y - b * 0.45, 2 * a, b * 0.45); g.fillStyle = '#8fa9b8'; g.fillRect(x - a, y - b, 2 * a, b * 0.55);
  g.fillStyle = '#efe2c6'; g.fillRect(x - a * 0.35, y - b * 0.35, a * 0.55, b * 0.55); g.fillStyle = '#9c5a44'; g.beginPath(); g.moveTo(x - a * 0.45, y + b * 0.2); g.lineTo(x - a * 0.08, y + b * 0.42); g.lineTo(x + a * 0.3, y + b * 0.2); g.fill(); g.fillStyle = '#4a4436'; g.fillRect(x - a * 0.16, y - b * 0.35, a * 0.14, b * 0.28);
  for (const [t, s] of [[0.5, 0.34], [-0.6, 0.28], [0.72, 0.22]]) { g.fillStyle = '#50633c'; g.beginPath(); g.ellipse(x + a * t, y - b * 0.05, a * s * 0.6, b * s * 1.2, 0, 0, TAU); g.fill(); }
  g.restore(); for (const [w, c] of [[a * 0.24, '#3f4f86'], [a * 0.13, '#efe4cc']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.stroke(); }
}
// a cusped cartouche, half sizes a, b, pointed above and below; its ground, a dark and a pale line round it
export function cartouche(g, x, y, a, b, fill, line = '#efe4cc', edge = '#6a3550', inner = null, lobes = 3) {
  const path = (k) => { g.beginPath(); for (let i = 0; i <= 80; i++) { const t = i / 80 * TAU, c = Math.cos(t), s = Math.sin(t), q = 0.88 + 0.12 * Math.abs(Math.cos(lobes * t)), e = 0.12 * Math.pow(Math.abs(s), 12); g.lineTo(x + a * k * c * q, y + b * k * s * (q + e)); } g.closePath(); };
  path(1.09); g.fillStyle = edge; g.fill(); path(1.03); g.fillStyle = line; g.fill(); path(0.96); g.fillStyle = fill; g.fill(); if (inner) { g.save(); path(0.95); g.clip(); inner(); g.restore(); }
}
export function stripTex(kind = 'gold') {
  const { w: W, h: H } = STRIP, px = 440, [c, g] = canvas(Math.round(W * px), Math.round(H * px)), R = rng(97), P = kind === 'gold' ? OCHRE : WHITE, x = W / 2; g.setTransform(c.width / W, 0, 0, -c.height / H, 0, c.height); g.fillStyle = P.ground; g.fillRect(0, 0, W, H);
  // (nine rows to a repeat, so that the scrolls close on themselves)
  const r = H / 16 / 0.87; for (const oy of [0]) scrolls(g, 0.02, oy - r * 1.74, W, H + r, r, P, kind === 'gold' ? 3 : 6);
  const turq = kind === 'gold' ? '#5fa3a8' : '#54789c';
  for (const oy of [-H, 0, H]) {
    cartouche(g, x, oy + 0.1, 0.165, 0.085, turq, '#e8dcc0', '#4a2f52', () => { for (let j = 0; j < 3; j++) for (let i = 0; i < 6 - j * 2; i++) rose(g, x + (i - (5 - j * 2) / 2) * 0.04, oy + 0.07 + j * 0.036, 0.023, DUST[(i + j) % 2], i); g.fillStyle = '#4a5a8c'; g.fillRect(x - 0.11, oy + 0.035, 0.22, 0.014); }, 2);
    landscape(g, x, oy + 0.31, 0.058, 0.075, 0.5);
    cartouche(g, x, oy + 0.7, 0.165, 0.235, kind === 'gold' ? '#e9dfcb' : '#d9b66c', '#fff6e2', '#4a2f52', () => { scrolls(g, x - 0.18, oy + 0.45, x + 0.18, oy + 0.95, 0.03, kind === 'gold' ? WHITE : OCHRE, 2); basketHeap(g, x, oy + 0.55, 0.24); });
    for (const e of [-1, 1]) for (const y of [0.42, 0.99, 1.17]) { rose(g, x + e * 0.13, oy + y, 0.027, DUST[1], y * 9); leaf(g, x + e * 0.155, oy + y, 0.05, e > 0 ? 0.7 : Math.PI - 0.7, '#4a6f86'); }
    rose(g, x, oy + 1.08, 0.036, DUST[0]); for (const e of [-1, 1]) leaf(g, x + e * 0.03, oy + 1.08, 0.075, e > 0 ? 0.2 : Math.PI - 0.2, '#5f7f52');
  }
  for (const q of [0.022, W - 0.022]) { chain(g, [[q, -0.02], [q, H + 0.02]], 0.044, kind === 'gold' ? '#3f4270' : '#7d4560', '#e8dcc0', '#d08d9c'); }
  glaze(g, W, H, R, 0.2067); return tex(c);
}
export { PAL };
