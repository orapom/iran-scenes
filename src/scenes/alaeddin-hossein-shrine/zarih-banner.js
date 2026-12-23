// The zarih's south edge from close (bl17 at 4000 px): the printed cloth band over the grilles, navy with salmon plates of poetry and lobed
// medallions, and the gilt acanthus flowers along the top with their blue enamels. Three of the names and all the band's words there can be read;
// the other enamels carry a small scroll instead of a guess.
import { canvas, tex } from './sheets.js';
import { GLYPHS, TEXTS } from './letters/zarih-names.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/zarih-banner', name: { fa: 'پارچه‌نوشته و گل‌های طلایی ضریح', en: "The zarih's cloth band and gilt flowers" },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 3.8, d: 0.01, h: 0.13 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#inscriptions'],
  budget: { tris: 0, textures: 2 },
};
const PATHS = new Map(), glyph = (k) => { if (!PATHS.has(k)) PATHS.set(k, new Path2D(GLYPHS[k])); return PATHS.get(k); };
// a row of words with its middle at x, its line at y, em pixels high, squeezed to `most` pixels when longer
function words(g, row, x, y, em, col, most = 1e9, bold = 0) { const s = em / 1000, sx = Math.min(s, most / row.w); g.save(); g.fillStyle = g.strokeStyle = col; g.lineWidth = bold; g.translate(x - row.w * sx / 2, y); g.scale(sx, s); for (let i = 0; i < row.g.length; i += 3) { g.save(); g.translate(row.g[i + 1], row.g[i + 2]); g.fill(glyph(row.g[i])); if (bold) g.stroke(glyph(row.g[i])); g.restore(); } g.restore(); }
// the band, `w` metres long and 0.13 high, x from its middle
export function bannerSheet(w, k = 1) {
  const H = Math.round(176 * k), u = H / 0.13, W = Math.round(w * u), [c, g] = canvas(W, H), X = (x) => W / 2 + x * u, m = H / 2; g.fillStyle = '#141d3a'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < W; i += 3) { g.fillStyle = `rgba(${i % 2 ? '255,255,255' : '0,0,0'},0.025)`; g.fillRect(i, 0, 1, H); } for (const y of [0.03, 0.955]) { g.fillStyle = '#c9c3b2'; g.fillRect(0, y * H, W, H * 0.014); }
  const plate = (x, row) => { const a = 0.235 * u, b = 0.047 * u, q = 0.022 * u; g.save(); g.translate(X(x), m); g.beginPath(); g.moveTo(-a + q, -b); g.lineTo(a - q, -b); g.quadraticCurveTo(a - q * 0.7, -b + q * 0.8, a, -b * 0.35); g.quadraticCurveTo(a + q * 0.4, 0, a, b * 0.35); g.quadraticCurveTo(a - q * 0.7, b - q * 0.8, a - q, b); g.lineTo(-a + q, b); g.quadraticCurveTo(-a + q * 0.7, b - q * 0.8, -a, b * 0.35); g.quadraticCurveTo(-a - q * 0.4, 0, -a, -b * 0.35); g.quadraticCurveTo(-a + q * 0.7, -b + q * 0.8, -a + q, -b); g.closePath(); const f = g.createLinearGradient(0, -b, 0, b); f.addColorStop(0, '#d0957a'); f.addColorStop(1, '#b97a5e'); g.fillStyle = f; g.fill(); g.strokeStyle = 'rgba(240,226,204,0.5)'; g.lineWidth = u * 0.0012; g.stroke(); if (row) words(g, row[0], 0, u * 0.014, u * 0.046, '#f6ecdc', a * 1.66); g.restore(); };
  const med = (x, rows) => { g.save(); g.translate(X(x), m); g.beginPath(); for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2, r = (0.051 + 0.004 * Math.abs(Math.cos(a * 4))) * u; g.lineTo(Math.cos(a) * r * 0.94, Math.sin(a) * r); } g.closePath(); g.fillStyle = '#d7a388'; g.fill(); g.strokeStyle = '#efe4cf'; g.lineWidth = u * 0.0022; g.stroke(); if (rows) rows.forEach((r, i) => words(g, r, 0, u * (0.024 - i * 0.027), u * 0.03, '#2a1512', u * 0.082, 24)); g.restore(); };
  plate(-0.85, TEXTS.qisse); med(-0.417, TEXTS.zahra); med(0.486, TEXTS.ali); plate(0.89, TEXTS.chashm); med(1.27, TEXTS.rasul); med(-1.27, null); for (const x of [-1.68, 1.68]) if (Math.abs(x) + 0.24 < w / 2) plate(x, null); return tex(c, false);
}
// four flowers side by side: a scroll, then the three names; each 0.26 x 0.35 m
export const FLOWERS = 4;
export function flowerSheet(k = 1) {
  const S = Math.round(256 * k), H = Math.round(S * 1.35), [c, g] = canvas(S * FLOWERS, H), names = [null, TEXTS.kabir, TEXTS.adil, TEXTS.ghiyath];
  const leaf = (len, wid, light) => { g.beginPath(); g.moveTo(0, wid * 0.4); g.bezierCurveTo(len * 0.3, wid * 1.1, len * 0.75, wid * 0.9, len, -wid * 0.15); g.bezierCurveTo(len * 0.8, -wid * 0.35, len * 0.45, -wid * 0.9, 0, -wid * 0.4); g.closePath(); const f = g.createLinearGradient(0, -wid, 0, wid); f.addColorStop(0, light); f.addColorStop(0.55, '#b88a3a'); f.addColorStop(1, '#5a3c12'); g.fillStyle = f; g.fill(); g.strokeStyle = 'rgba(58,36,8,0.7)'; g.lineWidth = S * 0.006; g.stroke(); g.beginPath(); g.moveTo(len * 0.08, 0); g.quadraticCurveTo(len * 0.5, wid * 0.15, len * 0.88, -wid * 0.12); g.strokeStyle = 'rgba(255,232,170,0.75)'; g.stroke(); };
  names.forEach((rows, n) => { g.save(); g.translate(n * S, 0); const x = S / 2, y = S * 0.55;
    // the foot: two scrolls and a stem
    g.lineCap = 'round'; for (const [w, col] of [[0.085, '#5a3c12'], [0.06, '#c08f3c'], [0.02, '#ffe7a8']]) { g.strokeStyle = col; g.lineWidth = S * w; g.beginPath(); g.moveTo(x, y + S * 0.3); g.lineTo(x, H - S * 0.04); for (const s of [-1, 1]) { g.moveTo(x, H * 0.86); g.bezierCurveTo(x + s * S * 0.1, H * 0.98, x + s * S * 0.33, H * 0.99, x + s * S * 0.31, H * 0.88); g.bezierCurveTo(x + s * S * 0.3, H * 0.82, x + s * S * 0.2, H * 0.84, x + s * S * 0.22, H * 0.89); } g.stroke(); }
    // a lobed plate of darker gold behind the leaves, so that no gap shows between them
    g.fillStyle = '#8f6524'; g.beginPath(); for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2, r = S * (0.355 + 0.028 * Math.abs(Math.cos(a * 6))); g.lineTo(x + Math.cos(a) * r * 0.94, y + Math.sin(a) * r * 1.12); } g.fill(); g.strokeStyle = '#e4bf68'; g.lineWidth = S * 0.014; g.stroke();
    for (const [ring, m, len, wid, light] of [[0.25, 12, 0.145, 0.14, '#e4bf68'], [0.225, 12, 0.105, 0.1, '#ffe29a']]) for (let i = 0; i < m; i++) { const a = (i + (ring < 0.23 ? 0.5 : 0)) / m * Math.PI * 2 - Math.PI / 2; g.save(); g.translate(x + Math.cos(a) * S * ring * 0.86, y + Math.sin(a) * S * ring * 1.08); g.rotate(a + (Math.cos(a) > 0 ? 0.22 : -0.22)); g.scale(1, Math.cos(a) > 0 ? 1 : -1); leaf(S * len, S * wid, light); g.restore(); }
    g.save(); g.translate(x, y - S * 0.42); g.rotate(-Math.PI / 2); leaf(S * 0.12, S * 0.06, '#ffe29a'); g.restore();
    for (const [r, col] of [[0.232, '#4a300c'], [0.222, '#e9c46c'], [0.2, '#8a6422'], [0.19, '#1d2a58']]) { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, S * r * 0.82, S * r * 1.16, 0, 0, 7); g.fill(); }
    if (rows) { words(g, rows[0], x - S * 0.012, y + S * 0.03, S * 0.16, '#eef0f4', S * 0.25, 26); words(g, rows[1], x + S * 0.02, y + S * 0.15, S * 0.15, '#eef0f4', S * 0.2, 26); }
    else { g.fillStyle = '#dfe5f0'; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.52; g.beginPath(); g.ellipse(x + Math.cos(a) * S * 0.036, y + Math.sin(a) * S * 0.036, S * 0.027, S * 0.013, a, 0, 7); g.fill(); } for (const v of [-1, 1]) for (const [d, r] of [[0.085, 0.034], [0.135, 0.024]]) for (const h of [-1, 0, 1]) { g.save(); g.translate(x, y + v * S * d); g.rotate((v < 0 ? 0 : Math.PI) + h * 0.85); g.beginPath(); g.ellipse(0, -S * r * 0.8, S * r * 0.3, S * r, 0, 0, 7); g.fill(); g.restore(); } }
    g.restore(); }); return tex(c, false);
}
