// The smaller painted sheets: the inscription bands (confirmed texts only, NOTES.md#inscriptions), the
// minaret's lozenge tile, the tiles inside the iwan and the porch, plain brick.
import { CanvasTexture, LinearMipmapLinearFilter, RepeatWrapping, SRGBColorSpace } from 'three';
import { tilePainter } from '../../lib/shrine/tiles.js';
import { arab, girih, shamsa, shamsaPts } from '../../lib/shrine/ornament.js';
import { rng } from '../../tex.js';
import { COL, starLattice } from './sheet-front.js';
import { khatai } from './khatai.js';
import { GLYPHS, TEXTS } from './letters/paths.js';

export const tex = (cv, rep = true) => { const t = new CanvasTexture(cv); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; if (rep) t.wrapS = t.wrapT = RepeatWrapping; return t; };
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

const PATHS = new Map();
const glyph = (k, set) => { if (!PATHS.has(k)) PATHS.set(k, new Path2D((set || GLYPHS)[k])); return PATHS.get(k); };   // a glyph's number means the same outline in every letters file
// one shaped line of a text in the box x0..x1 (px), its base line at y, em height `em` px, stretched `tall` upward
export function line(g, row, x0, x1, y, em, col, tall = 1.5, bold = 0, set = null) {   // set: the outlines, if not those of paths.js
  const sx = (x1 - x0) / row.w, sy = em / 1000 * tall; g.save(); g.fillStyle = col; g.transform(sx, 0, 0, sy, x0, y);
  for (let i = 0; i < row.g.length; i += 3) { g.save(); g.translate(row.g[i + 1], row.g[i + 2]); g.fill(glyph(row.g[i], set)); if (bold) { g.strokeStyle = col; g.lineWidth = bold; g.lineJoin = 'round'; g.stroke(glyph(row.g[i], set)); } g.restore(); } g.restore();
}
// The front's band: the long middle panel (the Verse of Light) and the two side panels with pointed ends; and the
// minarets' band (sura al-Zalzala). uv rows: [v0, v1] of each in the sheet.
export const BANDS = { nur: [0.75, 1], fil: [0.5, 0.75], fajr: [0.25, 0.5], zalzala: [0, 0.25] };
export function bandSheet(k = 1) {
  const W = Math.round(4096 * k), h = Math.round(256 * k), [c, g] = canvas(W, h * 4), navy = '#232a5e', ink = '#f1eee4';
  const ground = (y, gr, m = 0.5) => { const P = tilePainter({ W, H: h, w: W / h, h: 1, seed: 5 }); if (m === 0.5) khatai(P, P.rect(0, 0, W / h, 1), { ground: gr, stem: '#7d7f94', leaves: ['#6f7fae', '#8d875f'], flowers: [['#6f7fae', '#b8923e', '#8a3f4a'], ['#a8965f', '#6f7fae', '#8a3f4a']], rad: [0.1, 0.3], f: 0.05, w: 0.018, gap: 0.16, grid: false, seed: 5, sym: 'x' }); else arab(P, P.rect(0, 0, W / h, 1), { ground: gr, line: m === 0.5 ? '#39458a' : '#cfe3dc', cols: ['#4a62a6', '#d8a640', '#4a62a6'], rep: m, weight: 0.8, grid: false }); g.drawImage(P.cv, 0, y); };
  const rows = (t, y, x0, x1, em, tall) => { const [a, b] = TEXTS[t]; line(g, a, x0, x1, y + h * 0.86, em * h * 1.4, ink, tall, 20); line(g, b, x0, x1, y + h * 0.52, em * h * 1.4, ink, tall, 20); };
  const frame = (y, col) => { g.strokeStyle = col; g.lineWidth = h * 0.09; g.strokeRect(0, y + h * 0.045, W, h * 0.91); g.strokeStyle = ink; g.lineWidth = Math.max(1, h * 0.012); g.strokeRect(h * 0.1, y + h * 0.1, W - h * 0.2, h * 0.8); };
  ground(0, navy); rows('nur', 0, h * 0.18, W - h * 0.18, 0.3, 1.05); frame(0, COL.turqD);
  for (const [t, i] of [['fil', 1], ['fajr', 2]]) { const y = i * h, e = W * 0.07;   // side panels: W px for 4.9 m, so letters are drawn wider and squeezed by the uv
    ground(y, COL.turqD, 0.8); const pts = [[e, 0.5], [e * 1.9, 0.1], [W - e * 1.9, 0.1], [W - e, 0.5], [W - e * 1.9, 0.9], [e * 1.9, 0.9]];
    g.fillStyle = navy; g.beginPath(); pts.forEach(([x, v], j) => (j ? g.lineTo(x, y + v * h) : g.moveTo(x, y + v * h))); g.closePath(); g.fill(); g.strokeStyle = COL.rust; g.lineWidth = 3; g.stroke(); rows(t, y, e * 1.75, W - e * 1.75, 0.3, 1.1); frame(y, '#9a9a94'); }
  { const y = 3 * h; ground(y, navy); rows('zalzala', y, 6, W - 6, 0.3, 1.2); g.fillStyle = ink; g.fillRect(0, y + 1, W, h * 0.02); g.fillRect(0, y + h * 0.97, W, h * 0.02); }
  return tex(c, true);
}
// the lower band of the minarets: sura al-Qadr (97) in two rows parted by a white line, thick interlaced letters (photo bl18)
export function qadrSheet(k = 1) {
  const W = Math.round(3072 * k), h = Math.round(288 * k), [c, g] = canvas(W, h), P = tilePainter({ W, H: h, w: W / h, h: 1, seed: 6 }); arab(P, P.rect(0, 0, W / h, 1), { ground: '#20264f', line: '#2f8f98', cols: ['#4a62a6', '#2f8f98', '#4a62a6'], rep: 0.36, weight: 0.8, grid: false }); g.drawImage(P.cv, 0, 0); const r = TEXTS.qadr[0], ink = '#f1eee4';
  for (const y of [0.36, 0.83]) line(g, r, 4, W - 4, h * y, h * 0.4, ink, 1.0, 22); g.fillStyle = ink; for (const y of [0, 0.48, 0.975]) g.fillRect(0, h * y, W, h * 0.022); return tex(c, true);
}
// the greeting that stands in red letters on the roof, cut out: «السّلام علیک یا سیّد علاءالدّین حسین ابن موسی الکاظم»
// each word in the place it has on photo c2015-minaret (units of that photo's own pixels, x from 40, y from 940), the font's letters
// except for the two long drawn strokes, «سـ» in «سیّد» and «حسـ» in «حسین», which are drawn here after the photo
const WORDS = [[0, 1487, 1626, 0.09], [1, 1290, 1480, 0.1], [2, 1247, 1296, 0.115], [3, 1003, 1066, 0.115], [4, 748, 1000, 0.105], [5, 492, 602, 0.115], [6, 377, 482, 0.105], [7, 241, 366, 0.105], [8, 52, 230, 0.105]], BASE = 1094;
export const GREET = { w: 1600, h: 270 };
const SWEEPS = [[[1270, 988], [1262, 1012], [1236, 1050], [1186, 1074], [1130, 1084], [1064, 1086], [1062, 1073], [1120, 1066], [1170, 1052], [1212, 1028], [1240, 1004]],
  [[762, 966], [782, 972], [808, 962], [806, 976], [786, 992], [758, 1022], [716, 1050], [660, 1064], [598, 1064], [600, 1050], [650, 1046], [692, 1032], [728, 1006], [752, 986], [776, 978], [764, 976]]];
