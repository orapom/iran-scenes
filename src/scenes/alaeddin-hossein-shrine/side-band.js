// The inscriptions of the east face, read on photo c2017-4 at 8320 px (NOTES.md#inscriptions): the long band, sura al-Insan from the
// middle of verse 11, where it comes round from the halls, to its end and «صدق الله العلي العظيم»; and in the three long panels the
// end of sura as-Saffat. The west face is on no photo near enough, so its band stays plain ornament.
import { arab } from '../../lib/shrine/ornament.js';
import { tilePainter } from '../../lib/shrine/tiles.js';
import { Bag, face } from './kit.js';
import { shared } from './context.js';
import { SIDE } from './plan.js';
import { withWords } from './written.js';
import { canvas, tex } from './sheets.js';
import * as LETTERS from './letters/bands.js';
import { draw } from '../../lib/script/ink.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/side-band', name: { fa: 'کتیبهٔ نمای شرقی', en: 'The inscriptions of the east face' },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 18.4, d: 0.02, h: 5.9 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#inscriptions', 'reference photo c2017-4 (SOURCES.md)'],
  budget: { tris: 10, textures: 1 },
};
// the panel of turquoise scrolls a line begins or ends with, the navy ground rounded into it (bl18, c2017-4)
function endPanel(g, x, y, w, h, right = false) { const P = tilePainter({ W: Math.round(w), H: Math.round(h), w: w / h, h: 1, seed: 9 }); arab(P, P.rect(0, 0, w / h, 1), { ground: '#5f9aa2', line: '#8fb7b8', cols: ['#8c4a3a', '#d8c27a', '#2c4a86'], rep: 0.5, weight: 0.8, grid: false }); g.save(); g.beginPath(); if (right) { g.moveTo(x + w, y); g.lineTo(x, y); g.quadraticCurveTo(x + h * 0.32, y + h / 2, x, y + h); g.lineTo(x + w, y + h); } else { g.moveTo(x, y); g.lineTo(x + w, y); g.quadraticCurveTo(x + w - h * 0.32, y + h / 2, x + w, y + h); g.lineTo(x, y + h); } g.clip(); g.drawImage(P.cv, x, y); g.restore(); }
const T0 = 1.12, T1 = 19.5, MID = (T0 + T1) / 2, H = 1024;
export function sideBandSheet(k = 1) {
  const W = Math.round(4096 * k), h = Math.round(H / 3 * k), [c, g] = canvas(W, h * 3), ink = '#eef0f4', P = tilePainter({ W, H: h, w: W / h, h: 1, seed: 6 });
  arab(P, P.rect(0, 0, W / h, 1), { ground: '#1f2050', line: '#2f3570', cols: ['#383f82', '#2f3570', '#454c92'], rep: 0.4, weight: 0.8, grid: false }); for (const i of [0, 1, 2]) g.drawImage(P.cv, 0, i * h);
  // the long line runs over both halves, from the corner of the halls (right) to a panel of turquoise scrolls at the minaret's end; everything in metres
  const L = LETTERS.LINES.insan, all = T1 - T0, words = (t, x, y, sx, sy) => { g.save(); g.translate(x, y); g.scale(sx, sy); const l = LETTERS.LINES[t]; draw(g, LETTERS, t, 0, 0, l.w, l.h, { ink, signs: '#b9bfdc', edge: ['#1f2050', 0.006] }); g.restore(); }, sx = 2 * W / all, sy = h / 0.74;
  for (const i of [0, 1]) { if (i) endPanel(g, 0, h, h * 1.05, h); g.save(); g.beginPath(); g.rect(0, i * h, W, h); g.clip(); words('insan', (all - 0.04 - L.w) * sx - (1 - i) * W, i * h + 0.02 * sy, sx, sy); g.restore(); }
const t = tex(c, false); withWords(c, t, (_, say) => ['eizza', 'esalam', 'ehamd'].forEach((id, i) => { const w = W / 3; say(id, (i + 0.5) * w, 2.5 * h, w * 0.955, h * 0.93, ink, 1.6); })); return t;
}
// the band on the halls' south face beside the east side: the verses before those (which words: proven by its long strokes, NOTES.md; the place of each: evenly, by turns below and above)
export function wingBandSheet(k = 1) {
  const W = Math.round(3584 * k), h = Math.round(208 * k), [c, g] = canvas(W, h), P = tilePainter({ W, H: h, w: W / h, h: 1, seed: 7 }); arab(P, P.rect(0, 0, W / h, 1), { ground: '#1f2050', line: '#2f3570', cols: ['#383f82', '#2f3570', '#454c92'], rep: 0.4, weight: 0.8, grid: false }); g.drawImage(P.cv, 0, 0);
  const all = 11.08, l = LETTERS.LINES.insanh; endPanel(g, W - W / all * 0.85, 0, W / all * 0.85, h, true); g.save(); g.translate((all - 1.0 - l.w) / 2 * W / all, h * 0.03); g.scale(W / all, h / 0.66); draw(g, LETTERS, 'insanh', 0, 0, l.w, l.h, { ink: '#eef0f4', signs: '#b9bfdc', edge: ['#1f2050', 0.006] }); g.restore(); return tex(c, false);
}
// in the wall's own frame (sides.js): x along the wall from the minaret, the face at z = 0
export function sideBand(B, m, z = 0.012) {
  const m2 = m;
  const [y0, y1] = SIDE.band, a = y0 + 0.14, b = y1 - 0.14, put = (x0, x1, p, q, u0, u1, row) => B.add(m, face([[x0, p], [x1, p], [x1, q], [x0, q]], [], { u0: x0 - u0 * (x1 - x0) / (u1 - u0), su: (x1 - x0) / (u1 - u0), v0: p - (2 - row) * (q - p), sv: 3 * (q - p) }).translate(0, 0, z));
  put(MID, T1, a, b, 0, 1, 0); put(T0, MID, a, b, 0, 1, 1);
  const xs = [SIDE.bays[1], SIDE.bays[0], SIDE.panel.z].map((v) => 11.5 - v); // each field has the lobed ends of the original, so that no square of navy stands on the tile (c2017-4)
  xs.forEach((x, i) => { const w = 0.52, y0 = 5.72, y1 = 6.04, m = (y0 + y1) / 2, end = (s) => [[0.44, y1], [0.475, y1 - 0.025], [0.5, y1 - 0.075], [0.507, m + 0.045], [0.52, m], [0.507, m - 0.045], [0.5, y0 + 0.075], [0.475, y0 + 0.025], [0.44, y0]].map(([a, y]) => [x + s * a, y]), L = [...end(1), ...end(-1).reverse()]; B.add(m2, face(L, [], { u0: x - w - i * 2 * w, su: 6 * w, v0: y0, sv: 3 * (y1 - y0) }).translate(0, 0, z)); });
}
export function build(ctx) { const B = new Bag('side-band'); sideBand(B, shared(ctx).M.sideBand, 0); return B.group(false); }
