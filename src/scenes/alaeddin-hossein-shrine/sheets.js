// The smaller painted sheets: the inscription bands (confirmed texts only, NOTES.md#inscriptions), the dome's glazed
// brick in its rows of lozenges, the minaret's lozenge tile, the tiles inside the iwan and the porch, plain brick.
import { CanvasTexture, LinearMipmapLinearFilter, RepeatWrapping, SRGBColorSpace } from 'three';
import { tilePainter } from '../../lib/shrine/tiles.js';
import { arab, girih, shamsa, shamsaPts } from '../../lib/shrine/ornament.js';
import { fbm, noise2, rng } from '../../tex.js';
import { dataTex, normalBytes } from '../../lib/shrine/textures.js';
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
  const rows = (t, y, x0, x1, em, tall) => { const [a, b] = TEXTS[t]; line(g, a, x0, x1, y + h * 0.84, em * h * 1.22, ink, tall, 14); line(g, b, x0, x1, y + h * 0.5, em * h * 1.22, ink, tall, 14); };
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
// the paving of the court and the square: slabs of every size in buff, pink, honey and grey, laid in broken courses and
// worn by feet (bl07, nd22): colour, roughness in the alpha, joints in the normal map
export function pavingSheet(px = 1024, metres = 9.6) {
  const R = rng(171), nA = noise2(172, 24), nB = noise2(173, 96), d = new Uint8Array(px * px * 4), h = new Float32Array(px * px), C = [[200, 172, 138], [194, 162, 130], [206, 182, 150], [190, 162, 134], [184, 166, 144], [198, 167, 142], [180, 152, 122]], rows = []; let y = 0;
  while (y < metres - 0.2) { let t = [0.4, 0.5, 0.6, 0.6, 0.8][Math.floor(R() * 5)]; if (metres - y - t < 0.35) t = metres - y; const cuts = [], o = R() * 1.2; let x = 0; while (x < metres - 0.3) { let w = 0.5 + R() * 0.9; if (metres - x - w < 0.45) w = metres - x; cuts.push([x, x + w, C[Math.floor(R() * C.length)], 0.92 + R() * 0.12, R() * 60, R() * 3]); x += w; } rows.push([y, y + t, o, cuts]); y += t; }
  for (let j = 0; j < px; j++) { const my = (j + 0.5) / px * metres, row = rows.find((r) => my < r[1]) || rows[rows.length - 1]; for (let i = 0; i < px; i++) { const mx = ((i + 0.5) / px * metres + row[2]) % metres, c = row[3].find((q) => mx < q[1]) || row[3][row[3].length - 1], jd = Math.min(mx - c[0], c[1] - mx, my - row[0], row[1] - my), u = i / px, v = j / px, cl = fbm(nA, u * 24 + c[4], v * 24, 3), fi = nB(u * 96, v * 96), vein = Math.pow(1 - Math.abs(Math.sin((mx * Math.cos(c[5]) + my * Math.sin(c[5])) * 5 + c[4] + cl * 6)), 14), wear = fbm(nA, u * 5, v * 5, 2), L = c[3] * (0.9 + cl * 0.2 - vein * 0.16 + (fi - 0.5) * 0.1 - Math.max(0, wear - 0.55) * 0.35), m = Math.min(1, Math.max(0, (jd * 100 - 0.35) / 0.8)), k = (j * px + i) * 4;
    for (let q = 0; q < 3; q++) d[k + q] = Math.min(255, c[2][q] * L * m + 128 * (1 - m)); d[k + 3] = (0.34 + (1 - m) * 0.4 + wear * 0.25) * 255; h[j * px + i] = m * 0.9 + (fi - 0.5) * 0.05; } }
  return { map: dataTex(d, px, px, true), normalMap: dataTex(normalBytes(h, px, px, 1.0), px), metres };
}
// the greeting that stands in red letters on the roof, cut out: «السّلام علیک یا سیّد علاءالدّین حسین ابن موسی الکاظم»
export function greeting(k = 1, halo = false) { const [c, g] = canvas(Math.round((halo ? 1024 : 2048) * k), Math.round((halo ? 128 : 256) * k)); const r = TEXTS.salam[0]; if (halo) { g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.filter = `blur(${Math.round(7 * k)}px)`; line(g, r, 24, c.width - 24, c.height * 0.66, (c.width - 48) / r.w * 1000, '#fff', 1.15, 130); return tex(c, false); } line(g, r, 6, c.width - 6, c.height * 0.66, c.width / r.w * 1000, '#fff', 1.15, 34); return tex(c, false); }

