// The printed mourning cloths tied between the gilt ribs of the plaza at Karbala: a dark ground, a red border, one line of white thuluth, a green medallion at
// each side. Words and layout off one photograph (places/bayn-al-haramayn/SOURCES.md, p24); the letters are the library's own thuluth (src/lib/script). The
// writing in the medallions and the small second lines are not drawn: scrolls stand in the medallions, the rest is plain ground.
import { CanvasTexture, Group, SRGBColorSpace } from 'three';
import { draw } from '../script/ink.js';
import * as T from './letters/lines.js';
import { banner } from './banner.js';

export const meta = {
  id: 'shared/mourning-banners', name: { fa: 'پارچه‌نوشته‌های عزا', en: 'Printed mourning cloths' }, kind: 'inscription', place: 'shared', made: 'code', generator: 'src/lib/script/bake/bake.py', size: { w: 7.6, d: 0.5, h: 3.6 }, budget: { tris: 40000, textures: 2 },
  sources: ['places/bayn-al-haramayn/SOURCES.md p24 (words, colours, layout; sizes by the ribs, about 10 percent)', 'src/lib/flags/letters/texts.mjs (the words)'],
};
const SIZE = { ajaraka: [2.5, 1.08, 0.46], hajat: [2.9, 1.16, 0.5] }, made = {};   // breadth, height, where the line's middle stands
function sheet(id) {
  if (made[id]) return made[id]; const [w, h, mid] = SIZE[id], k = 2048 / w, c = document.createElement('canvas'); c.width = 2048; c.height = Math.round(h * k); const g = c.getContext('2d'); g.scale(k, k);
  g.fillStyle = '#a02430'; g.fillRect(0, 0, w, h); const B = 0.075; g.fillStyle = '#241c1b'; g.fillRect(B, B, w - 2 * B, h - 2 * B);
  // the border: a dark wave with a leaf in each bend
  g.strokeStyle = '#4a1218'; g.fillStyle = '#4a1218'; g.lineWidth = 0.006; const edge = (x, y, l, a) => { g.save(); g.translate(x, y); g.rotate(a); const n = Math.round(l / 0.09), d = l / n; g.beginPath(); g.moveTo(0, B / 2); for (let i = 0; i < n; i++) g.quadraticCurveTo(d * (i + 0.5), B / 2 + (i % 2 ? 0.034 : -0.034), d * (i + 1), B / 2); g.stroke(); for (let i = 0; i < n; i++) { g.beginPath(); g.ellipse(d * (i + 0.5), B / 2 + (i % 2 ? -0.008 : 0.008), 0.02, 0.008, 0.5, 0, 7); g.fill(); } g.restore(); }; edge(0, 0, w, 0); edge(w, 0, h, Math.PI / 2); edge(w, h, w, Math.PI); edge(0, h, h, -Math.PI / 2);
  const l = T.LINES[id]; draw(g, T, id, (w - l.w) / 2, h * mid - l.h / 2, l.w, l.h, { ink: '#f2efe8', signs: null });
  for (const s of [-1, 1]) { g.save(); g.translate(w / 2 + s * (w / 2 - 0.27), h * mid); g.strokeStyle = g.fillStyle = '#5f9f4c'; g.lineWidth = 0.007; g.beginPath(); for (let i = 0; i <= 96; i++) { const a = i / 48 * Math.PI, r = 0.15 + 0.012 * Math.abs(Math.sin(a * 6)); g.lineTo(Math.cos(a) * r * 0.92, Math.sin(a) * r * 1.12); } g.stroke(); for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); g.beginPath(); g.moveTo(0, -0.025); g.bezierCurveTo(0.05, -0.05, 0.05, -0.1, 0.008, -0.115); g.bezierCurveTo(0.03, -0.09, 0.02, -0.06, 0, -0.025); g.fill(); g.beginPath(); g.arc(-0.024, -0.092, 0.014, 0, 5); g.stroke(); g.restore(); } g.beginPath(); g.arc(0, 0, 0.017, 0, 7); g.fill(); g.restore(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.userData.shared = true; return (made[id] = t);
}
// text: 'ajaraka' (آجَرَكَ اللهُ يا صاحِبَ الزَّمان) | 'hajat' (السَّلامُ عَلى قاضي الحاجات); the rest as banner() of banner.js
export function mourningBanner(ctx, { text = 'ajaraka', ...o } = {}) { const [w, h] = SIZE[text]; return banner(ctx, { design: { ratio: w / h, look: () => ({ map: sheet(text), back: 'same', thru: 0.22 }) }, w, h, hang: 'spread', ...o }); }
export function build(ctx) { const G = new Group(); G.add(mourningBanner(ctx, { at: [[-1.9, 3.4, 0]] }), mourningBanner(ctx, { text: 'hajat', at: [[1.9, 3.5, 0]] })); return G; }
