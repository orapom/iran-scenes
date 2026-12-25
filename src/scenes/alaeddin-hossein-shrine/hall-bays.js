// The ten bays of the great hall's south side, between the mirrored piers (dh-hall-bays, dh-hall-bays-wide, dh-hall-corner): cream brick with thin turquoise joints; in each bay a deep pointed recess, its sides and soffit lined with a long
// panel of scrolls and medallions, its spandrels of flowers on pale tile with a navy roundel on each side; over it a navy band of verses between two squares of small flowers; then a ledge that stands out between the piers with a second,
// lobed plate; above, brick arches round the upper windows. In the back wall a wooden door under a coloured fan, or a way through, and slim windows of turned gilt lattice.
import { Mesh } from 'three';
import { inscription } from '../../lib/script/inscription.js';
import { tilePainter } from '../../lib/shrine/tiles.js';
import { rng } from '../../tex.js';
import { shared } from './context.js';
import { guard, rect } from './inner-kit.js';
import { DZ, SOUTH } from './inner-plan.js';
import { crisp } from './mirror-glass.js';
import { inside } from './inside.js';
import { khatai } from './khatai.js';
import FAR from './letters/hall-south.far.js';
import FAR21 from './letters/hadid21.far.js';
import FARZ from './letters/zumar9.far.js';
import FARN from './letters/nur55.far.js';
import FARJ from './letters/mujadila11.far.js';
import FARS from './letters/saff8.far.js';
import FARB from './letters/tawba129.far.js';
import FARM from './letters/hall-medals.far.js';
import { Bag, arch, box, face, moulding, reveal } from './kit.js';
import { roomLight } from './room-kit.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/hall-bays', name: { fa: 'طاقنماهای آجر و کاشی ضلع جنوبی شبستان', en: "The great hall's bays of brick and tile" },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 4.31, d: 1.55, h: 9.6 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#the-south-hall'],
  budget: { tris: 26000, textures: 5 },
};
export const FACE = 1.2, CLEAR = 1.675, O = { w: 2.76, spring: 2.62, apex: 4.3, pow: 1.8 }, LEDGE = [5.5, 6.14, 0.34], BANDY = [4.86, 5.42];      // the wall's face before the aisle's back wall; half the way between two piers; the recess's opening; the ledge: from, to, how far it stands out; the lower band
const LO = 1.25, SP = { w: 3.2, y0: 2.72, y1: 4.72 }, BACK = { w: 3, h: 4.4 };
const CREAM = ['#dccfa9', '#d3c49b', '#e3d8b6', '#cdbd92'], JOINT = '#7fa9a6';
function bricks(g, x0, x1, y0, y1, R, l = 0.2, h = 0.0625) { g.fillStyle = JOINT; g.fillRect(x0, y0, x1 - x0, y1 - y0); for (let j = 0; y0 + j * h < y1 - 1e-6; j++) for (let i = -1; x0 + i * l < x1; i++) { const x = x0 + (i + (j % 2) / 2) * l, a = Math.max(x0, x + 0.002), b = Math.min(x1, x + l - 0.002); if (b <= a) continue; g.fillStyle = CREAM[R() * 4 | 0]; g.fillRect(a, y0 + j * h + 0.0045, b - a, h - 0.009); } }
export const brickSheet = () => { const [c, g] = canvas(512, 512), R = rng(71); g.scale(512, 512); bricks(g, 0, 1, 0, 1, R); return tex(c); };
// the recess's back wall: brick, in its upper part lozenges of turquoise glazed headers
export function backSheet(k = 1) {
  const W = Math.round(1024 * k), H = Math.round(W * BACK.h / BACK.w), [c, g] = canvas(W, H), R = rng(72); g.setTransform(W / BACK.w, 0, 0, -W / BACK.w, W / 2, H); bricks(g, -BACK.w / 2, BACK.w / 2, 0, BACK.h, R); const h = 0.0625;
  for (const [cx, cy] of [[0, 3.72], [-0.52, 3.3], [0.52, 3.3], [0, 2.88 + 0.44 * 0], [-1.04, 2.88], [1.04, 2.88]]) for (let j = -4; j <= 4; j++) for (const s of [-1, 1]) { const x = cx + s * (4 - Math.abs(j)) * 0.055, y = Math.round((cy + j * h) / h) * h; g.fillStyle = j % 2 ? '#4f9c9c' : '#62aba8'; g.fillRect(x - 0.026, y + 0.006, 0.052, h - 0.012); }
  return tex(c, false);
}
const SCROLL = { stem: '#33408e', stem2: '#3f8a92', leaves: ['#3f7f6a', '#33408e', '#7a8f4a'], flowers: [['#c98c96', '#f0e6dc', '#a4484e'], ['#6fb0b8', '#eef2ea', '#c9a040'], ['#e8e2d2', '#5a6fb4', '#c9a040']], line: '#4a4c66', rad: [0.08, 0.2], f: 0.034, w: 0.011, gap: 0.1, grid: false };
const beads = (g, L, col, dot, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'miter'; g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.fillStyle = dot; for (let i = 1; i < L.length; i++) { const [a, b] = L[i - 1], [x, y] = L[i], l = Math.hypot(x - a, y - b), n = Math.max(1, Math.round(l / 0.075)); for (let q = 0; q < n; q++) { const t = (q + 0.5) / n; g.beginPath(); g.arc(a + (x - a) * t, b + (y - b) * t, w * 0.26, 0, 7); g.fill(); } } };
// the navy medallion in the outer corner of each spandrel: eight lobes with a point that looks into the corner (0.38 x 0.41 m; measured on the film of 2022, 320 s). Its half outline from the point to the foot, metres from its middle; two are lettered (verses()), in the others the names
// cannot be read: a still spray of leaves on the medallion's own axis, no scrolls, nothing that looks like a letter
export const MEDAL = { x: 1.3, y: 4.33, w: 0.378, h: 0.42, half: [[0, 0.205], [0.029, 0.189], [0.052, 0.172], [0.067, 0.157], [0.0755, 0.1454], [0.097, 0.141], [0.121, 0.125], [0.134, 0.1], [0.138, 0.077], [0.132, 0.06], [0.158, 0.05], [0.179, 0.03], [0.1885, 0.002], [0.186, -0.028], [0.174, -0.051], [0.156, -0.067], [0.165, -0.091], [0.16, -0.12], [0.141, -0.143], [0.118, -0.157], [0.09, -0.159], [0.0755, -0.177], [0.054, -0.192], [0.026, -0.202], [0, -0.205]] };
const medalLine = () => [...MEDAL.half, ...MEDAL.half.slice(1, -1).reverse().map(([x, y]) => [-x, y])];
function medal(g) {      // in metres, y up, its middle at 0, 0
  const path = (k) => { g.beginPath(); medalLine().forEach(([x, y], i) => (i ? g.lineTo(x * k, y * k) : g.moveTo(x * k, y * k))); g.closePath(); }; path(1.07); g.fillStyle = '#3f7f6a'; g.fill(); path(1.035); g.fillStyle = '#e4dcc6'; g.fill(); path(1); g.fillStyle = '#2a267c'; g.fill();
  const leaf = (x, y, a, l, col) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.45, l * 0.3, l, 0); g.quadraticCurveTo(l * 0.45, -l * 0.3, 0, 0); g.fill(); g.restore(); };
  for (const [y, l] of [[-0.14, 0.06], [-0.085, 0.09], [-0.02, 0.105], [0.05, 0.085], [0.105, 0.05]]) for (const s of [-1, 1]) leaf(0, y, Math.PI / 2 - s * 1.05, l, y === -0.02 ? '#3a5590' : '#46509f'); leaf(0, 0.13, Math.PI / 2, 0.045, '#5663b0');
  g.fillStyle = '#c98c96'; g.beginPath(); for (const [x, y] of [[0, -0.225], [0.024, -0.25], [0, -0.275], [-0.024, -0.25]]) g.lineTo(x, y); g.fill();      // the small pink lozenge under its foot
}
// half a spandrel field, from the middle (u 0) to the pier (u 1)
export function spandrelSheet(k = 1) {
  const w = SP.w / 2, h = SP.y1 - SP.y0, s = 560 * k, P = tilePainter({ W: Math.round(w * s), H: Math.round(h * s), w, h, seed: 73 }), { g } = P; khatai(P, P.rect(0, 0, w, h), { ground: '#d9d3bd', ...SCROLL, seed: 74, sym: '' });
  g.save(); g.setTransform(P.X(1) - P.X(0), 0, 0, P.Y(1) - P.Y(0), P.X(0), P.Y(0)); beads(g, [[w - 0.05, 0], [w - 0.05, h - 0.05], [-0.1, h - 0.05]], '#3c4aa0', '#d6a26a', 0.075); beads(g, arch({ x: 0, w: O.w + 0.4, y0: 0, spring: O.spring - SP.y0 + 0.03, apex: O.apex - SP.y0 + 0.24, pow: O.pow }, 24).filter(([x]) => x >= -0.001), '#3c4aa0', '#d6a26a', 0.075); g.translate(MEDAL.x, MEDAL.y - SP.y0); g.rotate(-Math.PI / 4); medal(g); g.restore(); return tex(P.cv, false);
}
// the lining of the recess, from 1.25 m up its side and over to the tip: 0.94 m broad
export const LINE = { w: 0.94, l: 3.5 };
export function liningSheet(k = 1) {
  const { w, l } = LINE, s = 480 * k, P = tilePainter({ W: Math.round(w * s), H: Math.round(l * s), w, h: l, seed: 76 }), { g, X, Y } = P, u = X(1) - X(0); khatai(P, P.rect(0, 0, w, l), { ground: '#2f3f7c', stem: '#c9d0de', stem2: '#6fb0b0', leaves: ['#5f9f8c', '#c9d0de', '#b8a24a'], flowers: SCROLL.flowers, line: '#2a2f55', rad: [0.07, 0.17], f: 0.03, w: 0.012, gap: 0.09, seed: 77, sym: 'x', grid: false });
  const lob = (cy, rx, ry, ground, stem, seed) => { const Q = Array.from({ length: 120 }, (_, i) => { const a = i / 120 * Math.PI * 2, c = Math.cos(a), t = Math.sin(a), q = 1 / Math.pow(Math.pow(Math.abs(c), 1.25) + Math.pow(Math.abs(t), 1.25), 0.8) * (1 + 0.05 * Math.cos(a * 10)); return [w / 2 + c * rx * q, cy + t * ry * q]; }); khatai(P, P.rect(w / 2 - rx, cy - ry, w / 2 + rx, cy + ry), { ground, stem, leaves: [stem, '#7fae9c'], flowers: [['#b0606c', '#f0e6dc', '#c9a040']], rad: [0.05, 0.11], f: 0.024, w: 0.012, gap: 0.08, seed, sym: 'x', grid: false, pts: Q }); g.strokeStyle = '#e6e2d6'; g.lineWidth = 0.012 * u; g.beginPath(); Q.forEach(([a, b], i) => (i ? g.lineTo(X(a), Y(b)) : g.moveTo(X(a), Y(b)))); g.closePath(); g.stroke(); };
  lob(0.12, 0.26, 0.2, '#c2ab3c', '#5a5f2a', 78); lob(1.2, 0.25, 0.42, '#ded8c8', '#6a5a78', 79); lob(0.6, 0.13, 0.13, '#58a6a8', '#e6f0ec', 80); lob(1.82, 0.13, 0.13, '#58a6a8', '#e6f0ec', 81); lob(2.3, 0.26, 0.18, '#c2ab3c', '#5a5f2a', 82); lob(3.12, 0.24, 0.32, '#ded8c8', '#6a5a78', 83);
  g.save(); g.setTransform(u, 0, 0, -u, X(0), Y(0)); beads(g, [[0.03, l], [0.03, 0.03], [w - 0.03, 0.03], [w - 0.03, l]], '#3a3040', '#e6dcc8', 0.055); g.restore(); return tex(P.cv, false);
}
// upper half: the ledge's plate, lobed navy on pale blue scrolls; lower half: the band between its two squares of flowers. Both without words until these are drawn after the original
const lobed = (d, w, m) => { const e = [[0.34, 0], [0.362, 0.035], [0.384, 0.06], [0.392, 0.1], [0.42, 0.13], [0.434, 0.168], [0.47, 0.19], [0.5, 0.222], [0.56, 0.235]].map(([x, y]) => [x + d - 0.2135, y - (y > 0.2 ? d * 0.6 : 0)]), r = e.slice().reverse(); return [...e.map(([x, y]) => [x, m + y]), ...r.map(([x, y]) => [w - x, m + y]), ...e.slice(1).map(([x, y]) => [w - x, m - y]), ...r.slice(0, -1).map(([x, y]) => [x, m - y])]; };
export function plateSheet(k = 1) {
  const w = 2 * CLEAR, h1 = 0.64, h2 = 0.56, H = h1 + h2, s = 600 * k, P = tilePainter({ W: Math.round(w * s), H: Math.round(H * s), w, h: H, seed: 84 }), { g } = P;
  khatai(P, P.rect(0, 0, w, h2), { ground: '#8fb8b4', stem: '#3c5a9a', leaves: ['#4f8f7c', '#3c5a9a'], flowers: SCROLL.flowers, rad: [0.05, 0.12], f: 0.028, w: 0.009, gap: 0.075, seed: 85, sym: 'x', grid: false });
  khatai(P, P.rect(0, h2, w, H), { ground: '#6fa6cc', stem: '#e6eef2', leaves: ['#e6eef2', '#3c6a9e'], flowers: [['#e6eef2', '#c46a72', '#3c5a9e'], ['#3c5a9e', '#e6eef2', '#d8b86a']], rad: [0.08, 0.14], f: 0.02, w: 0.014, gap: 0.12, seed: 86, sym: 'xy', grid: false });
  g.save(); const u = P.X(1) - P.X(0); g.setTransform(u, 0, 0, -u, P.X(0), P.Y(0)); g.fillStyle = '#2a267c'; g.fillRect(0.28, 0.055, w - 0.56, h2 - 0.11);
  const m = h2 + h1 / 2, L = (d) => lobed(d, w, m), fill = (Q, c) => { g.fillStyle = c; g.beginPath(); Q.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill(); }; fill(L(-0.03), '#c8d6e2'); fill(L(0), '#2a267c');
  // where no word is drawn yet, the ground's own quiet scrolls, hardly lighter than the navy: no writing, and nothing that looks like it
  { const quiet = (path, r, seed) => { g.save(); g.beginPath(); path.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.clip(); g.setTransform(1, 0, 0, 1, 0, 0); khatai(P, r, { ground: '#2a267c', stem: '#46509f', leaves: ['#46509f', '#3a5590'], flowers: [['#5663b0', '#2a267c', '#7f8bc4']], rad: [0.05, 0.11], f: 0.02, w: 0.007, gap: 0.09, seed, sym: 'x', grid: false }); g.restore(); }; quiet(L(0), P.rect(0.1, h2, w - 0.1, H), 88); quiet([[0.28, 0.055], [w - 0.28, 0.055], [w - 0.28, h2 - 0.055], [0.28, h2 - 0.055]], P.rect(0.28, 0.055, w - 0.28, h2 - 0.055), 89); }
  // the borders: slanting leaves, brown and blue by turns, two and two on cream (the film of 2022, 309 and 320 s)
  { const t = 0.056, run = (x0, y0, dx, dy, len) => { const n = Math.round(len / 0.085); for (let i = 0; i < n; i++) { const c = (i + 0.5) / n * len; g.save(); g.translate(x0 + dx * c, y0 + dy * c); g.rotate(Math.atan2(dy, dx)); for (const [u, col] of [[-0.021, '#7d4a36'], [0.021, '#3a4a92']]) { g.save(); g.translate(u, 0); g.rotate(0.95); g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, 0.026, 0.0105, 0, 0, 7); g.fill(); g.fillStyle = '#efe6d2'; g.beginPath(); g.ellipse(0.002, 0, 0.014, 0.003, 0, 0, 7); g.fill(); g.restore(); } g.restore(); } };
    for (const [a, b] of [[0, h2], [h2, H]]) { g.fillStyle = '#ddd0ba'; for (const q of [[0, a, w, t], [0, b - t, w, t], [0, a, t, b - a], [w - t, a, t, b - a]]) g.fillRect(...q); run(0, a + t / 2, 1, 0, w); run(0, b - t / 2, 1, 0, w); run(t / 2, a + t, 0, 1, b - a - 2 * t); run(w - t / 2, a + t, 0, 1, b - a - 2 * t); g.strokeStyle = '#6a4a3c'; g.lineWidth = 0.004; g.strokeRect(t, a + t, w - 2 * t, b - a - 2 * t); g.strokeRect(0.003, a + 0.003, w - 0.006, b - a - 0.006); } }
  g.restore(); return tex(P.cv, false);
}
// turned gilt balusters in rows, 0.25 x 0.28 m a repeat (dh-hall-bays)
function grilleSheet() { const [c, g] = canvas(256, 288); g.fillStyle = '#241a12'; g.fillRect(0, 0, 256, 288); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const x = (i + 0.5) * 51.2, y = j * 96; const q = g.createLinearGradient(x - 14, 0, x + 14, 0); q.addColorStop(0, '#4a3212'); q.addColorStop(0.4, '#e2bd62'); q.addColorStop(1, '#5a3d16'); g.fillStyle = q; for (const [a, b, w] of [[4, 10, 13], [16, 8, 7], [26, 22, 12], [50, 8, 7], [60, 20, 12], [82, 8, 8]]) { g.beginPath(); g.ellipse(x, y + a + b / 2, w, b / 2 + 2, 0, 0, 7); g.fill(); } g.fillRect(x - 4, y, 8, 96); } g.fillStyle = '#8a6a34'; for (let j = 0; j < 3; j++) g.fillRect(0, j * 96, 256, 5); return tex(c); }
// a pier's glass, 0.96 m broad, 1.35 m a repeat: small cut pieces, a border of cut slips, blue threads that cross and bend in long hexagons, thin gold tendrils and five-pointed gold stars between them (dh-hall-bays, dh-hall-bays-wide)
export const PIER = [0.96, 1.35];
export function pierSheet(k = 1) {
  const [w, h] = PIER, W = Math.round(560 * k), H = Math.round(W * h / w), [c, g] = canvas(W, H), R = rng(87); g.setTransform(W / w, 0, 0, -W / w, W / 2, H); g.fillStyle = '#d8dadd'; g.fillRect(-w, 0, 2 * w, h);
  for (let j = 0; j < 28; j++) for (let i = 0; i < 20; i++) { const s = w / 20, t = h / 28, x = -w / 2 + i * s, y = j * t; for (const P of [[[x, y], [x + s, y], [x, y + t]], [[x + s, y], [x + s, y + t], [x, y + t]]]) { const v = 180 + R() * 75; g.fillStyle = `rgb(${v | 0},${v | 0},${Math.min(255, v * 1.03) | 0})`; g.beginPath(); P.forEach(([a, b]) => g.lineTo(a, b)); g.fill(); } }
  for (const s of [-1, 1]) { g.fillStyle = '#eef0f2'; g.fillRect(s > 0 ? 0.365 : -0.48, 0, 0.115, h); for (let j = 0; j < 27; j++) { const y = j * h / 27; g.fillStyle = j % 2 ? '#8f959e' : '#ffffff'; g.beginPath(); g.moveTo(s * 0.375, y); g.lineTo(s * 0.47, y + h / 54); g.lineTo(s * 0.375, y + h / 27); g.fill(); } g.fillStyle = '#5a62b0'; g.fillRect(s * 0.35 - 0.005, 0, 0.01, h); g.fillStyle = '#c4a45a'; g.fillRect(s * 0.366 - 0.003, 0, 0.006, h); }
  const curl = (x, y, r, a, s) => { g.strokeStyle = '#c0a052'; g.lineWidth = 0.0055; g.beginPath(); for (let i = 0; i <= 18; i++) { const A = a + s * i / 18 * 5, q = r * (1 - i / 24); g.lineTo(x + Math.cos(A) * q, y + Math.sin(A) * q); } g.stroke(); }; for (let j = 0; j < 8; j++) for (const x of [-0.24, -0.08, 0.08, 0.24]) curl(x, (j + 0.5) * h / 8, 0.055, j + x * 9, x * (j % 2 ? 1 : -1) > 0 ? 1 : -1);
  const L = [[-0.3, 0], [-0.3, 0.14], [0.04, 0.4], [0.04, 0.5], [0.3, 0.7], [0.3, 0.86], [-0.04, 1.12], [-0.04, 1.2], [-0.3, 1.35]], K = [[-0.14, -0.05], [-0.14, 0.12], [-0.3, 0.25], [-0.3, 0.45], [-0.14, 0.57], [0.02, 0.69], [0.14, 0.78], [0.14, 0.98], [0.3, 1.1], [0.3, 1.24], [0.14, 1.36]];
  for (const [col, b] of [['#ffffff', 0.038], ['#4650a8', 0.025], ['#8f98d4', 0.008]]) { g.strokeStyle = col; g.lineWidth = b; g.lineJoin = 'miter'; for (const P of [L, K]) for (const s of [-1, 1]) { g.beginPath(); for (const [x, y] of P) g.lineTo(s * x, y); g.stroke(); } }
  for (const [x, y] of [[0, 0.24], [0.2, 0.35], [-0.2, 0.35], [0, 0.6], [0.21, 0.55], [-0.21, 0.55], [0, 0.86], [0.2, 0.99], [-0.2, 0.99], [0, 1.24], [0.2, 0.05], [-0.2, 0.05]]) { g.fillStyle = '#c89a26'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + 1.57, q = i % 2 ? 0.015 : 0.036; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); }
  const t = tex(c); return t;
}
const KEEP = new WeakMap();
export function bayMats(ctx) {
  let m = KEEP.get(ctx); if (m) return m; const k = shared(ctx).phone ? 0.5 : 1, Q = SOUTH;
  const R = roomLight(ctx, { box: [-Q.x - 1, Q.x + 1, 0, 13, -34 + DZ, Q.z0 + 0.6], amb: 0.44, win: [[-20, 2.8, -12.4, 0.5], [20, 2.8, -12.4, 0.5], [-12, 3, -25, 1.7], [12, 3, -25, 1.7], [0, 3, -28, 1.7]].map(([x, y, z, k]) => [x, y, z + DZ, k]), lamp: [[-14, 5.4, -14.5, 1.05], [14, 5.4, -14.5, 1.05], [-5.5, 5.4, -14.5, 0.9], [5.5, 5.4, -14.5, 0.9]].map(([x, y, z, k]) => [x, y, z + DZ, k]) });
  m = { brick: R.mat(brickSheet(), { two: true }), back: R.mat(backSheet(k)), span: R.mat(spandrelSheet(k)), line: R.mat(liningSheet(k), { two: true }), plate: R.mat(plateSheet(k)), stone: R.mat(null, { col: '#c3b496' }), white: R.mat(null, { col: '#cfcabb' }), ink: R.mat(null), grille: R.mat(grilleSheet()), pier: crisp(ctx, 'hall', { map: pierSheet(k), uvm: PIER, piece: 0.04, tilt: 0.2, calm: 0.5, gain: 2.9, inlay: 1, tint: '#f6f5ee' }), wood: R.mat(null, { col: '#5a3524' }) }; KEEP.set(ctx, m); return m;
}
const half = (L) => { const i = L.findIndex(([x], n) => n > 0 && x >= -1e-6); return L.slice(i); };
// one bay about x = m. o: ways: [{ x, w, spring, apex }] through the back wall, door: a shut door in its middle, wins: [x of slim windows], open: -1 | 1: the side behind whose pier a way comes out (left free up to 2.5 m)
export function bay(S, ctx, m, o) {
  const X = bayMats(ctx), { M } = inside(ctx), at = (mat, g) => S.add(mat, g.translate(m, 0, 0)), A = { x: 0, y0: 0.001, ...O }, F = FACE, H = LEDGE[0], c = SOUTH.bs / 2;
  at(X.brick, face(rect(-c, c, 0, H + 0.02), [arch(A, 16)]).translate(0, 0, F)); at(X.brick, moulding(arch(A, 16), 0.13, 0.03).translate(0, 0, F)); for (const s of [-1, 1]) at(X.stone, box(s > 0 ? O.w / 2 : -c, s > 0 ? c : -O.w / 2, 0, 0.92, F, F + 0.025));
  { const L = SP.w / 2, B = arch({ x: 0, y0: SP.y0, w: O.w + 0.27, spring: Math.max(SP.y0 + 0.001, O.spring), apex: O.apex + 0.16, pow: O.pow }, 18), R = half(B), T = [...R.map(([x, y]) => [Math.max(0, x), y]), [L, SP.y0], [L, SP.y1], [0, SP.y1]], g = face(T, [], { su: L, v0: SP.y0, sv: SP.y1 - SP.y0 }), q = g.clone(), p = q.attributes.position, u = q.attributes.uv, n = q.attributes.normal; for (let i = 0; i < p.count; i += 3) for (const [z, C] of [[p, 3], [u, 2], [n, 3]]) for (let e = 0; e < C; e++) { const t = z.array[(i + 1) * C + e]; z.array[(i + 1) * C + e] = z.array[(i + 2) * C + e]; z.array[(i + 2) * C + e] = t; } for (let i = 0; i < p.count; i++) p.setX(i, -p.getX(i)); at(X.span, g.translate(0, 0, F + 0.012)); at(X.span, q.translate(0, 0, F + 0.012)); }
  // the recess: brick at both edges, the long tile panel between them; low down brick over a foot of stone
  const side = (s) => { const y = o.open === s ? 2.5 : 0; if (y < LO) { const g = box(s > 0 ? O.w / 2 : -O.w / 2 - 0.02, s > 0 ? O.w / 2 + 0.02 : -O.w / 2, y, LO, 0, F); at(X.brick, g); at(X.stone, box(s > 0 ? O.w / 2 - 0.02 : -O.w / 2, s > 0 ? O.w / 2 : -O.w / 2 + 0.02, 0, 0.92, 0, F + 0.02)); } else at(X.brick, box(s > 0 ? O.w / 2 : -O.w / 2 - 0.1, s > 0 ? O.w / 2 + 0.1 : -O.w / 2, 2.42, 2.5, 0, F)); const L = half(arch({ x: 0, ...O, y0: Math.max(LO, y) }, 20)).map(([x, yy]) => [s * Math.max(0, x), yy]);
    for (const [z0, z1, mat] of [[F, F - 0.13, X.brick], [F - 0.13, 0.13, X.line], [0.13, 0, X.brick]]) { const g = reveal(L, z0, z1, false), n = g.attributes.normal, u = g.attributes.uv; let l = 0; for (let i = 1; i < L.length; i++) l += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); const tip = L[0][1] > L[L.length - 1][1]; const p = g.attributes.position; for (let i = 0; i < n.count; i++) { if (n.getY(i) > 0 || n.getX(i) * s > 0) n.setXYZ(i, -n.getX(i), -n.getY(i), 0); if (mat === X.line) u.setXY(i, u.getX(i) / LINE.w, (Math.max(LO, y) - LO + (tip ? l - u.getY(i) : u.getY(i))) / LINE.l); void p; } at(mat, g); } }; side(1); side(-1);
  const lim = O.w / 2 - 0.05, ways = (o.ways ?? []).map((h) => { const a = Math.max(-lim, h.x - m - h.w / 2), b = Math.min(lim, h.x - m + h.w / 2); return { ...h, y0: 0.001, x: (a + b) / 2, w: b - a }; }), holes = ways.map((h) => arch(h, 14)), slim = (o.wins ?? []).map((x) => ({ x, w: 0.5, y0: 1.3, spring: 2.45, apex: 2.7, round: true })), D = o.door ? { x: 0, w: 1.3, y0: 0.001, spring: 2.45, apex: 3.1, round: true } : null;
  at(X.back, face(arch(A, 16), [...holes, ...slim.map((h) => arch(h, 8)), ...(D ? [arch(D, 12)] : [])], { u0: -BACK.w / 2, su: BACK.w, sv: BACK.h })); if (!o.ways) at(X.stone, box(-O.w / 2, D ? -D.w / 2 - 0.08 : O.w / 2, 0, 0.92, 0, 0.02)); if (D) at(X.stone, box(D.w / 2 + 0.08, O.w / 2, 0, 0.92, 0, 0.02));
  for (const h of ways) { const q = h, y = h.spring; guard({ add: (mat, g) => at(mat, g) }, X.wood, arch({ ...q, y0: 0 }, 14), 0.09, 0.05); at(X.brick, reveal(arch({ ...q, y0: 0 }, 14), 0, -0.34, false)); at(X.wood, box(q.x - h.w / 2, q.x + h.w / 2, y - 0.05, y + 0.05, -0.16, -0.06)); at(M.pFan, face(arch({ ...q, y0: y }, 14), [], { u0: q.x - h.w / 2, su: h.w, v0: y, sv: h.w / 2 }).translate(0, 0, -0.11)); }
  const hood = (h, z) => at(X.brick, moulding(arch(h, 10), 0.1, z));
  for (const h of slim) { hood(h, 0.025); at(X.brick, reveal(arch(h, 8), 0, -0.2)); at(X.grille, face(rect(h.x - 0.25, h.x + 0.25, 1.3, 2.42), [], { u0: h.x - 0.25, su: 0.25, v0: 1.3, sv: 0.28 }).translate(0, 0, -0.15)); at(M.pFan, face(arch({ ...h, y0: 2.45 }, 8), [], { u0: h.x - 0.25, su: 0.5, v0: 2.45, sv: 0.25 }).translate(0, 0, -0.15)); guard({ add: (mat, g) => at(mat, g) }, X.wood, arch({ ...h, w: 0.42, y0: 1.34, apex: 2.7 }, 8), 0.045, 0, true); for (const y of [1.33, 2.42]) at(X.wood, box(h.x - 0.25, h.x + 0.25, y - 0.03, y + 0.03, -0.15, -0.1)); }
  if (D) { hood(D, 0.03); at(X.wood, reveal(arch(D, 12), 0, -0.2, false)); const z = -0.18; at(M.pFan, face(arch({ ...D, y0: 2.45 }, 12), [], { u0: -0.65, su: 1.3, v0: 2.45, sv: 0.65 }).translate(0, 0, z)); at(X.wood, box(-0.65, 0.65, 0.7, 2.4, z - 0.02, z + 0.01)); for (const e of [-1, 1]) for (const [a, b] of [[0.85, 1.5], [1.6, 2.15]]) at(M.carved, face(rect(e * 0.32 - 0.22, e * 0.32 + 0.22, a, b), [], { u0: 0, su: 0.4, v0: a, sv: 0.4 }).translate(0, 0, z + 0.015));   // dark leaves of wood: only the two doors to the hall of piers have amber panes (film of 2022)
    at(X.wood, box(-0.65, 0.65, 0, 0.7, z - 0.02, z + 0.05)); at(X.wood, box(-0.65, 0.65, 2.36, 2.48, z, z + 0.08)); for (const e of [-0.61, 0, 0.61]) at(X.wood, box(e - 0.04, e + 0.04, 0.7, 2.4, z, z + 0.05)); }
  // the band over the arch, the ledge with its plate
  const w = 2 * CLEAR, uv = (y, v0, h) => ({ u0: -CLEAR, su: w, v0: y - v0 * 1.2, sv: 1.2 }); at(X.plate, face(rect(-CLEAR, CLEAR, ...BANDY), [], uv(BANDY[0], 0, 0.56)).translate(0, 0, F + 0.014)); at(X.brick, box(-CLEAR, CLEAR, LEDGE[0], LEDGE[1], F - 0.02, F + LEDGE[2] - 0.004)); at(X.plate, face(rect(-CLEAR, CLEAR, ...LEDGE), [], uv(LEDGE[0], 0.56 / 1.2, 0.64)).translate(0, 0, F + LEDGE[2])); at(X.white, box(-CLEAR, CLEAR, LEDGE[1], LEDGE[1] + 0.05, F - 0.02, F + LEDGE[2] + 0.03));
}
// the verses that are drawn after the original, each in its bay: first and second left of the amber bay as one faces it (dh-hall-bays); the other bands stay plain until theirs are read and drawn
const SOUTH_WORDS = () => import('./letters/hall-south.js');
export const VERSES = [[4.805, 'hadid22', SOUTH_WORDS, FAR], [9.115, 'hadid29', SOUTH_WORDS, FAR], [13.425, 'hadid21', () => import('./letters/hadid21.js'), FAR21], [-4.805, 'tawba129', () => import('./letters/tawba129.js'), FARB, 2.5386]];   // the three bays left of the amber one, and 9:129 in the first right (2.539 m broad; the م at its end mended after the still at 297.33 s). 57:28 in the fourth left is legible only in part
// the plates on the ledges: first bay left of the amber one 24:55 with its Persian line under it. fourth bay 39:9, its Persian line not legible: plain strip. Second 61:8 and third 58:11, each with its Persian line (saff8.js, mujadila11.js; in 58:11 the tile writes a waw before «بما» that the edition has not: ours keeps the edition's words, a flower stands there). 47:33 in the first bay right is not drawn: one word of the verse is not found on the pictures
export const PLATES = [[4.805, 'nur55', () => import('./letters/nur55.js'), FARN], [9.115, 'saff8', () => import('./letters/saff8.js'), FARS], [13.425, 'mujadila11', () => import('./letters/mujadila11.js'), FARJ], [17.735, 'zumar9', () => import('./letters/zumar9.js'), FARZ]];
export function verses(ctx, G, z) {
  for (const [x, id, from, far, width = 2.79] of VERSES) { const m = inscription(ctx, { from, far, id, look: 'painted', material: bayMats(ctx).ink, width, height: 0.4224, ink: '#eceef2', ground: '#2a267c', edge: ['#1c205c', 0.0015], frame: [], near: 22, calm: 0.22 }); m.rotation.y = Math.PI; m.position.set(x, (BANDY[0] + BANDY[1]) / 2, z - FACE - 0.017); G.add(m); }
  // on the ledge: the lettered field, before its corners the plate's own scrolls with the lobed opening cut out
  for (const [x, id, from, far] of PLATES) { const y = (LEDGE[0] + LEDGE[1]) / 2, zz = z - FACE - LEDGE[2], m = inscription(ctx, { from, far, id, look: 'painted', material: bayMats(ctx).ink, width: 3.097, height: 0.465, ink: '#eceef2', ground: '#2a267c', edge: ['#1c205c', 0.0015], frame: [], near: 22, calm: 0.22 }); m.rotation.y = Math.PI; m.position.set(x, y, zz - 0.004); G.add(m);
    const w = 2 * CLEAR, q = new Mesh(face(rect(-1.6, 1.6, LEDGE[0] + 0.06, LEDGE[1] - 0.06), [lobed(0, w, y).map(([a, b]) => [a - CLEAR, b])], { u0: -CLEAR, su: w, v0: LEDGE[0] - 0.56, sv: 1.2 }), bayMats(ctx).plate); q.rotation.y = Math.PI; q.position.set(x, 0, zz - 0.007); q.name = 'plate-rim'; G.add(q); }
  // the two lettered medallions of the first bay left of the amber one, each upright towards its corner: «يا الله يا ستار» on the left, «يا الله يا غفار» on the right
  for (const [e, id] of [[1, 'sattar'], [-1, 'ghaffar']]) { const m = inscription(ctx, { from: () => import('./letters/hall-medals.js'), far: FARM, id, look: 'painted', material: bayMats(ctx).ink, width: MEDAL.w, height: MEDAL.h, ink: '#eceef2', ground: '#2a267c', frame: [], near: 14, calm: 0.22, outline: medalLine().map(([x, y]) => [x / MEDAL.w + 0.5, y / MEDAL.h + 0.5]) }); m.rotation.set(0, Math.PI, e * Math.PI / 4); m.position.set(4.805 + e * MEDAL.x, MEDAL.y, z - FACE - 0.016); G.add(m); }
}
export function build(ctx) { const S = new Bag('hall-bay'); bay(S, ctx, 0, { door: true, wins: [-1.0, 1.0] }); return S.group(false); }
