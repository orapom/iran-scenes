// The halls' yellow brick with its glazed patterns (photos c2017-4, bl18, nd17): lozenge chains in dark blue and
// turquoise bricks up the pilasters, plain herringbone fields, tile bands between the storeys. Three sheets: the short
// south faces (x from the inner corner, 11.4 m), one 5.2 m bay of the long walls, and plain patterned brick.
import { tilePainter } from '../../lib/shrine/tiles.js';
import { guard } from './tile-fields-side.js';
import { arab, band, shamsa } from '../../lib/shrine/ornament.js';
import { COL } from './sheet-front.js';

const B = '#cbb383', IVORY = '#efe8dc';
// brick laid in herringbone: short raised bricks by turns to the left and the right (the pilasters' ground on c2017-4)
const herring = (P, r, b = 0.052) => { const { g, X, Y } = P, u = X(1) - X(0); P.fill(r, '#a5834a'); g.save(); g.beginPath(); g.rect(X(r.x0), Y(r.y1), X(r.x1) - X(r.x0), Y(r.y0) - Y(r.y1)); g.clip(); const L = b * 3.2; let i = 0; for (let x = r.x0; x < r.x1 + L; x += L) { i++; for (let y = r.y0 - L; y < r.y1 + L; y += b * 1.42) { g.save(); g.translate(X(x + L / 2), Y(y)); g.rotate(i % 2 ? -0.785 : 0.785); const v = 0.92 + 0.14 * Math.abs(Math.sin(i * 12.9 + y * 78.2)); g.fillStyle = `rgb(${212 * v},${176 * v},${116 * v})`; g.fillRect(-L * 0.68 * u, -b * 0.4 * u, L * 1.36 * u, b * 0.8 * u); g.restore(); } } g.restore(); };
// a chain of lozenges in single glazed bricks, point to point: small and great by turns, three in dark blue, then three in turquoise
function chain(P, x0, x1, y0, y1) {
  const { g, X, Y } = P, u = X(1) - X(0), w = x1 - x0, c = (x0 + x1) / 2, H = [w * 0.62, w * 1.2], n = Math.round((y1 - y0) / (H[0] + H[1])) * 2, sc = (y1 - y0) / (n / 2 * (H[0] + H[1])); herring(P, P.rect(x0, y0, x1, y1)); let y = y0;
  for (let i = 0; i < n; i++) { const big = i % 2, h = H[big] * sc, hw = big ? w * 0.42 : w * 0.24, m = y + h / 2, dark = i % 6 < 3, st = Math.round(h / 2 / 0.06), s = dark ? 0.046 : 0.034; g.fillStyle = dark ? '#23233c' : '#6d9088'; for (let q = 0; q < 4; q++) for (let k = 0; k <= st; k++) { const f = k / st, a = c + (q % 2 ? 1 : -1) * hw * (1 - f), b = m + (q < 2 ? 1 : -1) * h / 2 * f; g.fillRect(X(a) - s / 2 * u, Y(b) - s / 2 * u, s * u, s * u); }
    if (big && dark) for (let k = 0; k < 4; k++) { const t = k * Math.PI / 2; g.fillStyle = '#4f7f82'; g.fillRect(X(c + Math.cos(t) * 0.055) - 0.02 * u, Y(m + Math.sin(t) * 0.055) - 0.02 * u, 0.04 * u, 0.04 * u); } y += h; }
}
// a blind niche filled with raised lozenge brickwork
const diaper = (P, x, w, y0, y1) => { const { g, X, Y } = P, u = X(1) - X(0), r = P.rect(x - w / 2, y0, x + w / 2, y1); P.fill(r, '#bd9554'); g.save(); g.beginPath(); g.moveTo(X(x - w / 2), Y(y0)); g.lineTo(X(x - w / 2), Y(y1 - w / 2)); g.arc(X(x), Y(y1 - w / 2), w / 2 * u, Math.PI, 0); g.lineTo(X(x + w / 2), Y(y0)); g.clip(); P.fill(r, '#c79e5a'); const d = 0.2; for (const [o, col] of [[0.016, 'rgba(96,64,24,0.75)'], [0, '#e0bb78']]) { g.strokeStyle = col; g.lineWidth = 0.034 * u; for (let k = -30; k < 60; k++) for (const s of [1, -1]) { g.beginPath(); g.moveTo(X(x - w / 2 + o), Y(y0 + k * d - o)); g.lineTo(X(x + w / 2 + o), Y(y0 + k * d + s * w - o)); g.stroke(); } } g.restore(); g.strokeStyle = '#d8bc84'; g.lineWidth = 0.05 * u; g.beginPath(); g.arc(X(x), Y(y1 - w / 2), w / 2 * u, Math.PI, 0); g.stroke(); };
// the tile panels between the storeys: above, scrolls with two blue lobed flowers; below, a navy cartouche (its words are not legible)
const scrollPanel = (P, x0, x1, y0, y1) => { const w = x1 - x0, cy = (y0 + y1) / 2; guard(P, x0, x1, y0, y1, 0.07); arab(P, P.rect(x0 + 0.07, y0 + 0.07, x1 - 0.07, y1 - 0.07), { ground: '#83858f', line: IVORY, cols: ['#a8606a', '#5f9aa8', IVORY], rep: 0.4, weight: 1.0, grid: false }); for (const f of [0.27, 0.73]) { const x = x0 + w * f; shamsa(P, x, cy, 0.29, 0.25, { ground: '#d8cfc0', line: '#a8606a', edge: IVORY, n: 8, rep: 0.16, w: 0.014 }); shamsa(P, x, cy, 0.17, 0.16, { ground: '#2f93b4', line: '#9fd0dc', edge: '#1f5c84', n: 6, rep: 0.16, w: 0.014 }); } };
const wordPanel = (P, x0, x1, y0, y1) => { const w = x1 - x0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = Math.min(0.95, w * 0.29), h = (y1 - y0) / 2 - 0.09, L = Array.from({ length: 60 }, (_, i) => { const a = i / 60 * Math.PI * 2, C = Math.cos(a), S = Math.sin(a); return [cx + Math.sign(C) * hw * Math.pow(Math.abs(C), 0.35), cy + Math.sign(S) * h * Math.pow(Math.abs(S), 0.5)]; }); guard(P, x0, x1, y0, y1, 0.07); arab(P, P.rect(x0 + 0.07, y0 + 0.07, x1 - 0.07, y1 - 0.07), { ground: '#7fa4b0', line: '#c4d4cc', cols: ['#c07a84', IVORY, '#4f7fa4'], rep: 0.26, weight: 0.8, grid: false }); arab(P, P.rect(x0, y0, x1, y1), { ground: '#22267e', line: IVORY, line2: '#5a62b0', cols: [IVORY, '#8088c8', IVORY], rep: 0.24, weight: 1.35, pts: L, grid: false }); P.outline(L, IVORY, 0.014); };
const topBand = (P, W) => { P.fill(P.rect(0, 10.82, W, 11.8), COL.white); band(P, P.rect(0, 10.86, W, 11.76), { ground: '#26349a', line: COL.white, line2: '#8fa0d8', guard: 0.11, gcol: '#9aa7b4', gdot: '#27378c', rep: 0.34, weight: 1.5, grid: false }); };

