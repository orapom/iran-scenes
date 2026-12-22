// The cobalt inscription bands of the tomb chamber (d08, d09, d11, d13): white letters stacked in two interlaced rows that fill the
// band, over fine blue stems with small gold flowers, between thin pale and turquoise lines. The texts and what was read of them on
// the photos: tomb-texts.js, NOTES.md#inscriptions. The letters are a naskh drawn tall and close, for the real thuluth.
//   const B = verseBands(ctx);  B.sheet, B.at.eastArch0 ([u0, v0, u1, v1] on the sheet: the arch's right half; 1: its left) ...
//   B.ring: two half turns, the first above the second
import { CanvasTexture, SRGBColorSpace } from 'three';
import { islimi } from '../../lib/shrine/ornament.js';
import { NASKH } from '../../lib/shrine/naskh.js';
import { TEXTS } from './tomb-texts.js';
import { shared } from './context.js';

export const meta = {
  id: 'imam-ali-shrine/verse-bands', name: { fa: 'کتیبه‌های حرم مطهر', en: 'Verse bands of the tomb chamber' },
  kind: 'inscription', place: 'imam-ali-shrine', made: 'code', size: { w: 17.5, d: 0.05, h: 0.98 },
  sources: ['places/imam-ali-shrine/NOTES.md#inscriptions', 'reference photos d08, d09, d11, d13 (SOURCES.md)'],
};

const K = 3;   // words in a row of one stack: the lower row is read first, then the one over it (d08)
export const stacks = (g, text) => { const w = text.split(' '), out = []; for (let i = 0; i < w.length; i += 2 * K) { const rows = [w.slice(i, i + K).join(' '), w.slice(i + K, i + 2 * K).join(' ')].map((t) => [t, t ? g.measureText(t).width : 0]); out.push({ rows, w: Math.max(rows[0][1], rows[1][1]) + 12 }); } return out; };
// the stacks set from the right edge to the left over [x, x + w]
export function letters(g, list, x, y, w, h) {
  const total = list.reduce((s, q) => s + q.w, 0), k = w / total, s = h * 0.0058; let right = x + w;
  for (const q of list) { const W = q.w * k; q.rows.forEach(([t, n], r) => { if (!t) return; const kx = Math.min((W - 3) / n, k * 1.45); g.save(); g.translate(right - (W - n * kx) / 2, y + h * (r ? 0.43 : 0.83)); g.scale(kx, s); g.fillText(t, 0, 0); g.restore(); }); right -= W; }
}
export function pen(g, px) { g.font = `100px ${NASKH.family}`; g.direction = 'rtl'; g.textAlign = 'right'; g.textBaseline = 'alphabetic'; g.wordSpacing = '-9px'; void px; }
const ground = (g, m, base) => { const t = islimi(Math.round(0.3 * m), { ground: base, line: '#3f68b4', line2: '#2a4a9c', cols: ['#c99a45', '#4f86c0', '#c99a45'], heart: '#e8dcb4', weight: 0.55 }), p = g.createPattern(t, 'repeat'); return p; };

