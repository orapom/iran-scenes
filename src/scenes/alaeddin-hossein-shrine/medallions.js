// The names in the six pier strips of the front (photo c2017-1 at 4160 px, laid flat), seven to a strip, tall and low by turns:
// thick white letters stacked on a small dark field with a stepped edge, green or navy, violet in the outer strips. The words are
// those read on the photo (NOTES.md#inscriptions: names of God after the prayer Jawshan Kabir, the Prophet's family); nine that
// are not legible stay plain ornament. Left and right differ, so they lie on the mirrored wall as pieces of their own.
import { tilePainter } from '../../lib/shrine/tiles.js';
import { khatai } from './khatai.js';
import { canvas, line, tex } from './sheets.js';
import { Bag, face } from './kit.js';
import { GLYPHS, TEXTS } from './letters/names.js';
import { FRONT } from './plan.js';
import { NAME_Y } from './tile-fields.js';
import { shared } from './context.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/medallions', name: { fa: 'ترنج‌های نام‌ها بر نما', en: 'The medallions of names on the front' },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 21.6, d: 0.02, h: 7.2 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#inscriptions', 'reference photo c2017-1 (SOURCES.md)'],
  budget: { tris: 90, textures: 1 },
};
// what stands in the strips from the top down (null: not read), the middle of each strip, the size of its tall and low fields, and its dark ground
const STRIPS = [
  [-2.98, [0.225, 0.29], [0.235, 0.16], '#22263a', [null, 'muhammad', 'athar', 'fatima', null, 'husayn', null]],
  [2.98, [0.225, 0.29], [0.235, 0.16], '#1f5c4e', [null, 'allah', 'asdaq', 'ali', 'ahsan', 'hasan', null]],
  [-6.76, [0.25, 0.31], [0.255, 0.18], '#28564e', ['uyub', 'sajjad', 'ghaffar', 'sadiq', 'muqallib', 'riza', 'hadi']],
  [6.76, [0.25, 0.31], [0.255, 0.18], '#28564e', ['allam', 'baqir', 'kashif', 'kazim', 'munavvir', 'baqir', 'hujja']],
  [-10.62, [0.215, 0.29], [0.24, 0.155], '#3b3c8c', ['qadim', 'sattar', 'kathir', null, 'sharif', 'fattah', null]],
  [10.62, [0.215, 0.29], [0.24, 0.155], '#33306e', ['daim', null, 'vasi', null, 'badi', 'bala', 'jamil']],
];
const CELLS = []; STRIPS.forEach(([, T, W, col, L], s) => L.forEach((n, i) => { const low = i % 2 === 1, k = n ? n + s : `plain${s}${low ? 'l' : 't'}`; if (!CELLS.some((c) => c.k === k)) CELLS.push({ k, n, low, col, asp: low ? W[0] / W[1] : T[0] / T[1] }); }));
CELLS.push({ k: 'raziqin', n: 'raziqin', low: true, col: '#34305e', asp: 1.35 });
const NX = 7, NY = Math.ceil(CELLS.length / NX);
export function medallionSheet(k = 1) {
  const s = Math.round(256 * k), [c, g] = canvas(NX * s, NY * s), ink = '#f1eee0';
  CELLS.forEach(({ n, low, col }, i) => { const cx = (i % NX + 0.5) * s, cy = (Math.floor(i / NX) + 0.5) * s, H = s * 0.47;
    // the dark field: a lozenge with a stepped, toothed edge
    g.fillStyle = col; g.beginPath(); for (let a = 0; a < 48; a++) { const t = a / 48 * Math.PI * 2, C = Math.cos(t), S = Math.sin(t), p = low ? 1.75 : 1.6, r = Math.pow(Math.pow(Math.abs(C), p) + Math.pow(Math.abs(S), p), -1 / p) * (a % 4 === 0 ? 1 : a % 2 ? 0.93 : 0.86); g.lineTo(cx + C * r * H, cy + S * r * H); } g.fill();
    if (!n) { const P = tilePainter({ W: s, H: s, w: 1, h: 1, seed: i }); khatai(P, P.rect(0, 0, 1, 1), { ground: col, stem: '#d9d8c8', leaves: ['#d9d8c8', '#9fb0a8'], flowers: [['#e6e2d0', col, '#c9a04a']], rad: [0.05, 0.13], f: 0.028, w: 0.016, gap: 0.12, seed: 30 + i, sym: 'xy', grid: false, pts: Array.from({ length: 60 }, (_, j) => { const t = j / 60 * Math.PI * 2, C = Math.cos(t), S = Math.sin(t), q = Math.pow(Math.pow(Math.abs(C), 1.7) + Math.pow(Math.abs(S), 1.7), -1 / 1.7) * 0.36; return [0.5 + C * q, 0.5 + S * q]; }) }); g.drawImage(P.cv, cx - s / 2, cy - s / 2); return; }   // not read: fine scrolls, each its own
    const L = TEXTS[n], two = L.length > 1; L.forEach((r, j) => { const w = s * (two ? (j ? 0.8 : 0.86) : 0.9), y = two ? cy + s * (j ? -0.095 : 0.285) : cy + s * 0.17; line(g, r, cx - w / 2, cx + w / 2, y, s * (two ? 0.32 : 0.6), ink, 1.2, two ? 14 : 24, GLYPHS); }); });
  return tex(c, false);
}
export function medallions(B, m, z) {
  const put = (k, x, y, a, b) => { const j = CELLS.findIndex((c) => c.k === k), q = Math.floor(j / NX); B.add(m, face([[x - a, y - b], [x + a, y - b], [x + a, y + b], [x - a, y + b]], [], { u0: x - a - (j % NX) * 2 * a, su: 2 * a * NX, v0: y - b - (NY - 1 - q) * 2 * b, sv: 2 * b * NY }).translate(0, 0, z)); };
  STRIPS.forEach(([x, T, W, , L], s) => L.forEach((n, i) => { const low = i % 2 === 1, [a, b] = low ? W : T; put(n ? n + s : `plain${s}${low ? 'l' : 't'}`, x, NAME_Y[i], a, b); }));
  put('raziqin', -FRONT.bays[1], 5.74, 0.28, 0.21);
}
export function build(ctx) { const B = new Bag('medallions'); medallions(B, shared(ctx).M.names, 0); return B.group(false); }
