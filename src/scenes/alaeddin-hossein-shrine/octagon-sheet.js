// The eight-sided base under the dome, each face drawn whole (c2015-minaret at full size, v-kwn93s7-117): a yellow ground with a fine net of small
// stars along the top; under it three fields parted by slim upright strips: pointed arches filled with star mosaic at its true, small scale, and
// between them the window; navy corners with square frets (the photo shows square Kufic there; its words are not legible, so frets stand for it).
// The four short faces are paler: one arch of ivory and turquoise stars in a net of yellow.
import { rng } from '../../tex.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/octagon-sheet', name: { fa: 'کاشی پایهٔ هشت‌ضلعی گنبد', en: "Tile of the dome's eight-sided base" },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 7, d: 0, h: 3.6 },
  sources: ['reference photos c2015-minaret, v-kwn93s7-117 (SOURCES.md)'],
  budget: { tris: 0, textures: 2 },
};
const Yl = '#bd9040', Iv = '#efe6cc', Nv = '#1f2c58', Tq = '#2f8f97', Rd = '#8a3b2a', Bl = '#15181f';
const star = (g, x, y, r, n, k, a = 0) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const t = a + i / n * Math.PI, q = i % 2 ? r * k : r; g.lineTo(x + Math.sin(t) * q, y - Math.cos(t) * q); } g.closePath(); };
// star mosaic: twelve-pointed stars on a square net, eight-pointed ones between, small darts; p: the net's pitch in pixels
export function mosaic(g, x0, y0, x1, y1, p, C) { g.fillStyle = C.ground; g.fillRect(x0, y0, x1 - x0, y1 - y0); const line = (w) => { g.strokeStyle = C.line; g.lineWidth = w; g.stroke(); }; for (let y = y0 - p; y < y1 + p; y += p) for (let x = x0 - p; x < x1 + p; x += p) {
  g.strokeStyle = C.line; g.lineWidth = p * 0.045; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; g.beginPath(); g.moveTo(x + Math.cos(a) * p * 0.3, y + Math.sin(a) * p * 0.3); g.lineTo(x + Math.cos(a) * p * 0.52, y + Math.sin(a) * p * 0.52); g.stroke(); }
  for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * 6.2832; g.fillStyle = i % 2 ? C.a : C.b; g.beginPath(); g.ellipse(x + Math.cos(a) * p * 0.4, y + Math.sin(a) * p * 0.4, p * 0.085, p * 0.05, a, 0, 7); g.fill(); }
  star(g, x, y, p * 0.29, 12, 0.6); g.fillStyle = C.star; g.fill(); line(p * 0.04); star(g, x, y, p * 0.13, 6, 0.55); g.fillStyle = C.eye; g.fill();
  const u = x + p / 2, v = y + p / 2; star(g, u, v, p * 0.21, 8, 0.6); g.fillStyle = C.star2; g.fill(); line(p * 0.035); g.fillStyle = C.eye; g.fillRect(u - p * 0.05, v - p * 0.05, p * 0.1, p * 0.1); for (const [a, b] of [[u, y], [x, v]]) { g.save(); g.translate(a, b); g.rotate(Math.PI / 4); g.fillStyle = C.b; g.fillRect(-p * 0.075, -p * 0.075, p * 0.15, p * 0.15); g.restore(); } } }
