// What the mirror mosaic is cut into: seamless sheets whose colours multiply the glass of src/lib/shrine/mirror.js. White is
// clear glass, greys are glass of another cut, colours are the green, amber and blue pieces, dark lines the cames
// between them (photos int2015-1, bl12, bl17, fk0, fk2 for the tomb; int2015-2 for the south hall).
import { islimi } from '../../lib/shrine/ornament.js';
import { rng } from '../../tex.js';
import { canvas, tex } from './sheets.js';

const poly = (g, P, fill, line, w) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = w; g.stroke(); } };
const grey = (v, t = [1, 1, 1]) => `rgb(${Math.min(255, v * t[0]) | 0},${Math.min(255, v * t[1]) | 0},${Math.min(255, v * t[2]) | 0})`;
// draws a cell nine times so that what leaves one side enters the other
const wrap = (S, f) => { for (const x of [-S, 0, S]) for (const y of [-S, 0, S]) f(x, y); };

// a net of eight-pointed stars and crosses; each star cut into sixteen slivers round a coloured heart
export function starSheet(k = 1, cold = false) {
  const S = Math.round(768 * k), [c, g] = canvas(S, S), n = 4, q = S / n, R = rng(3), came = cold ? '#17181b' : '#16201b', G = cold ? ['#7d8696', '#a39a80', '#8f9ca0', '#6f788c'] : ['#3f8f66', '#c79a4a', '#5c79b4', '#4c9a72'];
  g.fillStyle = '#c9cfcc'; g.fillRect(0, 0, S, S); const w = Math.max(1.4, S / 230);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = R(), shade = Array.from({ length: 16 }, () => 185 + R() * 60), hue = G[(i + j * 2) % 4], H = G[(i * 3 + j + 1) % 4];
    wrap(S, (ox, oy) => { const cx = ox + (i + 0.5) * q, cy = oy + (j + 0.5) * q, p = (a, r) => [cx + Math.cos(a) * r * q, cy + Math.sin(a) * r * q]; if (cx < -q || cy < -q || cx > S + q || cy > S + q) return;
      for (let s = 0; s < 16; s++) { const a = s * Math.PI / 8, b = a + Math.PI / 8, ra = s % 2 ? 0.383 : 0.5, rb = s % 2 ? 0.5 : 0.383; poly(g, [[cx, cy], p(a, ra), p(b, rb)], grey(shade[s]), null); }
      for (let s = 0; s < 8; s++) { const a = s * Math.PI / 4; poly(g, [p(a, 0.5), p(a + 0.19, 0.37), p(a, 0.27), p(a - 0.19, 0.37)], s % 2 ? hue : grey(236), came, w * 0.7); }
      poly(g, Array.from({ length: 16 }, (_, s) => p(s * Math.PI / 8, s % 2 ? 0.383 : 0.5)), null, came, w * 1.2);
      poly(g, Array.from({ length: 16 }, (_, s) => p(s * Math.PI / 8, s % 2 ? 0.13 : 0.2)), v < 0.5 ? H : grey(240), came, w * 0.8); poly(g, Array.from({ length: 8 }, (_, s) => p(s * Math.PI / 4, 0.075)), grey(250), came, w * 0.6); });
  }
  // the crosses between: a pale square with a small coloured lozenge
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) wrap(S, (ox, oy) => { const cx = ox + i * q, cy = oy + j * q, r = q * 0.13; poly(g, [[cx - r, cy], [cx, cy - r], [cx + r, cy], [cx, cy + r]], G[(i + j) % 2 ? 1 : 0], came, w * 0.8); poly(g, [[cx - r * 0.4, cy], [cx, cy - r * 0.4], [cx + r * 0.4, cy], [cx, cy + r * 0.4]], grey(250), null); });
  return tex(c);
}
// scrolls cut in mirror and laid between fine lines of pale plaster, small gilt and coloured leaves in them
export function scrollSheet(k = 1, green = false, cold = false) {
  const S = Math.round(1024 * k), [c, g] = canvas(S, S), t = islimi(S / 2, { ground: cold ? '#9fa3a6' : '#aeb6b1', line: '#f6f8f4', line2: cold ? '#4c5058' : '#4a6a5a', cols: cold ? ['#b9ab88', '#9298a2', '#eef0f2'] : ['#c99a42', '#4f8f74', '#7c94c0'], heart: '#8a6a2c', weight: 0.75, seed: 9 });
  g.drawImage(t, 0, 0, S / 2, S / 2, 0, 0, S, S); const R = rng(5); g.globalCompositeOperation = 'multiply';
  // the pieces the ground is cut in: small triangles, each a tone of its own
  const n = 48, q = S / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = i * q, y = j * q; for (const P of (i + j) % 2 ? [[[x, y], [x + q, y], [x, y + q]], [[x + q, y], [x + q, y + q], [x, y + q]]] : [[[x, y], [x + q, y], [x + q, y + q]], [[x, y], [x + q, y + q], [x, y + q]]]) poly(g, P, grey(200 + R() * 55), 'rgba(60,70,66,0.35)', 0.6); }
  g.globalCompositeOperation = 'source-over'; return tex(c);
}
// big cut pieces: six-pointed stars whose rays are ridges, hexagons between them; the tilt comes from the glass itself
export function gemSheet(k = 1) {
  const W = Math.round(512 * k), H = Math.round(W * 1.7320508), [c, g] = canvas(W, H), R = rng(17), r = W / 2, came = '#20352a'; g.fillStyle = '#9fb0a4'; g.fillRect(0, 0, W, H); const T = new Map();
  const cell = (cx, cy, id) => { if (!T.has(id)) T.set(id, Array.from({ length: 24 }, () => 110 + R() * 145)); const s = T.get(id), p = (a, q) => [cx + Math.cos(a) * r * q, cy + Math.sin(a) * r * q];
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, b = a + Math.PI / 6, tip = i % 2 ? [0.33, 0.577] : [0.577, 0.33]; poly(g, [[cx, cy], p(a + Math.PI / 6 * 0, tip[0]), p(b, tip[1])], grey(s[i], [0.9, 1.05, 0.95]), 'rgba(30,60,44,0.55)', 1); }
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; poly(g, [p(a, 0.577), p(a + Math.PI / 6, 0.5), p(a + Math.PI / 6, 0.33)], grey(s[12 + i]), 'rgba(30,60,44,0.5)', 1); poly(g, [p(a, 0.577), p(a - Math.PI / 6, 0.5), p(a - Math.PI / 6, 0.33)], grey(s[18 + i]), 'rgba(30,60,44,0.5)', 1); }
    poly(g, Array.from({ length: 12 }, (_, i) => p(i * Math.PI / 6, i % 2 ? 0.33 : 0.577)), null, came, 5 * k); poly(g, Array.from({ length: 12 }, (_, i) => p(i * Math.PI / 6 + Math.PI / 6, i % 2 ? 0.1 : 0.17)), '#5fae84', '#1f4a7c', 4 * k); };
  for (let i = -1; i <= 2; i++) for (let j = -1; j <= 2; j++) { cell(i * W, j * H, 'a'); cell(i * W + W / 2, j * H + H / 2, 'b'); }
  const t = tex(c); t.userData.aspect = H / W; return t;
}
// a lozenge net, each lozenge four slivers round a dot, for the undersides of arches
export function netSheet(k = 1) {
  const S = Math.round(512 * k), [c, g] = canvas(S, S), n = 6, q = S / n, R = rng(23); g.fillStyle = '#d6dad6'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < n; i++) for (let j = 0; j < 2 * n; j++) { const s = Array.from({ length: 4 }, () => 165 + R() * 90), col = (i + j) % 3; wrap(S, (ox, oy) => { const x = ox + (i + (j % 2) / 2) * q, y = oy + j * q / 2, h = q / 2, P = [[x - h, y], [x, y - h], [x + h, y], [x, y + h]]; for (let e = 0; e < 4; e++) poly(g, [[x, y], P[e], P[(e + 1) % 4]], grey(s[e]), null); poly(g, P, null, '#46524c', 1.8 * k); const d = h * 0.34; poly(g, [[x - d, y], [x, y - d], [x + d, y], [x, y + d]], ['#c9a050', '#4f8f74', '#f4f6f4'][col], '#46524c', 1 * k); }); }
  return tex(c);
}
// the narrow guard: dark and clear teeth beside a gilt line
export function edgeSheet(k = 1, cold = false) {
  const W = Math.round(64 * k) * 2, H = W * 2, [c, g] = canvas(W, H); g.fillStyle = '#dfe4e2'; g.fillRect(0, 0, W, H); const n = 8, h = H / n;
  for (let i = 0; i < n; i++) { poly(g, [[W * 0.18, i * h], [W * 0.82, (i + 0.5) * h], [W * 0.18, (i + 1) * h]], i % 2 ? '#26323a' : cold ? '#5a5f66' : '#31574a', null); poly(g, [[W * 0.24, (i + 0.28) * h], [W * 0.52, (i + 0.5) * h], [W * 0.24, (i + 0.72) * h]], '#f8f8f2', null); }
  for (const x of [0, W * 0.88]) { g.fillStyle = cold ? '#cfc6ae' : '#c9983e'; g.fillRect(x, 0, W * 0.12, H); g.fillStyle = 'rgba(40,30,10,0.6)'; g.fillRect(x + W * 0.105, 0, 2 * k, H); } return tex(c);
}
export function plainSheet(k = 1) { const S = Math.round(256 * k), [c, g] = canvas(S, S), R = rng(31), n = 5, q = S / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = i * q, y = j * q; poly(g, [[x, y], [x + q, y], [x, y + q]], grey(190 + R() * 65), 'rgba(40,48,46,0.5)', 1); poly(g, [[x + q, y], [x + q, y + q], [x, y + q]], grey(190 + R() * 65), 'rgba(40,48,46,0.5)', 1); } return tex(c); }
// the south hall's vault webs: kites between raised cames that shine pale (int2015-2)
export function kiteSheet(k = 1) {
  const S = Math.round(512 * k), [c, g] = canvas(S, S), n = 4, q = S / n, R = rng(37); g.fillStyle = '#b9bec0'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < n; i++) for (let j = 0; j < 2 * n; j++) { const s = 150 + R() * 100, t = [[1, 1, 1], [1, 0.97, 0.88], [0.93, 0.96, 1.02], [0.97, 1, 0.98]][Math.floor(R() * 4)]; wrap(S, (ox, oy) => { const x = ox + (i + (j % 2) / 2) * q, y = oy + j * q / 2, h = q / 2, P = (f) => [[x - h * f, y], [x, y - h * f], [x + h * f, y], [x, y + h * f]]; poly(g, P(1), '#f4f7f8', '#30343a', 1.2 * k); poly(g, P(0.84), grey(s, t), '#30343a', 1.2 * k); for (let e = 0; e < 4; e++) { const A = P(0.84); poly(g, [[x, y], A[e], A[(e + 1) % 4]], grey(s * (0.8 + 0.12 * e), t), 'rgba(30,32,40,0.5)', 0.8); } }); }
  return tex(c);
}

