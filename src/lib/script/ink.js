// Draws baked writing (bake/bake.py) on a canvas, sharp at any size: the outlines are fixed, so every device draws the same letters.
//   import * as T from './letters/lines.js';                      // { FORMS, LINES }, made by bake.py
//   draw(g, T, 'iwan', x, y, w, h, { ink, edge, signs })          // the text in a rectangle of the canvas
//   bandSheet(T, 'iwan', { px, ground, ink, scrolls, frame })     // a whole painted band as a canvas, true size
// A text keeps its proportions (it may give way by `give`, 4 %); it is never cut off and never turned round.
const PATHS = new WeakMap();
const ring = (p, s) => { const v = s.split(' '); p.moveTo(+v[0], +v[1]); for (let i = 2; i < v.length; i += 2) p.lineTo(+v[i], +v[i + 1]); p.closePath(); };
export const rings = (form) => form.split(';').map((a) => a.split('/').map((s) => { const v = s.split(' ').map(Number), q = []; for (let i = 0; i < v.length; i += 2) q.push([v[i], v[i + 1]]); return q; }));
function form(T, i) { let P = PATHS.get(T.FORMS); if (!P) PATHS.set(T.FORMS, P = []); if (!P[i]) { P[i] = new Path2D(); for (const a of T.FORMS[i].split(';')) for (const r of a.split('/')) ring(P[i], r); } return P[i]; }

// ink: the letters' colour. edge: [colour, metres] drawn round them. signs: the colour of the small gap signs (null: none).
// shade: [colour, dx, dy] in metres, a second drawing under the letters (cut or raised letters seen on a flat sheet)
export function draw(g, T, id, x, y, w, h, { ink = '#f3efe2', edge = null, signs = ink, shade = null, give = 1.04 } = {}) {
  const l = T.LINES[id]; if (!l) throw new Error(`script: no text "${id}"`);
  const s = Math.min(w / l.w, h / l.h), sx = Math.min(w / l.w, s * give), sy = Math.min(h / l.h, s * give), ox = x + (w - l.w * sx) / 2, oy = y + (h + l.h * sy) / 2, kx = l.k[0] * 1e-6 * sx, ky = l.k[1] * 1e-6 * sy;
  const all = (list, dx = 0, dy = 0) => { const p = new Path2D(), m = new DOMMatrix([kx, 0, 0, -ky, 0, 0]); for (let i = 0; i < list.length; i += 3) { m.e = ox + list[i + 1] * kx + dx * s; m.f = oy - list[i + 2] * ky + dy * s; p.addPath(form(T, list[i]), m); } return p; };
  const p = all(l.g), q = signs && l.o ? all(l.o) : null;
  g.save(); g.lineJoin = 'round';
  if (shade) { g.fillStyle = shade[0]; g.fill(all(l.g, shade[1], shade[2])); }
  if (edge) { g.strokeStyle = edge[0]; g.lineWidth = edge[1] * 2 * s; if (q) g.stroke(q); g.stroke(p); }
  if (q) { g.fillStyle = signs; g.fill(q); }
  g.fillStyle = ink; g.fill(p); g.restore();
}

// A painted band at true size. px: pixels a metre (650: sharp from 1.5 m; 1000: from 1 m). pad: metres from the text's field to the frame.
// joint: [colour, metres]: the joints between the bricks or tiles of square Kufic.
// under: [[id, colour], ...]: drawings behind the letters in the same field (vines, a gold crest: bake/draw.py writes them as <id>-<pen>).
// frame: [[metres, colour], ...] from the outside in. scrolls(g, x, y, w, h, px): draws what lies behind the letters (e.g. ornament.js).
export function bandSheet(T, id, o = {}) {
  const l = T.LINES[id], { px = 650, pad = 0.02, ground = '#1d2560', frame = [], max = 8192 } = o, f = frame.reduce((a, b) => a + b[0], 0), W = l.w + 2 * (f + pad), H = l.h + 2 * (f + pad), k = Math.min(px, max / W);
  const c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k); const g = c.getContext('2d'); let d = 0;
  const rect = (col) => { g.fillStyle = col; g.fillRect(d * k, d * k, c.width - 2 * d * k, c.height - 2 * d * k); };
  for (const [w, col] of frame) { rect(col); d += w; }
  rect(ground); o.scrolls?.(g, d * k, d * k, c.width - 2 * d * k, c.height - 2 * d * k, k);
  for (const [u, col] of o.under ?? []) draw(g, T, u, (d + pad) * k, (d + pad) * k, l.w * k, l.h * k, { ink: col });
  draw(g, T, id, (d + pad) * k, (d + pad) * k, l.w * k, l.h * k, o);
  if (o.joint && l.cells) { const [n, m] = l.cells, a = l.w * k / n, b = l.h * k / m, q = (d + pad) * k; g.fillStyle = o.joint[0]; const t = o.joint[1] * k; for (let i = 0; i <= n; i++) g.fillRect(q + i * a - t / 2, q, t, l.h * k); for (let j = 0; j <= m; j++) g.fillRect(q, q + j * b - t / 2, l.w * k, t); }
  return { canvas: c, w: W, h: H, px: k };
}
