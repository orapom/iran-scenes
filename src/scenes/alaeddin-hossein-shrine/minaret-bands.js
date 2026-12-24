// The vine strips over and under the upper bands of the minarets, and a plain band of scrolls (the hall's long wall). The writing itself: minarets.js; the foot: minaret-foot.js, minaret-tiles.js.
import { arab } from '../../lib/shrine/ornament.js';
import { tilePainter } from '../../lib/shrine/tiles.js';
import { Bag } from './kit.js';
import { canvas, tex } from './sheets.js';
import { shared } from './context.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/minaret-bands', name: { fa: 'کتیبه‌های گلدسته‌ها', en: "The minarets' written bands" },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 7.9, d: 0, h: 0.98 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#inscriptions', 'reference photos c2015-minaret, bl18 (SOURCES.md)'], budget: { tris: 0, textures: 3 },
};
const scrolls = (g, W, h, ground, line2, cols, rep) => { const P = tilePainter({ W, H: h, w: W / h, h: 1, seed: 6 }); arab(P, P.rect(0, 0, W / h, 1), { ground, line: line2, cols, rep, weight: 0.8, grid: false }); g.drawImage(P.cv, 0, 0); };
// the hair joints of the tiles the band is laid in, about 0.2 m each way, and their slight difference in tone (c2015-minaret, enlarged)
function joints(g, W, h, n, m) { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const v = ((i * 7 + j * 5) % 11) / 11 - 0.5; g.fillStyle = v < 0 ? `rgba(8,6,20,${-v * 0.16})` : `rgba(255,248,230,${v * 0.05})`; g.fillRect(i * W / n, j * h / m, W / n, h / m); } g.fillStyle = 'rgba(12,8,24,0.4)'; for (let i = 0; i < n; i++) g.fillRect(i * W / n, 0, 1.6, h); for (let j = 1; j < m; j++) g.fillRect(0, j * h / m, W, 1.4); }
const wrapped = (c) => { const t = tex(c, true); t.offset.x = 0.5; return t; };   // the sheet's middle is the way the camera looked
// the turquoise strip over and under it: a winding vine with white buds, navy round them, and small yellow flowers by turns (c2015-minaret); thirteen repeats
export function vineSheet(k = 1) {
  const W = Math.round(512 * k), h = Math.round(160 * k), [c, g] = canvas(W, h), X = (u) => u * W, Y = (v) => v * h, TAU = Math.PI * 2, wave = (u) => 0.5 - 0.2 * Math.sin(u * TAU);
  g.fillStyle = '#45a3a6'; g.fillRect(0, 0, W, h); g.strokeStyle = '#6a4a2a'; g.lineWidth = h * 0.022; g.beginPath(); for (let i = -4; i <= 132; i++) { const u = i / 128; i === -4 ? g.moveTo(X(u), Y(wave(u))) : g.lineTo(X(u), Y(wave(u))); } g.stroke();
  const at = (u, v, a, s, f) => { for (const e of [-1, 0, 1]) { g.save(); g.translate(X(u + e), Y(v)); g.rotate(a); g.scale(h * s, h * s); f(); g.restore(); } }, shape = (P, fill, line, w) => { g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (const q of P.slice(1)) q.length === 2 ? g.lineTo(...q) : g.bezierCurveTo(...q); g.closePath(); if (line) { g.strokeStyle = line; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); } g.fillStyle = fill; g.fill(); };
  const leaf = [[0, 0], [0.5, -0.5, 1.3, -0.5, 1.9, -0.05], [1.2, -0.12, 0.6, 0.1, 0, 0]], bud = [[-0.55, -0.32], [-0.1, -0.42], [0.1, -0.8], [0.38, -0.3], [0.85, 0, 0.6, 0.35, 0.3, 0.45], [-0.1, 0.55, -0.4, 0.3, -0.55, -0.32]];
  for (const [u, s] of [[0.2, 1], [0.7, -1]]) { const v = wave(u); at(u + 0.03, v + s * 0.05, s * 0.45, 0.34, () => { if (s < 0) g.scale(1, -1); shape(leaf, '#f2eedf', '#1d2a5e', 0.26); }); at(u, v, s * 0.2, 0.33, () => { if (s < 0) g.scale(1, -1); shape(bud, '#f2eedf', '#1d2a5e', 0.3); }); }
  for (const [u, v] of [[0.45, 0.3], [0.95, 0.7]]) { g.strokeStyle = '#6a4a2a'; g.lineWidth = h * 0.016; for (const e of [-1, 0, 1]) { g.beginPath(); g.moveTo(X(u - 0.12 + e), Y(wave(u - 0.12))); g.quadraticCurveTo(X(u - 0.08 + e), Y(v), X(u + e), Y(v)); g.stroke(); } at(u, v, Math.PI / 4, 0.15, () => { g.fillStyle = '#dcc04a'; for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.arc(0.5, 0.5, 0.62, 0, 7); g.fill(); } g.fillStyle = '#5a2a1a'; g.fillRect(-0.36, -0.36, 0.72, 0.72); }); }
  return tex(c, true);
}
// a band of scrolls without words
export function plainBand(k = 1) { const W = Math.round(2048 * k), h = Math.round(192 * k), [c, g] = canvas(W, h); scrolls(g, W, h, '#1a1a3c', '#8d93b0', ['#a9b0c8', '#8d93b0', '#6a78a8'], 0.5); g.fillStyle = '#ebe8dd'; for (const y of [0.002, 0.97]) g.fillRect(0, h * y, W, h * 0.026); return tex(c, true); }
export function build(ctx) { shared(ctx); return new Bag('minaret-bands').group(false); }
