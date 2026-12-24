// The turquoise signs on the front's piers that part the ways in (photos mh-04, 2025, and bl09): a lobed plate with a gold rim, «تشرف خواهران»
// on two strips of the left, «تشرف برادران» on one of the right, the same in English below; between two rules the same
// in Arabic (os1572); a plain ring for the emblem on top. They hang over the lowest name of each strip.
import { Bag, box, face } from './kit.js';
import { canvas, line, tex } from './sheets.js';
import { GLYPHS, TEXTS } from './letters/signs.js';
import { shared } from './context.js';
import { withWords } from './written.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/pier-signs', name: { fa: 'تابلوهای ورود خواهران و برادران', en: 'The signs of the ways in' },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 18.1, d: 0.06, h: 1.2 },
  sources: ['reference photos mh-04, bl09 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#inscriptions'],
  budget: { tris: 260, textures: 1 },
};
const W = 0.33, H = 0.6, OUT = [[0, 1], [0.16, 0.96], [0.3, 0.86], [0.42, 0.8], [0.62, 0.76], [0.74, 0.68], [0.94, 0.6], [1, 0.5]];   // a quarter of the outline
const outline = (k = 1) => { const q = OUT.map(([x, y]) => [x * W * k, H * y * k]); return [...q, ...[...q].reverse().map(([x, y]) => [x, -y]), ...q.slice(1).map(([x, y]) => [-x, -y]), ...[...q].reverse().slice(0, -1).map(([x, y]) => [-x, y])]; };
export function pierSignSheet(k = 1) {
  const w = Math.round(256 * k), h = Math.round(w * H / W), [c, g] = canvas(w * 2, h), ink = '#f0e6c6'; ['women2', 'men2'].forEach((t, i) => { const x = i * w; g.fillStyle = i ? '#0f9aa0' : '#17a3b4'; g.fillRect(x, 0, w, h); g.strokeStyle = g.fillStyle = ink; g.lineWidth = w * 0.018; g.beginPath(); g.arc(x + w / 2, h * 0.2, w * 0.1, 0.4, 6); g.stroke(); g.beginPath(); g.arc(x + w / 2, h * 0.2, w * 0.045, 2, 7); g.stroke();
    const [a, b] = TEXTS[t]; line(g, a, x + w * 0.33, x + w * 0.67, h * 0.4, w * 0.24, ink, 1.1, 16, GLYPHS); line(g, b, x + w * 0.12, x + w * 0.88, h * 0.545, w * 0.3, ink, 1.1, 24, GLYPHS); for (const y of [0.6, 0.665]) g.fillRect(x + w * 0.14, h * y, w * 0.72, Math.max(1, w * 0.008));
    g.textAlign = 'center'; g.font = `bold ${Math.round(w * 0.12)}px Arial, sans-serif`; g.fillText(i ? 'MEN' : 'WOMEN', x + w / 2, h * 0.735); g.font = `bold ${Math.round(w * 0.1)}px Arial, sans-serif`; g.fillText('Entrance', x + w / 2, h * 0.795); }); const t = tex(c, false); withWords(c, t, (_, say) => ['nisa', 'rijal'].forEach((id, i) => say(id, i * w + w / 2, h * 0.634, w * 0.5, h * 0.05, ink))); return t;
}
export function pierSigns(B, M, z) { for (const [x, men] of [[-10.62, 0], [-6.76, 0], [6.76, 1]]) { const y = 2.72, f = face(outline(), [], { u0: -W - men * 2 * W, su: 4 * W, v0: -H, sv: 2 * H }); B.add(M.pierSign, f.translate(x, y, z + 0.055)); B.add(M.brass, face(outline(1.06)).translate(x, y, z + 0.045)); for (const s of [-1, 1]) B.add(M.brass, box(x + s * 0.2 - 0.02, x + s * 0.2 + 0.02, y - 0.3, y + 0.3, z, z + 0.044)); } }
export function build(ctx) { const B = new Bag('pier-signs'); pierSigns(B, shared(ctx).M, 0); return B.group(); }