// a square fret: arms that turn round the middle, in white on turquoise
function fret(g, x, y, s, a = 0) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = Tq; g.fillRect(-s / 2, -s / 2, s, s); g.strokeStyle = Iv; g.lineWidth = s * 0.075; g.strokeRect(-s * 0.44, -s * 0.44, s * 0.88, s * 0.88); for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -s * 0.3); g.lineTo(s * 0.3, -s * 0.3); g.lineTo(s * 0.3, -s * 0.12); g.lineTo(s * 0.14, -s * 0.12); g.stroke(); } g.restore(); }
const pointed = (g, x, w, y0, ys, ya) => { g.beginPath(); g.moveTo(x - w / 2, y0); g.lineTo(x - w / 2, ys); g.bezierCurveTo(x - w / 2, ys - (ys - ya) * 0.55, x - w * 0.26, ya + (ys - ya) * 0.16, x, ya); g.bezierCurveTo(x + w * 0.26, ya + (ys - ya) * 0.16, x + w / 2, ys - (ys - ya) * 0.55, x + w / 2, ys); g.lineTo(x + w / 2, y0); g.closePath(); };
// yellow ground with a net of ivory hexagon stars and dark points
function yellow(g, W, H, p) { g.fillStyle = Yl; g.fillRect(0, 0, W, H); for (let j = -1; j * p * 0.866 < H + p; j++) for (let i = -1; i * p < W + p; i++) { const x = (i + (j % 2 ? 0.5 : 0)) * p, y = j * p * 0.866; star(g, x, y, p * 0.42, 6, 0.62); g.fillStyle = '#e4c988'; g.fill(); g.strokeStyle = '#7a5a22'; g.lineWidth = p * 0.05; g.stroke(); star(g, x, y, p * 0.17, 6, 0.6); g.fillStyle = (i + j) % 2 ? Nv : Tq; g.fill(); g.fillStyle = Bl; g.beginPath(); g.arc(x + p / 2, y, p * 0.055, 0, 7); g.fill(); } }
export const FACE = { y0: 11.9, h: 3.6, long: 7.0, short: 3.4 };
export function octSheet(kind, k = 1) {
  const long = kind === 'long', S = Math.round(290 * k), W = Math.round((long ? FACE.long : FACE.short) * S), H = Math.round(FACE.h * S), [c, g] = canvas(W, H), m = (v) => v * S, X = (x) => W / 2 + m(x), Y = (y) => H - m(y - FACE.y0), R = rng(long ? 5 : 6);
  yellow(g, W, H, m(0.12)); g.fillStyle = Nv; g.fillRect(0, Y(15.42), W, m(0.05)); g.fillRect(0, Y(14.78), W, m(0.05)); g.fillStyle = Iv; g.fillRect(0, Y(14.73), W, m(0.02));
  const C = { ground: '#6d5f45', line: '#cdb98a', a: '#a8803a', b: '#4f7f7c', star: '#33405a', star2: '#b08a40', eye: '#e0d4b0' }, D = { ground: '#cbb98c', line: '#8a6a34', a: Tq, b: Iv, star: Iv, star2: Tq, eye: Rd };
  const field = (x, w, cols, frets, win) => { const x0 = X(x - w / 2), x1 = X(x + w / 2), top = Y(14.7), bot = Y(FACE.y0); g.save(); g.beginPath(); g.rect(x0, top, x1 - x0, bot - top); g.clip(); g.fillStyle = Nv; g.fillRect(x0, top, x1 - x0, bot - top); for (let i = 0; i < 26; i++) for (let j = 0; j < 12; j++) { g.fillStyle = (i + j) % 2 ? Tq : Yl; const q = m(0.035); g.fillRect(x0 + (i + 0.5) * m(0.09) - q / 2, top + (j + 0.5) * m(0.09) - q / 2, q, q); }
    if (win) for (const [a, b] of [[-0.55, 0], [0.55, 0], [0, 0.04]]) fret(g, X(x + a), Y(14.38 + b), m(0.36), Math.PI / 4); else if (frets) for (const a of [-0.68, 0.68]) fret(g, X(x + a), Y(14.42), m(0.36));
    g.save(); pointed(g, X(x), m(w - 0.26), bot + 9, Y(13.62), Y(14.42)); g.clip(); mosaic(g, x0, top, x1, bot, m(win ? 0.2 : 0.185), cols); g.restore(); pointed(g, X(x), m(w - 0.26), bot + 9, Y(13.62), Y(14.42)); g.strokeStyle = Yl; g.lineWidth = m(0.075); g.stroke(); g.strokeStyle = Iv; g.lineWidth = m(0.018); g.stroke(); g.restore(); g.strokeStyle = Yl; g.lineWidth = m(0.05); g.strokeRect(x0, top, x1 - x0, bot - top + 20); };
  // slim strips of lozenges between the fields
  const strip = (x) => { const x0 = X(x) - m(0.12), w = m(0.24); g.fillStyle = Nv; g.fillRect(x0, Y(14.7), w, H); for (let i = 0; i * m(0.26) < H; i++) { const y = Y(14.6) + i * m(0.26); g.save(); g.translate(X(x), y); g.rotate(Math.PI / 4); g.fillStyle = i % 2 ? '#7d5038' : '#b08a40'; g.fillRect(-m(0.05), -m(0.05), m(0.1), m(0.1)); g.fillStyle = Iv; g.fillRect(-m(0.02), -m(0.02), m(0.04), m(0.04)); g.restore(); for (const s of [-1, 1]) { g.fillStyle = Tq; g.fillRect(X(x) + s * m(0.085) - m(0.02), y + m(0.11), m(0.04), m(0.04)); } } g.strokeStyle = Iv; g.lineWidth = m(0.012); g.strokeRect(x0, Y(14.7), w, H); };
  if (long) { field(-2.3, 1.95, C, true); field(2.3, 1.95, C, true); field(0, 1.95, C, false, true); for (const x of [-1.16, 1.16, -3.42, 3.42]) strip(x); } else { field(0, 2.3, D, false); for (const x of [-1.4, 1.4]) strip(x); }
  for (let i = 0; i < W * H / 420; i++) { g.fillStyle = R() < 0.55 ? 'rgba(40,30,20,0.09)' : 'rgba(255,250,235,0.07)'; g.fillRect(R() * W, R() * H, 2, 2); } return tex(c, false);
}
