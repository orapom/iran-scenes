// The two end walls of the great mirrored hall, drawn after the pictures dh-hall-end (straight on), dh-hall-end-whole and dh-hall-west: five bays that answer the five rows of vaults, a turquoise band
// with gold mirror letters along the whole wall, under it a row of long panels, silver fields with blue and gold roundels, three deep pointed openings hung with quilted leather and curtains, and at
// each end a blind arch round a small window. Heights are measured down from the band's lower edge (NOTES.md, "Great hall, end walls").
import { CylinderGeometry, Group, MeshBasicMaterial } from 'three';
import { inscription } from '../../lib/script/inscription.js';
import { rng } from '../../tex.js';
import { shared } from './context.js';
import { crisp, goldMirror } from './mirror-glass.js';
import FAR from './letters/hall-ala.far.js';
import FARW from './letters/infitar.far.js';
import { shaped } from './shaped.js';
import { inside } from './inside.js';
import { prisms, rect } from './inner-kit.js';
import { Bag, arch, box, face, mirrorX, moulding, reveal } from './kit.js';
import { canvas, tex } from './sheets.js';
import { roomLight } from './room-kit.js';
import { draw } from '../../lib/script/ink.js';
import HALL from './letters/hall-name.js';
import { nameLines } from './medallions.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/hall-ends', name: { fa: 'دیوارهای شرقی و غربی شبستان امام رضا', en: "The great hall's two end walls" },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 21.8, d: 0.6, h: 7.1 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#great-hall-end-walls'],
  budget: { tris: 16000, textures: 6 },
};
export const BAY = 4.36, HALF = BAY / 2, DADO = 1.9, BAND = [5.65, 6.55], TOP = 7.05;
const LONG = 18.81, H = BAND[0] - DADO, dy = (d) => BAND[0] - d;                     // dy: so far under the band
const OUT = { x: 0, w: 3.16, y0: DADO, spring: dy(2.72), apex: dy(1.2), pow: 1.75 }, IN = { x: 0, w: 2.82, y0: DADO, spring: dy(2.9), apex: dy(1.62), pow: 1.75 }, DEEP = 0.42, ROD = dy(3.1), WIN = { x: 0, w: 0.72, y0: DADO + 0.08, spring: DADO + 0.86, apex: DADO + 1.36 };
const GOLD = '#d9a21c', BLUE = '#3c3f9e', GREEN = '#1c7a5a', PALE = '#ffffff';

