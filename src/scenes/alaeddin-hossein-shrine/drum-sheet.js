// The drum between the eight-sided base and the bulb, painted as c2015-minaret shows it at full size: white panels with round lobed heads full
// of roses, blue flowers and green leaves on winding stems, a slim strip of yellow scrolls between two of them, roses on yellow in the corners
// over them, and along the top a band of pink lotus flowers between yellow sprays on a sand-coloured ground, edged in yellow.
import { rng } from '../../tex.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/drum-sheet', name: { fa: 'گل و مرغ ساقهٔ گنبد', en: "Roses on the dome's drum" },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 2.06, d: 0, h: 2.38 },
  sources: ['reference photo c2015-minaret at 4966 px (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#dome'], budget: { tris: 0, textures: 1 },
};
export const DRUM = { w: 2.06, h: 2.38, n: 14 };   // one repeat holds two panels; fourteen go round: 28 panels, 1.03 m apart (os1798, os2095; NOTES.md P29-36)
const T = Math.PI * 2;
const leaf = (g, x, y, a, l, col) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * 0.3, -l * 0.42, l * 0.75, -l * 0.3, l, 0); g.bezierCurveTo(l * 0.7, l * 0.28, l * 0.3, l * 0.3, 0, 0); g.fill(); g.strokeStyle = 'rgba(20,50,30,0.45)'; g.lineWidth = l * 0.06; g.beginPath(); g.moveTo(0, 0); g.lineTo(l * 0.9, 0); g.stroke(); g.restore(); };
// a full rose: rings of overlapping petals, darker inward
function rose(g, x, y, r, a, R) { for (const [k, n, col] of [[1, 7, '#c4605a'], [0.78, 6, '#a83c3c'], [0.55, 5, '#c97068'], [0.32, 4, '#8a2a30']]) for (let i = 0; i < n; i++) { const t = a + (i + k) / n * T; g.fillStyle = col; g.beginPath(); g.ellipse(x + Math.cos(t) * r * k * 0.55, y + Math.sin(t) * r * k * 0.55, r * k * 0.5, r * k * 0.4, t, 0, 7); g.fill(); g.strokeStyle = 'rgba(245,205,190,0.55)'; g.lineWidth = r * 0.07; g.stroke(); } void R; }
function daisy(g, x, y, r, a, col, eye) { for (let i = 0; i < 8; i++) { const t = a + i / 8 * T; g.fillStyle = i % 2 ? col : '#6f7fb0'; g.beginPath(); g.ellipse(x + Math.cos(t) * r * 0.6, y + Math.sin(t) * r * 0.6, r * 0.44, r * 0.27, t, 0, 7); g.fill(); } g.fillStyle = eye; g.beginPath(); g.arc(x, y, r * 0.28, 0, 7); g.fill(); }
export function drumSheet(k = 1) {
  const S = Math.round(400 * k), { w, h } = DRUM, [c, g] = canvas(w * S, h * S), R = rng(71); g.scale(S, S); g.lineCap = 'round'; const Y1 = '#ad9a5a', yl = '#a8904a';
  g.fillStyle = Y1; g.fillRect(0, 0, w, h);
  const b0 = 0.09, b1 = 0.52;   // the band of lotus flowers
  g.fillStyle = '#a99a6e'; g.fillRect(0, b0, w, b1 - b0); for (let i = -1; i < 5; i++) { const x = (i + 0.5) * w / 4, y = (b0 + b1) / 2, s = i % 2 ? 1 : -1; for (const e of [-1, 1]) { g.strokeStyle = '#d8b63a'; g.lineWidth = 0.02; g.beginPath(); g.moveTo(x + w / 8, y - s * 0.17); g.bezierCurveTo(x + w / 8 + e * 0.1, y - s * 0.1, x + w / 8 - e * 0.02, y + s * 0.02, x + w / 8 + e * 0.09, y + s * 0.15); g.stroke(); for (let q = 0; q < 4; q++) leaf(g, x + w / 8 + e * 0.035 * (q % 2), y - 0.14 + q * 0.085, e > 0 ? 0.5 - q * 0.3 : Math.PI - 0.5 + q * 0.3, 0.075, q % 2 ? '#6f8f3c' : '#d8b63a'); }
    for (let q = 0; q < 9; q++) { const a = q / 9 * T + (s > 0 ? 0 : 0.35); g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#e0c9b0'; g.scale(0.78, 0.78); g.beginPath(); g.moveTo(0, -0.02); g.bezierCurveTo(0.055, -0.07, 0.045, -0.115, 0, -0.152); g.bezierCurveTo(-0.045, -0.115, -0.055, -0.07, 0, -0.02); g.fill(); g.fillStyle = '#a8626a'; g.beginPath(); g.moveTo(0, -0.03); g.bezierCurveTo(0.038, -0.07, 0.03, -0.105, 0, -0.132); g.bezierCurveTo(-0.03, -0.105, -0.038, -0.07, 0, -0.03); g.fill(); g.restore(); } g.fillStyle = '#5f8a4c'; g.beginPath(); g.arc(x, y, 0.028, 0, 7); g.fill(); }
  g.fillStyle = yl; for (const y of [b0 - 0.03, b1]) g.fillRect(0, y, w, 0.035); g.fillStyle = 'rgba(80,56,20,0.6)'; for (const y of [b0 - 0.034, b0 + 0.004, b1 - 0.002, b1 + 0.034]) g.fillRect(0, y, w, 0.006); for (let x = 0; x < w; x += 0.04) { g.fillStyle = '#6a4a26'; g.fillRect(x, 0.012, 0.02, 0.018); }
  for (let i = 0; i < 2; i++) { const x = (i + 0.5) * w / 2, a = 0.405, y0 = 0.64;
    // the panel's outline: a round head between two small steps, a sand-coloured edge
    const shape = (d) => { g.beginPath(); g.moveTo(x - a - d, h + 0.1); g.lineTo(x - a - d, y0 + 0.5 - d); g.quadraticCurveTo(x - a + 0.01 - d, y0 + 0.4, x - a + 0.05 - d, y0 + 0.37 - d); g.bezierCurveTo(x - a + 0.06, y0 + 0.12, x - 0.17, y0 - d, x, y0 - d); g.bezierCurveTo(x + 0.17, y0 - d, x + a - 0.06, y0 + 0.12, x + a - 0.05 + d, y0 + 0.37 - d); g.quadraticCurveTo(x + a - 0.01 + d, y0 + 0.4, x + a + d, y0 + 0.5 - d); g.lineTo(x + a + d, h + 0.1); g.closePath(); };
    // roses on yellow over the strip between the panels
    { const X = x + w / 4; for (const [u, v, r] of [[0, 0.1, 0.062], [-0.2, 0.07, 0.04], [0.2, 0.07, 0.04]]) for (const XX of [X, X - w]) { for (let q = 0; q < 6; q++) leaf(g, XX + u, y0 + v - 0.03, q * 1.05 + u * 9, r * 1.9, q % 2 ? '#4f8350' : '#7a9a45'); rose(g, XX + u, y0 + v - 0.03, r, u * 7, R); } for (const XX of [X, X - w]) { g.strokeStyle = '#8a7430'; g.lineWidth = 0.011; g.fillStyle = '#c4992c'; g.fillRect(XX - 0.065, y0 + 0.36, 0.13, h); for (let y = y0 + 0.42; y < h; y += 0.16) for (const s of [-1, 1]) { g.strokeStyle = '#e2c65c'; g.beginPath(); g.moveTo(XX, y - 0.08); g.bezierCurveTo(XX + s * 0.075, y - 0.05, XX + s * 0.06, y + 0.03, XX + s * 0.015, y + 0.01); g.stroke(); g.strokeStyle = '#8a6a24'; g.beginPath(); g.arc(XX + s * 0.028, y + 0.05, 0.018, 0, 7); g.stroke(); } } }
    shape(0.035); g.fillStyle = '#a98f58'; g.fill(); g.save(); shape(0); g.fillStyle = '#e9e4d2'; g.fill(); g.clip();
    // stems wind up from below, half drawn and mirrored loosely
    const F = []; for (const s of [-1, 1]) { g.strokeStyle = '#4f7a4c'; g.lineWidth = 0.011; g.beginPath(); g.moveTo(x, h + 0.05); for (let y = h; y > y0 + 0.1; y -= 0.02) { const t = (h - y) / (h - y0); g.lineTo(x + s * (0.17 + 0.09 * Math.sin(t * 15 + i)) * (1 - t * t * 0.55), y); } g.stroke(); }
    for (let n = 0; n < 2600 && F.length < 64; n++) { const fx = x - a + 0.05 + R() * (2 * a - 0.1), fy = y0 + 0.07 + R() * (h - y0), r = F.length % 3 === 1 ? 0.034 : 0.042; if (Math.abs(fx - x) > a * (fy < y0 + 0.36 ? 0.2 + 0.62 * Math.sqrt((fy - y0) / 0.36) : 0.93)) continue; if (F.some(([p, q]) => Math.hypot(p - fx, q - fy) < 0.107)) continue; F.push([fx, fy, r]); }
    for (const [fx, fy, r] of F) { const a0 = R() * 6; for (let q = 0; q < 5; q++) leaf(g, fx, fy, a0 + q * 1.26 + R() * 0.4, r * (1.75 + R() * 0.7), ['#3f7a58', '#5a8f5c', '#2f6a50'][q % 3]); }
    for (let n = 0; n < 150; n++) leaf(g, x + (R() - 0.5) * 2 * a, y0 + R() * (h - y0), R() * 6, 0.03 + R() * 0.025, ['#3f7a58', '#5a8f5c'][n % 2]); F.forEach(([fx, fy, r], n) => (n % 3 === 1 ? daisy(g, fx, fy, r, n, '#46588f', '#d8b050') : rose(g, fx, fy, r, n, R))); g.restore(); }
  // the joints of the 20 cm tiles
  for (let y = 0; y < h; y += 0.2) for (let x = 0; x < w; x += w / 9) { const v = R() - 0.5; g.fillStyle = v > 0 ? `rgba(255,250,230,${v * 0.12})` : `rgba(60,40,10,${-v * 0.16})`; g.fillRect(x, y, w / 9, 0.2); g.fillStyle = 'rgba(70,50,24,0.42)'; g.fillRect(x, y, w / 9, 0.004); g.fillRect(x, y, 0.004, 0.2); }
  return tex(c);
}
