// The smaller painted sheets: the inscription bands (confirmed texts only, NOTES.md#inscriptions), the dome's glazed
// brick in its rows of lozenges, the minaret's lozenge tile, the tiles inside the iwan and the porch, plain brick.
import { CanvasTexture, LinearMipmapLinearFilter, RepeatWrapping, SRGBColorSpace } from 'three';
import { tilePainter } from '../../lib/shrine/tiles.js';
import { arab, girih, shamsa, shamsaPts } from '../../lib/shrine/ornament.js';
import { rng } from '../../tex.js';
import { COL, starLattice } from './sheet-front.js';
import { GLYPHS, TEXTS } from './letters/paths.js';

export const tex = (cv, rep = true) => { const t = new CanvasTexture(cv); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; if (rep) t.wrapS = t.wrapT = RepeatWrapping; return t; };
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

const PATHS = new Map();
const glyph = (k) => { if (!PATHS.has(k)) PATHS.set(k, new Path2D(GLYPHS[k])); return PATHS.get(k); };
// one shaped line of a text in the box x0..x1 (px), its base line at y, em height `em` px, stretched `tall` upward
export function line(g, row, x0, x1, y, em, col, tall = 1.5, bold = 0) {
  const sx = (x1 - x0) / row.w, sy = em / 1000 * tall; g.save(); g.fillStyle = col; g.transform(sx, 0, 0, sy, x0, y);
  for (let i = 0; i < row.g.length; i += 3) { g.save(); g.translate(row.g[i + 1], row.g[i + 2]); g.fill(glyph(row.g[i])); if (bold) { g.strokeStyle = col; g.lineWidth = bold; g.lineJoin = 'round'; g.stroke(glyph(row.g[i])); } g.restore(); } g.restore();
}
// The front's band: the long middle panel (the Verse of Light) and the two side panels with pointed ends; and the
// minarets' band (sura al-Zalzala). uv rows: [v0, v1] of each in the sheet.
export const BANDS = { nur: [0.75, 1], fil: [0.5, 0.75], fajr: [0.25, 0.5], zalzala: [0, 0.25] };
export function bandSheet(k = 1) {
  const W = Math.round(4096 * k), h = Math.round(256 * k), [c, g] = canvas(W, h * 4), navy = '#232a5e', ink = '#f1eee4';
  const ground = (y, gr, m = 0.5) => { const P = tilePainter({ W, H: h, w: W / h, h: 1, seed: 5 }); arab(P, P.rect(0, 0, W / h, 1), { ground: gr, line: m === 0.5 ? '#39458a' : '#cfe3dc', cols: ['#4a62a6', '#d8a640', '#4a62a6'], rep: m, weight: 0.8, grid: false }); g.drawImage(P.cv, 0, y); };
  const rows = (t, y, x0, x1, em, tall) => { const [a, b] = TEXTS[t]; line(g, a, x0, x1, y + h * 0.82, em * h, ink, tall); line(g, b, x0, x1, y + h * 0.47, em * h, ink, tall); };
  const frame = (y, col) => { g.strokeStyle = col; g.lineWidth = h * 0.09; g.strokeRect(0, y + h * 0.045, W, h * 0.91); g.strokeStyle = ink; g.lineWidth = Math.max(1, h * 0.012); g.strokeRect(h * 0.1, y + h * 0.1, W - h * 0.2, h * 0.8); };
  ground(0, navy); rows('nur', 0, h * 0.18, W - h * 0.18, 0.3, 1.05); frame(0, COL.turqD);
  for (const [t, i] of [['fil', 1], ['fajr', 2]]) { const y = i * h, e = W * 0.07;   // side panels: W px for 4.9 m, so letters are drawn wider and squeezed by the uv
    ground(y, COL.turqD, 0.8); const pts = [[e, 0.5], [e * 1.9, 0.1], [W - e * 1.9, 0.1], [W - e, 0.5], [W - e * 1.9, 0.9], [e * 1.9, 0.9]];
    g.fillStyle = navy; g.beginPath(); pts.forEach(([x, v], j) => (j ? g.lineTo(x, y + v * h) : g.moveTo(x, y + v * h))); g.closePath(); g.fill(); g.strokeStyle = COL.rust; g.lineWidth = 3; g.stroke(); rows(t, y, e * 1.75, W - e * 1.75, 0.3, 1.1); frame(y, '#9a9a94'); }
  { const y = 3 * h; ground(y, navy); rows('zalzala', y, 6, W - 6, 0.3, 1.2); g.fillStyle = ink; g.fillRect(0, y + 1, W, h * 0.02); g.fillRect(0, y + h * 0.97, W, h * 0.02); }
  return tex(c, true);
}
// the greeting that stands in red letters on the roof, cut out: «السّلام علیک یا سیّد علاءالدّین حسین ابن موسی الکاظم»
export function greeting(k = 1, halo = false) { const [c, g] = canvas(Math.round((halo ? 1024 : 2048) * k), Math.round((halo ? 128 : 256) * k)); const r = TEXTS.salam[0]; if (halo) { g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.filter = `blur(${Math.round(7 * k)}px)`; line(g, r, 24, c.width - 24, c.height * 0.66, (c.width - 48) / r.w * 1000, '#fff', 1.15, 130); return tex(c, false); } line(g, r, 6, c.width - 6, c.height * 0.66, c.width / r.w * 1000, '#fff', 1.15, 34); return tex(c, false); }

