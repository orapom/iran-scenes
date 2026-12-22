// The board on the clock tower's base (photo c2017-3; nd22, bl07 show others: it is changed from season to season): sky blue
// to white, fine white scrolls along its edges, the salutation in dark red letters, «اللّهم صلّ علی محمّد و آل محمّد و عجّل فرجهم».
import { canvas, line, tex } from './sheets.js';
import { GLYPHS, TEXTS } from './letters/names.js';
import { shared } from './context.js';
import { Bag, face } from './kit.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/board', name: { fa: 'تابلوی پای برج ساعت', en: 'The board by the clock tower' },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 5.3, d: 0.05, h: 2.4 },
  sources: ['reference photo c2017-3 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#inscriptions'],
  budget: { tris: 2, textures: 1 },
};
export function boardSheet(k = 1) {
  const W = Math.round(1024 * k), H = Math.round(464 * k), [c, g] = canvas(W, H), q = g.createLinearGradient(0, 0, 0, H); for (const [s, v] of [[0, '#3f6fd0'], [0.2, '#8fb0ea'], [0.38, '#dfe6f4'], [0.66, '#eceef4'], [0.8, '#9ab6ea'], [1, '#2f58bc']]) q.addColorStop(s, v); g.fillStyle = q; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = Math.max(1, H * 0.006); for (const [y0, f] of [[0.09, 1], [0.92, -1]]) for (let i = 0; i < 11; i++) { const x = (i + 0.5) / 11 * W, r = H * 0.055, d = i % 2 ? 1 : -1; g.beginPath(); for (let t = 0; t <= 30; t++) { const a = t / 30 * 7, p = r * (1 - t / 36); g[t ? 'lineTo' : 'moveTo'](x + Math.cos(a * d) * p, y0 * H + f * Math.sin(a * d) * p * 0.7); } g.stroke(); g.beginPath(); g.moveTo(x - W / 22, y0 * H + r * 0.5 * f); g.quadraticCurveTo(x, y0 * H - r * 0.6 * f, x + W / 22, y0 * H + r * 0.5 * f); g.stroke(); }
  const [a, b] = TEXTS.board, ink = '#6d1a3a'; line(g, a, W * 0.06, W * 0.94, H * 0.68, W * 0.88 / a.w * 1000, ink, 1.45, 14, GLYPHS); line(g, b, W * 0.09, W * 0.34, H * 0.3, W * 0.25 / b.w * 1000, ink, 1.1, 14, GLYPHS);
  return tex(c, false);
}
export function build(ctx) { return new Bag('board').add(shared(ctx).M.board, face([[-2.65, 0.2], [2.65, 0.2], [2.65, 2.6], [-2.65, 2.6]], [], { u0: -2.65, su: 5.3, v0: 0.2, sv: 2.4 })).group(false); }