export const WING = { W: 11.3, H: 12.5, wins: [[1.35, 1.05], [2.5, 0.5], [4.75, 0.55], [6.05, 1.5], [7.35, 0.55]] };   // [centre, width] of the windows
export function wingSheet(k = 1) {
  const { W, H } = WING, P = tilePainter({ W: Math.round(1700 * k), H: Math.round(1880 * k), w: W, h: H, seed: 47 }), R = P.rect;
  P.brick(R(0, 0, W, H), B); P.fill(R(0, 0, W, 1.6), '#cbb091'); topBand(P, W);
  chain(P, 3.15, 4.0, 1.7, 10.7); chain(P, 8.1, 8.95, 1.7, 10.7); chain(P, 10.35, 11.2, 1.7, 10.7);
  for (const [y0, y1, ya] of [[6.55, 10.1, 10.6], [1.8, 5.4, 6.1]]) { P.brick(R(9.05, y0 - 0.12, 10.25, ya), '#c4a672'); diaper(P, 9.65, 0.92, y0, y1); }
  for (const [a, b] of [[0.25, 2.9], [4.2, 7.9]]) { for (const y of [9.84, 5.36]) scrollPanel(P, a, b, y, y + 0.72); for (const y of [8.86, 4.5]) wordPanel(P, a, b, y, y + 0.76); }
  return { P, W, H };
}
export const BAY = { W: 5.2, H: 12.5, wins: [[1.75, 1.5], [3.35, 0.7]] };
export function baySheet(k = 1) {
  const { W, H } = BAY, P = tilePainter({ W: Math.round(832 * k), H: Math.round(2000 * k), w: W, h: H, seed: 49 }), R = P.rect;
  P.brick(R(0, 0, W, H), B); P.fill(R(0, 0, W, 1.6), '#cbb091'); topBand(P, W); chain(P, 4.2, 5.0, 1.7, 10.7); chain(P, 0.05, 0.75, 1.7, 10.7);
  herring(P, R(0.9, 8.9, 4.05, 10.6)); scrollPanel(P, 0.9, 4.05, 5.3, 6.0); herring(P, R(0.9, 4.4, 4.05, 5.2));
  return { P, W, H };
}
