// The painted sheets of the inside that are not mirror: carpets, the kilim curtains, the tiled porticos, the zarih's gilding,
// grilles and lettering, wood, coloured fanlights, strings of crystal. Texts: NOTES.md#inscriptions; where a text was not
// read (the small names, the framed prayers, the poems) plain ornament stands.
import { tilePainter } from '../../lib/shrine/tiles.js';
import { arab, girih, islimi, shamsa } from '../../lib/shrine/ornament.js';
import { rng } from '../../tex.js';
import { canvas, tex } from './sheets.js';
import { draw } from '../../lib/script/ink.js';
import { nameLines } from './medallions.js';
import STAR from './letters/screen-star.js';
import { weave } from './portico-sheets.js';
import { GLYPHS, TEXTS } from './letters/paths-in.js';

const PATHS = new Map(), glyph = (k) => { if (!PATHS.has(k)) PATHS.set(k, new Path2D(GLYPHS[k])); return PATHS.get(k); };
function line(g, row, x0, x1, y, em, col, tall = 1, bold = 0) { const sx = (x1 - x0) / row.w; g.save(); g.fillStyle = g.strokeStyle = col; g.lineWidth = bold; g.transform(sx, 0, 0, em / 1000 * tall, x0, y); for (let i = 0; i < row.g.length; i += 3) { g.save(); g.translate(row.g[i + 1], row.g[i + 2]); g.fill(glyph(row.g[i])); if (bold) g.stroke(glyph(row.g[i])); g.restore(); } g.restore(); }
const pat = (g, t, W, H, w) => { const p = g.createPattern(t, 'repeat'); p.setTransform(new DOMMatrix([w / t.width, 0, 0, w / t.width, 0, 0])); g.fillStyle = p; g.fillRect(0, 0, W, H); };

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
// the foot of a hanging capital in the great hall (dh-hall-up): a round grille of white tracery, twelve petals round a rosette, black behind, in a square of clear mirror (int2015-2 near: the violet of dh-hall-up is the colour of its lamps)
export function rosette(k = 1) {
  const S = Math.round(512 * k), [c, g] = canvas(S, S), R = rng(77), X = (x, y) => [S / 2 + x * S / 2, S / 2 + y * S / 2], TAU = Math.PI * 2, line = (P, w, col) => { g.strokeStyle = col; g.lineWidth = w * S; g.beginPath(); P.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...X(...q))); g.stroke(); }, circ = (x, y, r, w, col, fill) => { g.beginPath(); g.arc(...X(x, y), r * S / 2, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (w) { g.strokeStyle = col; g.lineWidth = w * S; g.stroke(); } };
  g.fillStyle = '#8d8c8a'; g.fillRect(0, 0, S, S); for (let i = 0; i < 4; i++) { const x = i & 1 ? S : 0, y = i & 2 ? S : 0; for (const [a, b, v] of [[1, 0, 96], [0, 1, 186]]) { g.fillStyle = `rgb(${v + i * 9},${v + i * 9},${v + i * 8})`; g.beginPath(); g.moveTo(x, y); g.lineTo(S / 2, S / 2); g.lineTo(a ? S / 2 : x, b ? S / 2 : y); g.fill(); } } void R;
  g.strokeStyle = '#c9b98e'; g.lineWidth = S * 0.02; g.strokeRect(S * 0.03, S * 0.03, S * 0.94, S * 0.94); g.strokeStyle = '#ece8dc'; g.lineWidth = S * 0.012; g.strokeRect(S * 0.062, S * 0.062, S * 0.876, S * 0.876);
  circ(0, 0, 0.8, 0.03, '#f1efe6', '#0b0c10'); const W = '#eeece4'; for (let i = 0; i < 12; i++) { const a = i * TAU / 12, p = (r, t) => [Math.cos(a + t) * r, Math.sin(a + t) * r]; line([p(0.1, 0), p(0.3, 0)], 0.016, W); circ(...p(0.41, 0), 0.11, 0.014, W); line([p(0.52, 0), p(0.62, 0.1), p(0.78, 0)], 0.014, W); line([p(0.52, 0), p(0.62, -0.1), p(0.78, 0)], 0.014, W); line([p(0.62, 0.1), p(0.62, TAU / 12 - 0.1)], 0.014, W); }
  circ(0, 0, 0.1, 0.014, W, '#d9d6cc'); circ(0, 0, 0.56, 0.012, '#c9a24a'); return tex(c, false);
}
// carved doors of the tomb (pano2014): a net of eight-pointed stars, amber inlay on dark wood; 0.37 x 0.37 m
export function carved(k = 1) { void k; const P = tilePainter({ W: 256, H: 256, w: 0.37, h: 0.37, seed: 74 }); girih(P, P.rect(0, 0, 0.37, 0.37), { ground: '#4a2412', line: '#c98a3e', star: '#7a3d1c', rep: 0.0925, w: 0.007 }); return P.texture(true); }
// what is seen through the zarih's grilles: its lit inside behind glass (bl17: pale green light, the pale frame and edge of the inner case, folded gifts lying at the foot; bl00: the north side red); one pane, 0.87 x 1.48 m
export function caseGlass(k, red) {
  const W = Math.round(384 * k), H = Math.round(W * 1.7), [c, g] = canvas(W, H), R = rng(red ? 5 : 6), q = g.createLinearGradient(0, 0, 0, H), C = red ? ['#8c0f16', '#c01a22', '#b8323a', '#8c1820'] : ['#8fb3ad', '#b4d0ca', '#a4c6be', '#8db2a8']; C.forEach((v, i) => q.addColorStop(i / 3, v)); g.fillStyle = q; g.fillRect(0, 0, W, H); g.filter = `blur(${Math.round(7 * k)}px)`;
  for (let i = 0; i < 26; i++) { g.fillStyle = red ? (R() < 0.6 ? 'rgba(70,4,10,0.35)' : 'rgba(255,150,150,0.28)') : (R() < 0.5 ? 'rgba(60,104,96,0.26)' : 'rgba(232,250,246,0.42)'); const w = W * (0.06 + R() * 0.3), h = H * (0.03 + R() * 0.2); g.fillRect(R() * W - w / 2, R() * H - h / 2, w, h); }
  g.filter = `blur(${Math.max(1, Math.round(2 * k))}px)`; const B = (x, y, w, h, s) => { g.fillStyle = s; g.fillRect(x * W, y * H, w * W, h * H); };
  if (red) { B(0, 0.36, 1, 0.008, 'rgba(255,120,110,0.8)'); B(0.42, 0, 0.05, 0.5, 'rgba(255,60,60,0.5)'); for (let i = 0; i < 9; i++) B(R() * 0.9, 0.2 + R() * 0.2, 0.02 + R() * 0.06, 0.02, 'rgba(255,225,220,0.55)'); }
  else { B(0.36, 0.08, 0.045, 0.86, 'rgba(238,250,248,0.75)'); B(0.41, 0.08, 0.012, 0.86, 'rgba(50,84,78,0.4)'); B(0, 0.43, 1, 0.012, 'rgba(226,255,248,0.85)'); B(0, 0.445, 1, 0.006, 'rgba(40,96,84,0.5)'); B(0, 0.9, 1, 0.1, 'rgba(70,108,96,0.35)'); for (let i = 0; i < 70; i++) { g.save(); g.translate(R() * W, H * (0.9 + R() * 0.1)); g.rotate(R() * 3); g.fillStyle = ['rgba(206,214,190,0.8)', 'rgba(150,176,150,0.8)', 'rgba(188,160,140,0.7)', 'rgba(120,150,150,0.8)'][i % 4]; g.fillRect(-W * 0.04, -W * 0.018, W * 0.08, W * 0.036); g.restore(); } }
  g.filter = 'none'; return tex(c, false);
}
export function wood(col, grain = 1) { const S = 256, [c, g] = canvas(S, S), R = rng(81); g.fillStyle = col; g.fillRect(0, 0, S, S); for (let i = 0; i < 130; i++) { const x = R() * S, w = 0.6 + R() * 2.4; g.strokeStyle = R() < 0.5 ? `rgba(50,24,8,${0.14 * grain})` : `rgba(255,222,170,${0.1 * grain})`; g.lineWidth = w; for (const o of [-S, 0, S]) { g.beginPath(); g.moveTo(x + o, 0); g.bezierCurveTo(x + o + 5 * R(), S * 0.3, x + o - 5 * R(), S * 0.7, x + o, S); g.stroke(); } } return tex(c); }
// a standing screen: a pointed panel of navy girih with pale flowers in a pale wooden frame (nd18, int2015-2); 0.62 x 1.75 m
// say: the words in the middle star, 'greeting' (the halls, os1822) or 'ziyara' (the tomb chamber, os0970): letters/screen-star.draw
export function screen(k = 1, say = 'greeting') {
  k *= 2.5;
  const W = Math.round(256 * k), H = Math.round(720 * k), P = tilePainter({ W, H, w: 0.62, h: 1.75, seed: 66 }), { g } = P, out = (e) => { const L = []; const n = 14, hw = 0.31 - e, top = 1.75 - e * 1.3; L.push([0.31 - hw, e]); for (let i = 0; i <= n; i++) { const t = i / n; L.push([0.31 - hw * Math.pow(1 - t, 0.62), 1.28 + (top - 1.28) * t]); } for (let i = n - 1; i >= 0; i--) { const t = i / n; L.push([0.31 + hw * Math.pow(1 - t, 0.62), 1.28 + (top - 1.28) * t]); } L.push([0.31 + hw, e]); return L; };
  g.clearRect(0, 0, W, H); P.fill(P.rect(0, 0, 0.62, 1.75), '#cf9e58', out(0.004)); arab(P, P.rect(0, 0, 0.62, 1.75), { ground: '#253a7c', line: '#c9d6ec', cols: ['#e9eef6', '#c9a04a', '#7f9cd0'], rep: 0.2, weight: 0.8, pts: out(0.045), grid: false }); for (let y = 0.2; y < 1.5; y += 0.21) for (const x of [0.17, 0.31, 0.45]) shamsa(P, x, y + (x === 0.31 ? 0.1 : 0), 0.045, 0.055, { ground: '#e4eaf4', edge: '#253a7c', n: 6, rep: 0.08, w: 0.006 }); starWords(g, W / 0.62, H, say); return tex(P.cv, false);
}
// a white ten-pointed star, its heights drawn out 1.65 times, in a dark edge and the yellow strap of the tile; the words in black
function starWords(g, u, H, say) {
  const cx = 0.31 * u, cy = H - 0.99 * u, s = 0.2179 / 1000 * u, T = nameLines(STAR), l = T.LINES[say], star = (e, col) => { g.beginPath(); for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10 + Math.PI / 2, r = (i % 2 ? 275.3 : 200) + e; g.lineTo(cx + Math.cos(a) * r * s, cy - Math.sin(a) * r * 1.65 * s); } g.closePath(); g.fillStyle = col; g.fill(); };
  star(47, '#c9a04a'); star(20, '#1c2350'); star(0, say === 'ziyara' ? '#e8e4d6' : '#efe3ca'); draw(g, T, say, cx - 333.3 * s, cy - 500 * s, 666.7 * s, 1000 * s, { ink: '#1a141e' }); void l;
}
export function books(k = 1) { const W = Math.round(256 * k), H = W / 2, [c, g] = canvas(W, H), R = rng(83); g.fillStyle = '#2a1a10'; g.fillRect(0, 0, W, H); for (let s = 0; s < 3; s++) { const x0 = W * (0.04 + s * 0.325), w = W * 0.27; for (let i = 0; i < 6; i++) { g.fillStyle = ['#7c8f62', '#c9c2a4', '#8d7a52'][i % 3]; const h = H * 0.13; g.fillRect(x0 + R() * 4, H - (i + 1) * h, w, h - 2); g.fillStyle = '#efe8d2'; g.fillRect(x0 + 4, H - (i + 1) * h + h * 0.3, w * 0.9, 1.5); } } return tex(c); }