export function greeting(k = 1, halo = false) {
  const W = Math.round((halo ? 1024 : 2048) * k), z = W / GREET.w, [c, g] = canvas(W, Math.round(GREET.h * z)), bold = halo ? 90 : 12; if (halo) { g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.filter = `blur(${Math.round(7 * k)}px)`; }
  for (const [i, a, b, em] of WORDS) line(g, TEXTS.salamw[i], (a - 40) * z, (b - 40) * z, (BASE - 940) * z, em * 1000 * z, '#fff', 1, bold);
  g.fillStyle = g.strokeStyle = '#fff'; g.lineJoin = 'round'; g.lineWidth = halo ? 8 * z : 1.5 * z; for (const L of SWEEPS) { const q = L.map(([x, y]) => [(x - 40) * z, (y - 940) * z]), n = q.length; g.beginPath(); g.moveTo((q[n - 1][0] + q[0][0]) / 2, (q[n - 1][1] + q[0][1]) / 2); q.forEach((v, i) => { const u = q[(i + 1) % n]; g.quadraticCurveTo(v[0], v[1], (v[0] + u[0]) / 2, (v[1] + u[1]) / 2); }); g.fill(); g.stroke(); }
  return tex(c, false);
}

// one repeat of the minaret shaft (photo c2015-minaret): a yellow lobed lozenge, a navy one half a step off, on turquoise
export const SHAFT = { w: 0.575, h: 0.545 };
export function shaftSheet(px = 256) {
  const { w, h } = SHAFT, P = tilePainter({ W: px, H: px, w, h, seed: 3 }), r = P.rect(0, 0, w, h);
  arab(P, r, { ground: '#3d9ba8', line: '#1f3a5c', cols: ['#1f3a5c', '#8a4a34', '#efe9da'], rep: w / 2, weight: 0.8, grid: false });
  const loz = (x, y, c1, edge, c2) => { shamsa(P, x, y, 0.135, 0.17, { ground: c1, line: c2, cols: ['#efe9da', c2], edge, n: 4, w: 0.016, rep: 0.13 }); P.g.fillStyle = '#efe9da'; P.g.strokeStyle = c2; P.g.lineWidth = 2; P.g.beginPath(); P.g.arc(P.X(x), P.Y(y), P.X(0.03), 0, 7); P.g.fill(); P.g.stroke(); };
  loz(w / 2, h / 2, '#e3a93a', '#3a2430', '#6a3a24'); for (const x of [0, w]) for (const y of [0, h]) loz(x, y, '#28346e', '#efe9da', '#8fc0d8');
  return P.texture(true);
}
// inside tiles, tiling squares: 'porch' (navy stars and white lines, photo c2017-1), 'deep' (dark blue arabesque of the
// side iwans), 'vault' (turquoise and navy flowers round a yellow sun), 'girih' (the drum's yellow lattice)
export function insideSheet(kind, px = 512) {
  const P = tilePainter({ W: px, H: px, w: 1.2, h: 1.2, seed: 21 }), r = P.rect(0, 0, 1.2, 1.2);
  if (kind === 'porch') { girih(P, r, { ground: '#4b506a', line: '#7d8088', star: '#a3a89c', rep: 0.12, w: 0.012 }); P.tileGrid(r, 0.2); }
  // the great iwan's walls: a fine net in white on silver grey, small dark stars and turquoise hearts (c2017-1, mh-04, bl09)
  if (kind === 'silver') { girih(P, r, { ground: '#8b91a0', line: '#e9e6da', star: '#46567e', rep: 0.15, w: 0.02 }); P.tileGrid(r, 0.2); }
  if (kind === 'deep') arab(P, r, { ground: '#1f3a5a', line: '#c9b98a', line2: '#3d7f94', cols: ['#d8a640', '#efe9da', '#9c4a3a'], rep: 0.6 });
  if (kind === 'vault') { arab(P, r, { ground: '#2a7a96', line: '#1d2c5c', cols: ['#efe9da', '#e0b24a', '#9c4a5a'], rep: 0.6 }); shamsa(P, 0.6, 0.6, 0.27, 0.27, { ground: '#d8b04a', line: '#34305e', cols: ['#34305e'], edge: '#efe9da', n: 12, rep: 0.3 }); shamsa(P, 0.6, 0.6, 0.13, 0.13, { ground: '#34305e', edge: '#efe9da', n: 12, rep: 0.2 }); }
  if (kind === 'drumlet') arab(P, r, { ground: '#c9c4a6', line: '#27378c', line2: '#5f8f78', cols: ['#2f7f94', '#8d4a5c', '#d8a640'], rep: 0.6 });
  if (kind === 'girih') starLattice(P, r, { ground: '#d8c9a2', line: '#93855c', star: '#c4a565', rep: 0.3, w: 0.016 });
  return P.texture(true);
}
export function brickSheet(px = 512) { const P = tilePainter({ W: px, H: px, w: 1.0, h: 1.04, seed: 7 }); const { g } = P, R = rng(43), c = px / 16, l = px / 4, j = Math.max(1, px / 200);   // bricks 25 cm long in courses of 6.5 cm, each course half a brick on (ap-mosque-1)
  g.fillStyle = '#a58c62'; g.fillRect(0, 0, px, px); for (let i = 0; i < 16; i++) for (let q = 0; q < 4; q++) { const v = 0.87 + R() * 0.2, w = R() * 10, x = q * l + (i % 2 ? l / 2 : 0); g.fillStyle = `rgb(${205 * v | 0},${(181 - w * 0.4) * v | 0},${(133 - w) * v | 0})`; for (const X of [x, x - px]) { g.fillRect(X + j / 2, i * c + j / 2, l - j, c - j); g.save(); g.fillStyle = 'rgba(255,240,205,0.16)'; g.fillRect(X + j / 2, i * c + j / 2, l - j, j); g.restore(); } for (let n = 0; n < 5; n++) { g.fillStyle = `rgba(${R() < 0.6 ? '96,70,40' : '240,222,180'},${0.08 + R() * 0.14})`; g.fillRect((x + R() * l * 0.8) % px, i * c + j + R() * (c - 3 * j), 2 + R() * 9, 1 + R() * 2); } } return P.texture(true); }
