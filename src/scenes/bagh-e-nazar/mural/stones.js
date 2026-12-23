// The painted banks of river stones on the wall by the statue's pool: rounded stones, mostly 5 to 10 cm long and lying flat, few over 13 (measured on shapur-4 at full size,
// where the small stone house is some five stones wide), packed close with hair-thin black joints, each laid in like the painter's: a dull body, a lighter
// round to the upper left, a dab of light. Larger, up to 13 cm, towards the statue. Drawn on a canvas in the wall's metres.
export const meta = {
  id: 'bagh-e-nazar/painted-stones', name: { fa: 'سنگ‌های نقاشی‌شده', en: 'Painted river stones' }, kind: 'material', place: 'bagh-e-nazar', made: 'code',
  size: { w: 9.6, d: 0.01, h: 1.6 }, sources: ['places/bagh-e-nazar/NOTES.md#the-painted-wall-laid-flat-23-dec-2026-c-shapur-3-and--4'], budget: { tris: 2 },
};
// greys, creams, a few of rust and brown
const HUES = [[150, 145, 130], [168, 162, 146], [186, 178, 156], [206, 196, 168], [176, 160, 128], [140, 128, 110], [196, 184, 160], [164, 142, 112], [158, 126, 100], [178, 160, 134], [132, 132, 124], [214, 206, 184], [180, 152, 112]];
// inside(x, y): where stones lie; big(x, y): how large they are there, 0..1
export function* stones(g, r, X, Y, k, box, inside, big = () => 0.4) {
  const L = [], cell = 0.1, grid = new Map(), key = (i, j) => i * 512 + j, [x0, x1, y0, y1] = box, near = (x, y) => { const i = Math.floor(x / cell), j = Math.floor(y / cell), o = []; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const c = grid.get(key(i + a, j + b)); if (c) o.push(...c); } return o; };
  let tries = 0;
  // from large to small, the last sizes fill the gaps; a size is used where the bank asks for it
  for (const [R, n, lo, hi] of [[0.057, 400, 0.62, 2], [0.047, 2200, 0.45, 2], [0.038, 7000, 0.2, 2], [0.03, 16000, -1, 2], [0.023, 22000, -1, 2], [0.016, 16000, -1, 2]]) for (let i = 0; i < n * (x1 - x0) / 7; i++) {
    if (++tries % 2500 === 0) yield; const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), b = big(x, y) + 0.2 * (r() - 0.5); if (b < lo || b > hi || !inside(x, y)) continue; const s = R * (0.88 + 0.24 * r()); if (near(x, y).some((q) => (q.x - x) ** 2 + ((q.y - y) * 1.38) ** 2 < ((q.s + s) * 0.84) ** 2)) continue;
    const q = { x, y, s, h: r(), t: r() }, c = key(Math.floor(x / cell), Math.floor(y / cell)); if (!grid.has(c)) grid.set(c, []); grid.get(c).push(q); L.push(q);
  }
  yield; let done = 0; const N = 9;
  for (const p of L) {
    if (++done % 120 === 0) yield;
    // its outline: rays out to where the next stones begin, a joint of some 6 mm kept dark
    const nb = near(p.x, p.y), P = [], turn = p.h * 3; for (let a = 0; a < N; a++) { const w = turn + a / N * 6.283, dx = Math.cos(w), dy = Math.sin(w) * 0.78; let d = p.s * (1.45 + 0.2 * Math.sin(a * 2.4 + p.t * 20) + 0.36 * Math.cos(2 * w - (p.h * 11 % 1 < 0.7 ? 0.5 * p.t : 6.3 * p.t))); for (const q of nb) { if (q === p) continue; const ex = q.x - p.x, ey = q.y - p.y, e = ex * dx + ey * dy; if (e > 0) d = Math.min(d, (ex * ex + ey * ey + p.s * p.s - q.s * q.s) / 2 / e); } P.push([dx * Math.max(0.008, d - 0.003), dy * Math.max(0.008, d - 0.003)]); }
    // a smooth round through the middles of its sides
    const shape = (f, ox, oy) => { g.beginPath(); for (let a = 0; a <= N; a++) { const u = P[a % N], v = P[(a + 1) % N], mx = X(p.x + (u[0] + v[0]) / 2 * f + ox), my = Y(p.y + (u[1] + v[1]) / 2 * f + oy); if (a) g.quadraticCurveTo(X(p.x + u[0] * f + ox), Y(p.y + u[1] * f + oy), mx, my); else g.moveTo(mx, my); } g.fill(); };
    const c = HUES[Math.floor(p.h * HUES.length)], v = 0.52 + 0.66 * p.t, tone = (m, a = 1) => `rgba(${c.map((q) => Math.min(255, q * v * m) | 0).join(',')},${a})`, e = p.s * 0.2;
    g.fillStyle = tone(0.46); shape(1.04, 0, 0); g.fillStyle = tone(0.84); shape(0.86, -e * 0.3, e * 0.5); g.fillStyle = tone(1.16, 0.85); shape(0.62, -e * 0.6, e * 0.95); if (p.t > 0.3) { g.fillStyle = tone(1.4, 0.6); shape(0.26, -e * 1.1, e * 1.5); }
    // a brush mark across the larger ones, brown or grey
    if (p.s > 0.036 && p.h * 7 % 1 < 0.5) { g.strokeStyle = p.t < 0.5 ? 'rgba(84,58,42,.35)' : 'rgba(58,62,58,.35)'; g.lineWidth = p.s * k * 0.16; g.lineCap = 'round'; g.beginPath(); g.moveTo(X(p.x - p.s * 0.5), Y(p.y - p.s * 0.2)); g.quadraticCurveTo(X(p.x), Y(p.y - p.s * 0.5), X(p.x + p.s * 0.55), Y(p.y - p.s * 0.1)); g.stroke(); }
  }
  return L.length;
}
import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import { rng } from '../../../tex.js';
export function build() { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#0f0c09'; g.fillRect(0, 0, 1024, 512); for (const _ of stones(g, rng(5), (x) => x * 256, (y) => 512 - y * 256, 256, [0, 4, 0, 2], () => true)); return new Mesh(new PlaneGeometry(4, 2), new MeshBasicMaterial({ map: new CanvasTexture(c) })); }
