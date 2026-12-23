// The painted sheets of the inside that are not mirror: carpets, the kilim curtains, the tiled porticos, the zarih's gilding,
// grilles and lettering, wood, coloured fanlights, strings of crystal. Texts: NOTES.md#inscriptions; where a text was not
// read (the small names, the framed prayers, the poems) plain ornament stands.
import { tilePainter } from '../../lib/shrine/tiles.js';
import { arab, girih, islimi, shamsa } from '../../lib/shrine/ornament.js';
import { rng } from '../../tex.js';
import { canvas, tex } from './sheets.js';
import { weave } from './portico-sheets.js';
import { GLYPHS, TEXTS } from './letters/paths-in.js';

const PATHS = new Map(), glyph = (k) => { if (!PATHS.has(k)) PATHS.set(k, new Path2D(GLYPHS[k])); return PATHS.get(k); };
function line(g, row, x0, x1, y, em, col, tall = 1, bold = 0) { const sx = (x1 - x0) / row.w; g.save(); g.fillStyle = g.strokeStyle = col; g.lineWidth = bold; g.transform(sx, 0, 0, em / 1000 * tall, x0, y); for (let i = 0; i < row.g.length; i += 3) { g.save(); g.translate(row.g[i + 1], row.g[i + 2]); g.fill(glyph(row.g[i])); if (bold) g.stroke(glyph(row.g[i])); g.restore(); } g.restore(); }
const pat = (g, t, W, H, w) => { const p = g.createPattern(t, 'repeat'); p.setTransform(new DOMMatrix([w / t.width, 0, 0, w / t.width, 0, 0])); g.fillStyle = p; g.fillRect(0, 0, W, H); };

