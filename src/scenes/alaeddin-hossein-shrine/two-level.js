// The long bands of this shrine are one line of thuluth on two levels: the words stand by turns below and above, close together, and every upright (alef, lam)
// is drawn on to the band's upper edge (c2015-minaret, c2017-1, c2017-4, bl18). Which word stands where was read on those photos; the letters are still a set
// type's, pressed or drawn out to the room each word has. Until the shared lettering (src/lib/script) is out.
import { shared } from './context.js';
import { line } from './sheets.js';
import { GLYPHS, TEXTS } from './letters/band-words.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/two-level', name: { fa: 'چیدن کتیبه در دو طبقه', en: 'Bands of writing on two levels' },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 1, d: 0, h: 1 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#inscriptions', 'reference photos c2015-minaret, c2017-1, c2017-4, bl18 (SOURCES.md)'], budget: { tris: 0, textures: 0 },
};
// words by turns below (0) and above (1) where the level of each is not read
export const turns = (row) => TEXTS[row].map((_, i) => i % 2).join('');
// the words' middles and widths: evenly by their letters, from `c0` leftward, `pitch` a letter; at: the word whose middle stands on c0 (else the line starts there)
export function layout(row, level, c0, pitch, at = null) {
  const W = TEXTS[row], n = W.map((w) => w.t.length), c = []; if (level.length !== W.length) throw new Error(`${row}: ${level.length} levels for ${W.length} words`); let s = 0; for (const k of n) { c.push(s + k / 2); s += k; } const o = at === null ? 0 : c[at], A = c.map((v) => c0 - (v - o) * pitch);
  return W.map((w, i) => { let d = n[i] * pitch * 1.95; for (const q of [-1, 1]) for (let j = i + q; W[j]; j += q) if (level[j] === level[i]) { d = Math.min(d, 1.94 * Math.abs(A[j] - A[i]) * n[i] / (n[i] + n[j])); break; } if (i === 0 || i === W.length - 1) d = Math.min(d, n[i] * pitch * 1.15); return { w, a: A[i], d, up: level[i] === '1' }; });
}
export const letters = (row) => TEXTS[row].reduce((s, w) => s + w.t.length, 0);
// draws them: items in px (a: middle, d: width) in a band of height h whose upper edge is at y0; base: the two base lines, em, top: shares of h
export function write(g, items, y0, h, o) {
  const H = [];   // the hamzas, set last, each clear of what it stands on
  g.fillStyle = o.ink; for (const { w, a, d, up } of [...items].sort((p, q) => p.up - q.up)) {   // the upper words over the lower ones' uprights, a hair of ground between them
    const y = y0 + h * o.base[up ? 1 : 0], em = h * o.em, sy = em / 1000 * o.tall, x0 = a - d / 2; if (x0 > g.canvas.width || x0 + d < 0) continue; if (up) line(g, w, x0, x0 + d, y, em, o.ground, o.tall, 58, GLYPHS); line(g, w, x0, x0 + d, y, em, o.ink, o.tall, o.bold ?? 34, GLYPHS);
    for (const [sx, top, hz] of w.s) { const x = x0 + sx * d / w.w, b = y + top * sy + h * 0.02, e = y0 + h * (up ? o.top : o.top + 0.03), t = h * o.stem; if (hz) H.push([x - t * 2 - TEXTS.hamza[0].w * h * o.em * 0.558 / 1000, hz > 0 ? b + h * 0.004 : y + h * 0.075]); if (b <= e) continue;
      g.beginPath(); g.moveTo(x - t, b + h * 0.03); g.lineTo(x - t, e + h * 0.012); g.lineTo(x + t * 1.5, e); g.lineTo(x + t, b + h * 0.03); g.fill(); } }
  { const r = TEXTS.hamza[0], q = h * o.em * 0.62, w = r.w * q / 1000 * 0.9; for (const [x, y] of H) { line(g, r, x, x + w, y, q, o.ground, 1, 130, GLYPHS); line(g, r, x, x + w, y, q, o.ink, 1, 36, GLYPHS); } }
}
export function build(ctx) { return shared(ctx).M.band; }
