// The portal's own tile pictures (r30), drawn at their true size, y up, in metres: the arched panel over each low niche (pairs of white cusped arches
// with bowls of roses, turquoise roundels and white palmettes on a dark violet ground), the square with its wreath of white medallions, the
// spandrels with bold gold scrolls, the diamond mosaic of the low niches, the little panels over the door.
import { rng } from "../../../noise.js";
import { canvas, tex } from "./sheet.js";
import { archPts, segPts } from "../arch-profile.js";
import { TAU, INK, rose, blossom, leaf, scrolls, chain, glaze } from "./arabesque.js";
import { PLUM, WHITE, OCHRE, DUST, basketHeap, cartouche, landscape } from "./strips.js";

const sheet = (w, h, px) => { const [c, g] = canvas(Math.round(w * px), Math.round(h * px)); g.setTransform(c.width / w, 0, 0, -c.height / h, 0, c.height); return [c, g]; };
const frame = (w, h, b) => [[b / 2, b / 2], [w - b / 2, b / 2], [w - b / 2, h - b / 2], [b / 2, h - b / 2], [b / 2, b / 2 - 0.02]];
// a white cusped arch, half width a, its foot at y, up to y + h
function whiteArch(g, x, y, a, h) {
  const p = (k) => { g.beginPath(); g.moveTo(x - a * k, y); g.lineTo(x - a * k, y + h * 0.6); for (let i = 0; i <= 30; i++) { const t = Math.PI * (1 - i / 30), q = 1 - 0.07 * Math.abs(Math.sin(5 * t)); g.lineTo(x + a * k * Math.cos(t) * q, y + h * 0.6 + h * 0.4 * k * Math.sin(t) * q); } g.lineTo(x + a * k, y); g.closePath(); };
  p(1.08); g.fillStyle = '#8f4a63'; g.fill(); p(1); g.fillStyle = '#efe6d2'; g.fill(); g.save(); g.clip(); scrolls(g, x - a, y, x + a, y + h, a * 0.2, WHITE, 1); basketHeap(g, x, y + h * 0.1, a * 1.5, '#4a5a8c'); g.restore();
  for (const e of [-1, 1]) { g.fillStyle = '#a84f68'; g.fillRect(x + e * a * 1.2 - 0.012, y, 0.024, h * 0.72); g.fillStyle = '#e8dcc0'; g.fillRect(x + e * a * 1.2 - 0.003, y, 0.006, h * 0.72); }
}
export function upperPanel(w, h, a, px = 520) {
  const [c, g] = sheet(w, h, px), R = rng(71), x = w / 2; g.fillStyle = PLUM.ground; g.fillRect(0, 0, w, h); scrolls(g, 0, 0, w, h, 0.036, PLUM, 4);
  const q = w * 0.225, d = w * 0.215, both = (f) => { for (const e of [-1, 1]) f(x + e * q, e); }, tur = (X, y) => { g.fillStyle = '#efe4cc'; g.beginPath(); g.ellipse(X, y, d * 0.66, d * 0.56, 0, 0, TAU); g.fill(); g.fillStyle = '#4f9298'; g.beginPath(); g.ellipse(X, y, d * 0.58, d * 0.48, 0, 0, TAU); g.fill(); basketHeap(g, X, y - d * 0.36, d * 0.72, '#4a5a8c', false); };
  both((X) => tur(X, h * 0.055)); both((X) => whiteArch(g, X, h * 0.115, d * 0.86, h * 0.185));
  both((X, e) => { cartouche(g, X, h * 0.375, d * 0.92, d * 0.66, '#efe6d2', '#c9a24e', '#8f4a63', () => { for (const t of [-1, 0, 1]) rose(g, X + t * d * 0.36, h * 0.375, d * 0.18, DUST[t ? 1 : 0], t); for (let k = 0; k < 8; k++) leaf(g, X, h * 0.375, d * 0.62, k / 8 * TAU + 0.3, k % 2 ? '#4a6f86' : '#7a8f5e'); rose(g, X, h * 0.375, d * 0.24, DUST[0]); }, 4); void e; });
  both((X) => cartouche(g, X, h * 0.47, d * 0.95, d * 0.3, '#c9a24e', '#efe4cc', '#6a3550', () => { for (const t of [-1.5, -0.5, 0.5, 1.5]) rose(g, X + t * d * 0.32, h * 0.47, d * 0.14, DUST[0], t); }, 2));
  both((X) => { basketHeap(g, X, h * 0.515, d * 0.95, '#4a5a8c', false); }); both((X, e) => cartouche(g, X + e * d * 0.1, h * 0.625, d * 0.72, d * 0.5, '#efe6d2', '#c9a24e', '#8f4a63', () => { rose(g, X + e * d * 0.1, h * 0.625, d * 0.26, DUST[1]); for (let k = 0; k < 7; k++) leaf(g, X + e * d * 0.1, h * 0.625, d * 0.6, k / 7 * TAU, k % 2 ? '#4a6f86' : '#a84f68'); }, 3));
  both((X) => tur(X, h * 0.695)); both((X) => whiteArch(g, X, h * 0.745, d * 0.82, h * 0.15)); cartouche(g, x, h * 0.945, d * 0.5, d * 0.52, '#efe6d2', '#c9a24e', '#8f4a63', () => rose(g, x, h * 0.945, d * 0.26, DUST[0]), 3);
  for (let i = 0; i < 13; i++) blossom(g, x, h * (0.04 + i * 0.07), 0.018, i % 2 ? '#efe4cc' : '#d08d9c', INK.gold, 6, i);
  // the white border vine, along the foot, the jambs and the head
  const e = 0.03, p = [[0.02, 0.02], ...archPts(a.w - 2 * e - 0.02, a.spring, a.crown - e, e, 24).map(([u, y]) => [x + u, y]), [w - 0.02, 0.02]]; chain(g, p, 0.052, '#efe6d2', '#a84f68', '#5d6f9c', '#6a3550'); chain(g, [[0, e], [w, e]], 0.052, '#efe6d2', '#a84f68', '#5d6f9c', '#6a3550');
  glaze(g, w, h, R, 0.2); return tex(c, true, false);
}
export function wreathSquare(w, h, px = 460) {
  const [c, g] = sheet(w, h, px), R = rng(37), x = w / 2, y = h / 2, m = Math.min(w, h) / 2; g.fillStyle = OCHRE.ground; g.fillRect(0, 0, w, h); scrolls(g, 0, 0, w, h, 0.034, OCHRE, 2);
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { rose(g, x + a * m * 0.66, y + b * m * 0.68, m * 0.09, DUST[0]); for (let k = 0; k < 4; k++) leaf(g, x + a * m * 0.62, y + b * m * 0.64, m * 0.24, Math.atan2(-b, -a) + (k - 1.5) * 0.7 + Math.PI, k % 2 ? '#4a5a8c' : '#7a3a50'); }
  for (const [k, col] of [[0.76, '#4a2f52'], [0.73, '#efe6d2']]) { g.fillStyle = col; g.beginPath(); for (let i = 0; i <= 120; i++) { const t = i / 120 * TAU, q = m * k * (0.92 + 0.08 * Math.abs(Math.cos(6 * t))); g.lineTo(x + Math.cos(t) * q, y + Math.sin(t) * q); } g.fill(); }
  for (let i = 0; i < 8; i++) { const t = (i + 0.5) / 8 * TAU, X = x + Math.cos(t) * m * 0.5, Y = y + Math.sin(t) * m * 0.5, r = m * 0.165; g.strokeStyle = '#3f3a5c'; g.lineWidth = 0.011; g.beginPath(); g.arc(X, Y, r, t + 0.4, t + 0.4 + TAU * 0.86); g.stroke(); for (let k = 0; k < 6; k++) leaf(g, X + Math.cos(t + k) * r, Y + Math.sin(t + k) * r, r * 0.5, t + k + 1.2, k % 2 ? '#4a6f86' : '#3f3a5c'); rose(g, X, Y, r * 0.55, DUST[i % 2], i); blossom(g, x + Math.cos(t + 0.39) * m * 0.63, y + Math.sin(t + 0.39) * m * 0.63, m * 0.05, '#a84f68', INK.gold, 5, i); }
  for (const [k, col] of [[0.31, '#efe4cc'], [0.28, '#4f9298'], [0.25, '#2b2c4c']]) { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, m * k * 0.82, m * k * 1.12, 0, 0, TAU); g.fill(); } basketHeap(g, x, y - m * 0.17, m * 0.36, '#4a5a8c');
  chain(g, frame(w, h, 0.075), 0.075, '#c9a24e', '#7a3a50', '#3f4270', '#2b2c4c'); g.strokeStyle = '#3f8f92'; g.lineWidth = 0.012; g.strokeRect(0.085, 0.085, w - 0.17, h - 0.17); glaze(g, w, h, R); return tex(c, true, false);
}
// the right half of the great spandrel: gold acanthus scrolls on violet full of small flowers, a rose medallion among them, a white vine round it
// k: how many times larger than the portal's; pal: 'plum' (the portal), 'lilac' (the two iwans, paler: r37, r38)
export function goldSpandrel(a, hw, y0, y1, { k = 1, pal = 'plum' } = {}) {
  const H = y1 - y0, px = Math.min(440, 1100 / Math.max(hw, H)), P = pal === 'plum' ? PLUM : { ...PLUM, ground: '#8f93b8', stem: ['#4a5a8c', '#efe4cc'], leaf: ['#3f5f8c', '#efe4cc', '#4f8f90', '#a84f68'] }, [c, g] = sheet(hw, H, px), R = rng(23); g.translate(0, -y0); g.fillStyle = P.ground; g.fillRect(0, y0, hw, H); scrolls(g, 0, y0, hw + 0.05, y1 + 0.05, 0.034 * Math.max(1, k * 0.8), P, 1);
  const curl = (x, y, r, a0, s) => { g.lineCap = 'round'; for (const [lw, col] of [[r * 0.3, '#5c3a2c'], [r * 0.22, '#d0a045'], [r * 0.07, '#f0d890']]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40, q = r * (1 - 0.72 * t), b = a0 + s * t * 1.35 * TAU; i ? g.lineTo(x + Math.cos(b) * q, y + Math.sin(b) * q) : g.moveTo(x + Math.cos(b) * q, y + Math.sin(b) * q); } g.stroke(); } for (let i = 0; i < 7; i++) { const t = i / 8, q = r * (1 - 0.72 * t), b = a0 + s * t * 1.35 * TAU; leaf(g, x + Math.cos(b) * q, y + Math.sin(b) * q, r * 0.36, b + s * 0.7, i % 2 ? '#d0a045' : '#b98a3c'); } rose(g, x, y, r * 0.24, DUST[1]); };
  const top = y1 - 0.09, X = hw - 0.27 * k, Y = top - 0.24 * k; cartouche(g, X, Y, 0.13 * k, 0.12 * k, '#a84f68', '#efe4cc', '#4a2f52', () => { rose(g, X, Y, 0.06 * k, ['#efe4cc', '#fff6e2', '#d08d9c']); for (let i = 0; i < 8; i++) leaf(g, X, Y, 0.1 * k, i / 8 * TAU, i % 2 ? '#efe4cc' : '#d0a045'); }, 3);
  // the scrolls run from the corner along the frame's head and down its side, as far as the arch leaves room
  const q = archPts(a.w, a.spring, a.crown, a.spring, 30), edge = (u) => { for (let i = 1; i < q.length; i++) if (q[i][0] >= u && q[i - 1][0] <= u) return Math.max(q[i][1], q[i - 1][1]); return u > a.w / 2 ? y0 : a.crown; };
  const fits = (x, y, r) => { for (let t = 0; t < 12; t++) { const U = Math.abs(x + Math.cos(t / 12 * TAU) * r * 1.2), V = y + Math.sin(t / 12 * TAU) * r * 1.2; if (V < edge(U) + 0.16 && U < a.w / 2 + 0.05) return false; } return true; };
  const put = [[X, Y, 0.17 * k]], F = 0.06; let n = 0;
  for (const r of [0.15, 0.125, 0.1, 0.075, 0.055].map((q) => q * k)) for (let y = top - r; y > y0 + r * 0.4; y -= r * 0.4) for (let x = hw - F - r; x > r * 0.7; x -= r * 0.4) if (fits(x, y, r) && put.every(([a, b, q]) => Math.hypot(a - x, b - y) > (q + r) * 0.98)) { put.push([x, y, r]); curl(x, y, r * 0.93, n * 2.6 + 0.4, n % 2 ? -1 : 1); n++; }
  const off = (d) => archPts(a.w + 2 * d, a.spring, a.crown + d * 1.15, y0 - 0.3, 40).filter(([u]) => u >= -1e-6), bw = 0.05 * Math.min(1.8, k); chain(g, off(0.11 + bw / 2), bw, '#efe6d2', '#a84f68', '#5d6f9c', '#2b2c4c'); chain(g, [[-0.1, y1 - 0.03], [hw - 0.03, y1 - 0.03], [hw - 0.03, y0 - 0.1]], bw * 1.1, '#efe6d2', '#a84f68', '#5d6f9c', '#2b2c4c');
  glaze(g, hw, y1, R); return tex(c, true, false);
}
// the small spandrels round the arched panels and the low niches: blue ground, pale scrolls, a blank white-lined tablet (its words are not read)
export function blueSpandrel(a, hw, y0, y1, px = 440) {
  const H = y1 - y0, [c, g] = sheet(hw, H, px), P = { ...PLUM, ground: '#414a78' }; g.translate(0, -y0); g.fillStyle = P.ground; g.fillRect(0, y0, hw, H); scrolls(g, 0, y0, hw, y1, 0.03, P, 2);
  chain(g, [[-0.1, y1 - 0.02], [hw - 0.02, y1 - 0.02], [hw - 0.02, y0 - 0.1]], 0.036, '#3f8f92', '#efe4cc', '#d0a045', '#efe6d2'); void a; return tex(c, true, false);
}
// the low niches' mosaic: little diamonds of black, white, ochre and turquoise in nested lozenges (repeats every 0.32 x 0.4 m)
export function diamondTex() {
  const W = 0.32, H = 0.4, px = 960, [c, g] = canvas(W * px, H * px), n = 10, m = 10, a = W / n / 2, b = H / m / 2, R = rng(11); g.scale(px, px); g.fillStyle = '#8d8a80'; g.fillRect(0, 0, W, H);
  const col = ['#1d1f2a', '#e8e0cc', '#1d1f2a', '#c39a48', '#e8e0cc', '#1d1f2a', '#4f8f96', '#1d1f2a', '#e8e0cc', '#1d1f2a', '#c39a48'];
  for (let j = 0; j <= 2 * m; j++) for (let i = 0; i <= n; i++) { const x = (i + (j % 2) / 2) * 2 * a, y = j * b, dx = Math.abs(((x / W) % 1 + 1) % 1 - 0.5) * 2, dy = Math.abs(((y / H) % 1 + 1) % 1 - 0.5) * 2, k = Math.round((dx + dy) * 5); g.globalAlpha = 0.86 + 0.14 * R(); g.fillStyle = col[k % col.length]; g.beginPath(); g.moveTo(x - a * 0.86, y); g.lineTo(x, y - b * 0.86); g.lineTo(x + a * 0.86, y); g.lineTo(x, y + b * 0.86); g.fill(); }
  g.globalAlpha = 1; return tex(c);
}
// a small panel over the door: 'gold' a rose cartouche on ochre, 'blue' an oval landscape in a white wreath on blue, 'tablet' the pale tablet whose verses are not read (blank)
export function smallPanel(w, h, kind = 'gold', px = 520) {
  const [c, g] = sheet(w, h, px), P = kind === 'gold' ? OCHRE : PLUM, x = w / 2, y = h / 2, m = Math.min(w, h) / 2;
  if (kind === 'tablet') { const R = rng(5); g.fillStyle = '#a8946a'; g.fillRect(0, 0, w, h); for (let k = 0; k < 1500; k++) { g.fillStyle = `rgba(${R() < 0.5 ? '70,56,34' : '226,210,170'},0.12)`; g.fillRect(R() * w, R() * h, 0.01, 0.006); } g.strokeStyle = 'rgba(80,62,36,0.5)'; g.lineWidth = 0.004; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(w * i / 4, 0.04); g.lineTo(w * i / 4, h - 0.04); g.stroke(); } chain(g, frame(w, h, 0.03), 0.03, '#c9a24e', '#7a3a50', '#3f4270', '#2b2c4c'); return tex(c, true, false); }
  g.fillStyle = P.ground; g.fillRect(0, 0, w, h); scrolls(g, 0, 0, w, h, 0.032, P, 1);
  if (kind === 'gold') cartouche(g, x, y, Math.min(m * 0.8, w * 0.4), m * 0.72, '#a84f68', '#efe4cc', '#4a2f52', () => { scrolls(g, x - m, y - m, x + m, y + m, 0.03, WHITE, 3); basketHeap(g, x, y - m * 0.5, m * 0.9); }, 3);
  else { cartouche(g, x, y, Math.min(m * 0.82, w * 0.42), m * 0.78, '#efe6d2', '#c9a24e', '#2b2c4c', () => { for (let k = 0; k < 10; k++) rose(g, x + Math.cos(k / 10 * TAU) * m * 0.52, y + Math.sin(k / 10 * TAU) * m * 0.52, m * 0.1, DUST[k % 2], k); }, 4); landscape(g, x, y, m * 0.28, m * 0.36, 0.3); }
  chain(g, frame(w, h, 0.036), 0.036, '#c9a24e', '#7a3a50', '#3f4270', '#2b2c4c'); return tex(c, true, false);
}
// the vestibule's tympanum (r32), w x h: rose and gold scrolls on blue, in the middle a yellow cusped field with a black eight-sided tablet: the basmala
export function tympanum(w, h, inner, outer, words, px = 420) {
  const [c, g] = sheet(w, h, px), x = w / 2, y0 = inner.spring, P = { ground: '#3a4f92', stem: ['#d0a045', '#c98a9a'], leaf: ['#7fb0c8', '#efe4cc', '#6f8fc0', '#d08d9c'], flower: [DUST[1], DUST[0], [INK.gold, INK.cream, INK.ochre]], small: ['#d08d9c', '#efe4cc', '#7fb0c8', '#d0a045'], eye: INK.gold };
  g.translate(0, -y0); g.fillStyle = P.ground; g.fillRect(0, y0, w, h); scrolls(g, 0, y0, w, y0 + h, 0.05, P, 2);
  const cy = outer.crown - (outer.crown - inner.crown) * 0.53, b = (outer.crown - inner.crown) * 0.3; for (const e of [-1, 1]) for (const [d, r, s] of [[0.52, 0.075, 1], [0.72, 0.055, -1]]) { g.strokeStyle = '#e0b85a'; g.lineWidth = 0.02; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 30; i++) { const t = i / 30, q = r * (1 - 0.7 * t), k = (e > 0 ? Math.PI : 0) + e * s * t * 1.3 * TAU; g.lineTo(x + e * d + Math.cos(k) * q, cy - 0.12 - (d - 0.5) * 0.4 + Math.sin(k) * q); } g.stroke(); }
  cartouche(g, x, cy, b * 1.55, b * 1.12, '#e3bf62', '#8fc4d8', '#a84f68', () => scrolls(g, x - b * 1.6, cy - b * 1.2, x + b * 1.6, cy + b * 1.2, 0.034, { ...OCHRE, ground: '#e3bf62' }, 4), 3);
  const oct = (k) => { const A = b * 0.9 * k, B = b * 0.62 * k, q = b * 0.18; g.beginPath(); for (const [u, v] of [[-A + q, -B], [A - q, -B], [A, -B + q], [A, B - q], [A - q, B], [-A + q, B], [-A, B - q], [-A, -B + q]]) g.lineTo(x + u, cy + v); g.closePath(); g.fill(); }; g.fillStyle = '#2f4a86'; oct(1.16); g.fillStyle = '#7fb8d0'; oct(1.08); g.fillStyle = '#15161c'; oct(1);
  g.save(); g.translate(x, cy); words(g, b * 1.55, b * 0.8); g.restore();
  const vine = [0.036, '#e3c878', '#a84f68', '#2f4a86', '#1d1f2a'];
  chain(g, archPts(outer.w - 0.05, outer.spring, outer.crown - 0.035, y0 - 0.2, 40).map(([u, y]) => [x + u, y]), ...vine); chain(g, segPts(inner.w + 0.06, inner.spring, inner.crown + 0.045, y0 - 0.2, 30).map(([u, y]) => [x + u, y]), ...vine);
  glaze(g, w, y0 + h, rng(3), 0.2); return tex(c, true, false);
}