// ---- the drawing of the glass. Metres; x from a bay's middle outward (both halves alike), y up from the dado. Left half of the sheet: a bay with an opening; right half: the bay with the blind arch.
const poly = (g, P, fill, line, w) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = w; g.stroke(); } };
const grey = (v) => `rgb(${v | 0},${v | 0},${Math.min(255, v * 1.03) | 0})`;
// the small cut pieces of the ground: triangles of about 5 cm, each a tone of its own, pale joints between them
function pieces(g, x0, x1, y0, y1, s, R, lo = 176) {
  const h = s * 0.866; for (let j = Math.floor(y0 / h); j * h < y1; j++) for (let i = Math.floor(x0 / s) - 1; i * s < x1 + s; i++) { const a = (i + (j & 1) / 2) * s, b = j * h, up = [[a, b], [a + s, b], [a + s / 2, b + h]], dn = [[a + s, b], [a + s / 2, b + h], [a + s * 1.5, b + h]]; for (const P of [up, dn]) poly(g, P, grey(lo + R() ** 0.6 * (255 - lo)), 'rgba(255,255,255,0.4)', s * 0.05); }
}
const rows = (g, x0, x1, y, h, col, gap) => { const n = Math.round((x1 - x0) / h), q = (x1 - x0) / n; for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * q; poly(g, [[x - q * gap, y], [x, y - h * gap], [x + q * gap, y], [x, y + h * gap]], col(i)); } };
const star = (g, x, y, r, q, n, fill, line, w, a0 = 0) => poly(g, Array.from({ length: n * 2 }, (_, i) => { const a = a0 + i * Math.PI / n, e = i % 2 ? r * q : r; return [x + Math.cos(a) * e, y + Math.sin(a) * e]; }), fill, line, w);
const lines = (g, L, col, w) => { g.strokeStyle = col; g.lineWidth = w; for (const P of L) { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); } };
const boxed = (g, x0, x1, y0, y1, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.strokeRect(x0, y0, x1 - x0, y1 - y0); };
export const GLASS = { get pieces() { return pieces; }, get star() { return star; }, get lines() { return lines; }, get boxed() { return boxed; }, get poly() { return poly; }, get lobes() { return lobes; } };   // the same hand for the hall's other walls
// blue and gold roundel, 12.5 cm: a green-blue ring of eight petals round a silver flower with a gold star
function roundel(g, x, y) { star(g, x, y, 0.064, 0.9, 8, '#2a5f8a', null, 0, 0.39); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.fillStyle = i % 2 ? '#2e8a6c' : '#33489c'; g.beginPath(); g.ellipse(x + Math.cos(a) * 0.05, y + Math.sin(a) * 0.05, 0.012, 0.017, a, 0, 7); g.fill(); } g.fillStyle = PALE; g.beginPath(); g.arc(x, y, 0.043, 0, 7); g.fill(); star(g, x, y, 0.041, 0.34, 8, GOLD); star(g, x, y, 0.012, 0.6, 8, '#f3d778'); }
function knot(g, x, y, s) {       // the gold square with its plaited cross, 36 cm: four broken bars that turn about the middle, gold corners
  const q = s / 2; g.save(); g.translate(x, y); g.fillStyle = GOLD; g.fillRect(-q, -q, s, s); g.rotate(Math.PI / 4); g.fillStyle = '#f2f4f8'; const b = s * 0.105, l = s * 0.5; for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.fillRect(-b * 1.75, b * 0.75, b, l * 0.92); g.fillRect(b * 0.7, -b * 0.2, b, l * 1.02); g.fillRect(-b * 1.75, b * 0.75, b * 3.4, b * 0.8); } g.fillStyle = GOLD; g.fillRect(-b * 0.45, -b * 0.45, b * 0.9, b * 0.9); g.restore(); boxed(g, x - q, x + q, y - q, y + q, 'rgba(255,255,255,0.7)', 0.008);
  // the blue threads that go on from its corners in steps
  const p = s * 0.72; lines(g, [[[x - q, y + q * 0.4], [x - p, y + q * 0.4], [x - p, y + p], [x - q * 0.3, y + p], [x - q * 0.3, y + q]], [[x + q, y - q * 0.4], [x + p, y - q * 0.4], [x + p, y - p], [x + q * 0.3, y - p], [x + q * 0.3, y - q]], [[x + q * 0.4, y + q], [x + q * 0.4, y + p * 1.15], [x + p, y + p * 1.15], [x + p, y + q * 0.3], [x + q, y + q * 0.3]], [[x - q * 0.4, y - q], [x - q * 0.4, y - p * 1.15], [x - p, y - p * 1.15], [x - p, y - q * 0.3], [x - q, y - q * 0.3]]], BLUE, 0.006); }