// coloured fanlight over a door or window (int2015-2): frosted panes, blue, green and amber in the arcs; u, v 0..1 over the arch's box
// The head of the hall's great doors (dh-hall-doors, int2015-2): a brown frame, a band of frosted panes that follows the arch, a second frame, and in it a net of slanting bars that meet at the tip: at the top a green pane, two pale pink
// ones, then pink, blue, pink, and at the foot two green ones between two white. Rolled glass, each pane a little uneven. One head, 0..1 by 0..1.
export function fanlight(k = 1) {
  const W = Math.round(512 * k), H = Math.round(360 * k), [c, g] = canvas(W, H), R = rng(92), X = (x) => W / 2 + x * W / 2, Y = (y) => H - y * H, BR = '#4a2a22', P = { g: '#a9bf83', r: '#dcc3b4', b: '#6f97cf', w: '#dfe2e0' }, tip = (hw, h, n = 24) => { const L = []; for (let i = 0; i <= n; i++) { const y = h * i / n; L.push([hw * Math.pow(1 - Math.pow(i / n, 1.9), 0.62), y]); } return [...L.map(([x, y]) => [-x, y]), ...L.reverse()]; }, path = (L) => { g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.closePath(); };
  g.fillStyle = P.w; g.fillRect(0, 0, W, H); const speck = (n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = R() < 0.5 ? `rgba(255,255,255,${a})` : `rgba(70,80,90,${a * 0.6})`; const r = (1 + R() * 3) * k; g.fillRect(R() * W, R() * H, r, r); } }; { const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, 'rgba(255,240,226,0.5)'); q.addColorStop(1, 'rgba(210,222,232,0.3)'); g.fillStyle = q; g.fillRect(0, 0, W, H); }
  const ih = 0.76, iw = 0.76, q = 0.5, cell = (cx, cy, col) => { g.fillStyle = P[col]; g.beginPath(); for (const [a, b] of [[-q / 2, 0], [0, q / 2], [q / 2, 0], [0, -q / 2]]) g.lineTo(X((cx + a) * iw), Y((cy + b) * ih)); g.closePath(); g.fill(); };
  g.save(); path(tip(iw, ih)); g.clip(); g.fillStyle = P.w; g.fillRect(0, 0, W, H); for (const [x, y, col] of [[0, 0.75, 'g'], [-0.25, 0.5, 'r'], [0.25, 0.5, 'r'], [-0.5, 0.25, 'r'], [0, 0.25, 'b'], [0.5, 0.25, 'r'], [-0.25, 0, 'g'], [0.25, 0, 'g'], [-0.75, 0, 'w'], [0.75, 0, 'w'], [-0.5, 0.75, 'w'], [0.5, 0.75, 'w'], [-0.75, 0.5, 'w'], [0.75, 0.5, 'w']]) cell(x, y, col); speck(Math.round(1500 * k), 0.1);
  g.strokeStyle = BR; g.lineWidth = 6 * k; for (let n = -2; n <= 2; n++) for (const s of [-1, 1]) { const x0 = n * q; g.beginPath(); g.moveTo(X(x0 * iw), Y(0)); g.quadraticCurveTo(X((x0 + s * 0.42) * iw), Y(0.5 * ih), X((x0 + s) * iw), Y(ih)); g.stroke(); } g.restore();
  speck(Math.round(500 * k), 0.07); g.strokeStyle = BR; g.lineJoin = 'miter'; g.lineWidth = 17 * k; path(tip(iw, ih)); g.stroke(); g.lineWidth = 9 * k; for (const [a, b] of [[0, 1], [-0.72, 0.62], [0.72, 0.62]]) { g.beginPath(); g.moveTo(X(a * 0.8), Y(b * 0.8)); g.lineTo(X(a * 1.2), Y(b * 1.16)); g.stroke(); } g.fillStyle = BR; g.fillRect(0, H - 9 * k, W, 9 * k); return tex(c, false);
}
export function panes(k = 1) { const S = Math.round(128 * k), [c, g] = canvas(S, S); g.fillStyle = '#eef3f3'; g.fillRect(0, 0, S, S); const R = rng(91); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(150,170,178,${0.05 + R() * 0.1})`; g.beginPath(); g.arc(R() * S, R() * S, 1 + R() * 3, 0, 7); g.fill(); } g.fillStyle = '#4a2a1a'; g.fillRect(0, 0, S, S * 0.06); g.fillRect(0, 0, S * 0.06, S); return tex(c); }
export function lattice(k = 1) { void k; const P = tilePainter({ W: 256, H: 256, w: 1.2, h: 1.2, seed: 69 }); girih(P, P.rect(0, 0, 1.2, 1.2), { ground: '#bfe0ff', line: '#2a4a5c', star: '#e4f2ff', rep: 0.24, w: 0.02 }); return P.texture(true); }
