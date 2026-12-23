// The painted banks of river stones on the wall by the statue's pool (shapur-3 at 3024 px, where each stone is seen): flat, irregular stones fitted closely, no two
// alike, with thin black joints; 5 to 8 cm at the left end, 7 to 10 by the small house, up to 13 beside the statue, long flat ones in rough courses at the right foot.
// `lay` finds where each stone lies, `stone` paints one, both in the wall's metres: seeds spread by size and evened out, each stone the ground nearest its seed, its corners rounded by hand; pale where the
// light falls from the upper left, a brown or green shade towards one side, dry brush marks of white. Not balls: a stone is one flat face with a soft edge.
import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import { rng } from '../../../tex.js';

export const meta = {
  id: 'bagh-e-nazar/painted-stones', name: { fa: 'سنگ‌های نقاشی‌شده', en: 'Painted river stones' }, kind: 'material', place: 'bagh-e-nazar', made: 'code',
  size: { w: 9.6, d: 0.01, h: 1.6 }, sources: ['places/bagh-e-nazar/NOTES.md#the-painted-stones-read-stone-by-stone-23-dec-2026-c-shapur-3-at-3024-px'], budget: { tris: 2 },
};
// [light side, shaded side, share]: the photo's own groups of colour
const HUES = [[[214, 210, 192], [120, 108, 86], 5], [[205, 194, 163], [124, 98, 66], 5], [[222, 220, 210], [128, 128, 118], 4], [[176, 172, 150], [92, 88, 68], 3], [[186, 190, 178], [96, 104, 96], 3], [[196, 176, 134], [118, 82, 48], 3], [[186, 146, 96], [112, 66, 38], 2], [[190, 150, 126], [112, 70, 58], 2], [[168, 164, 126], [86, 86, 58], 1.8], [[148, 156, 146], [70, 82, 78], 1.2], [[206, 168, 96], [132, 88, 40], 1], [[164, 116, 88], [92, 52, 38], 1]];
const SUM = HUES.reduce((s, h) => s + h[2], 0), hueOf = (v) => { let q = v * SUM; for (const h of HUES) if ((q -= h[2]) < 0) return h; return HUES[0]; };
// inside(x, y): where stones lie; wide(x, y): how long they are there, metres; flat(x, y): length to height; course(x, y): in rows
export function* lay(r, box, inside, wide = () => 0.08, flat = () => 1.3, course = () => false) {
  const [x0, x1, y0, y1] = box, cell = 0.12, L = []; let grid = new Map(); const key = (x, y) => Math.floor(x / cell) * 512 + Math.floor(y / cell), put = (p) => { const c = key(p.x, p.y); if (!grid.has(c)) grid.set(c, []); grid.get(c).push(p); };
  const near = (x, y) => { const c = key(x, y), o = []; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const l = grid.get(c + a * 512 + b); if (l) o.push(...l); } return o; };
  const add = (x, y, d, f) => { const p = { x, y, d, f, h: r(), t: r() }; L.push(p); put(p); };
  // the courses first, then the rest between them, large and small mixed
  for (let y = y0 + 0.03, h; y < y1; y += h) { h = 0.055 + 0.02 * r(); for (let x = x0 - 0.1 * r(), w; x < x1; x += w) { w = wide(x, y) * (1.05 + 0.7 * r()); const q = x + w / 2, e = y + (r() - 0.5) * 0.012; if (inside(q, e) && course(q, e)) add(q, e, w, w / h); } }
  for (let i = 0, n = 5200 * (x1 - x0); i < n; i++) { if (i % 3000 === 2999) yield; const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); if (!inside(x, y) || course(x, y)) continue; const f = flat(x, y) * (0.82 + 0.42 * r()), d = wide(x, y) * (0.66 + 0.62 * r() * (i < n * 0.4 ? 1 : 0.7)); if (near(x, y).some((q) => { const e = (d + q.d) * 0.4, m = (f + q.f) / 2; return (q.x - x) ** 2 + ((q.y - y) * m) ** 2 < e * e; })) continue; add(x, y, d, f); }
  // the ground nearest a seed, as a polygon: a round of ten sides cut by the middle lines to its neighbours, `gap` kept free for the joint
  const N = 10, cut = (p, gap) => {
    let P = []; for (let i = 0; i < N; i++) { const a = p.h + i / N * 6.2832, l = p.d * (0.62 + 0.05 * Math.sin(i * 2.6 + p.t * 9)); P.push([Math.cos(a) * l, Math.sin(a) * l / p.f]); }
    for (const q of near(p.x, p.y)) { if (q === p) continue; const m = ((p.f + q.f) / 2) ** 2, ex = q.x - p.x, ey = (q.y - p.y) * m, l = Math.hypot(ex, ey), c = (ex * ex + ey * ey / m) * (0.5 + 0.22 * (p.d - q.d) / (p.d + q.d)) - gap * l; const O = []; let hit = false;
      for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], u = a[0] * ex + a[1] * ey - c, v = b[0] * ex + b[1] * ey - c; if (u <= 0) O.push(a); else hit = true; if (u * v < 0) { const s = u / (u - v); O.push([a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s]); } } if (hit) P = O; if (P.length < 3) return null; }
    return P;
  };
  // evened out twice: every seed goes to the middle of its own ground
  for (let n = 0; n < 2; n++) { let c = 0; for (const p of L) { if (++c % 500 === 0) yield; const P = cut(p, 0); if (!P) continue; let A = 0, cx = 0, cy = 0; P.forEach((a, i) => { const b = P[(i + 1) % P.length], w = a[0] * b[1] - b[0] * a[1]; A += w; cx += (a[0] + b[0]) * w; cy += (a[1] + b[1]) * w; }); if (Math.abs(A) < 1e-7) continue; p.nx = p.x + cx / A / 3 * 0.8; p.ny = p.y + cy / A / 3 * 0.8; } grid = new Map(); for (const p of L) { if (p.nx !== undefined && inside(p.nx, p.ny)) { p.x = p.nx; p.y = p.ny; } put(p); } yield; }
  for (const p of L) p.P = cut(p, 0.0022 + 0.0016 * p.t); return L.filter((p) => p.P);
}
const css = (c, v, a = 1) => `rgba(${c.map((q) => Math.min(255, q * v) | 0).join(',')},${a})`;
// one stone: p { x, y: its middle, d: its length, f: length to height, h, t: 0..1, its own chances, P: its outline about the middle, hue?, plain? }
export function stone(g, X, Y, k, p) {
  const P = p.P, r = rng(1 + Math.floor(p.h * 1e8)), n = P.length, at = (a, b, t) => [X(p.x + a[0] + (b[0] - a[0]) * t), Y(p.y + a[1] + (b[1] - a[1]) * t)], round = p.round ?? 0.26 + 0.16 * p.h;
  // corners rounded, some sharper: the line leaves each side a third of its way before the corner
  g.save(); g.beginPath(); for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], c = P[(i + 2) % n]; if (!i) g.moveTo(...at(a, b, round)); g.lineTo(...at(a, b, 1 - round)); g.quadraticCurveTo(X(p.x + b[0]), Y(p.y + b[1]), ...at(b, c, round)); } g.closePath(); g.strokeStyle = '#0d0b08'; g.lineWidth = Math.min(0.016, 0.1 * p.d + 0.004) * k; g.stroke();
  const [lit, dim] = p.hue || hueOf(p.h * 7.3 % 1), v = 0.86 + 0.34 * p.t, a = 0.9 + 1.5 * (p.t * 5.1 % 1), dx = Math.cos(a) * p.d * 0.52, dy = Math.sin(a) * p.d * 0.46 / p.f, G = g.createLinearGradient(X(p.x - dx), Y(p.y + dy), X(p.x + dx), Y(p.y - dy)), s = 0.34 + 0.3 * (p.h * 3.7 % 1);
  G.addColorStop(0, css(lit, v * 0.92)); G.addColorStop(0.16, css(lit, v * 1.04)); G.addColorStop(s, css(lit, v * 0.96)); G.addColorStop(Math.min(0.95, s + 0.34), css(lit.map((q, i) => (q + dim[i]) / 2), v)); G.addColorStop(1, css(dim, v * 0.82)); g.fillStyle = p.plain ? css(lit, v) : G; g.fill(); g.clip();
  // the brush: a few dry strokes along the stone, one of another colour, a dab of white on some
  const many = p.d > 0.16 ? 26 : 4, z = p.d > 0.16 ? 0.45 : 1; for (let i = 0; i < many; i++) { const q = r(), w = p.d * (0.25 + 0.5 * r()) * z, h = p.d * (0.05 + 0.07 * r()) * z; g.fillStyle = q < 0.4 ? css(lit, 1.12, 0.35) : q < 0.75 ? css(dim, 0.95, 0.3) : css(HUES[Math.floor(r() * HUES.length)][0], 0.8, 0.3); g.save(); g.translate(X(p.x + (r() - 0.6) * p.d * 0.8), Y(p.y + (r() - 0.45) * p.d * 0.8 / p.f)); g.rotate((r() - 0.5) * 0.7); g.fillRect(0, 0, w * k, h * k); g.restore(); }
  if (p.t > 0.62 && !p.plain) for (let i = 0; i < 3 * (z < 1 ? 4 : 1); i++) { g.fillStyle = `rgba(250,248,238,${0.4 + 0.4 * r()})`; g.beginPath(); g.ellipse(X(p.x - p.d * (0.12 + 0.2 * r()) * (z < 1 ? 2 * r() - 0.6 : 1)), Y(p.y + p.d * (0.12 + 0.16 * r()) / p.f), p.d * (0.05 + 0.08 * r()) * k, p.d * 0.03 * k, -0.3, 0, 7); g.fill(); }
  g.restore();
}
export function build() { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#0f0c09'; g.fillRect(0, 0, 1024, 512); const run = lay(rng(5), [0, 4, 0, 2], () => true); let q; do q = run.next(); while (!q.done); for (const p of q.value) stone(g, (x) => x * 256, (y) => 512 - y * 256, 256, p); return new Mesh(new PlaneGeometry(4, 2), new MeshBasicMaterial({ map: new CanvasTexture(c) })); }
