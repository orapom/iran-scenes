// The halls' yellow brick with its glazed patterns (photos c2017-4, bl18, nd17): lozenge chains in dark blue and
// turquoise bricks up the pilasters, plain herringbone fields, tile bands between the storeys. Three sheets: the short
// south faces (x from the inner corner, 11.4 m), one 5.2 m bay of the long walls, and plain patterned brick.
import { tilePainter } from '../../lib/shrine/tiles.js';
import { arab, band, shamsa } from '../../lib/shrine/ornament.js';
import { COL } from './sheet-front.js';

const B = '#cbb383';
// a chain of lozenges in glazed brick: dark blue ones linked in twos, fine turquoise ones between
function chain(P, x0, x1, y0, y1) {
  const { g, X, Y } = P, w = x1 - x0, c = (x0 + x1) / 2, h = w * 0.78, n = Math.max(1, Math.round((y1 - y0) / h)), dy = (y1 - y0) / n, hw = w * 0.36;
  P.fill(P.rect(x0, y0, x1, y1), '#d0ba8c'); P.brick(P.rect(x0 + 0.02, y0 + 0.02, x1 - 0.02, y1 - 0.02), '#cdb584');
  const dia = (y, col, lw, k) => { const st = 9; for (let q = 0; q < 4; q++) for (let i = 0; i <= st; i++) { const f = i / st, sx = q % 2 ? 1 : -1, sy = q < 2 ? 1 : -1; g.fillStyle = col; const s = lw; g.fillRect(X(c + sx * hw * k * (1 - f)) - X(s) / 2 + X(0) / 2, Y(y + sy * dy * 0.5 * k * f) - (Y(0) - Y(s * 0.8)) / 2, X(s) - X(0), Y(0) - Y(s * 0.8)); } };
  for (let i = 0; i < n; i++) { const y = y0 + (i + 0.5) * dy, m = i % 5; if (m === 2) dia(y, '#6f9c98', 0.03, 1); else { dia(y, '#2a2c4c', 0.055, 1); shamsa(P, c, y, 0.06, 0.08, { ground: '#5d8f96', edge: '#2a2c4c', n: 4, rep: 0.3, w: 0.01 }); } }
}
const herring = (P, r) => { const { g, X, Y } = P; P.fill(r, '#c9b07c'); g.save(); g.beginPath(); g.rect(X(r.x0), Y(r.y1), X(r.x1) - X(r.x0), Y(r.y0) - Y(r.y1)); g.clip(); g.strokeStyle = 'rgba(120,84,40,0.55)'; g.lineWidth = Math.max(1, X(0.012) - X(0)); const s = 0.13; for (let y = r.y0 - 1; y < r.y1 + 1; y += s) for (let x = r.x0; x < r.x1; x += 2 * s) { g.beginPath(); g.moveTo(X(x), Y(y)); g.lineTo(X(x + s), Y(y + s)); g.lineTo(X(x + 2 * s), Y(y)); g.stroke(); } g.restore(); };
const tileBand = (P, x0, x1, y0, y1) => { P.fill(P.rect(x0, y0, x1, y1), COL.white); arab(P, P.rect(x0 + 0.03, y0 + 0.03, x1 - 0.03, y1 - 0.03), { ground: '#9aa7b4', line: '#27378c', cols: ['#8d4a5c', '#efe9da', '#2f86b8'], rep: 0.4 }); shamsa(P, (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) * 0.25, (y1 - y0) * 0.34, { ground: '#27378c', edge: '#efe9da', n: 6, rep: 0.3, w: 0.014 }); };
const topBand = (P, W) => { P.fill(P.rect(0, 10.82, W, 11.8), COL.white); band(P, P.rect(0, 10.86, W, 11.76), { ground: '#26349a', line: COL.white, line2: '#8fa0d8', guard: 0.11, gcol: '#9aa7b4', gdot: '#27378c', rep: 0.34, weight: 1.5, grid: false }); };

export const WING = { W: 11.3, H: 12.5, wins: [[1.35, 1.05], [2.5, 0.5], [4.75, 0.55], [6.05, 1.5], [7.35, 0.55]] };   // [centre, width] of the windows
export function wingSheet(k = 1) {
  const { W, H } = WING, P = tilePainter({ W: Math.round(1700 * k), H: Math.round(1880 * k), w: W, h: H, seed: 47 }), R = P.rect;
  P.brick(R(0, 0, W, H), B); P.fill(R(0, 0, W, 1.6), '#cbb091'); topBand(P, W);
  chain(P, 3.15, 4.0, 1.7, 10.7); chain(P, 8.1, 8.95, 1.7, 10.7); chain(P, 10.35, 11.2, 1.7, 10.7);
  herring(P, R(9.1, 6.3, 10.2, 10.6)); herring(P, R(9.1, 1.7, 10.2, 6.1));
  for (const [a, b] of [[0.25, 2.9], [4.2, 7.9]]) { for (const [y0, y1] of [[9.85, 10.55], [8.95, 9.65], [5.35, 5.95], [4.55, 5.2]]) tileBand(P, a, b, y0, y1); }
  return { P, W, H };
}
export const BAY = { W: 5.2, H: 12.5, wins: [[1.75, 1.5], [3.35, 0.7]] };
export function baySheet(k = 1) {
  const { W, H } = BAY, P = tilePainter({ W: Math.round(832 * k), H: Math.round(2000 * k), w: W, h: H, seed: 49 }), R = P.rect;
  P.brick(R(0, 0, W, H), B); P.fill(R(0, 0, W, 1.6), '#cbb091'); topBand(P, W); chain(P, 4.2, 5.0, 1.7, 10.7); chain(P, 0.05, 0.75, 1.7, 10.7);
  herring(P, R(0.9, 8.9, 4.05, 10.6)); tileBand(P, 0.9, 4.05, 5.3, 6.0); herring(P, R(0.9, 4.4, 4.05, 5.2));
  return { P, W, H };
}
