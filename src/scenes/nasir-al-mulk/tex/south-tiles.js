// The south iwan's tiles (Nasir al-Mulk; r38): on the great spandrel a pale ground crowded with small roses, over it fine blue-grey vines that
// curl along the arch, in each corner a turquoise medallion of three lobes, round it all a mauve border; the square panels between the
// storeys: blue, in the middle an eight-lobed ochre wreath round a small dark tablet; in the recess a row of long rose cartouches in ochre frames
// and under it pointed panels, the middle one pale with a tablet, ochre and turquoise shields, the side ones deep blue-violet with two
// ochre stars; the strips on the piers: big roses up a blue ground, or white-lined rosettes. The tablets carry writing that has not been
// read: they are left dark and plain (NOTES.md#inscriptions). Metres, y up. (Drawings, not parts: no meta, no build.)
import { rng } from "../../../noise.js";
import { canvas, tex } from "./sheet.js";
import { archPts } from "../arch-profile.js";
import { TAU, INK, rose, blossom, leaf, scrolls, chain, glaze } from "./arabesque.js";
import { DUST, basketHeap, cartouche } from "./strips.js";

const PALE = '#ddd0c4', VINE = '#56607f', MAUVE = '#7f7396', BLUE = '#3f5590', DEEP = '#33365e', OCH = '#b88a48', TURQ = '#3c8a9c';
const ROSES = [DUST[0], DUST[1], ['#a3547c', '#cf93ac', '#5c2748']];
const P_DEEP = { ground: DEEP, stem: ['#c9b4b4', '#6f86b4'], leaf: ['#6f8fb8', '#b98aa8', '#cfc3bd', '#4f8f9c'], flower: ROSES, small: ['#cf93ac', '#d9cdbd', '#7f97c4'], eye: INK.gold };
const P_BLUE = { ...P_DEEP, ground: BLUE, stem: ['#27356a', '#8fb0d0'], leaf: ['#2a7f94', '#27356a', '#8fb0d0', '#b98aa8'] };
const P_OCH = { ...P_DEEP, ground: OCH, stem: ['#5c3440', '#4a5a8c'], leaf: ['#7a3f4c', '#4a5a8c', '#5f7f62', '#d9b978'] };
const P_MAUVE = { ...P_DEEP, ground: MAUVE, stem: ['#3a3f70', '#d5c6cc'], leaf: ['#3f5590', '#d5c6cc', '#a84f68', '#4f8f9c'] };

function sheet(w, h, px) { const [c, g] = canvas(Math.round(w * px), Math.round(h * px)); g.setTransform(c.width / w, 0, 0, -c.height / h, 0, c.height); return [c, g]; }
// a ground strewn with small roses, buds and leaves, thick as on the building; s: a rose's radius
function strewn(g, R, x0, y0, x1, y1, s, leaves = ['#3f6f86', '#4a5a8c', '#5f8a7c'], n = 1) {
  const d = s * 3.1; for (let j = 0; j * d < y1 - y0 + d; j++) for (let i = 0; i * d < x1 - x0 + d; i++) {
    const x = x0 + (i + (j % 2) / 2 + (R() - 0.5) * 0.4) * d, y = y0 + (j + (R() - 0.5) * 0.4) * d, a = R() * TAU;
    for (let k = 0; k < 4 * n; k++) leaf(g, x + Math.cos(a + k * 1.6) * s * 0.7, y + Math.sin(a + k * 1.6) * s * 0.7, s * 1.25, a + k * 1.6 + 0.3, leaves[(i + j + k) % leaves.length]);
    rose(g, x, y, s * (0.72 + 0.4 * R()), ROSES[(i * 2 + j) % 3], a); blossom(g, x + d * 0.5, y + d * 0.18, s * 0.3, (i + j) % 2 ? '#5d6f9c' : '#c48a9c', INK.gold, 5, a);
  }
}
// one curl of a vine: a dark line with a pale heart, winding in, small leaves on its outside
function curl(g, x, y, r, a0, s, col = VINE) {
  const at = (t) => { const q = r * (1 - 0.8 * t), b = a0 + s * t * 1.5 * TAU; return [x + Math.cos(b) * q, y + Math.sin(b) * q, b]; };
  for (const [lw, c] of [[r * 0.15, col], [r * 0.05, '#a9adc0']]) { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 44; i++) g.lineTo(...at(i / 44).slice(0, 2)); g.stroke(); }
  for (let i = 1; i < 9; i++) { const [X, Y, b] = at(i / 10); leaf(g, X, Y, r * 0.24, b + s * 0.6, col); }
}
// a lobed shield: n round lobes about (x, y), reach r, a point toward `up`
function lobed(g, x, y, r, n, amp, fill, line, inner = null, sy = 1) {
  const path = (k) => { g.beginPath(); for (let i = 0; i <= 160; i++) { const t = i / 160 * TAU, q = r * k * (1 - amp + amp * Math.abs(Math.cos(n / 2 * t))); g.lineTo(x + Math.cos(t) * q, y + Math.sin(t) * q * sy); } g.closePath(); };
  path(1.05); g.fillStyle = '#2b2f55'; g.fill(); path(1.015); g.fillStyle = line; g.fill(); path(0.96); g.fillStyle = fill; g.fill(); if (inner) { g.save(); path(0.95); g.clip(); inner(); g.restore(); }
}
// a plain dark tablet, its writing not read
const tablet = (g, x, y, w, h, rim = '#a5523c') => { for (const [k, c] of [[0.035, '#2b2f55'], [0.028, rim], [0.008, '#d9cdbd'], [0, '#46506e'], [-0.028, '#a9b0c4'], [-0.033, '#3f4866']]) { g.fillStyle = c; g.fillRect(x - w / 2 - k, y - h / 2 - k, w + 2 * k, h + 2 * k); } };

