// The lobed medallions in the six pier strips of the front (photo c2017-1 at full size), seven to a strip, tall and low by
// turns. Those whose words can be read on the photo carry them («الله», «محمد», «علی», «فاطمه», names of the Imams, two
// invocations: NOTES.md#inscriptions); the others stay plain. Left and right differ, so they lie on the mirrored wall as pieces of their own.
import { canvas, line, tex } from './sheets.js';
import { Bag, face } from './kit.js';
import { GLYPHS, TEXTS } from './letters/names.js';
import { shared } from './context.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/medallions', name: { fa: 'ترنج‌های نام‌ها بر نما', en: 'The medallions of names on the front' },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 21.6, d: 0.02, h: 7.2 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#inscriptions', 'reference photo c2017-1 (SOURCES.md)'],
  budget: { tris: 84, textures: 1 },
};
const CELLS = ['allah', 'muhammad', 'ali', 'fatima', 'low', 'sajjad', 'riza', 'javad', 'lowV', 'tallV', 'muqallib', 'munavvir', 'hujja', 'tall', ''], NX = 5, NY = 3;
const Y = [9.02, 8.0, 7.0, 5.95, 4.86, 3.89, 2.67];
// the strips by the middle of each, and what stands in them from the top down (null: not read)
const STRIPS = [[-2.98, 0.64, [null, 'muhammad', null, 'fatima', null, null, null]], [2.98, 0.64, [null, 'allah', null, 'ali', null, null, null]],
  [-6.76, 0.96, [null, 'sajjad', null, null, 'muqallib', 'riza', null]], [6.76, 0.96, [null, 'javad', null, null, 'munavvir', 'javad', 'hujja']], [-10.62, 0.76, Array(7).fill(null), true], [10.62, 0.76, Array(7).fill(null), true]];
export function medallionSheet(k = 1) {
  const s = Math.round(192 * k), [c, g] = canvas(NX * s, NY * s), ink = '#f3f0de';
  CELLS.forEach((n, i) => { if (!n) return; const cx = (i % NX + 0.5) * s, cy = (Math.floor(i / NX) + 0.5) * s, v = n.endsWith('V'), plain = /^(low|tall)/.test(n), L = [];
    for (let a = 0; a < 96; a++) { const t = a / 96 * Math.PI * 2, r = s * (0.40 + 0.045 * Math.abs(Math.cos(t * 4)) + 0.03 * Math.pow(Math.abs(Math.cos(t)), 12) + 0.05 * Math.pow(Math.abs(Math.sin(t)), 12)); L.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); }
    const path = () => { g.beginPath(); L.forEach(([x, y], j) => (j ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
    path(); g.fillStyle = v ? '#343c86' : plain ? '#2a7d80' : '#215752'; g.fill(); g.strokeStyle = v ? '#9fa6d4' : '#b4d3b8'; g.lineWidth = s * 0.022; g.stroke();
    if (plain) {   // four scrolls round a small flower
      g.strokeStyle = '#e4e6d2'; g.lineWidth = s * 0.02; g.lineCap = 'round'; for (const p of [-1, 1]) for (const q of [-1, 1]) { g.beginPath(); for (let t = 0; t <= 40; t++) { const a = t / 40 * 7.4, r = s * 0.12 * (1 - t / 48); g[t ? 'lineTo' : 'moveTo'](cx + p * (s * 0.15 + Math.cos(a) * r - s * 0.02), cy + q * (s * 0.15 + Math.sin(a) * r)); } g.stroke(); }
      for (let a = 0; a < 6; a++) { g.save(); g.translate(cx, cy); g.rotate(a / 6 * Math.PI * 2); g.fillStyle = a % 2 ? '#d8a640' : '#e4e6d2'; g.beginPath(); g.ellipse(0, -s * 0.055, s * 0.022, s * 0.045, 0, 0, 7); g.fill(); g.restore(); } return; }
    const R = TEXTS[n], two = R.length > 1; R.forEach((r, j) => { const w = s * (two ? 0.62 : 0.66), h = two ? 0.36 : 0.5, y = two ? cy + s * (j ? 0.27 : -0.03) : cy + s * 0.14; line(g, r, cx - w / 2, cx + w / 2, y, s * h, ink, 1.1, 26, GLYPHS); }); });
  return tex(c, false);
}
export function medallions(B, m, z) {
  for (const [x, w, L, v] of STRIPS) L.forEach((n, i) => { const tall = i % 2 === 0, a = w * (tall ? 0.29 : 0.31), b = w * (tall ? 0.42 : 0.2), j = CELLS.indexOf(n || (tall ? 'tall' : 'low') + (v ? 'V' : '')), q = Math.floor(j / NX);
    B.add(m, face([[x - a, Y[i] - b], [x + a, Y[i] - b], [x + a, Y[i] + b], [x - a, Y[i] + b]], [], { u0: x - a - (j % NX) * 2 * a, su: 2 * a * NX, v0: Y[i] - b - (NY - 1 - q) * 2 * b, sv: 2 * b * NY }).translate(0, 0, z)); });
}
export function build(ctx) { const B = new Bag('medallions'); medallions(B, shared(ctx).M.names, 0); return B.group(false); }
