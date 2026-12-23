// The two written bands round each minaret, their words in the places the photos show. Above, sura al-Zalzala (99) on c2015-minaret at 4966 px, laid flat round the
// shaft: ivory letters on deep violet-blue in two levels, every joined piece from «خر» to «ليروا» where the photo has it (letters/lay.py), every upright drawn on to
// the upper edge, a crest of gold arabesque behind the uprights. Letters: src/lib/script. Below, sura
// al-Qadr (97) on bl18 at 3280 px: the same two levels with a white line between them, laid flat in the same way, from «أنزلناه» to «الملائكة». Each sura stands once: the legible words take 1.77 and 1.86 degrees a
// letter, so the sura with its basmala fills 323 and 248 degrees; what stands in the rest, behind, is on no photo and is left as plain scrolls.
import { arab } from '../../lib/shrine/ornament.js';
import { tilePainter } from '../../lib/shrine/tiles.js';
import { Bag } from './kit.js';
import { canvas, tex } from './sheets.js';
import * as LETTERS from './letters/bands.js';
import { draw } from '../../lib/script/ink.js';
import { shared } from './context.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/minaret-bands', name: { fa: 'کتیبه‌های گلدسته‌ها', en: "The minarets' written bands" },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 7.9, d: 0, h: 0.98 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#inscriptions', 'reference photos c2015-minaret, bl18 (SOURCES.md)'], budget: { tris: 0, textures: 3 },
};
// level: 0 below, 1 above, a digit a word; at: the word (its number) that stands `deg` degrees from the way the camera looked; pitch: degrees a letter
const Z = { from: 154, to: -169, h: 0.95 };   // where the line begins and ends, in degrees (letters/lay.py), its height in metres
const Q = { from: 95, to: -153, h: 0.73, turn: 70.9 };   // turn: the way the camera of bl18 looked, from the front (by the lozenges over the band)
const scrolls = (g, W, h, ground, line2, cols, rep) => { const P = tilePainter({ W, H: h, w: W / h, h: 1, seed: 6 }); arab(P, P.rect(0, 0, W / h, 1), { ground, line: line2, cols, rep, weight: 0.8, grid: false }); g.drawImage(P.cv, 0, 0); };
// one sixth of the crest: a palmette in a stepped double frame, on either side a field with a scroll over a solid foot, and a narrow one between (c2015-minaret;
// an ornament with the look of knotted Kufic: no letters are read in it). u: degrees from the palmette's middle, v: share of the band's height from its top
function crest(g, X, Y, d) {
  const gold = '#bb8a30', t = Y(0.012) - Y(0); g.strokeStyle = g.fillStyle = gold; g.lineCap = 'butt'; g.lineJoin = 'miter';
  for (const s of [1, -1]) {
    const x = (u) => X(d + s * u), path = (P, w = 1, shut = false) => { g.lineWidth = t * w; g.beginPath(); P.forEach((q, i) => (i === 0 ? g.moveTo(x(q[0]), Y(q[1])) : q.length === 2 ? g.lineTo(x(q[0]), Y(q[1])) : g.bezierCurveTo(x(q[0]), Y(q[1]), x(q[2]), Y(q[3]), x(q[4]), Y(q[5])))); shut ? g.fill() : g.stroke(); };
    path([[0, 0.205], [30, 0.205]]); path([[0, 0.175], [10.2, 0.175], [10.2, 0.188]]); path([[13.4, 0.03], [13.4, 0.205]]); path([[14.9, 0.205], [14.9, 0.03]]); path([[11.9, 0.175], [11.9, 0.115], [10.7, 0.1]]);   // the steps
    path([[27.6, 0.03], [27.6, 0.205]]);
    path([[0, 0.022], [6.6, 0.022], [5.4, 0.04, 2.6, 0.04, 2, 0.045], [2, 0.062], [0, 0.082]], 1, true); path([[1.8, 0.05], [5.6, 0.05, 6.4, 0.085, 4.4, 0.1], [3.4, 0.11, 3.2, 0.135, 4.8, 0.15]], 1.15); path([[0, 0.085], [0.9, 0.1, 1.2, 0.13, 0, 0.142]], 1, true);   // the palmette
    path([[7, 0.035], [10.4, 0.03, 11, 0.12, 8.4, 0.138], [6.2, 0.15, 5.6, 0.1, 7.6, 0.088], [8.4, 0.084, 8.6, 0.092, 8.4, 0.1]], 1.2);   // the scroll beside it
    path([[17.6, 0.03], [25, 0.022], [24.6, 0.045], [20.4, 0.05]], 1, true); path([[21, 0.045], [17.8, 0.07, 18.2, 0.105, 20.6, 0.105], [23.4, 0.105, 24.4, 0.125, 22.6, 0.14]], 1.2); path([[19.8, 0.205], [21.1, 0.16], [22.4, 0.205]], 1, true);
    path([[28.6, 0.03], [30, 0.05, 28.4, 0.08, 29.2, 0.1], [30, 0.12, 28.8, 0.14, 28.4, 0.12]], 1);
  }
}
export function zalzalaSheet(k = 1) {
  const W = Math.round(4096 * k), h = Math.round(516 * k), [c, g] = canvas(W, h), ink = '#ece2c6', ground = '#1e1744', a = h * 0.0165, x = (d) => (d + 180) / 360 * W, y = (v) => a + v * (h - 2 * a);
  g.fillStyle = ground; g.fillRect(0, 0, W, h); { const x1 = (Z.to + 360 - Z.from) / 360 * W, P = tilePainter({ W: Math.round(x1), H: h, w: x1 / h, h: 1, seed: 6 }); arab(P, P.rect(0, 0, x1 / h, 1), { ground, line: '#3a3a7a', cols: ['#3f4a8c', '#7a642e', '#3f4a8c'], rep: 0.5, weight: 0.8, grid: false }); for (const e of [0, -W]) g.drawImage(P.cv, x(Z.from) + e, 0); }   // scrolls only behind, where the writing is on no photo
  for (let i = -4; i <= 3; i++) crest(g, x, y, -3 + i * 60);
  const w = (Z.from - Z.to) / 360 * W; draw(g, LETTERS, 'zalzala', x(Z.to), a, w, h - 2 * a, { ink, edge: [ground, 0.006], signs: ink }); g.fillStyle = ink; for (const q of [0, h - a]) g.fillRect(0, q, W, a); joints(g, W, h, 40, 4); return wrapped(c);
}
// the hair joints of the tiles the band is laid in, about 0.2 m each way, and their slight difference in tone (c2015-minaret, enlarged)
function joints(g, W, h, n, m) { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const v = ((i * 7 + j * 5) % 11) / 11 - 0.5; g.fillStyle = v < 0 ? `rgba(8,6,20,${-v * 0.16})` : `rgba(255,248,230,${v * 0.05})`; g.fillRect(i * W / n, j * h / m, W / n, h / m); } g.fillStyle = 'rgba(12,8,24,0.4)'; for (let i = 0; i < n; i++) g.fillRect(i * W / n, 0, 1.6, h); for (let j = 1; j < m; j++) g.fillRect(0, j * h / m, W, 1.4); }
const wrapped = (c) => { const t = tex(c, true); t.offset.x = 0.5; return t; };   // the sheet's middle is the way the camera looked
// the turquoise strip over and under it: a winding vine with white buds, navy round them, and small yellow flowers by turns (c2015-minaret); thirteen repeats
export function vineSheet(k = 1) {
  const W = Math.round(512 * k), h = Math.round(160 * k), [c, g] = canvas(W, h), X = (u) => u * W, Y = (v) => v * h, TAU = Math.PI * 2, wave = (u) => 0.5 - 0.2 * Math.sin(u * TAU);
  g.fillStyle = '#45a3a6'; g.fillRect(0, 0, W, h); g.strokeStyle = '#6a4a2a'; g.lineWidth = h * 0.022; g.beginPath(); for (let i = -4; i <= 132; i++) { const u = i / 128; i === -4 ? g.moveTo(X(u), Y(wave(u))) : g.lineTo(X(u), Y(wave(u))); } g.stroke();
  const at = (u, v, a, s, f) => { for (const e of [-1, 0, 1]) { g.save(); g.translate(X(u + e), Y(v)); g.rotate(a); g.scale(h * s, h * s); f(); g.restore(); } }, shape = (P, fill, line, w) => { g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (const q of P.slice(1)) q.length === 2 ? g.lineTo(...q) : g.bezierCurveTo(...q); g.closePath(); if (line) { g.strokeStyle = line; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); } g.fillStyle = fill; g.fill(); };
  const leaf = [[0, 0], [0.5, -0.5, 1.3, -0.5, 1.9, -0.05], [1.2, -0.12, 0.6, 0.1, 0, 0]], bud = [[-0.55, -0.32], [-0.1, -0.42], [0.1, -0.8], [0.38, -0.3], [0.85, 0, 0.6, 0.35, 0.3, 0.45], [-0.1, 0.55, -0.4, 0.3, -0.55, -0.32]];
  for (const [u, s] of [[0.2, 1], [0.7, -1]]) { const v = wave(u); at(u + 0.03, v + s * 0.05, s * 0.45, 0.34, () => { if (s < 0) g.scale(1, -1); shape(leaf, '#f2eedf', '#1d2a5e', 0.26); }); at(u, v, s * 0.2, 0.33, () => { if (s < 0) g.scale(1, -1); shape(bud, '#f2eedf', '#1d2a5e', 0.3); }); }
  for (const [u, v] of [[0.45, 0.3], [0.95, 0.7]]) { g.strokeStyle = '#6a4a2a'; g.lineWidth = h * 0.016; for (const e of [-1, 0, 1]) { g.beginPath(); g.moveTo(X(u - 0.12 + e), Y(wave(u - 0.12))); g.quadraticCurveTo(X(u - 0.08 + e), Y(v), X(u + e), Y(v)); g.stroke(); } at(u, v, Math.PI / 4, 0.15, () => { g.fillStyle = '#dcc04a'; for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.arc(0.5, 0.5, 0.62, 0, 7); g.fill(); } g.fillStyle = '#5a2a1a'; g.fillRect(-0.36, -0.36, 0.72, 0.72); }); }
  return tex(c, true);
}
export function qadrSheet(k = 1) {
  const W = Math.round(4096 * k), h = Math.round(382 * k), [c, g] = canvas(W, h), ink = '#ebe8dd', ground = '#1a1a3c', a = h * 0.032, x = (d) => (d + 180) / 360 * W;
  g.fillStyle = ground; g.fillRect(0, 0, W, h); { const x1 = (Q.to + 360 - Q.from) / 360 * W, P = tilePainter({ W: Math.round(x1), H: h, w: x1 / h, h: 1, seed: 6 }); arab(P, P.rect(0, 0, x1 / h, 1), { ground, line: '#39436f', cols: ['#4a5a8c', '#39436f', '#4a5a8c'], rep: 0.4, weight: 0.8, grid: false }); for (const e of [0, -W]) g.drawImage(P.cv, x(Q.from) + e, 0); }
  g.fillStyle = ink; for (const q of [0, a + 0.49 * (h - 2 * a) - a * 0.5, h - a]) g.fillRect(0, q, W, a);   // the white line between the levels runs through the uprights, as on bl18
  const w = (Q.from - Q.to) / 360 * W; draw(g, LETTERS, 'qadr', x(Q.to), a, w, h - 2 * a, { ink, signs: ink }); joints(g, W, h, 40, 3); const t = wrapped(c); t.offset.x -= Q.turn / 360; return t;
}
// the narrow strip over the lower band: small white flowers on navy between white lines (bl18), two to a sheet, 28 sheets round
export function budSheet(k = 1) {
  const W = Math.round(128 * k), h = Math.round(68 * k), [c, g] = canvas(W, h); g.fillStyle = '#1f2250'; g.fillRect(0, 0, W, h); g.fillStyle = '#ebe8dd'; for (const y of [0, h * 0.92]) g.fillRect(0, y, W, h * 0.08);
  for (const [x, s] of [[0.25, 1], [0.75, 0.66]]) { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, r = h * 0.12 * s; g.beginPath(); g.arc(x * W + Math.cos(a) * r, h / 2 + Math.sin(a) * r, r * 0.8, 0, 7); g.fill(); } } g.fillStyle = '#1f2250'; g.beginPath(); g.arc(0.25 * W, h / 2, h * 0.045, 0, 7); g.fill();
  g.fillStyle = '#4f7fa8'; for (const x of [0, 0.5, 1]) { g.beginPath(); g.arc(x * W, h / 2, h * 0.05, 0, 7); g.fill(); } return tex(c, true);
}
// the west minaret's lower band, whose words are not read
export function plainBand(k = 1) { const W = Math.round(2048 * k), h = Math.round(192 * k), [c, g] = canvas(W, h); scrolls(g, W, h, '#1a1a3c', '#8d93b0', ['#a9b0c8', '#8d93b0', '#6a78a8'], 0.5); g.fillStyle = '#ebe8dd'; for (const y of [0.002, 0.97]) g.fillRect(0, h * y, W, h * 0.026); return tex(c, true); }
export function build(ctx) { shared(ctx); return new Bag('minaret-bands').group(false); }
