// The painted banks of river stones on the wall by the statue's pool: angular stones, mostly 8 to 18 cm, packed close with dark gaps, each
// laid flat like the painter's: a body, a lighter side to the upper left, a brushed face. Drawn on a canvas in the wall's metres.
export const meta = {
  id: 'bagh-e-nazar/painted-stones', name: { fa: 'سنگ‌های نقاشی‌شده', en: 'Painted river stones' }, kind: 'material', place: 'bagh-e-nazar', made: 'code',
  size: { w: 7, d: 0.01, h: 1.6 }, sources: ['places/bagh-e-nazar/NOTES.md#the-painted-wall-laid-flat-23-dec-2026-c-shapur-3-and--4'], budget: { tris: 2 },
};
const HUES = [[196, 170, 134], [190, 152, 126], [218, 204, 176], [186, 180, 158], [190, 158, 112], [230, 222, 204], [172, 140, 112], [204, 166, 148], [206, 188, 154], [196, 184, 160], [214, 196, 170], [186, 160, 132], [176, 178, 166]];
// inside(x, y): where stones lie; big(x, y): how large they are there, 0..1
export function* stones(g, r, X, Y, k, box, inside, big = () => 0.4) {
  const L = [], cell = 0.16, grid = new Map(), key = (i, j) => i * 512 + j, [x0, x1, y0, y1] = box, near = (x, y, f) => { const i = Math.floor(x / cell), j = Math.floor(y / cell); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (const q of grid.get(key(i + a, j + b)) || []) if (f(q)) return true; return false; };
  for (const [R, n, w] of [[0.1, 260, 0.5], [0.08, 1500, 0.8], [0.062, 4200, 1], [0.047, 7000, 1], [0.03, 5000, 0.4]]) { for (let i = 0; i < n * (x1 - x0) / 7; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); if (!inside(x, y) || r() > w * (R > 0.07 ? big(x, y) * 1.6 : 1)) continue; const s = R * (0.85 + 0.3 * r()); if (near(x, y, (q) => (q.x - x) ** 2 + ((q.y - y) * 1.3) ** 2 < ((q.s + s) * 0.84) ** 2)) continue; const q = { x, y, s, h: r(), t: r() }, c = key(Math.floor(x / cell), Math.floor(y / cell)); if (!grid.has(c)) grid.set(c, []); grid.get(c).push(q); L.push(q); } yield; }
  let done = 0;
  for (const p of L) {
    if (++done % 90 === 0) yield;
    // its outline: rays out to where the next stones begin, a gap of a centimetre kept dark
    const nb = [], i = Math.floor(p.x / cell), j = Math.floor(p.y / cell); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (const q of grid.get(key(i + a, j + b)) || []) if (q !== p) nb.push(q);
    const N = 7, P = []; for (let a = 0; a < N; a++) { const w = (a + 0.55 * Math.sin(a * 5 + p.h * 9)) / N * 6.283, dx = Math.cos(w), dy = Math.sin(w) * 0.92; let d = p.s * (1.75 + 0.3 * Math.sin(a * 2.4 + p.t * 20)); for (const q of nb) { const ex = q.x - p.x, ey = q.y - p.y, e = ex * dx + ey * dy; if (e > 0) d = Math.min(d, (ex * ex + ey * ey + p.s * p.s - q.s * q.s) / 2 / e); } d = Math.max(0.012, d - 0.007); P.push([dx * d, dy * d]); }
    const shape = (f, ox, oy) => { g.beginPath(); for (let a = 0; a < N; a++) { const t = P[(a + N - 1) % N], u = P[a], v = P[(a + 1) % N], at = (q, w) => [X(p.x + (u[0] * (1 - w) + q[0] * w) * f + ox), Y(p.y + (u[1] * (1 - w) + q[1] * w) * f + oy)]; g[a ? 'lineTo' : 'moveTo'](...at(t, 0.17)); g.quadraticCurveTo(...at(u, 0), ...at(v, 0.17)); } g.fill(); };
    const c = HUES[Math.floor(p.h * HUES.length)], v = 0.8 + 0.28 * p.t, tone = (m, a = 1) => `rgba(${c.map((q) => Math.min(255, q * v * m) | 0).join(',')},${a})`, e = p.s * 0.16;
    g.fillStyle = tone(0.8); shape(1, 0, 0); g.fillStyle = tone(0.98); shape(0.93, -e * 0.2, e * 0.28); g.fillStyle = tone(1.05, 0.55); shape(0.66, -e * 0.45, e * 0.55);
    // a flat worn face, a touch lighter or duller, brushed across
    g.save(); g.globalAlpha = 0.28; g.strokeStyle = tone(p.t > 0.5 ? 1.2 : 0.78); g.lineWidth = p.s * k * 0.2; g.lineCap = 'butt'; for (let q = -1; q < 2; q++) { g.beginPath(); g.moveTo(X(p.x - p.s * 0.45), Y(p.y + p.s * (0.1 + q * 0.24))); g.lineTo(X(p.x + p.s * (0.2 + 0.3 * p.h)), Y(p.y + p.s * (0.2 + q * 0.24))); g.stroke(); } g.restore();
    // a brush mark or two along its foot, pinkish or green
    if (p.s > 0.04) { g.strokeStyle = p.t < 0.5 ? 'rgba(96,60,46,.4)' : 'rgba(70,84,72,.4)'; g.lineWidth = p.s * k * 0.14; g.lineCap = 'round'; g.beginPath(); g.moveTo(X(p.x - p.s * 0.45), Y(p.y - p.s * 0.45)); g.quadraticCurveTo(X(p.x + p.s * 0.1), Y(p.y - p.s * 0.75), X(p.x + p.s * 0.6), Y(p.y - p.s * 0.25)); g.stroke(); }
  }
}
import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import { rng } from '../../../tex.js';
export function build() { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#0f0c09'; g.fillRect(0, 0, 1024, 512); for (const _ of stones(g, rng(5), (x) => x * 256, (y) => 512 - y * 256, 256, [0, 4, 0, 2], () => true)); return new Mesh(new PlaneGeometry(4, 2), new MeshBasicMaterial({ map: new CanvasTexture(c) })); }
