// The names in the six pier strips of the front, seven to a strip, tall and low by turns: thick white letters stacked on a small dark field with a stepped edge, green or navy,
// violet in the outer strips. The words are those read on the photos (NOTES.md#inscriptions: names of God after the prayer Jawshan Kabir, the Prophet's family). 37 of them, and three on the long panels, are drawn stroke by stroke after the original (letters/pier-notes*.txt,
// pier-draw.py, pier/*.draw, packed in pier.js), each read back by somebody who was not told it; two keep the letters of src/lib/script until theirs are; three that are not proven stay plain ornament. Left and right differ, so they lie on the mirrored wall as pieces of their own.
import { tilePainter } from '../../lib/shrine/tiles.js';
import { khatai } from './khatai.js';
import { canvas, tex } from './sheets.js';
import { Bag, face } from './kit.js';
import * as LETTERS from './letters/names-lines.js';
import PACK from './letters/pier.js';
import { core } from '../../lib/script/light/core.js';
import { draw } from '../../lib/script/ink.js';
import { FRONT } from './plan.js';
import { NAME_Y } from './tile-fields.js';
import { shared } from './context.js';

// The packed names as { FORMS, LINES } for draw(), shape by shape with its holes as they are stored. (lines() of light/paint.js walks round the melted outline and loses its way in «يا فتاح», whose greater part was
// missing until pass 20: only dots and scraps stood on the wall.)
export function nameLines(pack) {
  const C = core(), T = { FORMS: [], LINES: {} }, area = (r) => r.reduce((a, p, i) => { const q = r[(i + 1) % r.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0), turn = (r, s) => (area(r) * s > 0 ? r : [...r].reverse());
  for (const [id, t] of Object.entries(pack)) { const g = [], m = 8000 / t.u[1]; for (const { q, p } of C.records(t)) { if (q) continue; g.push(T.FORMS.length, 0, 0); T.FORMS.push(p.map((r, i) => turn(r, i ? -1 : 1).map(([x, y]) => `${Math.round(x * m)} ${Math.round((t.u[1] - y) * m)}`).join(' ')).join('/')); } T.LINES[id] = { w: t.w, h: t.h, k: [t.h * 125, t.h * 125], g }; }
  return T;
}
export const meta = {
  id: 'alaeddin-hossein-shrine/medallions', name: { fa: 'ترنج‌های نام‌ها بر نما', en: 'The medallions of names on the front' },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 21.6, d: 0.02, h: 7.2 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#inscriptions', 'reference photos c2017-1, c2018 (SOURCES.md)'],
  budget: { tris: 90, textures: 1 },
};
// what stands in the strips from the top down (null: not read), the middle of each strip, the size of its tall and low fields, and its dark ground
const STRIPS = [
  [-2.98, [0.222, 0.316], [0.236, 0.186], '#2f4252', ['adal', 'muhammad', 'athar', 'fatima', 'asra', 'husayn', 'akram']],
  [2.98, [0.222, 0.316], [0.236, 0.186], '#24695a', ['ahkam', 'allah', 'asdaq', 'ali', 'ahsan', 'hasan', 'asma']],
  [-6.76, [0.24, 0.33], [0.252, 0.192], '#1d6152', ['uyub', 'sajjad', 'ghaffar', 'sadiq', 'muqallib', 'riza', 'hadi']],
  [6.76, [0.24, 0.33], [0.252, 0.192], '#1d6152', ['allam', 'baqir', 'kashif', 'kazim', 'munavvir', 'baqir2', 'hujja']],
  [-10.62, [0.215, 0.318], [0.228, 0.17], '#30288c', ['qadim', 'sattar', 'kathir', null, 'sharif', 'fattah', null]],
  [10.62, [0.215, 0.318], [0.228, 0.17], '#30288c', ['daim', 'sami', 'vasi', null, 'badi', 'bala', 'jamil']],
];
const CELLS = []; STRIPS.forEach(([, T, W, col, L], s) => L.forEach((n, i) => { const low = i % 2 === 1, k = n ? n + s : `plain${s}${low ? 'l' : 't'}`; if (!CELLS.some((c) => c.k === k)) CELLS.push({ k, n, low, col, half: low ? W : T }); }));
CELLS.push({ k: 'raziqin', n: 'raziqin', low: true, col: '#34305e', half: [0.28, 0.21] }, { k: 'nasir', n: 'nasir', low: true, col: '#2c7a62', half: [0.28, 0.21] }, { k: 'muin', n: 'muin', low: true, col: '#2c7a62', half: [0.28, 0.21] });
const NX = 7, NY = Math.ceil(CELLS.length / NX);
export function medallionSheet(k = 1) {
  const s = Math.round(400 * k), [c, g] = canvas(NX * s, NY * s), ink = '#f1eee0', PIER = nameLines(PACK);
  CELLS.forEach(({ n, low, col, half }, i) => { const cx = (i % NX + 0.5) * s, cy = (Math.floor(i / NX) + 0.5) * s, H = s * 0.47;
    // the dark field: cusped, pointed above and below, with a gold edge (c2018 at 6000 px)
    const Q = low ? [[0, 1], [0.2, 0.72, 0.36, 0.72], [0.42, 0.52, 0.62, 0.54], [0.8, 0.5, 0.8, 0.3], [0.94, 0.24, 1, 0]] : [[0, 1], [0.1, 0.8, 0.3, 0.76], [0.42, 0.74, 0.44, 0.58], [0.72, 0.6, 0.74, 0.4], [0.94, 0.36, 0.86, 0.17], [0.97, 0.1, 1, 0]], F = new Path2D(), at = (u, v, sx, sy) => [cx + u * sx * H, cy - v * sy * H];
    F.moveTo(...at(0, 1, 1, 1)); for (const [sx, sy, back] of [[1, 1, 0], [1, -1, 1], [-1, -1, 0], [-1, 1, 1]]) { const L = back ? [...Q].reverse() : Q; for (let i = 1; i < L.length; i++) { const c = back ? L[i - 1] : L[i], e = L[i], p = e.length > 2 ? e.slice(2) : e; F.quadraticCurveTo(...at(c[0], c[1], sx, sy), ...at(p[0], p[1], sx, sy)); } } F.closePath(); g.fillStyle = col; g.fill(F); g.strokeStyle = '#a89a4e'; g.lineWidth = s * 0.014; g.lineJoin = 'round'; g.stroke(F);
    if (!n) { const P = tilePainter({ W: s, H: s, w: 1, h: 1, seed: i }); khatai(P, P.rect(0, 0, 1, 1), { ground: col, stem: '#d9d8c8', leaves: ['#d9d8c8', '#9fb0a8'], flowers: [['#e6e2d0', col, '#c9a04a']], rad: [0.05, 0.13], f: 0.028, w: 0.016, gap: 0.12, seed: 30 + i, sym: 'xy', grid: false, pts: Array.from({ length: 60 }, (_, j) => { const t = j / 60 * Math.PI * 2, C = Math.cos(t), S = Math.sin(t), q = Math.pow(Math.pow(Math.abs(C), 1.7) + Math.pow(Math.abs(S), 1.7), -1 / 1.7) * 0.36; return [0.5 + C * q, 0.5 + S * q]; }) }); g.drawImage(P.cv, cx - s / 2, cy - s / 2); return; }   // not read: fine scrolls, each its own
    const sx = s / 2 / half[0], sy = s / 2 / half[1];
    if (PIER.LINES[n]) { const l = PIER.LINES[n], q = 0.92; g.save(); g.translate(cx - 0.31 * sx * q, cy - 0.39 * sy * q); g.scale(sx * q, sy * q); draw(g, PIER, n, 0, 0, l.w, l.h, { ink, edge: [col, 0.003] }); g.restore(); return; }   // drawn in the wall's own metres, the medallion's middle in the cell's
    const l = LETTERS.LINES[n]; g.save(); g.translate(cx - l.w / 2 * sx, cy - l.h / 2 * sy); g.scale(sx, sy); draw(g, LETTERS, n, 0, 0, l.w, l.h, { ink, edge: [col, 0.005] }); g.restore(); });
  return tex(c, false);
}
export function medallions(B, m, z) {
  const put = (k, x, y, a, b) => { const j = CELLS.findIndex((c) => c.k === k), q = Math.floor(j / NX); B.add(m, face([[x - a, y - b], [x + a, y - b], [x + a, y + b], [x - a, y + b]], [], { u0: x - a - (j % NX) * 2 * a, su: 2 * a * NX, v0: y - b - (NY - 1 - q) * 2 * b, sv: 2 * b * NY }).translate(0, 0, z)); };
  STRIPS.forEach(([x, T, W, , L], s) => L.forEach((n, i) => { const low = i % 2 === 1, [a, b] = low ? W : T; put(n ? n + s : `plain${s}${low ? 'l' : 't'}`, x, NAME_Y[i], a, b); }));
  put('raziqin', -FRONT.bays[1], 5.74, 0.28, 0.21); put('nasir', -FRONT.bays[0], 5.74, 0.28, 0.21); put('muin', FRONT.bays[0], 5.74, 0.28, 0.21);
}
export function build(ctx) { const B = new Bag('medallions'); medallions(B, shared(ctx).M.names, 0); return B.group(false); }
