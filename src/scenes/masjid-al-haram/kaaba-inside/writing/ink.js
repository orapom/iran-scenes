// Draws the baked writing (lines.js) on a canvas: write() lays a field's words into a rectangle, writeRing() bends them
// round a circle, their tops toward its middle and running clockwise from the lower right, as on the roundels of the
// kiswa. The outlines are fixed, so every device draws the same letters.
import { LETTERS } from './letters.js';
import { LINES } from './lines.js';

const P = [], letter = (i) => P[i] || (P[i] = LETTERS[i].split('|').map((d) => new Path2D(d)));   // [strokes, dots and signs, holes]
const BOLD = 86;   // font units added to the strokes (bake.py leaves room for them): padded thread is broader than the pen line
const GROUND = '#08080a';   // the black silk that shows through the eyes of the letters

// name: the field; x, y, w, h: its room on the canvas. The writing keeps its own proportions, but may give way a little.
// bold: font units added to the strokes; ground: what shows in the eyes; signs: the ink of the small signs in the gaps
export function write(g, name, x, y, w, h, ink, { bold = BOLD, ground = GROUND, signs = ink } = {}) {
  const l = LINES[name], s = Math.min(w / l.w, h / l.h), sx = Math.min(w / l.w, s * 1.1), sy = Math.min(h / l.h, s * 1.1), ox = x + (w - l.w * sx) / 2, oy = y + h - (h - l.h * sy) / 2;
  g.save(); g.lineJoin = 'round';
  const lay = (kx, ky, x0, y0, a, col, b) => {
    const all = new Path2D(), dots = new Path2D(), eyes = new Path2D(), m = new DOMMatrix([kx * 1e-6 * sx, 0, 0, -ky * 1e-6 * sy, 0, 0]);
    for (let j = 0; j < a.length; j += 3) { m.e = ox + (x0 + a[j + 1] * kx * 1e-6) * sx; m.f = oy - (y0 + a[j + 2] * ky * 1e-6) * sy; const [p, q, e] = letter(a[j]); all.addPath(p, m); if (q) dots.addPath(q, m); if (e) eyes.addPath(e, m); }
    g.fillStyle = g.strokeStyle = col; g.lineWidth = b * ky * 1e-6 * sy; g.fill(all); if (b) g.stroke(all); g.fill(dots); g.lineWidth *= 0.22; if (b) g.stroke(dots); g.fillStyle = ground; g.fill(eyes);
  };
  for (const [kx, ky, x0, y0, a] of l.rows || [[...l.k, 0, 0, l.g]]) lay(kx, ky, x0, y0, a, ink, bold);
  if (l.o && signs) lay(...l.k, 0, 0, l.o, signs, bold);
  g.restore();
}
// cx, cy, and the radii the letters' tops (r0) and feet (r1) reach; a0: where the line begins
export function writeRing(g, name, cx, cy, r0, r1, ink, { bold = 100, ground = GROUND, a0 = Math.PI * 0.5 } = {}) {
  const l = LINES[name]; let lo = 1e9, hi = -1e9, bot = 1e9, top = -1e9;
  const each = (f) => { for (let j = 0; j < l.g.length; j += 3) f(LETTERS[l.g[j]], l.g[j + 1], l.g[j + 2]); };
  const nums = (d, f) => d.replace(/([MLQZ])([^MLQZ]*)/g, (_, c, v) => { f(c, (v.match(/-?\d+/g) || []).map(Number)); return ''; });
  each((d, x, y) => nums(d, (c, v) => { for (let i = 0; i < v.length; i += 2) { lo = Math.min(lo, v[i] + x); hi = Math.max(hi, v[i] + x); bot = Math.min(bot, v[i + 1] + y); top = Math.max(top, v[i + 1] + y); } }));
  const per = Math.PI * 2 / (hi - lo + 260), at = (x, y) => { const a = a0 + (hi - x) * per, r = r1 + (r0 - r1) * (y - bot) / (top - bot); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
  g.save(); g.lineJoin = 'round'; g.strokeStyle = ink; const lw = (r1 - r0) / (top - bot);
  each((D, x, y) => D.split('|').forEach((d, part) => {
    if (!d) return; g.beginPath(); nums(d, (c, v) => { for (let i = 0; i < v.length; i += 2) [v[i], v[i + 1]] = at(v[i] + x, v[i + 1] + y);
      if (c === 'M') g.moveTo(...v); else if (c === 'L') g.lineTo(...v); else if (c === 'Q') g.quadraticCurveTo(...v); else g.closePath(); });
    g.fillStyle = part === 2 ? ground : ink; g.fill(); g.lineWidth = bold * lw * (part ? 0.22 : 1); if (bold && part < 2) g.stroke();
  }));
  g.restore();
}
