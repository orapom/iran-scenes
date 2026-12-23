// Cut-tile star work with its true geometry: twelve-pointed stars on a net of dodecagons, hexagons and squares, the lines crossing in the middle of
// every side (the old workshop method); long petals round a dark heart, coloured kites between the stars, a pale joint round every piece.
// 'porch' the mosaic on the porch's piers and spandrels (bl14, top left: navy, turquoise, yellow, green, dark red between cream lines), 'strip' the panels
// beside the gold doors (ts03: yellow petals round red hearts on navy), 'under' the undersides of the front's arches (c2018, bl09: ivory with teal, ochre, navy).
import { rng } from '../../tex.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/zellige', name: { fa: 'کاشی معرق گره دوازده', en: 'Twelve-pointed star work in cut tile' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 0.96, d: 0, h: 0.83 },
  sources: ['reference photos bl14, ts03, bl09, c2018 (SOURCES.md)'], budget: { tris: 0, textures: 3 },
};
const KINDS = {   // L: from star to star, metres
  porch: { L: 0.32, line: '#ddd5c0', petal: '#7da6b4', kite: ['#3f7c84', '#b98f36', '#2d3558', '#4a6b50'], six: '#2d3558', sixIn: '#b98f36', four: '#7a3038', heart: '#7a3038', core: '#2d3558' },
  strip: { L: 0.34, line: '#e3dcc6', petal: '#c39a38', kite: ['#24315a', '#2f8790', '#24315a', '#33684d'], six: '#2f8790', sixIn: '#c39a38', four: '#e3dcc6', heart: '#24315a', core: '#a3302c' },
  under: { L: 0.24, line: '#d9cfb0', petal: '#cfc4a0', kite: ['#2f7a80', '#ad8436', '#2b3a5e', '#2f7a80'], six: '#2b3a5e', sixIn: '#cfc4a0', four: '#ad8436', heart: '#8a4230', core: '#2b3a5e' },
};
const T = Math.PI * 2;
export function zellige(kind, k = 1) {
  const C = KINDS[kind], nx = 3, ny = kind === 'under' ? 2 : 1, L = C.L, a = L / (3 + Math.sqrt(3)), w = L * nx, h = L * Math.sqrt(3) * ny, S = Math.round(1000 * k), W = Math.round(w * S), H = Math.round(h * S), [c, g] = canvas(W, H), R = rng(kind.length * 13), th = 1.13;   // th: how steeply the lines leave a side
  g.setTransform(W / w, 0, 0, H / h, 0, 0); g.fillStyle = C.line; g.fillRect(0, 0, w, h); g.lineJoin = 'round'; const lw = L * 0.017;
  const poly = (P, col, wd = lw) => { g.beginPath(); P.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fillStyle = col; g.fill(); if (wd) { g.strokeStyle = C.line; g.lineWidth = wd; g.stroke(); } };
  const tone = (col) => { const v = 0.9 + R() * 0.2, n = parseInt(col.slice(1), 16); return `rgb(${[16, 8, 0].map((s) => Math.min(255, ((n >> s) & 255) * v) | 0).join()})`; };
  const at = (cx, cy, r, t) => [cx + Math.cos(t) * r, cy + Math.sin(t) * r];
  // one polygon of the net: n sides, the first side's normal at p0; its corner pieces, then the star within
  const cell = (cx, cy, n, p0, colour, star) => { const ap = a / 2 / Math.tan(Math.PI / n), rv = a / 2 / Math.sin(Math.PI / n), q = Math.tan(Math.PI / n), t = ap * q / (Math.cos(th) + Math.sin(th) * q), ri = (ap - t * Math.sin(th)) / Math.cos(Math.PI / n), M = (i) => at(cx, cy, ap, p0 + i * T / n), I = (i) => at(cx, cy, ri, p0 + (i + 0.5) * T / n);
    for (let i = 0; i < n; i++) { const V = at(cx, cy, rv, p0 + (i + 0.5) * T / n); poly([M(i), V, M(i + 1), I(i)], colour(V, i), 0); }
    star(M, I, ap, ri, (r, i) => at(cx, cy, r, p0 + i * T / n)); };
  const D = []; for (let j = -1; j <= ny * 2 + 1; j++) for (let i = -1; i <= nx + 1; i++) D.push([(i + (((j % 2) + 2) % 2) / 2) * L, j * L * Math.sqrt(3) / 2]);
  // a corner piece takes its colour from its place round the nearest great star, so that the three cells that share it agree
  const kite = ([x, y]) => { let b = null, m = 9; for (const d of D) { const e = Math.hypot(d[0] - x, d[1] - y); if (e < m) { m = e; b = d; } } const i = Math.round((Math.atan2(y - b[1], x - b[0]) / T + 1) * 12 - 0.5); return C.kite[((i % 4) + 4) % 4]; };
  for (const [x, y] of D) for (let s = 0; s < 3; s++) { const t = s * Math.PI / 3; cell(x + Math.cos(t) * L / 2, y + Math.sin(t) * L / 2, 4, t, kite, (M, I) => { const P = []; for (let i = 0; i < 4; i++) P.push(M(i), I(i)); poly(P, tone(C.four)); }); }
  for (const [x, y] of D) for (const s of [1, -1]) cell(x, y + s * L / Math.sqrt(3), 6, Math.PI / 2 * -s, kite, (M, I, ap) => { const P = []; for (let i = 0; i < 6; i++) P.push(M(i), I(i)); poly(P, tone(C.six)); g.beginPath(); g.arc(x, y + s * L / Math.sqrt(3), ap * 0.26, 0, 7); g.fillStyle = C.sixIn; g.fill(); });
  for (const [x, y] of D) cell(x, y, 12, 0, kite, (M, I, ap, ri, P) => { for (let i = 0; i < 12; i++) poly([M(i), I(i), P(ri * 0.62, i + 0.5), P(ri * 0.46, i), P(ri * 0.62, i - 0.5), I(i - 1)], tone(C.petal)); const Q = []; for (let i = 0; i < 12; i++) Q.push(P(ri * 0.6, i + 0.5), P(ri * 0.44, i + 1)); poly(Q, tone(C.heart)); const K = []; for (let i = 0; i < 12; i++) K.push(P(ri * 0.27, i), P(ri * 0.18, i + 0.5)); poly(K, C.core, lw * 0.6); });
  // the glaze: small unevenness, joints of the panels
  g.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < W * H / 110; i++) { g.fillStyle = R() < 0.55 ? 'rgba(14,14,16,0.11)' : 'rgba(255,250,235,0.09)'; g.fillRect(R() * W, R() * H, 2, 2); }
  const t = tex(c); t.repeat.set(1 / w, 1 / h); return t;
}
