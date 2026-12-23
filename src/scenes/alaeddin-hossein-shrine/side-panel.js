// The pointed panels at either end of the front's band, after c2018 at full size laid flat (letters/flats.py): a field of deep violet-navy that runs to a point at both
// ends in seven cusps, its gold edge, dim teal leaves behind the letters, and outside it blue-grey scrolls with white rosettes and brown-gold clouds in the corners.
// The writing is drawn stroke by stroke after the photo (letters/fil.draw, letters/fajr.draw, baked into letters/drawn.js); the strokes and the nib are ours, the places the original's.
import * as DRAWN from './letters/drawn.js';
import { draw } from '../../lib/script/ink.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/side-panel', name: { fa: 'کتیبه‌های دو سوی پیشانی: سورهٔ فیل و پایان سورهٔ فجر', en: 'The panels at either end of the front: sura al-Fil, end of sura al-Fajr' },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code', generator: 'src/scenes/alaeddin-hossein-shrine/letters/trace.py',
  size: { w: 5.35, d: 0.01, h: 0.85 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#best-photos-of-the-texts'],
  budget: { tris: 2, textures: 0 },
};
// the panel in the photo's own units: 7643 along, 1000 up; one end of the field's edge from the upper straight to the lower one, read on the left end (the right one mirrors it)
const U = 7643, END = [[1380, 40], [1300, 82], [1235, 112], [1170, 168], [1112, 206], [1060, 188], [1010, 184], [988, 200], [975, 218], [930, 226], [892, 238], [870, 270], [862, 306], [820, 316], [786, 330], [772, 362], [764, 396], [720, 412], [672, 448], [612, 508], [670, 574], [741, 624], [800, 648], [838, 690], [860, 726], [886, 762], [930, 786], [975, 796], [985, 822], [1030, 832], [1075, 816], [1106, 800], [1140, 830], [1175, 868], [1259, 918], [1310, 945], [1370, 968]];
const FLOWERS = [[155, 905, 34], [335, 700, 26], [440, 560, 26], [575, 560, 26], [680, 700, 26], [745, 566, 26], [870, 910, 34], [140, 490, 24], [240, 470, 30], [800, 485, 30], [870, 494, 24], [275, 562, 26], [60, 670, 30], [960, 680, 30], [335, 330, 26], [690, 330, 26], [130, 250, 28], [890, 250, 28], [230, 130, 26], [790, 130, 26], [510, 210, 30], [420, 90, 22], [610, 90, 22]];
export function sidePanel(g, id, X0, Y0, w, h, border) {
  const m = h * 0.0825, sx = (w - 2 * m) / U, sy = (h - 2 * m) / 1000, r = rng(105), T = (x, y) => [X0 + m + x * sx, Y0 + m + y * sy];
  g.save(); g.beginPath(); g.rect(X0, Y0, w, h); g.clip(); g.translate(X0 + m, Y0 + m); g.scale(sx, sy); g.lineCap = g.lineJoin = 'round';
  g.fillStyle = '#2b4a63'; g.fillRect(-90, -90, U + 180, 1180);
  const both = (f) => { f(); g.save(); g.translate(U, 0); g.scale(-1, 1); f(); g.restore(); };
  both(() => {
    // the scrolls: winding stems and long leaves in lighter and darker blue-grey
    const L = Array.from({ length: 210 }, () => [r() * 1320, r() * 500, r() * 7, 34 + r() * 50, r() < 0.5 ? 1 : -1, Math.floor(r() * 7), r()]), half = (f) => { f(); g.save(); g.translate(0, 1000); g.scale(1, -1); f(); g.restore(); };   // the lower half mirrors the upper one
    half(() => {
      for (const [x, y, a, l, t, c, q] of L) { g.strokeStyle = g.fillStyle = ['#4f83a3', '#7aa5b8', '#141c38', '#42708c', '#18223c', '#5c8ea9', '#8fb0bd'][c]; g.lineWidth = 6 + q * 6; g.globalAlpha = 0.85; g.beginPath(); g.moveTo(x, y); const ex = x + Math.cos(a + t) * l * 1.4, ey = y + Math.sin(a + t) * l * 1.4; g.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, ex, ey); g.stroke(); for (const k of [-1, 1]) { g.beginPath(); g.ellipse(ex + Math.cos(a + t + k * 0.9) * 20, ey + Math.sin(a + t + k * 0.9) * 20, 27, 10, a + t + k * 0.9, 0, 7); g.fill(); } }
      g.globalAlpha = 1;
      // the brown-gold clouds that hang from the panel's edges, and the rust blossoms of four petals
      for (const [cx, cy, w1, d, up] of [[1102, 0, 120, 105, 0], [364, 0, 120, 105, 0], [0, 331, 92, 110, 1], [462, 500, 30, 34, 0], [0, 0, 60, 60, 0]]) { g.save(); g.translate(cx, cy); if (up) g.rotate(-Math.PI / 2); g.fillStyle = '#7d5a1c'; g.beginPath(); g.moveTo(-w1, 0); g.quadraticCurveTo(-w1 * 0.75, d * 0.45, -w1 * 0.42, d * 0.4); g.quadraticCurveTo(-w1 * 0.3, d * 0.85, 0, d); g.quadraticCurveTo(w1 * 0.3, d * 0.85, w1 * 0.42, d * 0.4); g.quadraticCurveTo(w1 * 0.75, d * 0.45, w1, 0); g.closePath(); g.fill(); g.restore(); }
      for (let i = 0; i < 4; i++) { const a = 0.6 + i * 1.571; g.fillStyle = '#8d6257'; g.beginPath(); g.ellipse(407 + Math.cos(a) * 26, 396 + Math.sin(a) * 26, 27, 9, a, 0, 7); g.fill(); } g.fillStyle = '#d9c0ae'; g.beginPath(); g.arc(407, 396, 10, 0, 7); g.fill();
    });
    // white rosettes with a blue eye, and the two pairs of long leaves in white and pale rose
    for (const [y, x, R] of FLOWERS) { for (let i = 0; i < 5; i++) { const a = i * 1.2566 + x; g.fillStyle = '#d4dbdc'; g.beginPath(); g.arc(x + Math.cos(a) * R * 0.7, y + Math.sin(a) * R * 0.7, R * 0.58, 0, 7); g.fill(); } g.fillStyle = '#7f98a8'; g.beginPath(); g.arc(x, y, R * 0.3, 0, 7); g.fill(); }
    for (const y of [186, 838]) { for (const s of [-1, 1]) { g.fillStyle = s < 0 ? '#e2c3b0' : '#e6e2da'; for (const q of [-1, 0, 1]) { g.beginPath(); g.ellipse(715 + s * (62 + Math.abs(q) * 14), y + q * 17, 62 - Math.abs(q) * 14, 13, s * q * 0.34, 0, 7); g.fill(); } } g.fillStyle = '#e8d9cc'; g.beginPath(); g.arc(715, y, 17, 0, 7); g.fill(); }
  });
  // the dark field, its dim teal leaves and stems, its gold edge
  const F = new Path2D(); END.forEach(([x, y], i) => F[i ? 'lineTo' : 'moveTo'](x, y)); [...END].reverse().forEach(([x, y]) => F.lineTo(U + 14 - x, y)); F.closePath();
  g.fillStyle = '#17153c'; g.fill(F); g.save(); g.clip(F);
  for (let i = 0; i < 620; i++) { const x = 640 + r() * 6400, y = 40 + r() * 930, R = 16 + r() * 34, a0 = r() * 7, t = r() < 0.5 ? 1 : -1; g.strokeStyle = g.fillStyle = ['#2c6a72', '#2a5a78', '#3c5f8a', '#1f4a55', '#59615c'][Math.floor(r() * 5)]; g.globalAlpha = 0.25 + r() * 0.5; g.lineWidth = 5 + r() * 6; g.beginPath(); for (let k = 0; k <= 12; k++) { const q = k / 12, d = R * (1 - q * 0.78), a = a0 + t * q * 5.2; g[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d, y + Math.sin(a) * d); } g.stroke(); if (r() < 0.6) { g.beginPath(); g.ellipse(x + Math.cos(a0) * R, y + Math.sin(a0) * R, 22, 9, a0 + 1.2, 0, 7); g.fill(); } }
  g.globalAlpha = 1; g.restore(); g.strokeStyle = '#5b4a1c'; g.lineWidth = 26; g.stroke(F); g.strokeStyle = '#b1913a'; g.lineWidth = 14; g.stroke(F);
  // the edge falls together with the panel's straight gold line above and below
  g.restore(); const l = DRAWN.LINES[id], [ox, oy] = T(0, 0); g.save(); g.translate(ox, oy); g.scale((w - 2 * m) / l.w, (h - 2 * m) / l.h); draw(g, DRAWN, id, 0, 0, l.w, l.h, { ink: '#ebe7de', edge: ['#120e2c', 0.003] }); g.restore();
  border(X0, Y0, w);
}