const CACHE = new WeakMap();
export function verseBands(ctx) {
  let B = CACHE.get(ctx); if (B) return B;
  const { S } = shared(ctx), phone = Math.min(innerWidth, innerHeight) < 600, W = phone ? 1536 : 3072, m = W / 8.75, h0 = Math.round(0.98 * m), h1 = Math.round(0.65 * m), dw = Math.round(3.06 * m), dados = ['eastRight', 'eastLeft', 'northRight', 'northLeft', 'westLeft'], H = h0 * 6 + h1 * 3;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), at = {}, fill = ground(g, m, '#1b2878'), INK = '#f3f2ee';
  const strip = (name, x, y, w, h) => { at[name] = [x / W, 1 - (y + h) / H, (x + w) / W, 1 - y / H]; g.fillStyle = fill; g.fillRect(x, y, w, h); const e = Math.max(1, m * 0.012); for (const [col, o, t] of [['#2f8f9e', 0, 2.2], ['#d9c98e', 2.2, 0.9]]) { g.fillStyle = col; g.fillRect(x, y + o * e, w, t * e); g.fillRect(x, y + h - (o + t) * e, w, t * e); } };
  g.fillStyle = '#1b2878'; g.fillRect(0, 0, W, H);
  ['east', 'north', 'west'].forEach((wall, i) => {
    const y = i * 2 * h0; strip(wall + 'Arch0', 0, y, W, h0); strip(wall + 'Arch1', 0, y + h0, W, h0); if (!NASKH.ok) return; pen(g); g.fillStyle = INK;
    const list = stacks(g, TEXTS[wall + 'Arch']), sum = list.reduce((s, q) => s + q.w, 0), pad = m * 0.05, box = (row, x, w, l) => letters(g, l, x, y + row * h0 + pad, w, h0 - 2 * pad);
    // the west arch: «فيها مصباح» stands at its point, and what is written before «الله نور» on its right leg cannot be read on any photo
    let q = 0, n = 0; const goal = wall === 'west' ? TEXTS.westArch.split(' ').indexOf('فيها') : 0;
    if (wall === 'west') { const all = TEXTS.westArch.split(' '), a = stacks(g, all.slice(0, goal).join(' ')), b = stacks(g, all.slice(goal).join(' ')), wa = a.reduce((s, z) => s + z.w, 0), wb = b.reduce((s, z) => s + z.w, 0), aw = Math.min(0.4, wa / wb) * W; box(0, 0, aw, a); box(1, 0, W, b); return; }
    while (q + list[n].w / 2 < sum / 2) q += list[n++].w; box(0, 0, W, list.slice(0, n)); box(1, 0, W, list.slice(n));
  });
  dados.forEach((name, i) => { const x = (i % 2) * (dw + 8), y = h0 * 6 + Math.floor(i / 2) * h1; strip(name, x, y, dw, h1 - 2); if (NASKH.ok) { pen(g); g.fillStyle = INK; letters(g, stacks(g, TEXTS[name]), x + 4, y + m * 0.035, dw - 8, h1 - m * 0.07); } });
  // the ring under the drum: 40.8 m round and 0.85 m high, a chain of small yellow cartouches along either edge (their lines cannot be read)
  const RW = phone ? 2048 : 4096, rm = RW / 20.4, rh = Math.round(0.85 * rm), r = document.createElement('canvas'); r.width = RW; r.height = rh * 2; const k = r.getContext('2d'), rf = ground(k, rm, '#1f2c84');
  k.fillStyle = rf; k.fillRect(0, 0, RW, rh * 2);
  for (const y of [0, rh]) for (const o of [0, rh * 0.84]) { k.fillStyle = '#2c8fa6'; k.fillRect(0, y + o, RW, rh * 0.16); for (let i = 0; i < 36; i++) { const x = (i + 0.5) * RW / 36, cy = y + o + rh * 0.08, a = RW / 36 * 0.36, b = rh * 0.055; k.fillStyle = '#f0e6c0'; k.beginPath(); k.ellipse(x, cy, a * 1.08, b * 1.2, 0, 0, 7); k.fill(); k.fillStyle = '#dcb03c'; k.beginPath(); k.ellipse(x - a * 0.25, cy, a * 0.75, b, 0, 0, 7); k.ellipse(x + a * 0.25, cy, a * 0.75, b, 0, 0, 7); k.fill(); } }
  if (NASKH.ok) { pen(k); k.fillStyle = INK; const list = stacks(k, TEXTS.ring), sum = list.reduce((s, q) => s + q.w, 0); let q = 0, n = 0; while (q + list[n].w / 2 < sum / 2) q += list[n++].w; letters(k, list.slice(0, n), 0, rh * 0.17, RW, rh * 0.66); letters(k, list.slice(n), 0, rh * 1.17, RW, rh * 0.66); }
  const tex = (cv) => { const t = new CanvasTexture(cv); t.colorSpace = SRGBColorSpace; t.anisotropy = 16; return t; };
  B = { at, sheet: tex(c), ring: tex(r), S }; CACHE.set(ctx, B); return B;
}
export function build(ctx) { return shared(ctx).M.tombVerse; }