// The dome in glazed bricks, laid out tier by tier from photo c2015-dome (its camera solved for the heights; NOTES.md#dome):
// a brown band of hooked lozenges between check lines at the foot; a net of small lozenges, 84 round, in which fourteen
// white stepped medallions of nine stand 2 m up the curve and fourteen more, half a step on, at 5 m, with ochre and
// turquoise zigzags between; higher, where the dome narrows, 60 round with ten medallions at 8 m; a check line at 10.2 m, a
// row of lozenges, white kites under the tip. One map pixel is one brick; v runs with the curve from neck to point.
export const DOME_LEN = 15.05;
export function domeSheet(k = 1) {
  const W = 840, per = 0.05, H = Math.round(DOME_LEN / per), T = { t: [92, 162, 158], o: [218, 166, 82], w: [240, 236, 222], n: [48, 44, 74], b: [168, 122, 74], c: [205, 190, 160] };
  const [c, g] = canvas(W, H), im = g.createImageData(W, H), R = rng(9);
  // a lozenge net `n` round, half-rows 5 courses high; medallions on axis 0 at row 0, half a step on at row 12, and so on
  const net = (x, y, n, y0, first) => {
    const bw = W / n, u = x / bw, r = (y - y0) / 5, a = u + r / 2, b = r / 2 - u, ia = Math.floor(a + 0.5), ib = Math.floor(b + 0.5), fa = a - ia, fb = b - ib, m = Math.max(Math.abs(fa), Math.abs(fb)), row = ia + ib, col = (ia - ib) / 2; let band = null, med = null;
    for (let q = 0; q < 6 && !med; q++) { const ax = ((col - q * 3) % 6 + 9) % 6 - 3, d = Math.abs(ax), v = row - q * 12; if (Math.abs(v) + 2 * d <= 2) med = [v, ax]; else if (v + 2 * d >= 3) { const e = Math.floor((v + 2 * d - 3) / 4); band = e % 2 ? T.t : T.o; } }
    if (med) { if (m > 0.45) return T.n; const heart = (Math.abs(med[0]) + 2 * Math.abs(med[1])) % 2 === 1 || (med[0] === 0 && med[1] === 0); return heart ? (m < 0.12 ? T.w : m < 0.32 ? T.t : T.w) : (m < 0.12 ? T.n : m < 0.34 ? T.w : T.t); }
    if (!band) band = first; if (m > 0.45) return T.n; const cross = Math.min(Math.abs(fa + fb), Math.abs(fa - fb)) < 0.15 && m < 0.3; return m < 0.06 ? T.n : cross || m < 0.2 ? T.w : band; };
  const at = (x, y) => {
    if (y < 2) return T.t; if (y < 4) return Math.floor(x / 3) % 2 ? T.w : T.n;
    if (y < 17) { const q = ((x % 60) + 60) % 60, d = Math.abs(q - 30), v = Math.abs(y - 10.5), z = v * 2.2 + d; if (d > 24 || z > 30) { const e = v * 2.2 + (30 - d); return e < 5 ? T.t : e < 9 ? T.o : e < 11.5 ? T.n : Math.floor((v * 2.2 + d) / 3) % 2 ? T.w : T.b; } return z < 5 ? T.o : z < 9 ? T.t : z < 20 ? (v < 2.2 && z < 17 ? T.o : z < 12 ? T.n : T.o) : z < 23 ? T.n : z < 26 ? T.w : T.b; }
    if (y < 23) return y < 18 ? T.w : y < 20 ? (Math.floor(x / 4 + Math.floor(y - 18) / 2) % 2 ? T.n : T.w) : y < 21 ? T.w : T.t;
    if (y < 132) return net(x, y, 84, 40, T.t);
    if (y < 200) return net(x, y, 60, 160, T.t);
    if (y < 208) return y < 201 || y > 206 ? T.t : Math.floor(x / 7 + (y > 203 ? 0.5 : 0)) % 2 ? T.w : T.n;
    if (y < 236) return net(x, y, 40, 222, T.o);
    const q = ((x % 42) + 42) % 42, w = Math.abs(q - 21), top = y - 236; if (top < 4) return Math.abs(((w + top * 5) % 21) - 10) < 3 ? T.o : T.t; if (top < 24) { const f = (top - 4) / 20, hw = f < 0.3 ? 4 + f / 0.3 * 9 : 13 * (1 - (f - 0.3) / 0.9); return w < hw ? T.w : w > 18.5 ? T.o : T.t; } if (top < 28) return Math.abs(w - 21 + (top - 24) * 5) < 4 ? T.o : T.t; return T.t; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = at(x + 0.5, y + 0.5), i = ((H - 1 - y) * W + x) * 4, v = 0.88 + R() * 0.18; im.data[i] = p[0] * v; im.data[i + 1] = p[1] * v; im.data[i + 2] = p[2] * v; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0);
  const s = k < 1 ? 3 : 4, [C, G] = canvas(W * s, H * s); G.imageSmoothingEnabled = false; G.drawImage(c, 0, 0, W * s, H * s);
  G.fillStyle = 'rgba(40,34,40,0.32)'; for (let y = 0; y < H; y++) G.fillRect(0, y * s, W * s, 1); for (let y = 0; y < H; y++) for (let x = y % 2; x < W; x += 2) G.fillRect(x * s, y * s, 1, s);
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
