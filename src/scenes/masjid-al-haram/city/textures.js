// What Mecca's fronts are made of, drawn in code as one stack of 512 x 512 sheets (a texture array: one texture, no seams between
// the kinds, mipmaps of its own for each). Colour in rgb; alpha is the relief: 0.15-0.45 glass (deep in the wall), 0.6-1
// stone (1 stands furthest out). material.js turns the relief into light and shade and the glass into lit windows.
// Each sheet is a few window bays wide and high (TILE metres, CELLS windows), read off refs city-01..17, gates-15, 22.
// No writing anywhere: the clock's band and panels are plain ornament.
import { DataArrayTexture, DataTexture, RepeatWrapping, LinearMipmapLinearFilter, LinearFilter, SRGBColorSpace, NoColorSpace, RGBAFormat, UnsignedByteType } from 'three';
import { rng, noise2, fbm } from '../../../tex.js';

const S = 512;
// a sheet painter: colour and relief together. y runs up, in sheets of w x h metres
class Sheet {
  constructor(w, h) { this.w = w; this.h = h; this.c = this.cv(); this.a = this.cv(); this.kx = S / w; this.ky = S / h; }
  cv() { const c = document.createElement('canvas'); c.width = c.height = S; return c.getContext('2d', { willReadFrequently: true }); }
  each(col, a, f) { if (col) { this.c.fillStyle = this.c.strokeStyle = col; f(this.c); } if (a !== null && a !== undefined) { const g = Math.round(a * 255); this.a.fillStyle = this.a.strokeStyle = `rgb(${g},${g},${g})`; f(this.a); } return this; }
  rect(x, y, w, h, col, a) { return this.each(col, a, (g) => g.fillRect(x * this.kx, S - (y + h) * this.ky, w * this.kx, h * this.ky)); }
  // a pointed-arch opening standing on y, w wide, its springing at `sp`, its point at `top`
  arch(x, y, w, sp, top, col, a) { return this.each(col, a, (g) => { const X = (v) => v * this.kx, Y = (v) => S - v * this.ky; g.beginPath(); g.moveTo(X(x), Y(y)); g.lineTo(X(x), Y(sp)); g.bezierCurveTo(X(x), Y(sp + (top - sp) * 0.62), X(x + w * 0.28), Y(top - (top - sp) * 0.12), X(x + w / 2), Y(top)); g.bezierCurveTo(X(x + w * 0.72), Y(top - (top - sp) * 0.12), X(x + w), Y(sp + (top - sp) * 0.62), X(x + w), Y(sp)); g.lineTo(X(x + w), Y(y)); g.closePath(); g.fill(); }); }
  disc(x, y, r, col, a) { return this.each(col, a, (g) => { g.beginPath(); g.ellipse(x * this.kx, S - y * this.ky, r * this.kx, r * this.ky, 0, 0, 7); g.fill(); }); }
  line(pts, lw, col, a) { return this.each(col, a, (g) => { g.lineWidth = lw * this.kx; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x * this.kx, S - y * this.ky) : g.moveTo(x * this.kx, S - y * this.ky))); g.stroke(); }); }
  // slabs: thin joints every (w, h) metres
  joints(w, h, col, a) { const n = Math.round(this.h / h), m = Math.round(this.w / w); for (let j = 0; j < n; j++) { this.rect(0, j * h, this.w, 0.035, col, a); for (let i = 0; i < m; i++) this.rect((i + (j % 2) * 0.5) * w, j * h, 0.03, h, col, a); } return this; }
}
const pick = (r, a) => a[Math.floor(r() * a.length)];
// a window with its frame: glass, mullions, a lit upper edge of shade under the lintel, a sill
function win(s, x, y, w, h, glass, frame, o = {}) {
  s.rect(x - 0.1, y - 0.1, w + 0.2, h + 0.2, frame, 0.62).rect(x, y, w, h, glass, 0.25);
  s.rect(x, y + h - 0.28, w, 0.28, 'rgba(8,14,18,0.55)', null);
  const n = o.n ?? 1; for (let i = 1; i <= n; i++) s.rect(x + w * i / (n + 1) - 0.04, y, 0.08, h, frame, 0.5);
  if (o.t) s.rect(x, y + h * o.t - 0.04, w, 0.08, frame, 0.5);
  s.rect(x - 0.18, y - 0.24, w + 0.36, 0.16, o.sill || frame, 0.95);
}
// a wooden bay (mashrabiya): a carved brown box standing out of the wall
function bay(s, x, y, w, h, r) {
  s.rect(x + 0.18, y - 0.35, w, h, 'rgba(30,20,12,0.45)', null).rect(x, y, w, h, '#6e5039', 1).rect(x - 0.12, y + h, w + 0.24, 0.22, '#84634a', 1).rect(x - 0.12, y - 0.2, w + 0.24, 0.2, '#5d3b21', 0.9);
  const n = Math.max(2, Math.round(h / 1.1)); for (let j = 0; j < n; j++) for (let i = 0; i < 3; i++) { const q = r(); s.rect(x + 0.14 + i * (w - 0.2) / 3, y + 0.12 + j * h / n, (w - 0.2) / 3 - 0.1, h / n - 0.2, q < 0.25 ? '#3d2a1b' : q < 0.6 ? '#5c4231' : '#7b5b43', q < 0.25 ? 0.7 : 0.85); }
}
const TEAL = ['#4d6d6c', '#597874', '#435f62', '#64807b', '#4a666c'], BLUE = ['#4c6071', '#435768', '#596e80', '#4a5d6d'], DARK = ['#2c353b', '#343d42', '#262e34', '#3d474b'];

