// The great wall panels of the north iwan's chamber (r19), each wall one framed picture at its true size: 'light', on the walls of the back arm: a pointed
// field edged in blue with white palmettes, full of rose sprays on cream and lilac, in its middle a wide blue vase heaped with roses over a
// tablet, below it an oval and two more vases; 'dark', in the side arms: a deep blue and maroon field of fine flowers with an ogee within an ogee
// and a small medallion. The real tablets carry prayers that have not been read here: they are left dark and plain (NOTES.md#inscriptions).
import { rng } from "../../../noise.js";
import { canvas, tex } from "./sheet.js";
import { archPts } from "../arch-profile.js";
import { TAU, INK, rose, blossom, leaf, scrolls, chain, glaze } from "./arabesque.js";
import { PLUM, WHITE, OCHRE, DUST, basketHeap, cartouche, landscape } from "./strips.js";

const LILAC = { ...WHITE, ground: '#cfc4cf' }, NIGHT = { ground: '#262a4a', stem: ['#8a5a48', '#a98a5c'], leaf: ['#4f6f8c', '#8c4a5c', '#4f7f78', '#a98a5c'], flower: [['#8c3a50', '#b9748a', '#4a1a2a'], ['#a0573c', '#c9955c', '#5c2c1c'], ['#4a5f9c', '#8fa5c8', '#26305c']], small: ['#b9748a', '#c9b48c', '#6f8fb0', '#a0573c'], eye: '#d0a045' };
const MAROON = { ...NIGHT, ground: '#4c2236', leaf: ['#5f7f9c', '#c08a96', '#5c8c80', '#c9a25c'] };
// a wide two-handled vase, w across, standing at (x, y), y up
function bigVase(g, x, y, w) {
  basketHeap(g, x, y + w * 0.34, w * 0.95, '#3f5f9c'); g.fillStyle = '#3f5f9c'; g.beginPath(); g.moveTo(x - w * 0.42, y + w * 0.62); g.bezierCurveTo(x - w * 0.52, y + w * 0.3, x - w * 0.24, y + w * 0.16, x - w * 0.1, y + w * 0.12); g.lineTo(x - w * 0.22, y); g.lineTo(x + w * 0.22, y); g.lineTo(x + w * 0.1, y + w * 0.12); g.bezierCurveTo(x + w * 0.24, y + w * 0.16, x + w * 0.52, y + w * 0.3, x + w * 0.42, y + w * 0.62); g.closePath(); g.fill();
  g.strokeStyle = '#8fb8d8'; g.lineWidth = w * 0.02; g.stroke(); for (const e of [-1, 1]) { g.beginPath(); g.arc(x + e * w * 0.5, y + w * 0.5, w * 0.1, 0, TAU); g.stroke(); } for (let i = -3; i <= 3; i++) blossom(g, x + i * w * 0.1, y + w * 0.42, w * 0.035, i % 2 ? '#efe4cc' : '#d08d9c', INK.gold, 5, i); for (let i = -2; i <= 2; i++) leaf(g, x, y + w * 0.16, w * 0.2, Math.PI / 2 + i * 0.4, '#8fb8d8');
}
export function iwanPanel(w, h, kind = 'light', px = 300) {
  const S = Math.min(px, 1500 / Math.max(w, h)), [c, g] = canvas(Math.round(w * S), Math.round(h * S)), R = rng(67), x = w / 2, light = kind === 'light'; g.setTransform(c.width / w, 0, 0, -c.height / h, 0, c.height);
  const b = 0.11, hw = w / 2 - b - 0.1, rise = Math.min(hw * 0.78, h * 0.36), sp = h - b - 0.08 - rise, path = (d) => { g.beginPath(); archPts(2 * (hw - d), sp, h - b - 0.08 - d * 1.2, b, 30).forEach(([u, y]) => g.lineTo(x + u, y)); g.closePath(); }, line = (d, col, lw) => { path(d); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); };
  // the corners over the arch, the field
  g.fillStyle = light ? PLUM.ground : MAROON.ground; g.fillRect(0, 0, w, h); scrolls(g, 0, 0, w, h, 0.06, light ? { ...PLUM, ground: '#4a4a86' } : MAROON, 2);
  for (const e of [-1, 1]) cartouche(g, x + e * (w / 2 - b - 0.2), h - b - 0.2, 0.15, 0.14, light ? '#d9b66c' : '#26305c', '#efe4cc', '#4a2f52', () => rose(g, x + e * (w / 2 - b - 0.2), h - b - 0.2, 0.08, DUST[0]), 3);
  g.save(); path(0); g.clip(); const P = light ? LILAC : NIGHT; g.fillStyle = P.ground; g.fillRect(0, 0, w, h); scrolls(g, 0, 0, w, h, 0.064, P, 5);
  if (light) {
    // sprays of full roses all over, thicker toward the edge
    for (let i = 0; i < w * h * 9; i++) { const X = b + R() * (w - 2 * b), Y = b + R() * (h - 2 * b), r = 0.03 + R() * 0.022; if (Math.abs(X - x) < hw * 0.42 && Math.abs(Y - h * 0.42) < h * 0.3) continue; for (const q of [0.5, 2.2, 4.2]) leaf(g, X, Y, r * 2.3, q + i, i % 3 ? '#5f7f52' : '#4a6f86'); rose(g, X, Y, r, DUST[i % 3 === 2 ? 1 : 0], i); }
    const v = Math.min(hw * 0.95, h * 0.27), ty = h * 0.4; cartouche(g, x, h * 0.5, Math.min(hw * 0.66, v * 0.95), h * 0.33, OCHRE.ground, '#efe4cc', '#3f4f86', () => { scrolls(g, x - v, h * 0.1, x + v, h * 0.9, 0.045, OCHRE, 1); }, 2);
    bigVase(g, x, ty + v * 0.26, v); const A = v * 0.42, B = v * 0.26; for (const [k, col] of [[1.16, '#3f5f9c'], [1.08, '#efe4cc'], [1, '#1d1e28']]) { g.fillStyle = col; g.fillRect(x - A * k, ty - B * k, 2 * A * k, 2 * B * k); }
    for (const [k, col] of [[1.12, '#efe4cc'], [1, '#3f5f9c']]) { g.fillStyle = col; g.beginPath(); g.ellipse(x, h * 0.245, v * 0.3 * k, v * 0.13 * k, 0, 0, TAU); g.fill(); } for (let i = -2; i <= 2; i++) blossom(g, x + i * v * 0.1, h * 0.245, v * 0.035, i % 2 ? '#d08d9c' : '#efe4cc', INK.gold, 5, i);
    for (const e of [-1, 1]) { const X = x + e * hw * 0.62; if (hw > 0.9) { bigVase(g, X, b + 0.06, Math.min(hw * 0.42, 0.5)); landscape(g, x + e * hw * 0.74, h * 0.5, 0.085, 0.11, 0.3); } } basketHeap(g, x, b + 0.04, v * 0.55, '#a84f68');
    basketHeap(g, x, h - b - rise * 0.62, v * 0.4, '#3f5f9c');
  } else {
    // roses in ranks on the dark ground, two ogees within one another
    for (const [d, col, gr] of [[hw * 0.16, '#a98a5c', MAROON], [hw * 0.42, '#6f8fb0', NIGHT], [hw * 0.66, '#a98a5c', MAROON]]) { path(d); g.save(); g.clip(); g.fillStyle = gr.ground; g.fillRect(0, b + d * 0.9, w, h); scrolls(g, 0, b + d * 0.9, w, h, 0.055, gr, 3); g.restore(); line(d, '#1a1524', 0.05); line(d, col, 0.026); line(d, '#d9c7a0', 0.008); }
    for (let j = 0; j < h / 0.3; j++) for (let i = 0; i < w / 0.3; i++) { const X = (i + (j % 2) / 2 + 0.25) * 0.3, Y = b + (j + 0.4) * 0.3; for (const q of [0.4, 1.6, 2.8, 4.1, 5.3]) leaf(g, X, Y, 0.085, q, (i + j) % 2 ? '#4f6f8c' : '#4f7f78'); rose(g, X, Y, 0.037, NIGHT.flower[(i + j) % 3], i); }
    cartouche(g, x, h * 0.47, hw * 0.24, h * 0.16, '#8c3a50', '#d9c7a0', '#1a1524', () => { scrolls(g, x - hw, 0, x + hw, h, 0.05, MAROON, 1); basketHeap(g, x, h * 0.47 - hw * 0.2, hw * 0.36, '#3f5f9c'); }, 3); bigVase(g, x, b + 0.05, Math.min(hw * 0.5, 0.75));
  }
  g.restore(); line(0, '#1d2650', 0.13); line(0, light ? '#4f7fb0' : '#5c3a52', 0.1);
  { const A = archPts(2 * hw, sp, h - b - 0.08, b, 30); chain(g, A.map(([u, y]) => [x + u, y]), 0.085, light ? '#3f5f9c' : '#5c3a52', '#efe4cc', light ? '#d08d9c' : '#c9a25c', '#efe4cc'); }
  chain(g, [[b / 2, -0.1], [b / 2, h - b / 2], [w - b / 2, h - b / 2], [w - b / 2, -0.1]], b, light ? '#d0a045' : '#3f8f92', '#a84f68', '#3f4f86', '#1d2650'); chain(g, [[0, b / 2], [w, b / 2]], b, light ? '#d0a045' : '#3f8f92', '#a84f68', '#3f4f86', '#1d2650');
  glaze(g, w, h, R, 0.2); return tex(c, true, false);
}