// the woven carpets of the shrine, 4.0 x 2.75 m, edge to edge: a rose-brown ground, a wide border, one long dark medallion (bl03, bl04, int2015-2)
export const CARPET = [4.0, 2.75];
export function carpet(k = 1, tomb = false) {   // tomb: the chamber's own set, rosier, a red heart in the dark medallion and a red border (pano2014)
  const W = Math.round(1536 * k), H = Math.round(W * CARPET[1] / CARPET[0]), P = tilePainter({ W, H, w: CARPET[0], h: CARPET[1], seed: 61 }), { g } = P, R = P.rect, [w, h] = CARPET;
  arab(P, R(0, 0, w, h), { ...(tomb ? { ground: '#a08678', line: '#b9a493', line2: '#87685e', cols: ['#bfa892', '#8a5a52', '#b08a76'] } : { ground: '#a99a8c', line: '#c2b5a5', line2: '#8b776b', cols: ['#c4b7a6', '#8f6f62', '#b09c89'] }), rep: 0.42, weight: 0.7, grid: false });
  P.fill(R(0, 0, w, 0.05), '#2a2a33'); P.fill(R(0, 0, 0.05, h), '#2a2a33');
  const frame = (a, b, col, o) => { for (const r of [R(a, a, w - a + 0.05, b), R(a, h - b + 0.05, w - a + 0.05, h - a + 0.05), R(a, a, b, h - a), R(w - b + 0.05, a, w - a + 0.05, h - a)]) o ? arab(P, r, o) : P.fill(r, col); };
  frame(0.09, 0.42, null, { ...(tomb ? { ground: '#94594f', line: '#c0a48e', cols: ['#b89478', '#c8b49c', '#5a5a70'] } : { ground: '#96756a', line: '#c0ab98', cols: ['#b89a86', '#c8bba9', '#5d565c'] }), rep: 0.33, weight: 0.8, grid: false }); frame(0.09, 0.115, '#a39283'); frame(0.40, 0.425, '#a39283'); frame(0.47, 0.485, '#5a4742');
  const oval = (rx, ry, gr, ln, rep, e) => { const pts = Array.from({ length: 144 }, (_, i) => { const a = i / 144 * Math.PI * 2, q = 1 + 0.018 * Math.abs(Math.sin(a * 16)) + 0.1 * Math.pow(Math.abs(Math.cos(a)), 24); return [w / 2 + 0.025 + Math.cos(a) * rx * q, h / 2 + 0.025 + Math.sin(a) * ry * q]; }); arab(P, R(0, 0, w, h), { ground: gr, line: ln, cols: [ln, '#8d6d5e', ln], rep, weight: 0.7, pts, grid: false }); P.outline(pts, e, 0.02); };
  const med = (rx, ry, gr, ln, rep, e) => shamsa(P, w / 2 + 0.025, h / 2 + 0.025, rx, ry, { ground: gr, line: ln, cols: [ln, '#8d6d5e', ln], edge: e, n: 16, rep, w: 0.02 });
  oval(1.36, 0.84, tomb ? '#b09a8a' : '#b8ab9c', tomb ? '#c4b09c' : '#cbbfae', 0.3, tomb ? '#8a5a50' : '#75655c'); oval(1.2, 0.7, tomb ? '#544d4d' : '#4c474a', tomb ? '#7d7069' : '#8a827c', 0.09, '#a39283'); tomb ? (med(0.5, 0.25, '#a8675a', '#d0b8a4', 0.2, '#d0bca8'), med(0.32, 0.15, '#b49c8a', '#8a4a44', 0.16, '#d0bca8')) : (med(0.62, 0.34, '#b9a596', '#8f6d60', 0.2, '#cbbfae'), med(0.34, 0.18, '#c6baaa', '#9a7a6c', 0.16, '#a39283')); med(0.16, 0.08, '#544d4d', '#a39283', 0.1, '#a39283');
  for (const s of [-1, 1]) shamsa(P, w / 2 + 0.025 + s * 1.5, h / 2 + 0.025, 0.13, 0.17, { ground: '#85736a', edge: '#a39283', n: 4, rep: 0.1, w: 0.014 });
  weave(g, W, H); return tex(P.cv);
}
// one leaf of the kilim curtain: slanting rows of small lozenges in red, green, blue, orange and white in a white border (ls29, ls30)
export function kilim(k = 1) {
  const W = Math.round(384 * k), H = Math.round(1024 * k), [c, g] = canvas(W, H), C = ['#7c1a2c', '#1f6a44', '#e8e2d2', '#1f2a5c', '#c9822c', '#3a1a3c', '#8d2430'], q = W / 13; g.fillStyle = '#6d1826'; g.fillRect(0, 0, W, H); g.fillStyle = '#e8e2d2'; g.fillRect(q * 0.7, q * 0.7, W - q * 1.4, H - q * 1.4);
  for (let y = q * 1.2; y < H - q; y += q * 0.9) for (const x of [q * 1.2, W - q * 1.2]) { g.fillStyle = C[Math.floor(y / q) % 2 ? 0 : 1]; g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillRect(-q * 0.2, -q * 0.2, q * 0.4, q * 0.4); g.restore(); }
  g.save(); g.beginPath(); g.rect(q * 1.8, q * 1.8, W - q * 3.6, H - q * 3.6); g.clip(); g.fillStyle = '#16151c'; g.fillRect(0, 0, W, H); g.translate(W / 2, H / 2); g.rotate(0.62); for (let j = -26; j < 26; j++) { g.fillStyle = C[((j % 7) + 7) % 7]; g.fillRect(-W * 2, j * q * 1.1, W * 4, q * 0.98); for (let i = -30; i < 30; i++) { g.fillStyle = C[(((i * 3 + j * 2) % 7) + 7) % 7]; g.save(); g.translate(i * q * 0.95, (j + 0.45) * q * 1.1); g.rotate(Math.PI / 4); g.fillRect(-q * 0.27, -q * 0.27, q * 0.54, q * 0.54); g.fillStyle = '#e8e2d2'; g.fillRect(-q * 0.09, -q * 0.09, q * 0.18, q * 0.18); g.restore(); } } g.restore(); weave(g, W, H); return tex(c, false);
}
// beaten metal: leaves and lotus flowers raised on a stippled ground, u and v 0.5 m
export function repousse(k, base, dark, light) {
  const S = Math.round(512 * k), [c, g] = canvas(S, S), t = islimi(S / 2, { ground: dark, line: base, line2: dark, cols: [light, base, light], heart: dark, weight: 1.9, seed: 4 }); g.drawImage(t, 0, 0, S, S); g.globalAlpha = 0.5; g.globalCompositeOperation = 'screen'; g.drawImage(t, -2 * k, -2 * k, S, S); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; return tex(c);
}
// the grille: turned bars with balls at the crossings (bl00, bl17); one cell 7.6 cm
export function grille(k = 1) {
  const S = 128, [c, g] = canvas(S, S), gr = (x0, y0, x1, y1) => { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, '#5c564a'); q.addColorStop(0.4, '#ece8dc'); q.addColorStop(1, '#6a6354'); return q; }; void k;
  g.fillStyle = gr(S / 2 - 7, 0, S / 2 + 7, 0); g.fillRect(S / 2 - 7, 0, 14, S); g.fillStyle = gr(0, S / 2 - 7, 0, S / 2 + 7); g.fillRect(0, S / 2 - 7, S, 14); for (const d of [24, 34, 94, 104]) { g.fillStyle = gr(S / 2 - 12, 0, S / 2 + 12, 0); g.fillRect(S / 2 - 12, d - 3, 24, 6); g.fillStyle = gr(0, S / 2 - 12, 0, S / 2 + 12); g.fillRect(d - 3, S / 2 - 12, 6, 24); }   // the small turned rings
  for (const [x, y, r] of [[S / 2, S / 2, 40], [0, S / 2, 17], [S, S / 2, 17], [S / 2, 0, 17], [S / 2, S, 17]]   /* fat turned balls that almost touch (bl17) */) { const q = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); q.addColorStop(0, '#ffffff'); q.addColorStop(0.3, '#dcdcda'); q.addColorStop(0.72, '#8d8c8a'); q.addColorStop(1, '#2f2e2f'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } const t = tex(c); return t;
}
// the band of sura al-Insan round the zarih, gilt letters on blue: four rows, south, west, north, east from the top (v)
// the north row is written as far as its length and the words read on bl12 bear it out, the east one stands on no photo: plain scrolls
export const ZROWS = [['insan-s', 0.008], ['insan-w', 0.008], ['insan-n', 0.11], null];
export function zarihBand(k = 1) {
  const W = Math.round(3072 * k), h = Math.round(160 * k), [c, g] = canvas(W, h * 4), t = islimi(64, { ground: '#3a4078', line: '#8a8bb4', cols: ['#8f8fb8', '#a7a3bf', '#6d72a4'], heart: '#3a4078', weight: 0.8 }); pat(g, t, W, h * 4, h * 0.4);
  ZROWS.forEach((r, i) => { const y = i * h; if (r) for (const [d, col, b] of [[0.71, '#3a2a10', 60], [0.7, '#f0d48c', 14]]) line(g, TEXTS[r[0]][0], W * r[1], W * 0.992, y + h * d, h * 0.55, col, 1.12, b); g.fillStyle = '#d9a94c'; g.fillRect(0, y, W, h * 0.05); g.fillRect(0, y + h * 0.95, W, h * 0.05); }); return tex(c);
}
// the green cloth over the top: the name in the middle, two pennants beside it (int2015-1, nd18)
export function cloth(k = 1) {
  const W = Math.round(1536 * k), H = Math.round(512 * k), [c, g] = canvas(W, H); g.fillStyle = '#0c4a2c'; g.fillRect(0, 0, W, H); const col = '#7fe09a', X = (v) => v * W, Y = (v) => v * H; g.strokeStyle = '#d8c27c'; g.lineWidth = 3 * k;
  for (const y0 of [0, 0.5]) { const f = y0 ? 1 : -1, row = (r, a, b, y, em, t) => { g.save(); g.translate(X((a + b) / 2), Y(y)); if (f < 0) g.rotate(Math.PI); line(g, r, -X((b - a) / 2), X((b - a) / 2), 0, em, col, t, 26); g.restore(); }, m = y0 ? 0.83 : 0.17;
    g.strokeRect(X(0.24), Y(m - 0.13), X(0.52), Y(0.26)); row(TEXTS.cloth[0], 0.27, 0.73, m + f * 0.045, H * 0.17, 1.1); for (const s of [0.13, 0.87]) { g.beginPath(); const e = m + f * 0.13, u = m - f * 0.13; g.moveTo(X(s - 0.06), Y(u)); g.lineTo(X(s + 0.06), Y(u)); g.lineTo(X(s + 0.06), Y(m + f * 0.06)); g.lineTo(X(s), Y(e)); g.lineTo(X(s - 0.06), Y(m + f * 0.06)); g.closePath(); g.stroke(); row(TEXTS.pennant[0], s - 0.045, s + 0.045, m + f * 0.02, H * 0.14, 1.1); } }
  weave(g, W, H); return tex(c, false);
}
// a gilt flower with its blue oval, one of the row on the zarih's edge; the names written in them are too small to read here
export function medal(k = 1) {
  const S = Math.round(192 * k), H = Math.round(S * 1.35), [c, g] = canvas(S, H), x = S / 2, y = S * 0.52; const q = g.createRadialGradient(x - S * 0.1, y - S * 0.15, 2, x, y, S * 0.5); q.addColorStop(0, '#ffeeb0'); q.addColorStop(0.6, '#d9a23c'); q.addColorStop(1, '#8a5c18'); g.fillStyle = q;
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.ellipse(x + Math.cos(a) * S * 0.3, y + Math.sin(a) * S * 0.34, S * 0.14, S * 0.085, a, 0, 7); g.fill(); } g.beginPath(); g.ellipse(x, y, S * 0.31, S * 0.36, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, S * 0.1, S * 0.07, S * 0.1, 0, 0, 7); g.fill();
  g.strokeStyle = '#c8922e'; g.lineWidth = S * 0.07; g.beginPath(); g.moveTo(x, y + S * 0.3); g.lineTo(x, H); g.moveTo(x, H * 0.82); g.bezierCurveTo(x - S * 0.12, H, x - S * 0.36, H, x - S * 0.33, H * 0.84); g.moveTo(x, H * 0.82); g.bezierCurveTo(x + S * 0.12, H, x + S * 0.36, H, x + S * 0.33, H * 0.84); g.stroke();
  g.fillStyle = '#24376e'; g.beginPath(); g.ellipse(x, y, S * 0.17, S * 0.23, 0, 0, 7); g.fill(); g.strokeStyle = '#f3e2ac'; g.lineWidth = S * 0.02; g.stroke(); g.strokeStyle = '#dfe6f2'; g.lineWidth = S * 0.016; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * S * 0.05, y, S * 0.08, 0, 5); g.stroke(); } return tex(c, false);
}
// a normal map read from a painted sheet's own light and dark (raised metal is painted light, its ground dark)
export function bumps(t) {
  const c0 = t.image, W = Math.min(512, c0.width), H = Math.max(1, Math.round(c0.height * W / c0.width)), [c, g] = canvas(W, H); g.filter = 'blur(1px)'; g.drawImage(c0, 0, 0, W, H); const a = g.getImageData(0, 0, W, H), d = a.data, L = new Float32Array(W * H); for (let i = 0; i < W * H; i++) L[i] = (d[i * 4] * 0.4 + d[i * 4 + 1] * 0.5 + d[i * 4 + 2] * 0.1) / 255 * (d[i * 4 + 3] / 255);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, dx = L[y * W + (x + 1) % W] - L[y * W + (x + W - 1) % W], dy = L[((y + 1) % H) * W + x] - L[((y + H - 1) % H) * W + x], l = 1 / Math.hypot(dx * 2.4, dy * 2.4, 1); d[i * 4] = (0.5 - dx * 1.2 * l) * 255; d[i * 4 + 1] = (0.5 + dy * 1.2 * l) * 255; d[i * 4 + 2] = (0.5 + 0.5 * l) * 255; d[i * 4 + 3] = 255; }
  g.filter = 'none'; g.putImageData(a, 0, 0); const n = tex(c); n.colorSpace = ''; n.repeat.copy(t.repeat); n.wrapS = t.wrapS; n.wrapT = t.wrapT; return n;
}
// the underside of a hanging capital: a star lattice open to the dark above it (int2015-2)
export function pierced(k = 1) { void k; const P = tilePainter({ W: 256, H: 256, w: 0.42, h: 0.42, seed: 72 }); girih(P, P.rect(0, 0, 0.42, 0.42), { ground: '#101214', line: '#c9c2ae', star: '#1a1d20', rep: 0.21, w: 0.022 }); return P.texture(true); }
// the foot of a hanging capital in the great hall (dh-hall-up): a round grille of white tracery, twelve petals round a rosette, black behind, in a square of lilac glass with a gilt rim
export function rosette(k = 1) {
  const S = Math.round(512 * k), [c, g] = canvas(S, S), R = rng(77), X = (x, y) => [S / 2 + x * S / 2, S / 2 + y * S / 2], TAU = Math.PI * 2, line = (P, w, col) => { g.strokeStyle = col; g.lineWidth = w * S; g.beginPath(); P.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...X(...q))); g.stroke(); }, circ = (x, y, r, w, col, fill) => { g.beginPath(); g.arc(...X(x, y), r * S / 2, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (w) { g.strokeStyle = col; g.lineWidth = w * S; g.stroke(); } };
  g.fillStyle = '#8f88a6'; g.fillRect(0, 0, S, S); for (let i = 0; i < 900; i++) { const v = 90 + R() * 130; g.fillStyle = `rgb(${v | 0},${v * 0.93 | 0},${Math.min(255, v * 1.12) | 0})`; g.fillRect(R() * S, R() * S, S / 40, S / 40); }
  g.strokeStyle = '#b08a3c'; g.lineWidth = S * 0.035; g.strokeRect(S * 0.03, S * 0.03, S * 0.94, S * 0.94); g.strokeStyle = '#ece8dc'; g.lineWidth = S * 0.012; g.strokeRect(S * 0.062, S * 0.062, S * 0.876, S * 0.876);
  circ(0, 0, 0.8, 0.03, '#f1efe6', '#0b0c10'); const W = '#eeece4'; for (let i = 0; i < 12; i++) { const a = i * TAU / 12, p = (r, t) => [Math.cos(a + t) * r, Math.sin(a + t) * r]; line([p(0.1, 0), p(0.3, 0)], 0.016, W); circ(...p(0.41, 0), 0.11, 0.014, W); line([p(0.52, 0), p(0.62, 0.1), p(0.78, 0)], 0.014, W); line([p(0.52, 0), p(0.62, -0.1), p(0.78, 0)], 0.014, W); line([p(0.62, 0.1), p(0.62, TAU / 12 - 0.1)], 0.014, W); }
  circ(0, 0, 0.1, 0.014, W, '#d9d6cc'); circ(0, 0, 0.56, 0.012, '#c9a24a'); return tex(c, false);
}
// carved doors of the tomb (pano2014): a net of eight-pointed stars, amber inlay on dark wood; 0.37 x 0.37 m
export function carved(k = 1) { void k; const P = tilePainter({ W: 256, H: 256, w: 0.37, h: 0.37, seed: 74 }); girih(P, P.rect(0, 0, 0.37, 0.37), { ground: '#4a2412', line: '#c98a3e', star: '#7a3d1c', rep: 0.0925, w: 0.007 }); return P.texture(true); }
// the glass behind the zarih's grilles, with the soft light and shapes that lie in it (bl17 pale green, bl00 red); one pane
export function caseGlass(k, red) {
  const W = Math.round(256 * k), H = W * 2, [c, g] = canvas(W, H), R = rng(red ? 5 : 6), q = g.createLinearGradient(0, 0, 0, H), C = red ? ['#8c0f16', '#c01a22', '#b8323a', '#7c1820'] : ['#8fb8ae', '#a9ccc4', '#7fa79c', '#557a70']; C.forEach((v, i) => q.addColorStop(i / 3, v)); g.fillStyle = q; g.fillRect(0, 0, W, H); g.filter = `blur(${Math.round(9 * k)}px)`;
  for (let i = 0; i < 26; i++) { g.fillStyle = red ? (R() < 0.6 ? 'rgba(70,4,10,0.35)' : 'rgba(255,150,150,0.28)') : (R() < 0.5 ? 'rgba(40,74,64,0.32)' : 'rgba(226,244,238,0.4)'); const w = W * (0.06 + R() * 0.3), h = H * (0.03 + R() * 0.2); g.fillRect(R() * W - w / 2, R() * H - h / 2, w, h); } g.filter = 'none'; return tex(c, false);
}
export function wood(col) { const S = 256, [c, g] = canvas(S, S), R = rng(81); g.fillStyle = col; g.fillRect(0, 0, S, S); for (let i = 0; i < 130; i++) { const x = R() * S, w = 0.6 + R() * 2.4; g.strokeStyle = R() < 0.5 ? 'rgba(50,24,8,0.14)' : 'rgba(255,222,170,0.10)'; g.lineWidth = w; for (const o of [-S, 0, S]) { g.beginPath(); g.moveTo(x + o, 0); g.bezierCurveTo(x + o + 5 * R(), S * 0.3, x + o - 5 * R(), S * 0.7, x + o, S); g.stroke(); } } return tex(c); }
// a standing screen: a pointed panel of navy girih with pale flowers in a pale wooden frame (nd18, int2015-2); 0.62 x 1.75 m
export function screen(k = 1) {
  const W = Math.round(256 * k), H = Math.round(720 * k), P = tilePainter({ W, H, w: 0.62, h: 1.75, seed: 66 }), { g } = P, out = (e) => { const L = []; const n = 14, hw = 0.31 - e, top = 1.75 - e * 1.3; L.push([0.31 - hw, e]); for (let i = 0; i <= n; i++) { const t = i / n; L.push([0.31 - hw * Math.pow(1 - t, 0.62), 1.28 + (top - 1.28) * t]); } for (let i = n - 1; i >= 0; i--) { const t = i / n; L.push([0.31 + hw * Math.pow(1 - t, 0.62), 1.28 + (top - 1.28) * t]); } L.push([0.31 + hw, e]); return L; };
  g.clearRect(0, 0, W, H); P.fill(P.rect(0, 0, 0.62, 1.75), '#cf9e58', out(0.004)); arab(P, P.rect(0, 0, 0.62, 1.75), { ground: '#253a7c', line: '#c9d6ec', cols: ['#e9eef6', '#c9a04a', '#7f9cd0'], rep: 0.2, weight: 0.8, pts: out(0.045), grid: false }); for (let y = 0.2; y < 1.5; y += 0.21) for (const x of [0.17, 0.31, 0.45]) shamsa(P, x, y + (x === 0.31 ? 0.1 : 0), 0.045, 0.055, { ground: '#e4eaf4', edge: '#253a7c', n: 6, rep: 0.08, w: 0.006 }); shamsa(P, 0.31, 1.15, 0.1, 0.16, { ground: '#f0f3f8', line: '#7f9cd0', edge: '#c9a04a', n: 8, rep: 0.1, w: 0.01 }); return tex(P.cv, false);
}
export function books(k = 1) { const W = Math.round(256 * k), H = W / 2, [c, g] = canvas(W, H), R = rng(83); g.fillStyle = '#2a1a10'; g.fillRect(0, 0, W, H); for (let s = 0; s < 3; s++) { const x0 = W * (0.04 + s * 0.325), w = W * 0.27; for (let i = 0; i < 6; i++) { g.fillStyle = ['#7c8f62', '#c9c2a4', '#8d7a52'][i % 3]; const h = H * 0.13; g.fillRect(x0 + R() * 4, H - (i + 1) * h, w, h - 2); g.fillStyle = '#efe8d2'; g.fillRect(x0 + 4, H - (i + 1) * h + h * 0.3, w * 0.9, 1.5); } } return tex(c); }