// [name, width m, height m, windows across, windows up, draw]
export const SHEETS = [
  // 0: the clock-tower complex's stone grid: pairs of teal windows between flat piers
  ['grid', 16.8, 14, 8, 4, (s, r) => { s.rect(0, 0, 16.8, 14, '#c2a184', 0.8).joints(1.4, 0.875, '#ae8c70', 0.74); for (let i = 0; i < 4; i++) { s.rect(i * 4.2 - 0.32, 0, 0.64, 14, '#cbac90', 1); for (let j = 0; j < 4; j++) { const y = j * 3.5; s.rect(i * 4.2 + 0.4, y, 3.4, 0.7, '#b08e72', 0.72); for (const x of [0.5, 2.22]) win(s, i * 4.2 + x, y + 0.85, 1.46, 2.15, pick(r, TEAL), '#8d9c93', { n: 0, t: 0.7 }); } } }],
  // 1: the glazed bays: teal glass from pier to pier, a darker spandrel at every floor
  ['glass', 16.8, 14, 8, 4, (s, r) => { s.rect(0, 0, 16.8, 14, '#5f8984', 0.35); for (let i = 0; i < 4; i++) { for (let j = 0; j < 4; j++) { for (const k of [0, 1]) s.rect(i * 4.2 + 0.4 + k * 1.7, j * 3.5 + 0.9, 1.7, 2.6, pick(r, TEAL), 0.25); s.rect(i * 4.2 + 0.4, j * 3.5, 3.4, 0.9, '#6d8f88', 0.55).rect(i * 4.2 + 0.4, j * 3.5 + 0.86, 3.4, 0.1, '#a9bbb0', 0.8).rect(i * 4.2 + 0.4, j * 3.5 + 3.2, 3.4, 0.24, 'rgba(10,20,22,0.4)', null); } for (const x of [2.06, 1.2, 2.95]) s.rect(i * 4.2 + x, 0, 0.09, 14, '#a3b5ab', 0.75); s.rect(i * 4.2 - 0.62, 0, 1.24, 14, '#c4a386', 1).rect(i * 4.2 - 0.06, 0, 0.12, 14, '#a98a6e', 0.9); } }],
  // 2: a storey of tall pointed arches on slim columns
  ['arches', 16.8, 10.5, 4, 1, (s, r) => { s.rect(0, 0, 16.8, 10.5, '#c6a689', 0.8).joints(1.4, 0.875, '#b39276', 0.75); for (let i = 0; i < 4; i++) { const x = i * 4.2; s.arch(x + 0.45, 0.9, 3.3, 6.4, 9.1, '#dcc3a4', 1).arch(x + 0.85, 0.9, 2.5, 6.3, 8.5, pick(r, TEAL), 0.22).rect(x + 2.05, 0.9, 0.1, 7.4, '#9cafa6', 0.6); for (const y of [2.6, 4.4, 6.2]) s.rect(x + 0.85, y, 2.5, 0.1, '#9cafa6', 0.6); s.rect(x - 0.2, 0.9, 0.4, 6, '#d8bd9d', 1).rect(x - 0.32, 6.5, 0.64, 0.5, '#e2cbae', 1); } s.rect(0, 0, 16.8, 0.7, '#d2b496', 1).rect(0, 9.7, 16.8, 0.8, '#d2b496', 0.95); for (let i = 0; i < 24; i++) s.rect(i * 0.7 + 0.12, 9.35, 0.42, 0.4, '#8e7259', 0.65); }],
  // 3: the beige hotel south of the mosque: plain windows wider than high, dark blue
  ['beige', 17, 13.6, 5, 4, (s, r) => { s.rect(0, 0, 17, 13.6, '#d1c0a7', 0.85).joints(1.7, 0.85, '#bfad93', 0.8); for (let i = 0; i < 5; i++) { s.rect(i * 3.4 - 0.22, 0, 0.44, 13.6, '#dccdb6', 1); for (let j = 0; j < 4; j++) { s.rect(i * 3.4 + 0.5, j * 3.4 + 0.55, 2.4, 2.35, '#e2d5c0', 0.97); win(s, i * 3.4 + 0.72, j * 3.4 + 0.85, 1.96, 1.7, pick(r, BLUE), '#b7a68c', { t: 0.72 }); } } for (let j = 0; j < 4; j++) s.rect(0, j * 3.4, 17, 0.16, '#c8b69c', 0.93); }],
  // 4: white marble with brown wooden shutters and hanging wooden bays (the hotels on the south-west edge)
  ['marble', 15.2, 13.6, 4, 4, (s, r) => { s.rect(0, 0, 15.2, 13.6, '#d3cdc2', 0.85); for (let j = 0; j < 18; j++) for (let i = 0; i < 14; i++) s.rect(i * 1.086, j * 0.7556, 1.06, 0.73, pick(r, ['#d8d2c8', '#cec7bb', '#d4cec3', '#c8c0b3', '#dad5cc']), 0.86); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 3.8 + 1.1, y = j * 3.4 + 0.7; s.arch(x - 0.14, y - 0.1, 1.88, y + 1.9, y + 2.35, '#e8e3d9', 1); s.rect(x, y - 0.75, 1.6, 0.6, '#a3694c', 0.7); if (r() < 0.8) { s.arch(x, y, 1.6, y + 1.8, y + 2.2, '#9d6448', 0.6); for (let k = 0; k < 6; k++) s.rect(x + 0.1, y + 0.15 + k * 0.29, 1.4, 0.07, '#754630', 0.52); s.rect(x + 0.77, y, 0.07, 2, '#754630', 0.52); } else { s.arch(x, y, 1.6, y + 1.8, y + 2.2, pick(r, DARK), 0.25).rect(x + 0.76, y, 0.09, 2, '#7a5233', 0.6).rect(x, y + 1.2, 1.6, 0.08, '#7a5233', 0.6); } } }],
  // 5: the block before the King Fahd gate: grey-brown precast, ribs between tall window strips with brown panels
  ['ribbed', 15.2, 13.6, 4, 4, (s, r) => { s.rect(0, 0, 15.2, 13.6, '#b3a48e', 0.8); for (let i = 0; i < 4; i++) { const x = i * 3.8; s.rect(x - 0.55, 0, 1.1, 13.6, '#c1b29b', 1).rect(x - 0.06, 0, 0.12, 13.6, '#9d8e78', 0.9); for (let j = 0; j < 4; j++) { s.rect(x + 0.75, j * 3.4, 2.3, 1.1, i % 2 ? '#7a563b' : '#a5957e', 0.72); win(s, x + 0.85, j * 3.4 + 1.2, 2.1, 1.85, pick(r, DARK), '#8b7a64'); } } }],
  // 6: the towers on the west hill: tan stone, strips of blue glass, wooden bays here and there
  ['west', 18, 13.6, 5, 4, (s, r) => { s.rect(0, 0, 18, 13.6, '#cdbda5', 0.84).joints(1.8, 0.85, '#bcab93', 0.8); s.rect(10.7, 0, 3.8, 13.6, '#dccfba', 1); for (let j = 0; j < 4; j++) { const y = j * 3.4; for (const k of [0, 1]) win(s, 11 + k * 1.65, y + 0.6, 1.5, 2.65, pick(r, BLUE), '#97a3ab', { n: 0, t: 0.75 }); for (const x of [1.0, 4.1, 7.7, 15.6]) if (!(x === 4.1 && j > 1)) win(s, x, y + 0.85, 1.25, 1.9, pick(r, BLUE), '#a99a83', { n: 0 }); s.rect(0, y, 18, 0.14, '#bda58a', 0.88); } bay(s, 3.7, 7.6, 2.1, 5.2, r); }],
  // 7: cream fins with dark glass between: the tall towers further west and north-west
  ['fins', 14.4, 13.6, 4, 4, (s, r) => { s.rect(0, 0, 14.4, 13.6, '#4a5458', 0.4); for (let i = 0; i < 4; i++) { for (let j = 0; j < 4; j++) { s.rect(i * 3.6 + 0.6, j * 3.4 + 0.8, 2.4, 2.6, pick(r, DARK), 0.22).rect(i * 3.6 + 0.6, j * 3.4, 2.4, 0.8, '#5d6666', 0.5); } s.rect(i * 3.6 - 0.6, 0, 1.2, 13.6, '#d9cfbc', 1).rect(i * 3.6 + 1.75, 0, 0.1, 13.6, '#89918f', 0.6); } }],
  // 8: flats with balconies
  ['balconies', 14, 13.2, 4, 4, (s, r) => { s.rect(0, 0, 14, 13.2, '#d2c7b3', 0.85); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 3.5, y = j * 3.3; if (i % 2) { s.rect(x + 0.3, y + 0.2, 2.9, 2.7, '#5b5348', 0.45).rect(x + 0.8, y + 0.2, 1.5, 2.2, pick(r, DARK), 0.2).rect(x + 0.2, y + 0.1, 3.1, 1.05, pick(r, ['#e0d6c4', '#d8cdb9', '#c9bda8']), 1).rect(x + 0.2, y + 1.1, 3.1, 0.1, '#a79b87', 0.9); } else { win(s, x + 0.95, y + 1.0, 1.5, 1.5, pick(r, DARK), '#b8ad9a'); if (r() < 0.6) s.rect(x + 2.6, y + 0.85, 0.75, 0.5, '#bdbab2', 1).rect(x + 2.68, y + 0.3, 0.12, 0.5, 'rgba(90,75,60,0.5)', null); } } }],
  // 9: flats with small windows under lintels, tan render
  ['small', 13.6, 13.2, 4, 4, (s, r) => { s.rect(0, 0, 13.6, 13.2, '#cfc0aa', 0.85); for (let j = 0; j < 4; j++) { s.rect(0, j * 3.3, 13.6, 0.3, '#d5c2a6', 0.95); for (let i = 0; i < 4; i++) { win(s, i * 3.4 + 0.95, j * 3.3 + 1.05, 1.35, 1.45, pick(r, DARK), '#a08c73', { sill: '#dccbb0' }); if (r() < 0.4) s.rect(i * 3.4 + 1.2, j * 3.3 + 0.45, 0.8, 0.5, '#c2bfb6', 1); } } }],
  // 10: flats faced in pale stone with a rose-brown stair strip
  ['strip', 14, 13.2, 4, 4, (s, r) => { s.rect(0, 0, 14, 13.2, '#dbd4c6', 0.85).joints(1, 0.55, '#c8c0b0', 0.81); s.rect(9.9, 0, 3.6, 13.2, '#a8785c', 0.95); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * 3.5, y = j * 3.3; if (i === 3) win(s, x + 0.35, y + 0.5, 1.9, 2.2, pick(r, TEAL), '#8a6048', { n: 2 }); else win(s, x + 0.8, y + 0.95, 1.7, 1.6, pick(r, DARK), '#b9b09f', { sill: '#eee8dc' }); } }],
  // 11: the old hill houses: bare render, few windows, stains
  ['house', 12, 12.8, 4, 4, (s, r) => { s.rect(0, 0, 12, 12.8, '#c3b39c', 0.85); for (let i = 0; i < 26; i++) s.rect(r() * 12, r() * 12, 0.6 + r() * 2.4, 0.5 + r() * 2, pick(r, ['#b8a78f', '#cbbca6', '#ae9e88', '#cdc0ac']), null); for (let j = 0; j < 4; j++) { s.rect(0, j * 3.2, 12, 0.22, '#9f8c75', 0.92); for (let i = 0; i < 4; i++) if (r() < 0.72) win(s, i * 3 + 0.8 + r() * 0.4, j * 3.2 + 1.1, 1.0 + r() * 0.3, 1.25, pick(r, DARK), pick(r, ['#8d7a63', '#6b7a78', '#d8cdba']), { n: 1 }); } }],
  // 12: a roof: dusty screed, patches, water tanks, cooling units, a low wall's shade
  ['roof', 24, 24, 4, 4, (s, r) => { s.rect(0, 0, 24, 24, '#c3b8a6', 0.8); for (let i = 0; i < 60; i++) s.rect(r() * 24, r() * 24, 1 + r() * 5, 1 + r() * 5, pick(r, ['rgba(214,204,188,0.5)', 'rgba(170,157,138,0.45)', 'rgba(190,178,160,0.6)']), null); for (let i = 0; i < 26; i++) { const x = r() * 23, y = r() * 23, w = 0.8 + r() * 1.3; s.rect(x + 0.35, y - 0.35, w, w, 'rgba(60,52,44,0.6)', null); r() < 0.35 ? s.disc(x + w / 2, y + w / 2, w / 2, pick(r, ['#e9e6de', '#8fa3ad']), 1) : s.rect(x, y, w, w * 0.8, pick(r, ['#d9d6cd', '#b1aca2', '#8f8a80']), 1); } }],
  // 13: the clock stage's red-brown stone with upright flutes
  ['flutes', 8, 8, 1, 1, (s) => { s.rect(0, 0, 8, 8, '#87604c', 0.8); for (let i = 0; i < 10; i++) s.rect(i * 0.8 + 0.16, 0, 0.42, 8, '#744e3d', 0.62).rect(i * 0.8 + 0.6, 0, 0.12, 8, '#a87b62', 1); for (const y of [0, 4]) s.rect(0, y, 8, 0.3, '#a07762', 1); }],
  // 14: gilt openwork: the dials' square frames, the panels' edges
  ['gilt', 8, 8, 1, 1, (s) => { s.rect(0, 0, 8, 8, '#6d4a20', 0.62); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 2 + 1, y = j * 2 + 1; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + 0.39; s.disc(x + Math.cos(a) * 0.62, y + Math.sin(a) * 0.62, 0.24, '#d9ab4c', 1); } s.disc(x, y, 0.3, '#f0cb74', 1).disc(x + 1, y + 1, 0.42, '#c99a3e', 0.95).disc(x + 1, y + 1, 0.2, '#6d4a20', 0.62); } }],
  // 15: the dial: a pale face, twelve bold strokes, a minute ring; no figures or writing
  ['dial', 1, 1, 1, 1, (s) => { s.rect(0, 0, 1, 1, '#a87d34', 0.9).disc(0.5, 0.5, 0.497, '#e2b85c', 1).disc(0.5, 0.5, 0.47, '#e9e8dc', 0.6); for (let k = 0; k < 60; k++) { const a = k * Math.PI / 30, c = Math.cos(a), q = Math.sin(a); s.line([[0.5 + c * 0.445, 0.5 + q * 0.445], [0.5 + c * 0.462, 0.5 + q * 0.462]], k % 5 ? 0.004 : 0.012, '#4b3b2a', 1); if (k % 5 === 0) for (const o of [-0.016, 0.016]) s.line([[0.5 + c * 0.31 - q * o, 0.5 + q * 0.31 + c * o], [0.5 + c * 0.43 - q * o * 1.25, 0.5 + q * 0.43 + c * o * 1.25]], 0.017, '#3c3126', 1); } s.disc(0.5, 0.5, 0.05, '#c79a45', 1); }],
  // 16: plain pale stone in slabs, for trims, cornices and frames (coloured by the vertex)
  ['plain', 6, 6, 1, 1, (s) => { s.rect(0, 0, 6, 6, '#ece6da', 0.8).joints(1.5, 0.75, '#d3cbbb', 0.74); }],
  // 17: fine mosaic for the clock's band and panels (plain where the real ones carry writing)
  ['mosaic', 6, 6, 1, 1, (s, r) => { s.rect(0, 0, 6, 6, '#e6e4da', 0.7); for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) s.rect(i * 0.375 + 0.02, j * 0.375 + 0.02, 0.33, 0.33, pick(r, ['#efeee6', '#dedbd0', '#e8e6dc', '#d6d6cc']), 0.8); }],
  // 18: the white hotels' hanging wooden bays: framed lattice panels, a few open shutters with glass behind (city-08)
  ['timber', 2.4, 3.4, 3, 1, (s, r) => { s.rect(0, 0, 2.4, 3.4, '#96624a', 0.85).rect(0, 0, 2.4, 0.5, '#80503a', 0.9).rect(0, 1.62, 2.4, 0.14, '#a87358', 1).rect(0, 3.2, 2.4, 0.2, '#ad795d', 1); for (let i = 0; i < 3; i++) { const x = i * 0.8; s.rect(x - 0.05, 0, 0.1, 3.4, '#a87358', 1); for (const [y, h] of [[0.6, 0.95], [1.84, 1.3]]) { const o = i === 1 && y < 1; s.rect(x + 0.1, y, 0.6, h, o ? '#39434a' : '#74462f', o ? 0.25 : 0.65); if (o) s.rect(x + 0.37, y, 0.06, h, '#96624a', 0.7); else for (let k = 0; k < h / 0.12 - 1; k++) s.rect(x + 0.13, y + 0.06 + k * 0.12, 0.54, 0.045, '#9c6547', 0.85); } } }],
  // 19: the white hotels' top: windows under blind lunettes, a storey of wide windows, the pierced parapet (city-08)
  ['lunettes', 7.6, 10.2, 2, 3, (s, r) => { s.rect(0, 0, 7.6, 10.2, '#d3cdc2', 0.85); for (let j = 0; j < 14; j++) for (let i = 0; i < 7; i++) s.rect(i * 1.086, j * 0.7286, 1.06, 0.705, pick(r, ['#d8d2c8', '#cec7bb', '#d4cec3', '#dad5cc']), 0.86);
    for (let i = 0; i < 2; i++) { const x = i * 3.8; s.rect(x + 0.5, 0.75, 2.8, 1.75, '#c9c2b5', 0.7).rect(x + 0.6, 0.8, 2.6, 1.55, pick(r, ['#56626a', '#4b565e', '#616c72']), 0.22).rect(x + 1.87, 0.8, 0.07, 1.55, '#b9b2a5', 0.5); for (const k of [0, 1]) { const u = x + 0.42 + k * 1.72; s.arch(u - 0.1, 3.9, 1.56, 5.5, 6.55, '#e4dfd4', 1).arch(u, 3.9, 1.36, 5.4, 6.4, '#bdb6a9', 0.62).rect(u, 3.9, 1.36, 1.55, pick(r, ['#56626a', '#4b565e', '#616c72']), 0.22); } }
    s.rect(0, 3.0, 7.6, 0.3, '#e3ded4', 1).rect(0, 7.1, 7.6, 0.34, '#e6e1d7', 1).rect(0, 9.75, 7.6, 0.45, '#e6e1d7', 1); for (let i = 0; i < 10; i++) { s.rect(i * 0.76 + 0.17, 8.35, 0.42, 0.85, '#6b675f', 0.3).rect(i * 0.76 + 0.34, 8.35, 0.08, 0.85, '#d3cdc2', 0.8); } }],
];
export const L = Object.fromEntries(SHEETS.map((s, i) => [s[0], i]));

