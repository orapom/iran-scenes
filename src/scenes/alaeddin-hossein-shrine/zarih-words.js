// What is written on the zarih's south side besides the blue band (os1574 at 5472 px, os1415 laid flat): the gilt verse plates with their raised nastaliq, the names of God in the enamels of the gilt flowers
// (their letters' edges followed on the photo: letters/zarih-ovals.js) and the framed prayer of visitation over the doors, in its frame of inlaid wood. The third hemistich stands behind that frame on every
// picture: its plate is empty. Names that a flower or an arm covers on the photo stay a small scroll.
import { lines } from '../../lib/script/light/paint.js';
import KAS from './letters/kas.js';
import NORTH from './letters/insan-n2.js';
import WEST from './letters/insan-west.js';
import NAMES from './letters/zarih-names.js';
import * as SIDES from './letters/zarih-sides/lines.js';
import P0 from './letters/zarih-plate-p0.js';
import { nameLines } from './medallions.js';
import { rng } from '../../tex.js';
import { canvas, tex } from './sheets.js';
import { draw } from '../../lib/script/ink.js';
import * as T from './letters/frames/lines.js';
import { OVALS } from './letters/zarih-ovals.js';
import { CLOTH } from './letters/zarih-cloth.js';
import { sliced } from './slices.js';
import { GOLD, heights, metal, metalSteps } from './zarih-sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/zarih-words', name: { fa: 'نوشته‌های ضریح: شعر، نام‌های خدا و زیارت‌نامه', en: 'Writing on the zarih: verses, names of God, the framed prayer' },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 3.5, d: 0.05, h: 1.1 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#inscriptions', 'reference photos dh-zarih-frame, dh-zarih-verses (SOURCES.md)'], budget: { tris: 0, textures: 5 },
};
// the other sides' plates (row 135; letters/zarih-sides-notes.txt), as shares of their length in 5000ths: [verse, from, to], [oval, its words], [round of flowers]. null: not read whole on any picture, an empty plate.
// The east side has its last two couplets, the north side six plates; the names in the ovals run on from the south side's, one over every post
const PLATES = {
  east: { say: [[null, 293, 1163], ['e3', 1513, 2377], ['e2', 2623, 3487], ['e1', 3837, 4707]], ovals: [[130], [2500], [4870]], rounds: [1332, 3668] },
  north: { say: [[null, 210, 774], [null, 1027, 1597], [null, 1803, 2367], [null, 2620, 3190], [null, 3396, 3960], ['n1', 4213, 4783]], ovals: [[110], [1703], [3297, 'o7a', 'o7b'], [4890, 'o6']], rounds: [904, 2497, 4090] },
};
// the south side's row of plates, w x 0.13 m; the places as shares of its length, off the flat picture. side: one of PLATES instead
export function verseSheet(w, k = 1, side = null) {
  const h = 0.13, P = heights(Math.round(4096 * k), Math.round(4096 * k * h / w), w, h, 100), { g, X, Y, u } = P, at = (q) => q / 5000 * w;
  const rim = (path) => { g.fillStyle = 'rgb(118,118,118)'; path(); g.fill(); for (const [v, b] of [[30, 0.0095], [170, 0.0065], [252, 0.003]]) { g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = b * u; path(); g.stroke(); } };
  // a plate's ends are drawn in to a point between two bows
  const plate = (a, b) => () => { const x0 = X(at(a)), x1 = X(at(b)), y0 = Y(0.112), y1 = Y(0.02), m = (y0 + y1) / 2, q = 0.013 * u; g.beginPath(); g.moveTo(x0 + q * 1.8, y0); g.lineTo(x1 - q * 1.8, y0); g.quadraticCurveTo(x1 - q, y0, x1 - q, y0 + q); g.quadraticCurveTo(x1 + q * 0.7, y0 + q * 1.3, x1, m); g.quadraticCurveTo(x1 + q * 0.7, y1 - q * 1.3, x1 - q, y1 - q); g.quadraticCurveTo(x1 - q, y1, x1 - q * 1.8, y1); g.lineTo(x0 + q * 1.8, y1); g.quadraticCurveTo(x0 + q, y1, x0 + q, y1 - q); g.quadraticCurveTo(x0 - q * 0.7, y1 - q * 1.3, x0, m); g.quadraticCurveTo(x0 - q * 0.7, y0 + q * 1.3, x0 + q, y0 + q); g.quadraticCurveTo(x0 + q, y0, x0 + q * 1.8, y0); g.closePath(); };
  const lobes = (c, r = 0.044) => () => { g.beginPath(); for (let i = 0; i <= 72; i++) { const a = i / 72 * Math.PI * 2, q = r * (0.86 + 0.16 * Math.abs(Math.cos(a * 2))); g.lineTo(X(at(c) + Math.cos(a) * q), Y(0.066 + Math.sin(a) * q)); } g.closePath(); };
  // letters raised with a soft flank: a broad dim stroke under a bright face
  const say = (id, c, y, ww, hh, T1 = T) => { const x = X(at(c)) - ww / 2 * u, y0 = Y(y) - hh / 2 * u, o = { give: 1.3 }; draw(g, T1, id, x, y0, ww * u, hh * u, { ...o, ink: '#8c8c8c', edge: ['#5a5a5a', T1.LINES[id].h * 0.030] }); draw(g, T1, id, x, y0, ww * u, hh * u, { ...o, ink: '#c8c8c8', edge: ['#b4b4b4', T1.LINES[id].h * 0.012] }); draw(g, T1, id, x, y0, ww * u, hh * u, { ...o, ink: '#ffffff' }); };
  const Z = PLATES[side], foot = () => { P.ridge(0, 0.004, w, 0.004, 0.007); P.ridge(0, 0.126, w, 0.126, 0.007); for (let i = 0; i < w / 0.008; i++) P.boss(i * 0.008, 0.0125, 0.0028, 225, 80); return metal(P, ...GOLD, { k: 3.4 }); }, round = (c) => { rim(lobes(c, 0.046)); for (const [dx, dy, r] of [[-0.02, 0.012, 0.02], [0.019, 0.016, 0.019], [0.001, -0.02, 0.021]]) P.peony(at(c) + dx, 0.066 + dy, r, dx * 40); };
  if (Z) {
    for (const [c] of [...Z.ovals, ...Z.rounds.map((c) => [c])]) for (const q of [-0.052, 0.052]) for (const s of [0.02, 0.112]) for (let i = 0; i < 5; i++) P.petal(at(c) + q, s, i * 1.257, 0.014, 0.006, 235, 90);
    for (const [id, a, b] of Z.say) { rim(plate(a, b)); if (id) say(id, (a + b) / 2, 0.066, at(b - a) - 0.034, 0.078, SIDES); }
    for (const [c, a, b] of Z.ovals) { rim(lobes(c)); if (b) { say(a, c, 0.083, 0.052, 0.032, SIDES); say(b, c, 0.05, 0.058, 0.032, SIDES); } else if (a) say(a, c, 0.066, 0.062, 0.042, SIDES); }
    Z.rounds.forEach(round); return foot();
  }
  for (const x of [320, 830, 1470, 3150, 3890, 4770, 1760, 2300, 2700]) for (const s of [0.02, 0.112]) for (let i = 0; i < 5; i++) P.petal(at(x), s, i * 1.257, 0.014, 0.006, 235, 90);
  for (const [id, a, b] of [['v5', 220, 675], ['v4', 920, 1425], [null, 1625, 2990], ['v2', 3205, 3790], ['v1', 4105, 4725]]) { rim(plate(a, b)); if (id) say(id, (a + b) / 2, 0.066, at(b - a) - 0.034, 0.078); }
  for (const [a, b, c] of [['p3a', 'p3b', 118], ['p2a', 'p2b', 1522], ['p1a', 'p1b', 3112], [null, null, 4850]]) { rim(lobes(c)); if (a) { say(b, c, 0.083, 0.058, 0.032); say(a, c, 0.05, 0.052, 0.032); } else say('p0', c, 0.066, 0.088, 0.088, nameLines(P0)); }      // the right end: «محمد المصطفى», drawn after the original (letters/zarih-plate-p0.draw)
  [797, 3950].forEach(round);
  return foot();
}
// The gilt flowers: a crown of nine scalloped shells round a leafy ring and a beaded oval, on a foot of two scrolls; 0.26 x 0.36 m each
// Pass 21: ten more names after near pictures (letters/zarih-names.js holds thirteen: «يا سامع» was not read back without a doubt and shows the scroll; reviews/2026-12-24-pass21-read-back.md; «يا الله» with its signs and the right end's name, read «يا راضي», since pass 24). The keepers move the flowers about: the south side's order is that of May 2025 (os1575).
export const FLOWER = ['', 'hazim', 'azim', 'kabir', 'ali', 'nafi', 'imad', 'daim', 'raziq', 'ghiyath', 'sahib', 'jami', 'mannan', 'radd', 'rafi', 'allah', 'radi'];
// ROW: which name stands in which flower, from the left as one faces the side: south, west, north (295-1), east; '': not read, a scroll
const at = (L) => L.map((n) => FLOWER.indexOf(n));
export const ROW = [at(['allah', 'nafi', 'hazim', 'imad', 'azim', 'daim', 'raziq', 'kabir', 'ghiyath', 'sahib', 'ali', 'radi']), [], at(['', 'rafi', 'radd', 'mannan', '', '', '', 'jami', '', '', '', '']), []];
export function flowersSheet(k = 1) {
  const w = 0.26, h = 0.36, n = FLOWER.length, P = heights(Math.round(240 * n * k), Math.round(240 * k * h / w), w * n, h, 0), { g, X, Y, u } = P, cy = 0.208, cuts = [], ovals = [];
  g.fillStyle = 'rgb(40,40,40)'; g.fillRect(0, 0, P.W, P.H); const M = new Path2D();
  for (let i = 0; i < n; i++) { const cx = w * (i + 0.5);
    const shell = (a, r, l, b) => { const x = cx + Math.cos(a) * r * 0.8, y = cy + Math.sin(a) * r * (a === Math.PI / 2 ? 1.16 : 1.04); for (let j = -3; j <= 3; j++) P.petal(x, y, a + j * 0.3, l * (1 - Math.abs(j) * 0.07), b * 0.34, 246 - Math.abs(j) * 14, 120); P.petal(x - Math.cos(a) * 0.01, y - Math.sin(a) * 0.01, a, l * 0.72, b * 0.62, 150, 210); const p = new Path2D(); p.ellipse(X(x + Math.cos(a) * l * 0.5), Y(y + Math.sin(a) * l * 0.5), l * 0.62 * u, b * 0.98 * u, -a, 0, 7); M.addPath(p); };
    // the foot
    const foot = [[0, 0.09], [0, 0.03]]; for (const s of [-1, 1]) { const c = Array.from({ length: 22 }, (_, q) => { const t = q / 21; return t < 0.55 ? [cx + s * 0.075 * t / 0.55, 0.05 - 0.03 * Math.sin(t / 0.55 * 1.57)] : [cx + s * (0.075 + 0.017 * Math.sin((t - 0.55) / 0.45 * 4.4)), 0.02 + 0.017 * (1 - Math.cos((t - 0.55) / 0.45 * 4.4))]; }); P.stem(c, 0.015, 250); const p = new Path2D(); c.forEach(([x, y]) => { p.moveTo(X(x) + 0.0125 * u, Y(y)); p.arc(X(x), Y(y), 0.0125 * u, 0, 7); }); M.addPath(p); }
    P.stem(foot.map(([, y]) => [cx, y]), 0.026, 245); { const p = new Path2D(); p.rect(X(cx - 0.02), Y(0.1), 0.04 * u, 0.09 * u); M.addPath(p); } for (const s of [-1, 1]) P.petal(cx, 0.05, Math.PI / 2 + s * 0.6, 0.045, 0.014, 240, 90);
    for (const [c, e, m] of [[0, 1, 1.12], [1, 0.92, 1], [-1, 0.92, 1], [2, 0.88, 0.94], [-2, 0.88, 0.94], [3, 0.72, 0.8], [-3, 0.72, 0.8]]) for (const j of [1, -1, 0]) shell(Math.PI / 2 + c * 0.86 + j * 0.27, 0.068 - Math.abs(j) * 0.004, 0.05 * m * (j ? 0.84 : 1.06), 0.026 * e); /* seven groups of three lobes, the uppermost tallest (295-1) */ P.petal(cx, cy + 0.112, Math.PI / 2, 0.034, 0.013, 255, 190); { const p = new Path2D(); p.ellipse(X(cx), Y(cy + 0.13), 0.011 * u, 0.018 * u, 0, 0, 7); M.addPath(p); }
    { const p = new Path2D(); p.ellipse(X(cx), Y(cy), 0.088 * u, 0.112 * u, 0, 0, 7); M.addPath(p); }
    for (let j = 0; j < 26; j++) { const a = j / 26 * Math.PI * 2; for (const [r, l, b] of [[0.058, 0.042, 0.009], [0.056, 0.03, 0.007]]) P.petal(cx + Math.cos(a + r) * r * 0.8, cy + Math.sin(a + r) * r * 1.06, a + (j % 2 ? 0.35 : -0.35), l, b, 238, 84); }
    P.boss(cx, cy, 0.001); g.fillStyle = 'rgb(70,70,70)'; g.beginPath(); g.ellipse(X(cx), Y(cy), 0.0525 * u, 0.0705 * u, 0, 0, 7); g.fill(); for (let j = 0; j < 40; j++) { const a = j / 40 * Math.PI * 2; P.boss(cx + Math.cos(a) * 0.0505, cy + Math.sin(a) * 0.068, 0.0044, 252, 120); }
    g.fillStyle = 'rgb(128,128,128)'; g.beginPath(); g.ellipse(X(cx), Y(cy), 0.046 * u, 0.0635 * u, 0, 0, 7); g.fill(); ovals.push(cx); }
  const NEAR = nameLines(NAMES); void cuts; const out = metal(P, ...GOLD, { k: 3, paint(c, nm) {
    ovals.forEach((cx, i) => { const id = FLOWER[i], a = 0.046 * u, b = 0.0635 * u, x = X(cx), y = Y(cy), o = OVALS[id]; for (const q of [c, nm]) { q.save(); q.beginPath(); q.ellipse(x, y, a, b, 0, 0, 7); q.clip(); }
      nm.fillStyle = 'rgb(128,128,255)'; nm.fillRect(x - a, y - b, 2 * a, 2 * b); const f = c.createRadialGradient(x - a * 0.2, y - b * 0.4, 0, x, y, b); f.addColorStop(0, '#3a469e'); f.addColorStop(1, '#161c5c'); c.fillStyle = f; c.fillRect(x - a, y - b, 2 * a, 2 * b);
      c.fillStyle = 'rgba(190,150,96,0.55)'; for (let j = 0; j < 110; j++) { const s = Math.sin(j * 91.7 + i) * 43758.5, t = Math.sin(j * 37.3 + i * 5) * 24634.6; c.fillRect(x + ((s - Math.floor(s)) * 2 - 1) * a, y + ((t - Math.floor(t)) * 2 - 1) * b, a * 0.055, a * 0.045); }
      c.fillStyle = '#f0eef2'; if (o) { c.save(); c.translate(x - b * o[0] / 1000 * 0.95, y - b * 0.95); c.scale(b * 1.9 / 1000, b * 1.9 / 1000); c.fill(new Path2D(o[1]), 'evenodd'); c.restore(); }
      else if (id) { const l = NEAR.LINES[id], s = 2 * b * 0.95 / l.h; draw(c, NEAR, id, x - l.w * s / 2, y - l.h * s / 2, l.w * s, l.h * s, { ink: '#f0eef2' }); }
      else { c.strokeStyle = '#dfe2ee'; c.lineWidth = a * 0.07; for (const s of [-1, 1]) for (const v of [-1, 1]) { c.beginPath(); for (let q = 0; q <= 30; q++) { const A = q / 30 * 7, r = a * 0.36 * (1 - q / 36); c.lineTo(x + s * (a * 0.42 - Math.cos(A) * r), y + v * (b * 0.4 + Math.sin(A) * r)); } c.stroke(); } }
      c.restore(); nm.restore(); }); }, cut(c) { const q = new Path2D(); q.rect(0, 0, P.W, P.H); c.save(); c.globalCompositeOperation = 'destination-in'; c.fill(M); c.restore(); void q; } });
  return out;
}
// The framed prayer, 0.8 x 0.53 m: lozenges of inlay in the wood, a red-brown slope, a gold and black bead, five lines of silver naskh between fine rules (os1574)
export const FRAME = [0.8, 0.53];
export function prayerSheet(k = 1) {
  const W = Math.round(1600 * k), H = Math.round(W * FRAME[1] / FRAME[0]), [c, g] = canvas(W, H), s = W / 1600; g.scale(s, s); const h = 1060;
  g.fillStyle = '#5b4a2c'; g.fillRect(0, 0, 1600, h); for (let y = 0; y < h; y += 7) for (let x = (y / 7 % 2) * 4; x < 1600; x += 8) { g.fillStyle = (x * 7 + y * 3) % 5 ? '#a8946c' : '#3a3220'; g.fillRect(x, y, 4.5, 4.5); }
  const loz = (x, y, a, b) => { g.beginPath(); g.moveTo(x - a, y); g.lineTo(x, y - b); g.lineTo(x + a, y); g.lineTo(x, y + b); g.closePath(); g.fillStyle = '#c2ad80'; g.globalAlpha = 0.45; g.fill(); g.globalAlpha = 1; g.strokeStyle = '#d7b56c'; g.lineWidth = 6; g.stroke(); g.beginPath(); g.moveTo(x - a * 0.36, y); g.lineTo(x, y - b * 0.45); g.lineTo(x + a * 0.36, y); g.lineTo(x, y + b * 0.45); g.closePath(); g.fillStyle = '#3b321c'; g.fill(); };
  for (let i = 0; i < 6; i++) for (const y of [62, h - 62]) loz(133 + i * 267, y, 133, 56); for (let i = 0; i < 4; i++) for (const x of [62, 1538]) loz(x, 132 + i * 265, 56, 132);
  g.strokeStyle = '#1c1008'; g.lineWidth = 16; g.strokeRect(8, 8, 1584, h - 16);
  for (const [d, col] of [[124, '#6e2a14'], [150, '#8a3a1c'], [168, '#d9b46a'], [180, '#141210']]) { g.fillStyle = col; g.fillRect(d, d, 1600 - 2 * d, h - 2 * d); }
  g.fillStyle = '#15110c'; for (let i = 0; i < 9; i++) for (const y of [168, h - 180]) g.fillRect(230 + i * 140, y, 70, 12); for (let i = 0; i < 5; i++) for (const x of [168, 1420]) g.fillRect(x, 230 + i * 140, 12, 70);
  g.fillStyle = '#07090a'; g.fillRect(190, 190, 1220, h - 380); const ink = '#c9c6b4', say = (id, x, y, w, q, col = ink) => draw(g, T, id, x - w / 2, y - q / 2, w, q, { ink: col, give: 1.75 });
  g.strokeStyle = 'rgba(150,96,78,0.8)'; g.lineWidth = 2; for (const x of [596, 1004]) { g.beginPath(); g.moveTo(x, 190); g.lineTo(x, 305); g.stroke(); } for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(190, 305 + i * 106); g.lineTo(1410, 305 + i * 106); g.stroke(); }
  for (const [x, id] of [[1207, 'zh1'], [393, 'zh2']]) { g.strokeStyle = '#b9b7a8'; g.lineWidth = 4; g.beginPath(); for (const [a, b] of [[-186, 0], [-160, -34], [160, -34], [186, 0], [160, 34], [-160, 34]]) g.lineTo(x + a, 248 + b); g.closePath(); g.stroke(); say(id, x, 248, 300, 58); }
  say('zb', 800, 248, 350, 96, '#d8d2b4'); for (let i = 0; i < 5; i++) say('z' + (i + 1), 800, 358 + i * 106, 1196, 92); g.fillStyle = '#c9c6b4';
  return tex(c, false);
}

