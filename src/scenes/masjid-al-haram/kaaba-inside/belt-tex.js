// The embroidered pieces of the kiswa on one sheet: the 16 pieces of the belt, each with its own words and width, the six
// panels under it, the dedication panel (ornament: it names people), the four lamp-shaped pendants and the corner square.
// Words: writing/ (texts.mjs, checked against the Tanzil text). Layout: photos kiswa-01 to -06; notes/kiswa.md.
import { CanvasTexture, SRGBColorSpace, LinearMipmapLinearFilter } from 'three';
import { BELT as WORDS } from './writing/sizes.js';
import { write, writeRing } from './writing/ink.js';
import { running, spandrel, cornerScroll, lampPath, lampPoints, leafAt } from './scrolls.js';
import { vine } from './ornament.js';

export const GOLD = '#e2b659', SILVER = '#d8d5ce', BLACK = '#08080a';
const PPM = 285, W0 = 2560, H0 = 2084;                      // pixels a metre on the sheet
export const SIZE = { panel: [2.36, 0.72], long: [4.95, 0.72], pendant: [0.46, 0.65], hamd: [0.58, 0.72], akbar: [0.62, 0.82], square: [0.85, 0.85] };   // metres
const PIECES = [];
for (const [f, l] of Object.entries(WORDS)) l.forEach((w, i) => PIECES.push([`belt-${f}-${i + 1}`, w, 0.95]));
for (const f of ['hijr', 'west', 'south']) for (const i of [1, 2]) PIECES.push([`panel-${f}-${i}`, ...SIZE.panel]);
PIECES.push(['long', ...SIZE.long]); for (const k of ['rahman', 'hamd', 'hayy']) PIECES.push([`pendant-${k}`, ...(SIZE[k] || SIZE.pendant)]); PIECES.push(['pendant-akbar', ...SIZE.akbar], ['square', ...SIZE.square]);
// shelves: the tall ones first, each on the first shelf with room
export const ATLAS = {};
{ const shelf = []; let y = 2; for (const [n, w, h] of [...PIECES].sort((a, b) => b[2] - a[2] || b[1] - a[1])) { const pw = Math.round(w * PPM), ph = Math.round(h * PPM); let s = shelf.find((q) => q.h >= ph && q.x + pw + 2 <= W0); if (!s) { s = { y, h: ph, x: 2 }; shelf.push(s); y += ph + 4; } ATLAS[n] = [s.x, s.y, pw, ph]; s.x += pw + 4; } if (y > H0) console.warn('kiswa sheet too small', y); }
// where a point (u, v from the top, 0..1) of a piece lies on the sheet, in uv
export const uvOf = (n, u, v) => { const [x, y, w, h] = ATLAS[n]; return [(x + 0.5 + u * (w - 1)) / W0, 1 - (y + 0.5 + v * (h - 1)) / H0]; };