export function fronts() {
  const n = SHEETS.length, px = new Uint8Array(S * S * 4 * n), nz = noise2(311, 64), grain = new Float32Array(S * S), r = rng(8);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) grain[y * S + x] = 0.95 + 0.1 * nz(x / S * 16, y / S * 16) + (r() - 0.5) * 0.035;
  SHEETS.forEach(([, w, h, , , draw], k) => {
    const s = new Sheet(w, h); draw(s, rng(40 + k)); const c = s.c.getImageData(0, 0, S, S).data, a = s.a.getImageData(0, 0, S, S).data;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = ((S - 1 - y) * S + x) * 4, o = (k * S * S + y * S + x) * 4, g = a[i] < 128 ? 1 : grain[y * S + x]; px[o] = Math.min(255, c[i] * g); px[o + 1] = Math.min(255, c[i + 1] * g); px[o + 2] = Math.min(255, c[i + 2] * g); px[o + 3] = a[i]; }
  });
  const t = new DataArrayTexture(px, S, S, n); t.format = RGBAFormat; t.type = UnsignedByteType; t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
// the rock's texture, one tile: r soft mottling, g cracks and gullies (dark lines), b boulders and scree, a fine grain
export function rockTexture(T = 256) {
  const a = noise2(601, 8), b = noise2(602, 16), c = noise2(603, 64), d = noise2(604, 128), px = new Uint8Array(T * T * 4);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const u = x / T, v = y / T, o = (y * T + x) * 4, m = fbm(a, u * 8, v * 8, 5), w = fbm(b, u * 16 + 3, v * 16, 3) - 0.5;
    const ridge = 1 - Math.abs(fbm(a, u * 8 + w * 0.5, v * 8 + w * 0.5, 5) - 0.5) * 2, bould = fbm(c, u * 64, v * 64, 2);
    px[o] = m * 255; px[o + 1] = Math.pow(ridge, 5) * 255; px[o + 2] = Math.min(255, Math.max(0, (bould - 0.35) * 2.2) * 255); px[o + 3] = d(u * 128, v * 128) * 255;
  }
  const t = new DataTexture(px, T, T, RGBAFormat, UnsignedByteType); t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.colorSpace = NoColorSpace; t.needsUpdate = true; return t;
}