// a moulding's brick on end: pieces 6.5 cm along (v), the full strip wide (u), a thread of blue glaze in every joint (bl09, bl14)
export function moldSheet() { const [c, g] = canvas(64, 512), R = rng(13); for (let i = 0; i < 16; i++) { const v = 0.86 + R() * 0.22; g.fillStyle = `rgb(${205 * v | 0},${178 * v | 0},${126 * v | 0})`; g.fillRect(0, i * 32, 64, 32); g.fillStyle = 'rgba(86,62,34,0.75)'; g.fillRect(0, i * 32, 64, 5); g.fillStyle = '#5f9aa6'; g.fillRect(0, i * 32 + 1, 64, 3); for (let n = 0; n < 14; n++) { g.fillStyle = `rgba(${R() < 0.6 ? '96,70,40' : '244,228,190'},0.14)`; g.fillRect(R() * 60, i * 32 + 6 + R() * 22, 2 + R() * 8, 1 + R() * 2); } } return tex(c); }
void shamsaPts;
// the gold doors (ts03, bl19): one leaf, pale blue and gold with three medallions; the tympanum; the pierced window
export function doorSheet(kind) {
  if (kind === 'leaf') { const P = tilePainter({ W: 360, H: 1008, w: 0.99, h: 2.77, seed: 31 }), r = P.rect(0, 0, 0.99, 2.77); P.fill(r, '#c08d34'); arab(P, P.rect(0.05, 0.05, 0.94, 2.72), { ground: '#5f7fb8', line: '#e6cf92', cols: ['#e6cf92', '#efe9da', '#24407c'], rep: 0.2, grid: false }); arab(P, P.rect(0.15, 0.15, 0.84, 2.62), { ground: '#c99a42', line: '#f1dca0', cols: ['#f1dca0', '#7f9ccc', '#f1dca0'], rep: 0.3, grid: false });
    for (const [y, ry] of [[2.12, 0.34], [1.3, 0.3], [0.58, 0.34]]) { shamsa(P, 0.495, y, 0.27, ry, { ground: '#a9c0e0', line: '#c99a42', cols: ['#efe9da', '#24407c'], edge: '#8a5f1e', n: 4, rep: 0.26, w: 0.02 }); shamsa(P, 0.495, y, 0.1, 0.15, { ground: '#3f64ac', edge: '#e6cf92', n: 6, rep: 0.2, w: 0.012 }); } P.outline([[0.15, 0.15], [0.84, 0.15], [0.84, 2.62], [0.15, 2.62]], '#7c5418', 0.02); return P.texture(); }
  if (kind === 'top') { const P = tilePainter({ W: 640, H: 300, w: 2.16, h: 1, seed: 32 }); arab(P, P.rect(0, 0, 2.16, 1), { ground: '#2c46a0', line: '#dfe6f4', cols: ['#dfe6f4', '#d8b45a', '#6f92d0'], rep: 0.46, grid: false }); shamsa(P, 1.08, 0.52, 0.2, 0.3, { ground: '#58a47c', line: '#e6cf92', edge: '#e6cf92', n: 4, rep: 0.3, w: 0.02 }); return P.texture(); }
  const P = tilePainter({ W: 256, H: 256, w: 1.2, h: 1.2, seed: 33 }); girih(P, P.rect(0, 0, 1.2, 1.2), { ground: '#141a22', line: '#cfcab8', star: null, rep: 0.2, w: 0.045 }); return P.texture(true);
}
// the white, navy and yellow check band under the balconies; the drum: twelve small arched panels of flowers under a yellow band
export function smallSheet(kind) {
  if (kind === 'check') { const [c, g] = canvas(128, 64); g.fillStyle = '#ece6d2'; g.fillRect(0, 0, 128, 64); for (let i = 0; i < 2; i++) for (const [r, col] of [[3, '#26264c'], [1.6, '#d8a640']]) for (let y = -3; y <= 3; y++) { const w = Math.max(0, r - Math.abs(y)); if (w > 0) { g.fillStyle = col; g.fillRect(32 + i * 64 - w * 8, 32 + y * 8 - 4, w * 16, 8); } } g.fillStyle = '#2f8a90'; g.fillRect(0, 0, 128, 5); g.fillRect(0, 59, 128, 5); return tex(c); }
  const W = 4.8, H = 2.38, P = tilePainter({ W: 1024, H: 508, w: W, h: H, seed: 35 }); arab(P, P.rect(0, 0, W, H), { ground: '#d2c07e', line: '#8c8a56', cols: ['#c06a7a', '#efe9da', '#6f8f5c'], rep: 0.48, weight: 0.8 });
  for (let i = 0; i < 6; i++) { const x = (i + 0.5) * W / 6, pts = [[x - 0.3, 0.12], [x - 0.3, 0.9], [x - 0.2, 1.12], [x, 1.32], [x + 0.2, 1.12], [x + 0.3, 0.9], [x + 0.3, 0.12]]; arab(P, P.rect(x - 0.4, 0, x + 0.4, 1.4), { ground: '#a8c4cc', line: '#efe9da', line2: '#4a7a9a', cols: ['#c06a7a', '#efe9da', '#d8a640'], rep: 0.3, pts, grid: false }); P.outline(pts, '#efe9da', 0.035); }
  P.fill(P.rect(0, 1.42, W, 1.47), '#8a5f2a'); P.fill(P.rect(0, 2.05, W, 2.1), '#8a5f2a'); return P.texture(true);
}
// the mosque's orange wooden screens of rosettes, the crosses of the metal fence (cut out)
export function woodSheet(kind) {
  const [c, g] = canvas(256, 256);
  if (kind === 'screen') { g.fillStyle = '#4a2408'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#d0822c'; g.lineWidth = 6; for (const [x, y] of [[64, 64], [192, 64], [64, 192], [192, 192]]) { for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.ellipse(x + Math.cos(a) * 34, y + Math.sin(a) * 34, 22, 9, a, 0, 7); g.stroke(); } g.beginPath(); g.arc(x, y, 10, 0, 7); g.fillStyle = '#d0822c'; g.fill(); g.strokeRect(x - 62, y - 62, 124, 124); } return tex(c); }
  if (kind === 'fence') { g.fillStyle = '#b8b194'; g.fillRect(0, 0, 256, 256); g.globalCompositeOperation = 'destination-out'; const s = 256 / 4, q = s / 3; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = (i + 0.5) * s + (j % 2 ? s / 2 : 0), y = (j + 0.5) * s; for (const X of [x, x - 256]) { g.fillRect(X - q / 2, y - q * 1.32, q, q * 2.64); g.fillRect(X - q * 1.32, y - q / 2, q * 2.64, q); } } const t = tex(c); t.repeat.set(1.25, 1.25); return t; }
  return tex(c);
}