// The green silk over the vault with the long panel of darker green on its south side, bound in black and gold braid: the line in red embroidery after the original (os1575). Across: the zarih's length; up: over the
// mound, the south edge at the bottom. The north side stays plain (no picture shows it since the cloth was changed).
export function clothSheet(k = 1) {
  const W = Math.round(3072 * k), H = Math.round(2560 * k), [c, g] = canvas(W, H), f = g.createLinearGradient(0, 0, 0, H); for (const [q, col] of [[0, '#12804a'], [0.5, '#1c9a5a'], [0.72, '#13834b'], [1, '#0d6a3c']]) f.addColorStop(q, col); g.fillStyle = f; g.fillRect(0, 0, W, H);
  const x0 = W * 0.13, x1 = W * 0.87, m = H / 3.55, h = 0.29 * m, y1 = H - 0.385 * m, y0 = y1 - h, b = 0.03 * m; const p = g.createLinearGradient(0, y0, 0, y1); p.addColorStop(0, '#0e7a4c'); p.addColorStop(0.35, '#0a5a3c'); p.addColorStop(1, '#0a5038'); g.fillStyle = p; g.fillRect(x0, y0, x1 - x0, h);
  for (const [a, e, w2, h2] of [[x0 - b, y0 - b, x1 - x0 + 2 * b, b], [x0 - b, y1, x1 - x0 + 2 * b, b], [x0 - b, y0, b, h], [x1, y0, b, h]]) { g.fillStyle = '#1a1710'; g.fillRect(a, e, w2, h2); g.strokeStyle = '#d2b061'; g.lineWidth = b * 0.2; const lie = w2 > h2, n = Math.round((lie ? w2 : h2) / b / 1.1); for (const s of [-1, 1]) { g.beginPath(); for (let i = 0; i <= n * 6; i++) { const t = i / (n * 6), o = Math.sin(i / 6 * Math.PI) * b * 0.32 * s; if (lie) g.lineTo(a + t * w2, e + h2 / 2 + o); else g.lineTo(a + w2 / 2 + o, e + t * h2); } g.stroke(); } }
  g.save(); g.translate(x0, y0); g.scale((x1 - x0) / CLOTH[0], h / 1000); const L = new Path2D(CLOTH[1]); g.fillStyle = 'rgba(0,30,18,0.5)'; g.translate(3, 6); g.fill(L, 'evenodd'); g.translate(-3, -6); g.fillStyle = '#ff5a34'; g.fill(L, 'evenodd'); g.restore();
  // silk: long soft folds and a sheen
  for (let i = 0; i < 60; i++) { const x = (Math.sin(i * 73.1) * 0.5 + 0.5) * W, l = H * (0.1 + 0.3 * (Math.sin(i * 11.7) * 0.5 + 0.5)), y = (Math.sin(i * 37.7) * 0.5 + 0.5) * H, q = g.createLinearGradient(x - W * 0.006, 0, x + W * 0.006, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.5, i % 2 ? 'rgba(210,255,225,0.10)' : 'rgba(0,24,12,0.16)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x - W * 0.006, y, W * 0.012, l); }
  return tex(c, false);
}

// The blue band of sura 76 (76:1 to «من كأس» on the south, drawn stroke by stroke after the original, letters/kas.draw; the north and west sides the same way, letters/insan-n2.draw, insan-west.draw): raised gilt letters on blue enamel strewn with small flowers, a gilt rim above and
// below. w x 0.2 m; id: 'south' | 'west' | 'north' | null (the east side: on no picture near enough to read, so enamel and flowers alone)
export const blueBand = sliced(function* (id, w, k = 1) {
  const h = 0.2, W = Math.round(4096 * k * Math.min(1, w / 3.4)), H = Math.round(W * h / w), P = heights(W, H, w, h, 118), { g, u } = P, [mc, m] = canvas(W, H), rim = 0.017 * u;
  if (id === 'south') { const Q = lines(KAS), l = Q.LINES.kas, x0 = rim * 1.6, k0 = (W - 2 * x0) / l.w, hh = l.h * k0, put = (q, o) => { q.save(); q.translate(x0, (H - hh) / 2); q.scale(k0, k0); draw(q, Q, 'kas', 0, 0, l.w, l.h, o); q.restore(); }; yield; put(g, { ink: '#7a7a7a', edge: ['#4a4a4a', 0.0009] }); yield; put(g, { ink: '#dcdcdc' }); yield; put(m, { ink: '#fff', edge: ['#fff', 0.0004] }); }      // drawn after the original
  else if (id) { const n = id === 'north' ? 'insan-n2' : 'insan-west', Q = nameLines(id === 'north' ? NORTH : WEST), l = Q.LINES[n], s = W / l.w, y = (H - l.h * s) / 2, put = (q, o) => draw(q, Q, n, 0, y, l.w * s, l.h * s, o); yield; put(g, { ink: '#7a7a7a', edge: ['#4a4a4a', 0.0009] }); yield; put(g, { ink: '#dcdcdc' }); yield; put(m, { ink: '#fff', edge: ['#fff', 0.0004] }); }      // north: 76:10 to 76:16, west: 76:5 to 76:9 (letters/insan-n2-notes.txt, insan-west-notes.txt)
  for (const y of [0, H - rim]) { m.fillStyle = '#fff'; m.fillRect(0, y, W, rim); for (let i = 0; i < 6; i++) { const v = [60, 170, 250, 240, 150, 60][i]; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(0, y + i * rim / 6, W, rim / 6 + 1); } }
  yield; const [ec, e] = canvas(W, H), R = rng(id ? id.length * 7 : 3), f = e.createLinearGradient(0, 0, 0, H); f.addColorStop(0, '#474a98'); f.addColorStop(1, '#3d3f80'); e.fillStyle = f; e.fillRect(0, 0, W, H);      // the enamel: pale blue leaves, white and rose blossoms with a gold eye
  for (let i = 0; i < w * 420; i++) { const x = R() * W, y = R() * H, r = (0.003 + R() * 0.0035) * u, a = R() * 6.28, b = i % 3; if (b) { e.fillStyle = ['#5a68b4', '#6f7fc4', '#4a56ac'][i % 5 % 3]; for (const s of [-1, 1]) { e.beginPath(); e.ellipse(x + Math.cos(a) * r * s, y + Math.sin(a) * r * s, r, r * 0.38, a + s * 0.5, 0, 7); e.fill(); } } else { e.fillStyle = i % 2 ? '#8e97cc' : '#8b7cb4'; for (let q = 0; q < 5; q++) { e.beginPath(); e.arc(x + Math.cos(a + q * 1.257) * r * 0.62, y + Math.sin(a + q * 1.257) * r * 0.62, r * 0.46, 0, 7); e.fill(); } e.fillStyle = '#a08a58'; e.beginPath(); e.arc(x, y, r * 0.3, 0, 7); e.fill(); } }
  yield; const [qc, q] = canvas(W, H); q.fillStyle = '#000'; q.fillRect(0, 0, W, H); q.drawImage(mc, 0, 0);      // which is gold and which is enamel: only gold mirrors the room
  yield; return { ...(yield* metalSteps(P, ...GOLD, { k: 2.6, paint(c, nm) { const [ac, a] = canvas(W, H); a.drawImage(ec, 0, 0); a.globalCompositeOperation = 'destination-out'; a.drawImage(mc, 0, 0); c.drawImage(ac, 0, 0); a.globalCompositeOperation = 'source-in'; a.fillStyle = 'rgb(128,128,255)'; a.fillRect(0, 0, W, H); nm.drawImage(ac, 0, 0); } })), metalnessMap: tex(qc, false) };
});
