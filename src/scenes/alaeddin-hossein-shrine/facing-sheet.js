// The pale stone facing of the shrine's feet, of the clock tower and of the square's gate (bl14, orig c2017-4, dh-tower-day at 5472 px): sawn slabs of buff limestone, their bedding upright, faint and close, thin joints
// that hardly show, here and there a darker slab and a stain that runs down. No veins that wander: until pass 20 a paving marble stood here.
import { rng } from '../../tex.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/facing-sheet', name: { fa: 'سنگ ازارهٔ نما', en: 'Sawn stone facing' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 4, d: 0, h: 4 },
  sources: ['reference photos bl14, c2017-4, dh-tower-day (SOURCES.md)'], budget: { tris: 0, textures: 4 },
};
// slab: [breadth, height] in metres; base: colour 0..1; joint: how dark; bed: how strong the bedding is, wear: the stains
export function facingSheet({ slab = [1, 0.8], base = [0.83, 0.765, 0.665], joint = 0.35, bed = 1, wear = 1, seed = 1, metres = 4, px = 1024 } = {}) {
  const [c, g] = canvas(px, px), R = rng(seed), u = px / metres, nx = Math.max(1, Math.round(metres / slab[0])), ny = Math.max(1, Math.round(metres / slab[1])), w = metres / nx, h = metres / ny, col = (v, t = 0) => `rgb(${base.map((b, i) => Math.max(0, Math.min(255, b * 255 * v * (1 + t * [0.5, 0, -0.7][i])))).map(Math.round).join(',')})`;
  for (let j = 0; j < ny; j++) for (let i = -1; i <= nx; i++) {
    const x = (i + (j % 2) / 2) * w, y = j * h, k = ((i % nx) + nx) % nx, r = rng(seed * 97 + j * 31 + k * 7), v = 0.965 + r() * 0.055 - (r() < 0.08 ? 0.05 : 0), t = (r() - 0.5) * 0.07; g.save(); g.beginPath(); g.rect(x * u, y * u, w * u, h * u); g.clip(); g.fillStyle = col(v, t); g.fillRect(x * u, y * u, w * u, h * u);
    for (let q = 0; q < 70 * w; q++) { const X = x + r() * w, W = 0.004 + r() * r() * 0.05, a = (0.02 + r() * 0.06) * bed; g.fillStyle = r() < 0.55 ? `rgba(120,92,66,${a})` : `rgba(255,246,226,${a})`; g.beginPath(); g.moveTo(X * u, y * u); g.bezierCurveTo((X + (r() - 0.5) * 0.03) * u, (y + h * 0.3) * u, (X + (r() - 0.5) * 0.03) * u, (y + h * 0.7) * u, X * u, (y + h) * u); g.lineTo((X + W) * u, (y + h) * u); g.bezierCurveTo((X + W) * u, (y + h * 0.7) * u, (X + W * 0.6) * u, (y + h * 0.3) * u, (X + W) * u, y * u); g.fill(); }
    for (let q = 0; q < 24 * w * h; q++) { g.fillStyle = `rgba(104,82,62,${0.06 + r() * 0.12})`; g.fillRect((x + r() * w) * u, (y + r() * h) * u, 1 + r() * 2, 1 + r() * 4); }
    g.restore(); g.strokeStyle = `rgba(86,72,56,${joint})`; g.lineWidth = 0.006 * u; g.strokeRect(x * u, y * u, w * u, h * u); g.fillStyle = `rgba(255,248,232,${joint * 0.5})`; g.fillRect(x * u, (y + 0.006) * u, w * u, 0.005 * u); }
  for (let q = 0; q < 26 * wear; q++) { const X = R() * metres, W = 0.04 + R() * 0.22, H = 0.4 + R() * 1.4, Y = R() * metres; for (const [dx, dy] of [[0, 0], [-metres, 0], [0, -metres], [-metres, -metres]]) { const q2 = g.createLinearGradient(0, (Y + dy) * u, 0, (Y + dy + H) * u); q2.addColorStop(0, 'rgba(92,74,56,0.09)'); q2.addColorStop(1, 'rgba(92,74,56,0)'); g.fillStyle = q2; g.fillRect((X + dx) * u, (Y + dy) * u, W * u, H * u); } }
  return tex(c);
}
export function build() { return facingSheet(); }