// the right half of the great spandrel (mirrored by the material)
export function paleSpandrel(a, hw, y0, y1) {
  const H = y1 - y0, [c, g] = sheet(hw, H, 1500 / Math.max(hw, H)), R = rng(41); g.translate(0, -y0); g.fillStyle = PALE; g.fillRect(0, y0, hw, H);
  strewn(g, R, 0, y0, hw, y1, 0.026);
  const q = archPts(a.w, a.spring, a.crown, a.spring, 40), edge = (u) => { for (let i = 1; i < q.length; i++) if (q[i][0] >= u && q[i - 1][0] <= u) return Math.max(q[i][1], q[i - 1][1]); return u > a.w / 2 ? y0 : a.crown; };
  const B = 0.2, top = y1 - B, mx = hw - B - 0.36, my = top - 0.4, fits = (x, y, r) => { if (Math.hypot(x - mx, y - my) < r + 0.36) return false; for (let t = 0; t < 14; t++) { const U = Math.abs(x + Math.cos(t / 14 * TAU) * r), V = y + Math.sin(t / 14 * TAU) * r; if (V < edge(U) + 0.3 && U < a.w / 2 + 0.2) return false; } return true; }, put = [];
  for (const r of [0.23, 0.19, 0.15, 0.11, 0.08]) for (let y = top - r - 0.02; y > y0 + r * 0.4; y -= r * 0.3) for (let x = hw - B - r - 0.02; x > r * 0.6; x -= r * 0.3) if (fits(x, y, r) && put.every(([X, Y, s]) => Math.hypot(X - x, Y - y) > (s + r) * 1.0)) { curl(g, x, y, r * 0.95, put.length * 2.3, put.length % 2 ? 1 : -1); put.push([x, y, r]); }
  // the medallion: three turquoise lobes in the corner, lying across it, a mauve heart
  for (const pass of [0, 1, 2]) for (const [dx, dy, r] of [[0.21, 0.21, 0.17], [-0.2, 0.06, 0.17], [0.06, -0.2, 0.17], [0, 0, 0.24]]) { const X = mx + dx, Y = my + dy; g.fillStyle = [VINE, '#b9c9cc', TURQ][pass]; g.beginPath(); for (let i = 0; i <= 60; i++) { const t = i / 60 * TAU, k = (r + [0.018, 0.009, 0][pass]) * (0.9 + 0.1 * Math.abs(Math.cos(4 * t))); g.lineTo(X + Math.cos(t) * k, Y + Math.sin(t) * k); } g.fill(); if (pass === 2) { for (let k = 0; k < 9; k++) leaf(g, X, Y, r * 0.82, k / 9 * TAU + dx * 9, k % 2 ? '#2a5f86' : '#74b4bc'); rose(g, X, Y, r * 0.4, ROSES[1], dx * 9); } }
  lobed(g, mx, my, 0.13, 8, 0.12, MAUVE, '#d5c6cc', () => rose(g, mx, my, 0.075, ROSES[0]));
  // the borders: mauve with a fine chain between turquoise lines, along the arch and round the frame
  const off = (d) => archPts(a.w + 2 * d, a.spring, a.crown + d * 1.15, y0 - 0.3, 40).filter(([u]) => u >= -1e-6), frame = (d) => [[-0.1, y1 - d], [hw - d, y1 - d], [hw - d, y0 - 0.1]], stroke = (pts, w, col) => { g.lineJoin = 'miter'; g.lineCap = 'butt'; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); };
  for (const l of [(d) => off(0.04 + d), frame]) { stroke(l(0.1), 0.19, '#2f7f94'); stroke(l(0.1), 0.17, MAUVE); chain(g, l(0.055), 0.05, '#5a6496', '#cf93ac', '#cbbdc6', '#a8a0b8'); chain(g, l(0.145), 0.05, '#93708e', '#d5c6cc', '#4a5a8c', '#a8a0b8'); stroke(l(0.1), 0.012, '#33406e'); }
  glaze(g, hw, y1, R); return tex(c, true, false);
}
export function blueSquare(w, h) {
  const [c, g] = sheet(w, h, 520), R = rng(43), x = w / 2, y = h / 2, m = Math.min(w, h) / 2; g.fillStyle = BLUE; g.fillRect(0, 0, w, h); scrolls(g, 0, 0, w, h, 0.05, P_BLUE, 2);
  lobed(g, x, y, m * 0.66, 8, 0.2, OCH, '#dcb878', () => { scrolls(g, 0, 0, w, h, 0.045, P_OCH, 1); for (let i = 0; i < 8; i++) { const t = (i + 0.5) / 8 * TAU; rose(g, x + Math.cos(t) * m * 0.46, y + Math.sin(t) * m * 0.46, m * 0.075, ROSES[i % 3], i); } });
  lobed(g, x, y, m * 0.36, 8, 0.22, '#4a5fa4', '#d5c6cc', () => scrolls(g, x - m, y - m, x + m, y + m, 0.035, P_MAUVE, 3)); tablet(g, x, y, m * 0.34, m * 0.36, '#4a5fa4');
  const f = (d) => [[d, d], [w - d, d], [w - d, h - d], [d, h - d], [d, d]]; g.strokeStyle = '#6f97b8'; g.lineWidth = 0.07; g.strokeRect(0.115, 0.115, w - 0.23, h - 0.23); g.strokeStyle = '#33406e'; g.lineWidth = 0.008; for (const d of [0.08, 0.15]) g.strokeRect(d, d, w - 2 * d, h - 2 * d);
  chain(g, f(0.038), 0.076, '#6a4458', '#b98aa8', '#c08a5c', '#33406e'); glaze(g, w, h, R); return tex(c, true, false);
}
// a long cartouche panel of the row over the recess's panels
export function friezeRow(w, h) {
  const [c, g] = sheet(w, h, 460), R = rng(47), y = h / 2; g.fillStyle = '#8a6a44'; g.fillRect(0, 0, w, h); scrolls(g, 0, 0, w, h, 0.03, { ...P_OCH, ground: '#8a6a44' }, 1);
  const b = 0.08, k = 0.09; g.beginPath(); [[b + k, b], [w - b - k, b], [w - b, b + k], [w - b, h - b - k], [w - b - k, h - b], [b + k, h - b], [b, h - b - k], [b, b + k]].forEach(([X, Y]) => g.lineTo(X, Y)); g.closePath(); g.fillStyle = MAUVE; g.fill(); g.save(); g.clip(); strewn(g, R, 0, 0, w, h, 0.03, ['#3a3f70', '#4a5a8c', '#d5c6cc']);
  const n = Math.max(3, Math.round(w / 0.62) | 1); for (let i = 0; i < n; i++) { const x = (i + 0.5) / n * w, e = i === (n - 1) / 2; lobed(g, x, y, h * (e ? 0.26 : 0.23), 6, 0.16, e ? '#cfc0b8' : i % 2 ? '#7a4a78' : OCH, '#d9c7b8', () => { if (e) { scrolls(g, x - h, 0, x + h, h, 0.024, { ...P_MAUVE, ground: '#cfc0b8' }, 1); for (const [k, col] of [[0.14, '#33406e'], [0.125, '#d9cdbd'], [0.11, '#46599c']]) { g.fillStyle = col; g.beginPath(); g.arc(x, y, h * k, 0, TAU); g.fill(); } } else basketHeap(g, x, y - h * 0.13, h * 0.3, '#4a5a8c'); }); }
  g.restore(); g.strokeStyle = '#33406e'; g.lineWidth = 0.014; g.stroke(); g.strokeStyle = '#3f8f9c'; g.lineWidth = 0.014; g.strokeRect(0.02, 0.02, w - 0.04, h - 0.04); glaze(g, w, h, R); return tex(c, true, false);
}
// a tall panel with a pointed field; a: the brick arch round it, { w, spring, crown } from the panel's foot
export function archPanel(w, h, a, kind) {
  const [c, g] = sheet(w, h, Math.min(440, 1400 / h)), R = rng(53), x = w / 2, mid = kind === 'mid', C = mid ? P_MAUVE : { ...P_OCH, ground: '#a98350' }, F = (d) => archPts(a.w - 2 * d, a.spring - d * 0.2, a.crown - d * 1.25, d, 36).map(([u, y]) => [x + u, y]), path = (d) => { g.beginPath(); F(d).forEach((p) => g.lineTo(...p)); g.closePath(); };
  g.fillStyle = C.ground; g.fillRect(0, 0, w, h); scrolls(g, 0, 0, w, h, 0.04, C, 3); for (const e of [-1, 1]) lobed(g, x + e * w * 0.38, h - 0.2, mid ? 0.1 : 0.075, 6, 0.15, mid ? OCH : '#4a5fa4', '#d5c6cc', () => rose(g, x + e * w * 0.38, h - 0.2, 0.05, ROSES[0]));
  path(0); g.fillStyle = mid ? '#6f5638' : '#343a68'; g.fill(); g.save(); path(0); g.clip(); scrolls(g, 0, 0, w, h, 0.03, mid ? { ...P_OCH, ground: '#6f5638' } : P_DEEP, 1); g.restore();
  const m = mid ? 0.2 : 0.13; path(m); g.save(); g.clip(); g.fillStyle = mid ? '#c9bac0' : '#403c68'; g.fillRect(0, 0, w, h); strewn(g, R, 0, 0, w, h, mid ? 0.026 : 0.036, mid ? ['#5a6496', '#8a7fa6', '#4f8f9c'] : ['#8f86b0', '#5a78ac', '#cfc3bd', '#4a4a86'], mid ? 1 : 1.5);
  if (mid) {
    const W = a.w / 2 - m; for (const e of [-1, 1]) for (const [t, r] of [[0.16, 0.17], [0.3, 0.16], [0.5, 0.15], [0.62, 0.17], [0.76, 0.2]]) curl(g, x + e * (W - r - 0.04), h * t, r, e > 0 ? 0 : Math.PI, e * (t > 0.4 ? 1 : -1), '#4a5078');
    lobed(g, x, h * 0.77, 0.27, 6, 0.24, OCH, '#dcb878', () => { scrolls(g, 0, 0, w, h, 0.035, P_OCH, 2); rose(g, x, h * 0.77, 0.07, ROSES[2]); }); lobed(g, x, h * 0.63, 0.25, 8, 0.12, TURQ, '#b9c9cc', () => { for (let k = 0; k < 9; k++) leaf(g, x, h * 0.62, 0.22, k / 8 * Math.PI, '#74b4bc'); basketHeap(g, x, h * 0.6, 0.26, '#a5523c'); }, 0.8);
    tablet(g, x, h * 0.5, 0.52, 0.42); for (const e of [-1, 1]) lobed(g, x + e * 0.36, h * 0.33, 0.22, 6, 0.2, OCH, '#dcb878', () => { scrolls(g, 0, 0, w, h, 0.035, P_OCH, 1); curl(g, x + e * 0.38, h * 0.33, 0.12, 0, e, '#5c3440'); }, 0.8); lobed(g, x, h * 0.36, 0.17, 2, 0.02, '#46599c', '#a9b4d0', () => scrolls(g, x - 0.3, h * 0.2, x + 0.3, h * 0.5, 0.025, P_MAUVE, 1), 0.55);
    lobed(g, x, h * 0.18, 0.3, 8, 0.1, OCH, '#dcb878', () => { scrolls(g, 0, 0, w, h, 0.035, P_OCH, 4); basketHeap(g, x, h * 0.18 - 0.2, 0.42, '#4f8f9c'); });
  } else {
    for (const t of [0.12, 0.32, 0.46, 0.62]) for (const e of [-1, 1]) { rose(g, x + e * a.w * 0.24, h * t, 0.062, ROSES[0], t * 9); for (let k = 0; k < 6; k++) leaf(g, x + e * a.w * 0.24, h * t, 0.15, k + t, '#cfc3bd'); rose(g, x + e * a.w * 0.24, h * t, 0.06, ROSES[0], t * 9); }
    lobed(g, x, h * 0.5, 0.22, 8, 0.14, '#7a4a78', '#b9a8c4', () => { strewn(g, R, x - 0.3, h * 0.4, x + 0.3, h * 0.6, 0.03); blossom(g, x, h * 0.5, 0.06, INK.gold, '#a5523c', 6); });
    for (const t of [0.24, 0.76]) { lobed(g, x, h * t, 0.25, 8, 0.2, OCH, '#dcb878', () => scrolls(g, 0, 0, w, h, 0.03, P_OCH, 2)); lobed(g, x, h * t, 0.12, 8, 0.12, '#46599c', '#dcb878'); g.strokeStyle = '#a9b4d0'; g.lineWidth = 0.007; g.beginPath(); g.arc(x, h * t, 0.085, 0, TAU); g.stroke(); }
  }
  g.restore(); const ln = F(m).map((p) => p); ln.push(ln[0]); for (const [lw, col] of [[0.03, '#2b2f55'], [0.014, mid ? '#8fb0c0' : '#7f97c4']]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); ln.forEach((p) => g.lineTo(...p)); g.stroke(); }
  g.strokeStyle = '#3f8f9c'; g.lineWidth = 0.014; path(0.02); g.stroke(); glaze(g, w, h, R); return tex(c, true, false);
}
// the pier strips, 0.5 x 1.24 m a repeat: 'roses', the iwan's own piers: full roses up a blue ground between white-dotted edges; 'rosettes', the outer
// ones: rosettes in white lines and small dark rings by turns
export function southStrip(kind) {
  const W = 0.5, H = 1.24, [c, g] = sheet(W, H, 440), R = rng(59), x = W / 2, big = kind === 'roses'; g.fillStyle = big ? '#35508c' : '#6a6492'; g.fillRect(0, 0, W, H); const r = H / 16 / 0.87; scrolls(g, 0.03, -r * 1.74, W, H + r, r, big ? { ...P_BLUE, ground: '#35508c' } : P_MAUVE, 2);
  const n = big ? 5 : 4; for (let j = -1; j <= n; j++) { const y = (j + 0.5) / n * H;
    if (big) { for (let k = 0; k < 8; k++) leaf(g, x, y, 0.16, k / 8 * TAU + 0.4, k % 2 ? '#4f8f9c' : '#8a7fa6'); for (const e of [-1, 1]) rose(g, x + e * 0.075, y + 0.012, 0.042, ROSES[1], j + e); rose(g, x, y + 0.045, 0.06, ROSES[2], j); rose(g, x, y - 0.02, 0.05, ROSES[0], j); for (const e of [-1, 1]) blossom(g, x + e * 0.13, y + H / n / 2, 0.02, '#cf93ac', INK.gold, 5, j); }
    else if (((j % 2) + 2) % 2) { lobed(g, x, y, 0.105, 8, 0.08, '#5a3a5c', '#8a5a74', () => rose(g, x, y, 0.06, ROSES[2], j)); }
    else { lobed(g, x, y, 0.135, 6, 0.14, '#4a4a86', '#ded4d2', () => { for (let k = 0; k < 6; k++) leaf(g, x, y, 0.12, k / 6 * TAU, '#cfc3bd'); rose(g, x, y, 0.075, ROSES[0], j); }); } }
  for (const q of [0.03, W - 0.03]) chain(g, [[q, -0.02], [q, H + 0.02]], 0.06, big ? '#7a6a8c' : '#6f5a48', '#ded4d2', big ? '#c9a08c' : '#a9835c', '#2f7f94'); glaze(g, W, H, R, 0.2067); return tex(c);
}
