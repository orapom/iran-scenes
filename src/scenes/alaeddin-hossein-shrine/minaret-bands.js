// The two written bands round each minaret, their words in the places the photos show. Above, sura al-Zalzala (99) on c2015-minaret at 4966 px: ivory letters on
// deep violet-blue in two levels, the words by turns below and above, every upright drawn on to the upper edge, a crest of gold behind the uprights. Below, sura
// al-Qadr (97) on bl18 at 3280 px: the same two levels with a white line between them. Each sura stands once: the legible words take 1.55 and 1.88 degrees a
// letter, so the sura with its basmala fills 274 and 252 degrees; what stands in the rest, behind, is on no photo and is left as plain scrolls.
import { arab } from '../../lib/shrine/ornament.js';
import { tilePainter } from '../../lib/shrine/tiles.js';
import { Bag } from './kit.js';
import { canvas, tex } from './sheets.js';
import { layout, write } from './two-level.js';
import { shared } from './context.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/minaret-bands', name: { fa: 'کتیبه‌های گلدسته‌ها', en: "The minarets' written bands" },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 7.9, d: 0, h: 1.2 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#inscriptions', 'reference photos c2015-minaret, bl18 (SOURCES.md)'], budget: { tris: 0, textures: 2 },
};
// level: 0 below, 1 above, a digit a word; at: the word (its number) that stands `deg` degrees from the way the camera looked; pitch: degrees a letter
const Z = { row: 'zalzala', level: '0101' + '1010' + '101' + '0011' + '010' + '0101' + '010101' + '010101' + '010101', at: 9, deg: 60 - 2, pitch: 1.55 };
const Q = { row: 'qadr', level: '0101' + '10001' + '00001' + '010101' + '010101010' + '10101', at: 8, deg: 31.7 + 72, pitch: 1.88 };
const spots = (T) => layout(T.row, T.level, T.deg, T.pitch, T.at), X = (a, W) => (((a % 360) + 360) % 360) / 360 * W;
const round = (S, W) => S.flatMap((q) => [-W, 0, W].map((e) => ({ ...q, a: X(q.a, W) + e, d: q.d / 360 * W })));   // those across the seam twice
const scrolls = (g, W, h, ground, line2, cols, rep) => { const P = tilePainter({ W, H: h, w: W / h, h: 1, seed: 6 }); arab(P, P.rect(0, 0, W / h, 1), { ground, line: line2, cols, rep, weight: 0.8, grid: false }); g.drawImage(P.cv, 0, 0); };
export function zalzalaSheet(k = 1) {
  const W = Math.round(4096 * k), h = Math.round(616 * k), [c, g] = canvas(W, h), ink = '#ece2c6', gold = '#9a7430'; const S = spots(Z), a0 = S[0].a + S[0].d / 2, a1 = S.at(-1).a - S.at(-1).d / 2;
  scrolls(g, W, h, '#221f50', '#3a3a7a', ['#3f4a8c', '#7a642e', '#3f4a8c'], 0.5); { const x0 = X(a1, W), x1 = X(a0, W), put = (p, q) => { g.fillStyle = '#221f50'; g.fillRect(p, 0, q - p, h); }; if (x0 < x1) put(x0 - 2, x1 + 2); else { put(0, x1 + 2); put(x0 - 2, W); } }   // letters stand on the plain ground; scrolls only where the words are not known
  // the crest: a gold line that steps up and down with small knops between the uprights (its own letters are not read)
  g.strokeStyle = gold; g.lineWidth = h * 0.0085; const q = W / 32; for (let i = 0; i < 32; i++) { const x = i * q; g.beginPath(); g.moveTo(x, h * 0.245); g.lineTo(x + q * 0.36, h * 0.245); g.lineTo(x + q * 0.36, h * 0.07); g.moveTo(x + q * 0.42, h * 0.07); g.lineTo(x + q * 0.42, h * 0.2); g.lineTo(x + q * 0.94, h * 0.2); g.lineTo(x + q * 0.94, h * 0.07); g.stroke(); g.beginPath(); i % 2 ? g.arc(x + q * 0.68, h * 0.12, h * 0.036, 0.6, 5.7) : (g.moveTo(x + q * 0.52, h * 0.18), g.bezierCurveTo(x + q * 0.6, h * 0.02, x + q * 0.76, h * 0.2, x + q * 0.84, h * 0.08)); g.stroke(); g.fillStyle = gold; g.beginPath(); g.moveTo(x + q * 0.14, h * 0.235); g.lineTo(x + q * 0.2, h * 0.17); g.lineTo(x + q * 0.26, h * 0.235); g.fill(); }
  write(g, round(S, W), 0, h, { ink, ground: '#221f50', base: [0.825, 0.565], em: 0.245, tall: 1.25, top: 0.05, stem: 0.0095 }); g.fillStyle = ink; for (const y of [0.004, 0.972]) g.fillRect(0, h * y, W, h * 0.024); return tex(c, true);
}
export function qadrSheet(k = 1) {
  const W = Math.round(4096 * k), h = Math.round(384 * k), [c, g] = canvas(W, h), ink = '#ebe8dd', S = spots(Q), a0 = S[0].a + S[0].d / 2, a1 = S.at(-1).a - S.at(-1).d / 2;
  scrolls(g, W, h, '#1a1a3c', '#39436f', ['#4a5a8c', '#39436f', '#4a5a8c'], 0.4); { const x0 = X(a1, W), x1 = X(a0, W), put = (p, q) => { g.fillStyle = '#1a1a3c'; g.fillRect(p, 0, q - p, h); }; if (x0 < x1) put(x0 - 2, x1 + 2); else { put(0, x1 + 2); put(x0 - 2, W); } }
  write(g, round(S, W), 0, h, { ink, ground: '#1a1a3c', base: [0.835, 0.4], em: 0.285, tall: 1.12, top: 0.05, stem: 0.013 }); g.fillStyle = ink; for (const y of [0.002, 0.492, 0.97]) g.fillRect(0, h * y, W, h * 0.026); return tex(c, true);
}
// the west minaret's lower band, whose words are not read
export function plainBand(k = 1) { const W = Math.round(2048 * k), h = Math.round(192 * k), [c, g] = canvas(W, h); scrolls(g, W, h, '#1a1a3c', '#8d93b0', ['#a9b0c8', '#8d93b0', '#6a78a8'], 0.5); g.fillStyle = '#ebe8dd'; for (const y of [0.002, 0.97]) g.fillRect(0, h * y, W, h * 0.026); return tex(c, true); }
export function build(ctx) { shared(ctx); return new Bag('minaret-bands').group(false); }