function belt(g, n, x, y, w, h) {
  const L = (v) => y + h * v, lw = h * 0.014; g.fillStyle = BLACK; g.fillRect(x - 2, y - 2, w + 4, h + 4);
  g.fillStyle = GOLD; for (const v of [0.035, 0.145, 0.855, 0.965]) g.fillRect(x, L(v) - lw / 2, w, lw);
  running(g, x, L(0.05), w, h * 0.082, SILVER); running(g, x, L(0.868), w, h * 0.082, SILVER);
  g.strokeStyle = GOLD; g.lineWidth = lw; g.beginPath(); g.roundRect(x + lw * 1.2, L(0.155), w - lw * 2.4, h * 0.69, h * 0.345); g.stroke();
  const s = h * 0.17; for (const [a, dx] of [[x, 1], [x + w, -1]]) for (const [b, dy] of [[L(0.155), 1], [L(0.845), -1]]) spandrel(g, a, b, s, dx, dy, SILVER);
  write(g, n, x + h * 0.053, L(0.208), w - h * 0.106, h * 0.584, GOLD, 40);
}
function panel(g, n, x, y, w, h) {
  g.fillStyle = BLACK; g.fillRect(x - 2, y - 2, w + 4, h + 4); g.strokeStyle = GOLD; g.lineWidth = h * 0.02; g.strokeRect(x + h * 0.04, y + h * 0.04, w - h * 0.08, h * 0.92);
  const c = h * 0.36; for (const [a, dx] of [[x + h * 0.06, 1], [x + w - h * 0.06, -1]]) for (const [b, dy] of [[y + h * 0.06, 1], [y + h * 0.94, -1]]) cornerScroll(g, a, b, c, dx, dy, GOLD);
  g.beginPath(); g.roundRect(x + h * 0.1, y + h * 0.1, w - h * 0.2, h * 0.8, h * 0.4); g.fillStyle = BLACK; g.fill(); g.strokeStyle = SILVER; g.lineWidth = h * 0.022; g.stroke();
  g.beginPath(); g.roundRect(x + h * 0.14, y + h * 0.14, w - h * 0.28, h * 0.72, h * 0.36); g.strokeStyle = GOLD; g.lineWidth = h * 0.016; g.stroke();
  if (n) write(g, n, x + h * 0.22, y + h * 0.18, w - h * 0.44, h * 0.64, GOLD);
  else { g.save(); g.beginPath(); g.roundRect(x + h * 0.18, y + h * 0.18, w - h * 0.36, h * 0.64, h * 0.32); g.clip(); g.fillStyle = g.strokeStyle = GOLD; vine(g, x + h * 0.2, y + h * 0.19, w - h * 0.4, h * 0.62, { seed: 23, rows: 2, lw: 0.1 }); g.restore(); }
}
function pendant(g, n, x, y, w, h) {
  const cx = x + w / 2, cy = y + h / 2, plain = n === 'pendant-akbar', inner = n === 'pendant-hamd';
  lampPath(g, cx, cy, w * 0.99, h * 0.99); g.fillStyle = BLACK; g.fill(); g.strokeStyle = g.fillStyle = GOLD; g.lineWidth = w * (plain ? 0.04 : 0.024);
  lampPath(g, cx, cy, w * 0.93, h * 0.94); g.stroke();
  if (!plain) {   // leaves run all round between the two outlines
    lampPath(g, cx, cy, w * 0.8, h * 0.82); g.strokeStyle = inner ? SILVER : GOLD; g.lineWidth = w * 0.02; g.stroke();
    const o = lampPoints(cx, cy, w * 0.865, h * 0.88, 30); o.forEach(([px, py, a], i) => { leafAt(g, px, py, a + 0.35, w * 0.075, w * 0.017, 0.15); leafAt(g, px, py, a - 0.35, w * 0.06, w * 0.014, -0.15); });
  }
  write(g, n, cx - w * (plain ? 0.35 : 0.325), cy - h * (plain ? 0.31 : 0.25), w * (plain ? 0.7 : 0.65), h * (plain ? 0.65 : 0.57), GOLD, 40);
}
function square(g, x, y, w) {
  g.fillStyle = BLACK; g.fillRect(x - 2, y - 2, w + 4, w + 4); const c = x + w / 2, d = y + w / 2; g.strokeStyle = GOLD; g.lineWidth = w * 0.011; g.strokeRect(x + w * 0.03, y + w * 0.03, w * 0.94, w * 0.94);
  for (const [a, dx] of [[x + w * 0.05, 1], [x + w * 0.95, -1]]) for (const [b, dy] of [[y + w * 0.05, 1], [y + w * 0.95, -1]]) cornerScroll(g, a, b, w * 0.42, dx, dy, GOLD);
  g.fillStyle = BLACK; g.beginPath(); g.arc(c, d, w * 0.41, 0, 7); g.fill();
  writeRing(g, 'square-ring', c, d, w * 0.2, w * 0.405, GOLD); write(g, 'square-heart', c - w * 0.16, d - w * 0.15, w * 0.32, w * 0.3, SILVER);
}
export function embroidery(k = 1) {
  const c = document.createElement('canvas'); c.width = W0 * k; c.height = H0 * k; const g = c.getContext('2d'); g.scale(k, k);
  for (const [n] of PIECES) { const r = ATLAS[n]; if (n.startsWith('belt')) belt(g, n, ...r); else if (n.startsWith('panel')) panel(g, n, ...r); else if (n === 'long') panel(g, null, ...r); else if (n === 'square') square(g, ...r); else pendant(g, n, ...r); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; return t;
}