// The south hall's vaults, read off int2015-2 enlarged. The broad ribs, u over their 0.68 m, v 0.68 m a repeat: small six-petalled flowers with dark hearts set close in
// hexagons of taupe glass, a border of teeth and two pale lines on both sides
export function ribSheet(k = 1) {
  const S = Math.round(768 * k), [c, g] = canvas(S, S), R = rng(61), nx = 8, ny = 9, qx = S * 0.8 / nx, qy = S / ny, x0 = S * 0.1; g.fillStyle = '#6c6a67'; g.fillRect(0, 0, S, S);
  for (let j = -1; j <= ny; j++) for (let i = -1; i <= nx; i++) { const jj = ((j % ny) + ny) % ny, cx = x0 + (i + 0.5 + (jj % 2) / 2) * qx, cy = (j + 0.5) * qy, r = qx * 0.58, T = rng(jj * 31 + i * 7 + 400), p = (a, q) => [cx + Math.sin(a) * q, cy + Math.cos(a) * q];
    for (let e = 0; e < 6; e++) { const a = e * Math.PI / 3; poly(g, [p(a, r), p(a + 0.35, r * 0.52), p(a, r * 0.24), p(a - 0.35, r * 0.52)], grey(120 + T() * 110, [1, 0.99, 0.97]), '#2a2624', 1.4 * k); poly(g, [p(a + 0.12, r * 0.98), p(a + Math.PI / 3 - 0.12, r * 0.98), p(a + Math.PI / 6, r * 0.6)], grey(70 + T() * 90, [1, 0.98, 0.95]), '#2a2624', 1.2 * k); }
    poly(g, Array.from({ length: 6 }, (_, e) => p(e * Math.PI / 3 + 0.52, r * 0.22)), jj % 3 ? '#1b1a1c' : '#3f4f86', '#c9c2b4', 1.4 * k); }
  for (const s of [0, 1]) { const X = (x) => (s ? S - x * S : x * S); g.fillStyle = '#4a443e'; g.fillRect(Math.min(X(0), X(0.1)), 0, S * 0.1, S); for (const [a, b, col] of [[0, 0.018, '#d9d6cc'], [0.03, 0.036, '#b59a5c'], [0.088, 0.1, '#e4e2da']]) { g.fillStyle = col; g.fillRect(Math.min(X(a), X(b)), 0, (b - a) * S, S); } for (let i = 0; i < 24; i++) poly(g, [[X(0.038), (i + 0.1) * S / 24], [X(0.086), (i + 0.5) * S / 24], [X(0.038), (i + 0.9) * S / 24]], grey(190 + R() * 60), null); }
  return tex(c);
}
// the webs and caps between the net: rows 2 cm high of small slips of glass, hair joints, a few green and blue ones; one repeat 0.5 m
export function rowsSheet(k = 1) {
  const S = Math.round(512 * k), [c, g] = canvas(S, S), R = rng(67), n = 24, q = S / n; g.fillStyle = '#26292b'; g.fillRect(0, 0, S, S);
  for (let j = 0; j < n; j++) { let x = 0; while (x < S - 1) { const w = Math.min(S - x, q * (0.8 + R() * 1.6)), v = R(), t = v < 0.025 ? [0.62, 0.85, 0.75] : v < 0.05 ? [0.7, 0.78, 1.05] : [1, 0.995, 0.97]; g.fillStyle = grey(148 + R() * 86, t); g.fillRect(x + 0.7, j * q + 0.8, w - 1.4, q - 1.6); x += w; } } return tex(c);
}
// the pale raised strips and stepped edges: silvered glass with a fine line along its middle; 0.05 x 0.3 m
export function cameSheet(k = 1) { const [c, g] = canvas(64, 256), R = rng(71); for (let i = 0; i < 16; i++) { g.fillStyle = grey(196 + R() * 58, [1, 0.99, 0.95]); g.fillRect(0, i * 16, 64, 16); g.fillStyle = 'rgba(50,50,50,0.5)'; g.fillRect(0, i * 16, 64, 1); } g.fillStyle = 'rgba(40,38,34,0.7)'; g.fillRect(0, 0, 4, 256); g.fillRect(60, 0, 4, 256); return tex(c); }
// the cut faces of the hanging capitals: sixty-four plain tones from near black to white, one to a face
export function facetSheet() { const [c, g] = canvas(128, 128), R = rng(73); for (let i = 0; i < 64; i++) { const v = Math.pow(R(), 1.25); g.fillStyle = grey(78 + v * 177, [1, 0.985, 0.95]); g.fillRect((i % 8) * 16, (i >> 3) * 16, 16, 16); } return tex(c); }
