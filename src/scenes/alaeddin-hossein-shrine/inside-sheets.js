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
export function carpet(k = 1) {
  const W = Math.round(1536 * k), H = Math.round(W * CARPET[1] / CARPET[0]), P = tilePainter({ W, H, w: CARPET[0], h: CARPET[1], seed: 61 }), { g } = P, R = P.rect, [w, h] = CARPET;
  arab(P, R(0, 0, w, h), { ground: '#85736a', line: '#988679', line2: '#75635b', cols: ['#a39283', '#746560', '#94806f'], rep: 0.42, weight: 0.7, grid: false });
  P.fill(R(0, 0, w, 0.05), '#2a2a33'); P.fill(R(0, 0, 0.05, h), '#2a2a33');
  const frame = (a, b, col, o) => { for (const r of [R(a, a, w - a + 0.05, b), R(a, h - b + 0.05, w - a + 0.05, h - a + 0.05), R(a, a, b, h - a), R(w - b + 0.05, a, w - a + 0.05, h - a)]) o ? arab(P, r, o) : P.fill(r, col); };
  frame(0.09, 0.42, null, { ground: '#74645d', line: '#9c8a7b', cols: ['#94806f', '#a89887', '#625551'], rep: 0.33, weight: 0.8, grid: false }); frame(0.09, 0.115, '#a39283'); frame(0.40, 0.425, '#a39283'); frame(0.47, 0.485, '#5a4742');
  const oval = (rx, ry, gr, ln, rep, e) => { const pts = Array.from({ length: 144 }, (_, i) => { const a = i / 144 * Math.PI * 2, q = 1 + 0.018 * Math.abs(Math.sin(a * 16)) + 0.1 * Math.pow(Math.abs(Math.cos(a)), 24); return [w / 2 + 0.025 + Math.cos(a) * rx * q, h / 2 + 0.025 + Math.sin(a) * ry * q]; }); arab(P, R(0, 0, w, h), { ground: gr, line: ln, cols: [ln, '#8d6d5e', ln], rep, weight: 0.7, pts, grid: false }); P.outline(pts, e, 0.02); };
  const med = (rx, ry, gr, ln, rep, e) => shamsa(P, w / 2 + 0.025, h / 2 + 0.025, rx, ry, { ground: gr, line: ln, cols: [ln, '#8d6d5e', ln], edge: e, n: 16, rep, w: 0.02 });
  oval(1.36, 0.84, '#94837a', '#a89887', 0.3, '#75655c'); oval(1.2, 0.7, '#544d4d', '#7d7069', 0.09, '#a39283'); med(0.42, 0.2, '#85736a', '#a89887', 0.2, '#a39283'); med(0.16, 0.08, '#544d4d', '#a39283', 0.1, '#a39283');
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
  const S = 128, [c, g] = canvas(S, S), gr = (x0, y0, x1, y1) => { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, '#6f5b36'); q.addColorStop(0.4, '#f3ead0'); q.addColorStop(1, '#7c6538'); return q; }; void k;
  g.fillStyle = gr(S / 2 - 13, 0, S / 2 + 13, 0); g.fillRect(S / 2 - 12, 0, 24, S); g.fillStyle = gr(0, S / 2 - 13, 0, S / 2 + 13); g.fillRect(0, S / 2 - 12, S, 24);
  for (const [x, y, r] of [[S / 2, S / 2, 34], [0, S / 2, 20], [S, S / 2, 20], [S / 2, 0, 20], [S / 2, S, 20]]) { const q = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); q.addColorStop(0, '#fffdf2'); q.addColorStop(0.45, '#d9c48e'); q.addColorStop(1, '#5d4a28'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } const t = tex(c); return t;
}
// the gilt sheet over a grille with its stepped, lobed opening cut out (1 x 1 over the panel's upper part)
export function zarihSpandrel(k = 1) {
  const W = Math.round(512 * k), H = W, [c, g] = canvas(W, H); g.drawImage(repousse(k, '#b98a40', '#5f3f16', '#e6c98a').image, 0, 0, W, H); g.globalCompositeOperation = 'destination-out'; g.beginPath(); const n = 6; g.moveTo(0.06 * W, H); for (let i = 0; i < n; i++) { const x0 = 0.06 + 0.44 * i / n, x1 = 0.06 + 0.44 * (i + 1) / n, y0 = 0.98 - 0.86 * Math.pow(i / n, 0.9), y1 = 0.98 - 0.86 * Math.pow((i + 1) / n, 0.9); g.quadraticCurveTo(x0 * W, (y0 + y1) / 2 * H - H * 0.05, x1 * W, y1 * H); } for (let i = n; i > 0; i--) { const x0 = 0.94 - 0.44 * i / n, x1 = 0.94 - 0.44 * (i - 1) / n, y1 = 0.98 - 0.86 * Math.pow((i - 1) / n, 0.9), ym = (0.98 - 0.86 * Math.pow(i / n, 0.9) + y1) / 2; g.quadraticCurveTo(x1 * W, ym * H - H * 0.05, x1 * W, y1 * H); void x0; } g.lineTo(0.94 * W, H); g.closePath(); g.fill();
  g.globalCompositeOperation = 'source-atop'; g.strokeStyle = '#f3dc9c'; g.lineWidth = 9 * k; g.stroke(); g.globalCompositeOperation = 'source-over'; return tex(c, false);
}
// the doors of the south side: two gilt leaves, each with three blue medallions, two small ones and two plates (bl17)
export function zarihDoor(k = 1) {
  const W = Math.round(640 * k), H = Math.round(1024 * k), P = tilePainter({ W, H, w: 1.0, h: 1.6, seed: 63 }), { g, X, Y } = P; g.drawImage(repousse(k, '#b88b42', '#6a4518', '#e2c688').image, 0, 0, W, W); g.drawImage(repousse(k, '#b88b42', '#6a4518', '#e2c688').image, 0, W, W, W);
  for (const x of [0.02, 0.51]) { P.outline([[x, 0.02], [x + 0.47, 0.02], [x + 0.47, 1.58], [x, 1.58]], '#f6e2a4', 0.018); P.outline([[x + 0.05, 0.05], [x + 0.42, 0.05], [x + 0.42, 1.55], [x + 0.05, 1.55]], '#7c5014', 0.01); const c = x + 0.235;
    for (const [y, r] of [[1.33, 0.115], [0.8, 0.12], [0.25, 0.115]]) shamsa(P, c, y, r, r * 1.05, { ground: '#2c3f7c', line: '#dfe4ee', cols: ['#dfe4ee'], edge: '#f6e2a4', n: 8, rep: 0.12, w: 0.012 }); for (const y of [1.06, 0.53]) shamsa(P, c, y, 0.045, 0.055, { ground: '#2c3f7c', edge: '#f6e2a4', n: 4, rep: 0.1, w: 0.008 });
    for (const y of [1.16, 0.41]) { P.fill(P.rect(c - 0.15, y - 0.028, c + 0.15, y + 0.028), '#e0b252'); P.outline([[c - 0.15, y - 0.028], [c + 0.15, y - 0.028], [c + 0.15, y + 0.028], [c - 0.15, y + 0.028]], '#7c5014', 0.007); } }
  g.fillStyle = '#f0d488'; g.fillRect(X(0.485), Y(1.58), X(0.03), Y(0) - Y(1.56)); return tex(P.cv, false);
}
// the band of sura al-Insan round the zarih, gilt letters on blue: four rows, south, west, north, east from the top (v)
export const ZROWS = ['insan-s', 'insan-w', 'insan-n', 'insan-e'];
export function zarihBand(k = 1) {
  const W = Math.round(3072 * k), h = Math.round(160 * k), [c, g] = canvas(W, h * 4), t = islimi(64, { ground: '#27407f', line: '#6f86bc', cols: ['#6f86bc', '#8fa2cc', '#5a72ac'], heart: '#27407f', weight: 0.8 }); pat(g, t, W, h * 4, h * 0.4);
  ZROWS.forEach((r, i) => { const y = i * h; line(g, TEXTS[r][0], W * 0.008, W * 0.992, y + h * 0.66, h * 0.62, '#3a2a10', 1.15, 60); line(g, TEXTS[r][0], W * 0.008, W * 0.992, y + h * 0.65, h * 0.62, '#f0d48c', 1.15, 14); g.fillStyle = '#d9a94c'; g.fillRect(0, y, W, h * 0.05); g.fillRect(0, y + h * 0.95, W, h * 0.05); }); return tex(c);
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