// coloured fanlight over a door or window (int2015-2): frosted panes, blue, green and amber in the arcs; u, v 0..1 over the arch's box
export function fanlight(k = 1) {
  const W = Math.round(384 * k), H = Math.round(256 * k), [c, g] = canvas(W, H); g.fillStyle = '#e6eceb'; g.fillRect(0, 0, W, H); const C = ['#5f8fd0', '#8fc9a6', '#e9b98c', '#f2f4f0', '#a9c4e4', '#cfe0c4'], cx = W / 2, cy = H; let n = 0;
  g.strokeStyle = '#3c1f12'; for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) { const r0 = r * W * 0.15, r1 = (r + 1) * W * 0.15, a = Math.PI + i * Math.PI / 8 + (r % 2) * 0.2, b = a + Math.PI / 8; g.fillStyle = C[(n++ * 5 + r) % 6]; g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos((a + b) / 2) * (r1 + W * 0.02), cy + Math.sin((a + b) / 2) * (r1 + W * 0.02)); g.lineTo(cx + Math.cos(b) * r0, cy + Math.sin(b) * r0); g.closePath(); g.fill(); }
  g.lineWidth = 5 * k; for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + (i - 4) * W * 0.16, cy, W * 0.3, H * 0.86, 0, Math.PI, Math.PI * 2); g.stroke(); void s; } return tex(c, false);
}
export function panes(k = 1) { const S = Math.round(128 * k), [c, g] = canvas(S, S); g.fillStyle = '#eef3f3'; g.fillRect(0, 0, S, S); const R = rng(91); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(150,170,178,${0.05 + R() * 0.1})`; g.beginPath(); g.arc(R() * S, R() * S, 1 + R() * 3, 0, 7); g.fill(); } g.fillStyle = '#4a2a1a'; g.fillRect(0, 0, S, S * 0.06); g.fillRect(0, 0, S * 0.06, S); return tex(c); }
export function lattice(k = 1) { void k; const P = tilePainter({ W: 256, H: 256, w: 1.2, h: 1.2, seed: 69 }); girih(P, P.rect(0, 0, 1.2, 1.2), { ground: '#bfe0ff', line: '#2a4a5c', star: '#e4f2ff', rep: 0.24, w: 0.02 }); return P.texture(true); }