const lobes = (x, y, w, h, s = 1) => { const P = []; for (const [a, b] of [[0, 0.5], [0.1, 0.5], [0.16, 0.42], [0.24, 0.36], [0.27, 0.28], [0.36, 0.26], [0.44, 0.18], [0.6, 0.13], [0.72, 0.1], [0.85, 0.04], [1, 0]]) P.push([x + s * w * a, b * h]); return [...P.map(([a, b]) => [a, y + b]), ...P.slice(0, -1).reverse().map(([a, b]) => [a, y - b])]; };
export function endSheet(k = 1) {
  const W = Math.round(1024 * k) * 2, T = Math.round(W / BAY * H), [c, g] = canvas(W, T), R = rng(41), u = W / BAY, e = 1.7;      // e: a bay's field reaches so far; beyond it half the pilaster
  for (const kind of [0, 1]) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.save(); g.beginPath(); g.rect(kind * W / 2, 0, W / 2, T); g.clip(); g.setTransform(u, 0, 0, -u, kind * W / 2, T); const y = (d) => H - d;
    g.fillStyle = '#d3d6da'; g.fillRect(0, 0, HALF, H); pieces(g, 0, HALF, 0, H, 0.056, R); pieces(g, 0, HALF, y(0.28), y(0.09), 0.095, R, 140);
    rows(g, 0, HALF, y(0.045), 0.066, (i) => (i % 5 === 3 ? '#f4f2e4' : GOLD), 0.46); for (const d of [0.006, 0.088, 0.19, 0.27]) lines(g, [[[0, y(d)], [HALF, y(d)]]], '#8d9199', 0.006);
    for (const d of [0.105, 0.29, 0.93, 0.985]) lines(g, [[[0, y(d)], [d < 0.2 ? HALF : e, y(d)]]], BLUE, 0.006);
    // the long panel: gold frame, lobed ends, five gold rosettes on a web of green threads
    { const a = y(0.91), b = y(0.315), m = (a + b) / 2, h = b - a, x1 = e - 0.08; boxed(g, -1, x1, a, b, GOLD, 0.013); const T1 = lobes(1.5, m, -0.42, h * 0.82 , 1); lines(g, [T1.slice(0, 11).map(([X, Y]) => [X, Y]), T1.slice(10)], GOLD, 0.011); lines(g, [[[0, m + h * 0.41], [1.08, m + h * 0.41]], [[0, m - h * 0.41], [1.08, m - h * 0.41]]], GOLD, 0.011);
      const S1 = 0.605; g.save(); g.beginPath(); g.rect(0, m - h * 0.4, 1.32, h * 0.8); g.clip(); for (let i = -1; i < 4; i++) for (const s of [-1, 1]) { const X = i * S1; lines(g, [[[X, m], [X + S1 / 2, m + s * 0.2], [X + S1, m]], [[X - 0.02, m + s * 0.24], [X + 0.18, m + s * 0.02], [X + 0.42, m + s * 0.02], [X + S1 + 0.02, m + s * 0.24]], [[X + 0.1, m - s * 0.24], [X + S1 / 2, m], [X + S1 - 0.1, m - s * 0.24]]], '#4b8f77', 0.0055); }
      for (let i = 0; i < 3; i++) { const X = i * S1; for (const s of [-1, 1]) poly(g, [[X + s * 0.1, m], [X + s * 0.15, m + 0.022], [X + s * 0.2, m], [X + s * 0.15, m - 0.022]], '#e8d69a', GOLD, 0.005); star(g, X, m, 0.082, 0.87, 12, GOLD); for (let q = 0; q < 12; q++) lines(g, [[[X, m], [X + Math.cos(q * Math.PI / 6) * 0.075, m + Math.sin(q * Math.PI / 6) * 0.075]]], '#f0cf6a', 0.004); star(g, X + S1 / 2, m, 0.07, 0.4, 8, '#ffffff'); } g.restore();
      const Q = 1.545; for (let q = 0; q < 1; q++) { star(g, Q - 0.01, m, 0.068, 0.62, 4, '#e9ebee', GOLD, 0.008, 0); star(g, Q - 0.01, m, 0.032, 0.5, 6, GREEN); } }
    // the field under it
    if (!kind) { for (let j = 0; j < 9; j++) for (let i = 0; i < 7; i++) roundel(g, 0.125 + i * 0.25, y(1.13) - j * 0.24); }
    else for (let j = 0; j < 7; j++) for (let i = 0; i < 4; i++) { const X = (i + (j % 2 ? 0.5 : 0)) * 0.52, Y = y(1.16) - j * 0.27; if (X > e - 0.05) continue; star(g, X, Y, 0.105, 0.5, 10, GOLD); star(g, X, Y, 0.075, 0.6, 10, '#e9f1ee'); star(g, X, Y, 0.046, 0.55, 10, GREEN); for (const s of [-1, 1]) { g.fillStyle = GOLD; g.beginPath(); g.ellipse(X + s * 0.26, Y - 0.01, 0.027, 0.045, 0, 0, 7); g.fill(); poly(g, [[X + s * 0.26 - 0.018, Y + 0.02], [X + s * 0.26, Y + 0.062], [X + s * 0.26 + 0.018, Y + 0.02]], GOLD); } }
    boxed(g, -1, e - 0.02, 0.02, y(0.985), BLUE, 0.006);
    // the opening's rim: bands of plain glass, blue and green threads along it
    for (const [w, col, l] of [[0.2, '#eef0f3', 0], [0.19, BLUE, 0.007], [0.12, '#58a083', 0.006], [0.085, '#9aa0a8', 0.01], [0.03, '#ffffff', 0.03]]) { const P = arch({ ...OUT, w: OUT.w + 2 * w, apex: OUT.apex + w * 1.2 }, 24).map(([X, Y]) => [X, Y - DADO]); if (!l) { poly(g, P, col); g.save(); g.beginPath(); P.forEach(([X, Y], i) => (i ? g.lineTo(X, Y) : g.moveTo(X, Y))); g.clip(); pieces(g, 0, HALF, 0, H, 0.04, R, 190); g.restore(); } else lines(g, [P], col, l); }
    // half the pilaster: upright borders, knots one over the other
    g.fillStyle = '#e4e7ec'; g.fillRect(e, 0, HALF - e, y(0.29)); pieces(g, e, HALF, 0, y(0.29), 0.06, R, 165); for (const [x, col] of [[e, '#8d9199'], [e + 0.022, BLUE], [e + 0.07, BLUE], [e + 0.1, '#b9a25a']]) lines(g, [[[x, 0], [x, y(0.29)]]], col, 0.006);
    for (let d = 0.72; d < H; d += 0.7) knot(g, HALF, y(d), 0.36);
    g.restore();
  }
  return tex(c, false);
}
// the back of the blind arch: medallions of small gold and blue stars round the window
export function nicheSheet(k = 1) {
  const W = Math.round(1024 * k), w = OUT.w, h = OUT.apex - DADO, T = Math.round(W * h / w), [c, g] = canvas(W, T), R = rng(43); g.setTransform(W / w, 0, 0, -W / w, W / 2, T); g.fillStyle = '#d3d6da'; g.fillRect(-w, 0, 2 * w, h); pieces(g, -w / 2, w / 2, 0, h, 0.05, R);
  const med = (x, y, r, col) => { g.save(); star(g, x, y, r * 1.08, 0.94, 6, '#eceef2', '#a7abb4', 0.008, 0.52); g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(x + Math.cos(i * Math.PI / 3 + 0.52) * r, y + Math.sin(i * Math.PI / 3 + 0.52) * r); g.clip(); const s = 0.078; for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const X = x + (i + (j & 1) / 2) * s, Y = y + j * s * 0.866; star(g, X, Y, s * 0.44, 0.58, 6, col, null, 0, 0.52); star(g, X, Y, s * 0.17, 0.6, 6, '#f8f6ea'); } g.restore(); };
  for (const s of [-1, 1]) { med(s * 0.78, 1.15, 0.28, GOLD); med(s * 0.56, 1.76, 0.25, '#6a72b8'); med(s * 1.2, 0.72, 0.24, '#6a72b8'); med(s * 0.76, 0.2, 0.18, '#7f9a4e'); } med(0, 1.84, 0.29, '#8c9a3a');
  return tex(c, false);
}
// black leather, buttoned in lozenges, a bright stud in every hollow; one hollow and its neighbours, 0.165 x 0.165 m
export function quiltSheet() {
  const N = 256, [c, g] = canvas(N, N); g.fillStyle = '#2b2a2c'; g.fillRect(0, 0, N, N); const puff = (x, y) => { const r = N * 0.5, q = g.createRadialGradient(x, y - r * 0.22, 0, x, y, r); q.addColorStop(0, '#69676a'); q.addColorStop(0.45, '#3d3b3e'); q.addColorStop(1, '#0c0b0d'); poly(g, [[x - r, y], [x, y - r], [x + r, y], [x, y + r]], q); };
  for (const [x, y] of [[0.5, 0], [0.5, 1], [0, 0.5], [1, 0.5]]) puff(x * N, y * N); for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1], [0.5, 0.5]]) { g.fillStyle = '#050505'; g.beginPath(); g.arc(x * N, y * N, 15, 0, 7); g.fill(); g.fillStyle = '#f2f2ee'; g.beginPath(); g.arc(x * N, y * N - 1, 9, 0, 7); g.fill(); }
  return tex(c);
}
// the dado's pale green marble, one slab: a long low panel of interlaced stars over a tall one with a scroll round a plain field, all cut a few millimetres deep (os1738); 1.3 x 1.9 m
export function dadoSheet(k = 1) {
  const W = Math.round(1024 * k), [w, h] = [1.3, DADO], T = Math.round(W * h / w), [c, g] = canvas(W, T), R = rng(53), u = W / w; g.fillStyle = '#c9cfc4'; g.fillRect(0, 0, W, T);
  for (let i = 0; i < 70; i++) { const x = R() * W, y = R() * T, r = (0.05 + R() * 0.2) * u, q = g.createRadialGradient(x, y, 0, x, y, r), t = R() < 0.5 ? '232,234,226' : R() < 0.75 ? '160,176,156' : '196,176,150'; q.addColorStop(0, `rgba(${t},0.32)`); q.addColorStop(1, `rgba(${t},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  g.lineCap = 'round'; for (let i = 0; i < 12; i++) { let x = R() * W, y = R() * T; g.strokeStyle = `rgba(112,126,108,${0.1 + R() * 0.16})`; g.lineWidth = 1 + R() * 1.4; g.beginPath(); g.moveTo(x, y); for (let q = 0; q < 14; q++) { x += (R() - 0.35) * 40 * k; y += (R() - 0.5) * 46 * k; g.lineTo(x, y); } g.stroke(); }
  g.setTransform(u, 0, 0, -u, 0, T); const cut = (L, b = 0.007) => { for (const [d, col] of [[-0.0028, 'rgba(255,255,250,0.75)'], [0.0018, 'rgba(92,104,90,0.62)']]) { g.save(); g.translate(0, d); lines(g, L, col, b * 0.55); g.restore(); } }, frame = (x0, x1, y0, y1) => cut([[[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]]]);
  const curl = (x, y, r, a, s) => Array.from({ length: 22 }, (_, i) => { const A = a + s * i / 21 * 5.2, q = r * (1 - i / 27); return [x + Math.cos(A) * q, y + Math.sin(A) * q]; }), leaf = (x, y, a, l) => { const p = (t, o) => [x + Math.cos(a) * l * t - Math.sin(a) * o, y + Math.sin(a) * l * t + Math.cos(a) * o]; return [p(0, 0), p(0.35, l * 0.24), p(0.75, l * 0.16), p(1, 0), p(0.7, -l * 0.1), p(0.3, -l * 0.16), p(0, 0)]; };
  frame(0.03, w - 0.03, 1.47, 1.77); frame(0.055, w - 0.055, 1.495, 1.745); g.save(); g.beginPath(); g.rect(0.055, 1.495, w - 0.11, 0.25); g.clip(); for (let i = -1; i < 9; i++) for (let j = 0; j < 3; j++) { const x = 0.12 + i * 0.17 + (j % 2) * 0.085, y = 1.495 + j * 0.125; cut([Array.from({ length: 13 }, (_, q) => [x + Math.cos(q * Math.PI / 6) * (q % 2 ? 0.052 : 0.098), y + Math.sin(q * Math.PI / 6) * (q % 2 ? 0.044 : 0.073)])], 0.005); } g.restore();
  frame(0.03, w - 0.03, 0.2, 1.4); frame(0.06, w - 0.06, 0.23, 1.37); frame(0.2, w - 0.2, 0.37, 1.23); frame(0.225, w - 0.225, 0.395, 1.205);
  const run = (n, at) => { for (let i = 0; i < n; i++) { const [x, y, a] = at((i + 0.5) / n), s = i % 2 ? 1 : -1; cut([curl(x, y, 0.05, a + (s > 0 ? 3.3 : 0.2), s), leaf(x + Math.cos(a) * 0.05, y + Math.sin(a) * 0.05, a + s * 0.9, 0.055), leaf(x, y, a + s * 2.2, 0.035)], 0.007); } };
  run(8, (t) => [0.06 + t * (w - 0.12), 0.3, 0]); run(8, (t) => [w - 0.06 - t * (w - 0.12), 1.3, Math.PI]); run(7, (t) => [0.13, 1.22 - t * 0.84, -Math.PI / 2]); run(7, (t) => [w - 0.13, 0.38 + t * 0.84, Math.PI / 2]);
  { const X = w / 2, Y = 0.8; for (const s of [-1, 1]) for (const q of [-1, 1]) cut([curl(X + s * 0.15, Y + q * 0.17, 0.12, s > 0 ? Math.PI : 0, s * q), curl(X + s * 0.29, Y + q * 0.08, 0.07, s > 0 ? 0 : Math.PI, -s * q), leaf(X + s * 0.06, Y + q * 0.3, q * 1.57 - s * q * 0.5, 0.09), leaf(X + s * 0.3, Y + q * 0.24, s > 0 ? q * 0.6 : Math.PI - q * 0.6, 0.08)], 0.008); cut([Array.from({ length: 17 }, (_, i) => [X + Math.cos(i * Math.PI / 8) * (i % 2 ? 0.045 : 0.08), Y + Math.sin(i * Math.PI / 8) * (i % 2 ? 0.055 : 0.1)])], 0.008); }
  g.fillStyle = 'rgba(86,96,84,0.5)'; g.fillRect(0, 0, 0.0035, h); const q = g.createLinearGradient(0, 0, 0, 0.35); q.addColorStop(0, 'rgba(70,66,56,0.4)'); q.addColorStop(1, 'rgba(70,66,56,0)'); g.fillStyle = q; g.fillRect(0, 0, w, 0.35); return tex(c);
}
// the long panel over the stage with the hall's name, green on silver and gold stars (os1738, os0733)
export const NAME = [3.28, 0.62];
export function nameSheet(k = 1) {
  const W = Math.round(1536 * k), T = Math.round(W * NAME[1] / NAME[0]), [c, g] = canvas(W, T), R = rng(47), u = W / NAME[0], [w, h] = NAME; g.setTransform(u, 0, 0, u, W / 2, T / 2); g.fillStyle = '#d6d9dc'; g.fillRect(-w, -h, 2 * w, 2 * h); pieces(g, -w / 2, w / 2, -h / 2, h / 2, 0.05, R); boxed(g, -w / 2 + 0.012, w / 2 - 0.012, -h / 2 + 0.012, h / 2 - 0.012, GOLD, 0.014);
  const edge = (s) => [[0, 0], [0.09, 0.075], [0.13, 0.09], [0.16, 0.15], [0.25, 0.17], [0.3, 0.23], [0.42, h * 0.42]].map(([x, y]) => [s * (w / 2 - 0.05 - x), y]); const O = [...edge(-1).map(([x, y]) => [x, -y]), ...edge(1).reverse().map(([x, y]) => [x, -y]), ...edge(1), ...edge(-1).reverse()];
  g.save(); g.beginPath(); O.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip(); const s = 0.115; for (let j = -3; j <= 3; j++) for (let i = -16; i <= 16; i++) { const x = (i + (j & 1) / 2) * s, y = j * s * 0.866; star(g, x, y, s * 0.5, 0.577, 6, null, '#c79a34', 0.005, 0.52); } g.restore(); poly(g, O, null, GOLD, 0.013); for (const e of [-1, 1]) for (const q of [-1, 1]) lines(g, [[[e * (w / 2 - 0.03), q * h * 0.42], [e * (w / 2 - 0.3), q * h * 0.42]]], '#b8892c', 0.006);
  g.setTransform(1, 0, 0, 1, 0, 0); const t = tex(c, false); draw(g, nameLines(HALL), 'hall-name', W / 2 - 1.628 * u, T / 2 - 0.2907 * u, 3.256 * u, 0.5814 * u, { ink: '#0f7a45' });   // great nastaliq from end to end, drawn after dh-hall-end
  return t;
}

// ---- one wall: x along it, its middle over the middle bay, looking to +z. o: { open: glazed doors under the leather (west) | curtains (east), words: the band's sura, name }
const NOBAND = '#8fc0bf';
const KEEP = new WeakMap();
function mats(ctx) {
  let m = KEEP.get(ctx); if (m) return m; const C = shared(ctx), k = C.phone ? 0.5 : 1, hall = (map, uvm, o = {}) => crisp(ctx, 'hall', { map, uvm, cell: 'loz', piece: 0.05, tilt: 0.16, calm: 0.5, gain: 2.05, inlay: 1, tint: '#eff0f3', ...o });
  m = { end: hall(endSheet(k), [BAY, H]), niche: hall(nicheSheet(k), [OUT.w, OUT.apex - DADO], { gain: 1.6 }), name: hall(nameSheet(k), NAME), quilt: new MeshBasicMaterial({ map: quiltSheet(), color: '#c9c6c8' }), rod: new MeshBasicMaterial({ color: '#2c2b2d' }), drape: new MeshBasicMaterial({ color: '#141315' }), fold: new MeshBasicMaterial({ color: '#262427' }), gold: goldMirror(ctx, NOBAND), dado: roomLight(ctx, { box: [-25, 25, 0, 13, -58.2, -32.8], amb: 0.7, warm: [1, 0.98, 0.95], win: [[20, 2.4, -56.2, 1.1], [-20, 2.4, -56.2, 1.1]], lamp: [[21.5, 5, -50.2, 0.9], [21.5, 5, -41.7, 0.9], [-21.5, 5, -50.2, 0.9], [-21.5, 5, -41.7, 0.9]] }).mat(dadoSheet(k), { col: '#fff9ee' }) }; m.quilt.map.repeat.set(1 / 0.165, 1 / 0.165);
  m.end.name = 'hall-end'; m.niche.name = 'hall-end-niche'; m.name.name = 'hall-end-name'; KEEP.set(ctx, m); return m;
}
export const paleDado = (ctx) => mats(ctx).dado;      // the hall's carved pale marble, one slab u 0..1, floor to 1.9 m v 0..1
const plain2 = (x0, x1, z) => { const g = box(x0, x1, 0, DADO, z, 0.049), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, 0.5, 0.955); return g; };
const atX = (S, m, g, x) => S.add(m, g.clone().translate(x, 0, 0));
export function endWall(ctx, o = {}) {
  const { M } = inside(ctx), W = mats(ctx), S = new Bag('hall-end'), G = new Group(); G.name = 'hall-end-wall';
  // the fields: half a bay cut round its opening, and its mirror image
  const half = (kind) => { const P = arch(OUT, 18).filter(([x]) => x >= -1e-6), up = P.sort((a, b) => a[1] - b[1] || b[0] - a[0]); const g = face([...up, [0, BAND[0]], [HALF, BAND[0]], [HALF, DADO]], [], { v0: DADO, sv: H }), u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < p.count; i++) u.setX(i, p.getX(i) / BAY + kind * 0.5); return [g, mirrorX(g)]; };
  const F = [half(0), half(1)];
  for (let b = -2; b <= 2; b++) { const x = b * BAY, blind = Math.abs(b) === 2; for (const g of F[+blind]) atX(S, W.end, g, x);
    atX(S, M.hNet, reveal(arch(OUT, 16), 0, -DEEP, false), x); atX(S, M.hCame, moulding(arch({ ...OUT }, 16), 0.03, 0.03), x);
    if (blind) { const w = OUT.w, q = face(arch(OUT, 16), [arch(WIN, 10)], { u0: -w / 2, su: w, v0: DADO, sv: OUT.apex - DADO }); atX(S, W.niche, q.translate(0, 0, -DEEP), x); atX(S, M.hNet, reveal(arch(WIN, 10), -DEEP, -DEEP - 0.3), x);
      const z = -DEEP - 0.26, top = DADO + 0.92; atX(S, W.quilt, face(arch({ ...WIN, y0: top, spring: Math.max(top, WIN.spring) + 0.001 }, 10)).translate(0, 0, z), x); atX(S, M.pane, face(rect(-0.36, 0.36, WIN.y0, top), [], { u0: -0.36, su: 0.36, v0: WIN.y0, sv: 0.46 }).translate(0, 0, z), x); for (const [a, c] of [[-0.36, -0.29], [-0.03, 0.03], [0.29, 0.36]]) atX(S, M.dark, box(a, c, WIN.y0, top, z, z + 0.05), x); for (const v of [WIN.y0 + 0.03, WIN.y0 + 0.42, top - 0.03]) atX(S, M.dark, box(-0.36, 0.36, v - 0.03, v + 0.03, z, z + 0.045), x); continue; }
    // the ring of plain cut glass inside, then leather over a rail, curtains or glazed leaves under it
    const z = -DEEP; atX(S, M.hNet, face(arch(OUT, 16), [arch({ ...IN, y0: DADO + 0.001 }, 16)]).translate(0, 0, z), x);
    atX(S, M.dark, reveal(arch(IN, 16), z, z - 0.2, false), x); atX(S, W.quilt, face(arch({ ...IN, y0: ROD, spring: Math.max(ROD, IN.spring) }, 16)).translate(0, 0, z - 0.06), x); atX(S, W.rod, box(-IN.w / 2, IN.w / 2, ROD - 0.05, ROD + 0.01, z - 0.1, z - 0.02), x);
    const w = IN.w / 2, lo = 0.02; for (const s of [-1, 1]) atX(S, W.dado, plain2(Math.min(s * w, s * (OUT.w / 2 + 0.02)), Math.max(s * w, s * (OUT.w / 2 + 0.02)), z - 0.22), x);
    const curtain = (a, c) => { const n = Math.round((c - a) / 0.095); atX(S, W.drape, face(rect(a, c, lo, ROD)).translate(0, 0, z - 0.16), x); for (let i = 0; i < n; i++) atX(S, i % 3 ? W.drape : W.fold, new CylinderGeometry(0.03, 0.047, ROD - lo, 6, 1, true).translate(a + (i + 0.5) * (c - a) / n, (ROD + lo) / 2, z - 0.1 + (i % 2) * 0.025), x); };
    if (!o.open) curtain(-w, w);
    else { const y = z - 0.14; atX(S, M.pane, face(rect(-w, w, 0.75, ROD), [], { u0: -w, su: 0.32, v0: 0.75, sv: 0.5 }).translate(0, 0, y), x); atX(S, M.dark, box(-w, w, lo, 0.75, y - 0.03, y + 0.04), x); for (const e of [-w + 0.05, -w / 2, 0, w / 2, w - 0.05]) atX(S, M.dark, box(e - 0.05, e + 0.05, lo, ROD, y, y + 0.07), x); atX(S, M.dark, box(-w, w, ROD - 0.14, ROD - 0.04, y, y + 0.06), x); for (const e of [-w * 0.75, -w * 0.25, w * 0.25, w * 0.75]) atX(S, M.wood, box(e - w * 0.17, e + w * 0.17, 0.14, 0.62, y + 0.04, y + 0.055), x); }
  }
  // the dado of carved marble between the openings and round the small windows
  const E = [-2, -1, 0, 1, 2].filter((b) => Math.abs(b) < 2).map((b) => [b * BAY - OUT.w / 2, b * BAY + OUT.w / 2]); let a = -2.5 * BAY; for (const [p, q] of [...E, [2.5 * BAY, 0]]) { const n = Math.max(1, Math.round((p - a) / 1.25)), D = W.dado, stretch = (y0, y1, z) => S.add(D, face(rect(a, p, y0, y1), [], { u0: a, su: (p - a) / n, sv: DADO }).translate(0, 0, z)); stretch(0, DADO, 0.05);
    for (const [y0, y1, z] of [[0, 0.16, 0.085], [DADO - 0.09, DADO, 0.09]]) { stretch(y0, y1, z); const g = box(a, p, y0, y1, 0, z - 0.001), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, 0.5, 0.96); S.add(D, g); } a = q; }
  S.add(M.hNet, face(rect(-2.5 * BAY, 2.5 * BAY, BAND[0], TOP)));
  // over the band: a ledge of cut pyramids, dark net above it
  S.add(M.hCame, box(-2.5 * BAY, 2.5 * BAY, BAND[1] + 0.05, BAND[1] + 0.09, 0, 0.05)); S.add(M.hNet, prisms(-2.5 * BAY, 2.5 * BAY, BAND[1] + 0.09, TOP - 0.06, 0.02, 0.16, Math.round(5 * BAY / 0.3)));
  // the band: dull gilt edge, turquoise, lobed ends; the lobes lie inside the drawing's length, tip to tip (dh-hall-end-right, hanging-hall-mehr-006-34)
  const LOBE = (h, r) => [[0, h], [0.12, h], [0.16, h * 0.8], [0.27, h * 0.72], [0.31, h * 0.55], [0.42, h * 0.5], [0.48, h * 0.28], [0.6, h * 0.2], [0.78 - r * 1.6, 0]];
  const mid = (BAND[0] + BAND[1]) / 2, hh = (BAND[1] - BAND[0]) / 2 + 0.05, x1 = LONG / 2 - 0.8; for (const [col, r, z] of [[W.edge ??= new MeshBasicMaterial({ color: '#a9a478' }), 0, 0.022], [W.turq ??= goldMirror(ctx, NOBAND), 0.035, 0.028]]) for (const s of [-1, 1]) { const h = hh - r, T = LOBE(h, r), P = [...T, ...T.slice(0, -1).reverse().map(([x, y]) => [x, -y])].map(([x, y]) => [s * (x1 + x), mid + y]); S.add(col, face(P).translate(0, 0, z)); }
  if (o.words) { const m = inscription(ctx, { ...o.words, look: 'painted', width: LONG, height: BAND[1] - BAND[0], material: W.gold, pad: 0, ink: '#e0a828', ground: NOBAND, edge: ['#5d7d72', 0.004], frame: [], near: 32, calm: 0.3 }); m.position.set(0, mid, 0.034); const T = LOBE((BAND[1] - BAND[0]) / 2, 0.035), q = [...T, ...T.slice(0, -1).reverse().map(([x, y]) => [x, -y])], R = q.map(([x, y]) => [x1 + x, y]); shaped(m, [...R, ...R.map(([x, y]) => [-x, -y])], LONG, BAND[1] - BAND[0]); G.add(m); }
  { S.add(W.turq, face(rect(-x1, x1, mid - hh + 0.035, mid + hh - 0.035)).translate(0, 0, 0.028)); S.add(W.edge, face(rect(-x1, x1, mid - hh, mid + hh)).translate(0, 0, 0.022)); }
  if (o.name) { const [w, h] = NAME; S.add(W.name, face(rect(-w / 2, w / 2, dy(0.92), dy(0.92) + h), [], { u0: -w / 2, su: w, v0: dy(0.92), sv: h }).translate(0, 0, 0.006)); }
  G.add(S.group(false)); return G;
}
export const EAST = { words: { from: () => import('./letters/hall-ala.js'), far: FAR, id: 'ala' }, name: true }, WEST = { words: { from: () => import('./letters/infitar.js'), far: FARW, id: 'infitar' }, open: true };   // west: sura 82
export const build = (ctx) => endWall(ctx, EAST);