// The dome (photos c2015-dome, c2017-4): glazed bricks in courses; 48 small lozenges round, in threes to a big one;
// the big ones run in rows of white, turquoise and orange; a brown zigzag band and check lines at the foot, a star at
// the top. One map pixel here is one brick; v runs with the length of the curve from the neck to the point.
export function domeSheet(k = 1) {
  const N = 48, bw = 10, W = N * bw, H = 252, T = { t: [92, 164, 164], o: [217, 165, 78], w: [243, 239, 226], n: [52, 50, 88], b: [176, 126, 74] };
  const [c, g] = canvas(W, H), im = g.createImageData(W, H), R = rng(9), body0 = 31, per = 9.6, rows = Math.floor((H - body0 - 20) / per);
  const at = (x, y) => {   // brick x round, course y up
    if (y < 3) return y === 1 ? (Math.floor(x / 2) % 2 ? T.w : T.n) : T.t;
    if (y < 5) return T.n;
    if (y < 25) {          // the brown band: a zigzag of white, dark and turquoise lines round lozenges
      if (y < 7 || y > 23) return Math.floor(x / 3 + (y > 23 ? 0.5 : 0)) % 2 ? T.w : T.n;
      const q = ((x % 20) + 20) % 20, d = Math.abs(q - 10) / 10 * 8.5, v = Math.abs(y - 15), z = v - (8.5 - d); if (Math.abs(z) < 0.8) return T.w; if (Math.abs(z) < 1.6) return T.n; if (z < -4.4) return v < 1.2 && q > 7 && q < 13 ? T.t : T.o; if (z < 0) return T.b; return z > 4 ? T.t : T.b; }
    if (y < 29) return y === 26 || y === 27 ? (Math.floor(x / 3) % 2 ? T.w : T.n) : T.t;
    const top = H - 1 - y; if (top < 34) { if (top > 31) return Math.floor(x / 3) % 2 ? T.w : T.n; if (top < 5) return T.t; const q = ((x % 30) + 30) % 30, w = Math.abs(q - 15); if (top < 21 && top > 7) return w < 1.4 + (21 - top) * 0.36 && w < 7 ? T.w : (w > 13.4 ? T.o : T.t); return Math.abs(((top - 21) * 1.4 + w) % 7) < 1.6 ? T.o : T.t; }
    const u = x / bw, v = (y - body0) / per, a = u + v, b = v - u, ia = Math.floor(a), ib = Math.floor(b), fa = a - ia, fb = b - ib, m = Math.max(Math.abs(fa - 0.5), Math.abs(fb - 0.5));
    const A = Math.floor(ia / 3), B = Math.floor(ib / 3), Q = ((A + B) % 3 + 3) % 3, edge = m > 0.435, la = ((ia % 3) + 3) % 3, lb = ((ib % 3) + 3) % 3;
    // dark lines part the big lozenges only; inside one the small ones stand on its own colour (c2015-dome, bl07)
    if (edge) { if ((la === 0 && fa < 0.1) || (la === 2 && fa > 0.9) || (lb === 0 && fb < 0.1) || (lb === 2 && fb > 0.9)) return T.n; return Q === 0 ? T.t : Q === 1 ? T.o : T.t; }
    if (Q === 0) { const odd = (la + lb) % 2; return odd ? (m < 0.11 ? T.n : T.w) : (m < 0.1 ? T.t : T.w); }
    const f = Q === 1 ? T.o : T.t, o = Q === 1 ? T.t : T.o; if ((la + lb) % 2 && la !== 1) return m < 0.1 ? T.n : m < 0.3 ? T.w : f;
    return m < 0.1 ? o : m < 0.3 ? T.w : f; };
  void rows;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = at(x + 0.5, y), i = ((H - 1 - y) * W + x) * 4, v = 0.9 + R() * 0.16; im.data[i] = p[0] * v; im.data[i + 1] = p[1] * v; im.data[i + 2] = p[2] * v; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0);
  const s = k < 1 ? 5 : 8, [C, G] = canvas(W * s, H * s); G.imageSmoothingEnabled = false; G.drawImage(c, 0, 0, W * s, H * s);
  const [J, j] = canvas(4 * s, 2 * s); j.fillStyle = 'rgba(40,34,40,0.42)'; j.fillRect(0, 0, 4 * s, 1); j.fillRect(0, s, 4 * s, 1); for (let i = 0; i < 4; i += 2) { j.fillRect(i * s, 0, 1, s); j.fillRect((i + 1) * s, s, 1, s); } G.fillStyle = G.createPattern(J, 'repeat'); G.fillRect(0, 0, C.width, C.height);
  return tex(C);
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
  if (kind === 'deep') arab(P, r, { ground: '#1f3a5a', line: '#c9b98a', line2: '#3d7f94', cols: ['#d8a640', '#efe9da', '#9c4a3a'], rep: 0.6 });
  if (kind === 'vault') { arab(P, r, { ground: '#2a7a96', line: '#1d2c5c', cols: ['#efe9da', '#e0b24a', '#9c4a5a'], rep: 0.6 }); shamsa(P, 0.6, 0.6, 0.27, 0.27, { ground: '#d8b04a', line: '#34305e', cols: ['#34305e'], edge: '#efe9da', n: 12, rep: 0.3 }); shamsa(P, 0.6, 0.6, 0.13, 0.13, { ground: '#34305e', edge: '#efe9da', n: 12, rep: 0.2 }); }
  if (kind === 'drumlet') arab(P, r, { ground: '#c9c4a6', line: '#27378c', line2: '#5f8f78', cols: ['#2f7f94', '#8d4a5c', '#d8a640'], rep: 0.6 });
  if (kind === 'girih') starLattice(P, r, { ground: '#d8c9a2', line: '#93855c', star: '#c4a565', rep: 0.3, w: 0.016 });
  return P.texture(true);
}
export function brickSheet(px = 512) { const P = tilePainter({ W: px, H: px, w: 1.0, h: 1.04, seed: 7 }); P.brick(P.rect(0, 0, 1, 1.04), '#cbb383'); const { g } = P; g.fillStyle = 'rgba(90,64,34,0.5)'; for (let i = 0; i <= 16; i++) g.fillRect(0, i * px / 16, px, Math.max(1, px / 340)); return P.texture(true); }
// a moulding's brick on end: pieces 6.5 cm along (v), the full strip wide (u)
export function moldSheet() { const [c, g] = canvas(64, 512), R = rng(13); for (let i = 0; i < 16; i++) { const v = 0.86 + R() * 0.22; g.fillStyle = `rgb(${205 * v | 0},${178 * v | 0},${126 * v | 0})`; g.fillRect(0, i * 32, 64, 32); g.fillStyle = 'rgba(86,62,34,0.75)'; g.fillRect(0, i * 32, 64, 3); } return tex(c); }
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
// the mosque's orange wooden screens of rosettes, the crosses of the metal fence (cut out), the clock's face
export function woodSheet(kind) {
  const [c, g] = canvas(256, 256);
  if (kind === 'screen') { g.fillStyle = '#4a2408'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#d0822c'; g.lineWidth = 6; for (const [x, y] of [[64, 64], [192, 64], [64, 192], [192, 192]]) { for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.ellipse(x + Math.cos(a) * 34, y + Math.sin(a) * 34, 22, 9, a, 0, 7); g.stroke(); } g.beginPath(); g.arc(x, y, 10, 0, 7); g.fillStyle = '#d0822c'; g.fill(); g.strokeRect(x - 62, y - 62, 124, 124); } return tex(c); }
  if (kind === 'fence') { g.fillStyle = '#b8b194'; g.fillRect(0, 0, 256, 256); g.globalCompositeOperation = 'destination-out'; const s = 256 / 4, q = s / 3; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = (i + 0.5) * s + (j % 2 ? s / 2 : 0), y = (j + 0.5) * s; for (const X of [x, x - 256]) { g.fillRect(X - q / 2, y - q * 1.32, q, q * 2.64); g.fillRect(X - q * 1.32, y - q / 2, q * 2.64, q); } } const t = tex(c); t.repeat.set(1.25, 1.25); return t; }
  g.fillStyle = '#e9e6da'; g.fillRect(0, 0, 256, 256); g.translate(128, 128); g.fillStyle = g.strokeStyle = '#1c1c1e'; for (let i = 0; i < 60; i++) { g.save(); g.rotate(i / 60 * Math.PI * 2); const m = i % 5 === 0; g.fillRect(m ? -5 : -1, -112, m ? 10 : 2, m ? 26 : 9); g.restore(); } for (const [a, l, w] of [[0.9, 62, 11], [3.6, 96, 7]]) { g.save(); g.rotate(a); g.fillRect(-w / 2, -l, w, l + 14); g.restore(); } g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fill(); return tex(c, false);
}
// the muqarnas niches: navy and yellow panels by turns with a palmette, turquoise lips (the sheet's lower left corner)
export function cellSheet() {
  const P = tilePainter({ W: 512, H: 256, w: 2, h: 1, seed: 37 }); P.fill(P.rect(0, 0, 2, 1), '#3d9ba8');
  for (const [x, gr, ln, c] of [[0.5, '#232a5e', '#efe9da', '#d8a640'], [1.5, '#d8a640', '#232a5e', '#efe9da']]) { arab(P, P.rect(x - 0.44, 0.12, x + 0.44, 0.98), { ground: gr, line: ln, cols: [c, '#8d4a38'], rep: 0.5, weight: 1.2, grid: false }); shamsa(P, x, 0.5, 0.17, 0.24, { ground: c, line: gr, edge: ln, n: 4, rep: 0.4, w: 0.03 }); }
  return P.texture();
}
