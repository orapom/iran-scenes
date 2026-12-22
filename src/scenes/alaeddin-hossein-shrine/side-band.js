// The inscriptions of the east face, read on photo c2017-4 at 8320 px (NOTES.md#inscriptions): the long band, sura al-Insan from the
// middle of verse 11, where it comes round from the halls, to its end and «صدق الله العلي العظيم»; and in the three long panels the
// end of sura as-Saffat. The west face is on no photo near enough, so its band stays plain ornament.
import { arab } from '../../lib/shrine/ornament.js';
import { tilePainter } from '../../lib/shrine/tiles.js';
import { Bag, face } from './kit.js';
import { shared } from './context.js';
import { SIDE } from './plan.js';
import { canvas, line, tex } from './sheets.js';
import { GLYPHS, TEXTS } from './letters/side.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/side-band', name: { fa: 'کتیبهٔ نمای شرقی', en: 'The inscriptions of the east face' },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 18.4, d: 0.02, h: 5.9 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#inscriptions', 'reference photo c2017-4 (SOURCES.md)'],
  budget: { tris: 10, textures: 1 },
};
const T0 = 1.12, T1 = 19.5, MID = (T0 + T1) / 2, H = 1024;
export function sideBandSheet(k = 1) {
  const W = Math.round(4096 * k), h = Math.round(H / 3 * k), [c, g] = canvas(W, h * 3), ink = '#eef0f4', P = tilePainter({ W, H: h, w: W / h, h: 1, seed: 6 });
  arab(P, P.rect(0, 0, W / h, 1), { ground: '#1d2278', line: '#3c46a0', cols: ['#4c58b4', '#3c46a0', '#6a76c4'], rep: 0.4, weight: 0.8, grid: false }); for (const i of [0, 1, 2]) g.drawImage(P.cv, 0, i * h);
  ['insan-r', 'insan-l'].forEach((t, i) => TEXTS[t].forEach((r, j) => line(g, r, i ? h * 0.12 : 2, i ? W - 2 : W - h * 0.04, h * (i + 0.93 - j * 0.305), h * 0.36, ink, 1.12, 20, GLYPHS)));
  ['izza', 'salam37', 'hamd'].forEach((t, i) => { const w = W / 3; TEXTS[t].forEach((r, j) => line(g, r, w * (i + 0.12 - j * 0.03), w * (i + 0.88 + j * 0.03), h * (2.8 - j * 0.42), h * 0.46, ink, 1.15, 18, GLYPHS)); });
  return tex(c, false);
}
// the band on the halls' south face beside the east side: the verses before those (its words lie in glare on c2017-4 and are deduced)
export function wingBandSheet(k = 1) {
  const W = Math.round(2560 * k), h = Math.round(204 * k), [c, g] = canvas(W, h), P = tilePainter({ W, H: h, w: W / h, h: 1, seed: 7 }); arab(P, P.rect(0, 0, W / h, 1), { ground: '#1d2278', line: '#3c46a0', cols: ['#4c58b4', '#3c46a0', '#6a76c4'], rep: 0.4, weight: 0.8, grid: false }); g.drawImage(P.cv, 0, 0);
  TEXTS['insan-h'].forEach((r, j) => line(g, r, h * 0.12, W - h * 0.12, h * (0.93 - j * 0.305), h * 0.36, '#eef0f4', 1.12, 20, GLYPHS)); return tex(c, false);
}
// in the wall's own frame (sides.js): x along the wall from the minaret, the face at z = 0
export function sideBand(B, m, z = 0.012) {
  const [y0, y1] = SIDE.band, a = y0 + 0.14, b = y1 - 0.14, put = (x0, x1, p, q, u0, u1, row) => B.add(m, face([[x0, p], [x1, p], [x1, q], [x0, q]], [], { u0: x0 - u0 * (x1 - x0) / (u1 - u0), su: (x1 - x0) / (u1 - u0), v0: p - (2 - row) * (q - p), sv: 3 * (q - p) }).translate(0, 0, z));
  put(MID, T1, a, b, 0, 1, 0); put(T0, MID, a, b, 0, 1, 1);
  const xs = [SIDE.bays[1], SIDE.bays[0], SIDE.panel.z].map((v) => 11.5 - v); xs.forEach((x, i) => put(x - 0.52, x + 0.52, 5.72, 6.04, i / 3, (i + 1) / 3, 2));
}
export function build(ctx) { const B = new Bag('side-band'); sideBand(B, shared(ctx).M.sideBand, 0); return B.group(false); }
