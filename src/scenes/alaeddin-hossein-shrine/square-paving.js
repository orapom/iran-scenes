// The laying of the outer square, read from above off nd22 and bl07 (both straightened with their solved cameras): panels of 5.1 m between bands of paler stone, in each a diamond that touches the middles of
// the four sides, its edges banded too; the courses run toward the shrine in the corners and aslant in the diamond, 0.4 to 0.5 m wide, their joints open and dark. One panel's side lies on the shrine's axis.
// Which slab lies where is ours; whether the whole square is laid so is taken from the two stretches seen (between the tubs and before the canopy).
import { BufferAttribute, BufferGeometry } from 'three';
import { rng } from '../../tex.js';
import { canvas, tex } from './sheets.js';
import { shared } from './context.js';
import { Bag } from './kit.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/square-paving', name: { fa: 'نقش سنگ‌فرش میدان: قاب‌ها و لوزی‌ها', en: "The square's paving: panels and diamonds" },
  kind: 'terrain', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 62, d: 45, h: 0 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#the-squares-paving-pass-29', 'reference photos nd22, bl07, bl08 (SOURCES.md)'], budget: { tris: 3000, textures: 1 },
};
export const PANEL = { p: 5.1, z0: 63.5, band: 0.34 };
// a convex outline cut to a box
function clip(P, [x0, x1, z0, z1]) {
  for (const [k, s, v] of [[0, 1, x0], [0, -1, x1], [1, 1, z0], [1, -1, z1]]) { const Q = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], da = (a[k] - v) * s, db = (b[k] - v) * s; if (da >= 0) Q.push(a); if (da * db < 0) { const t = da / (da - db); Q.push(a.map((q, n) => q + (b[n] - q) * t)); } } P = Q; if (P.length < 3) return []; }
  return P;
}
// flat outlines at height y, corners [x, z, u, v]
function flat(L, y) {
  const p = [], n = [], u = []; for (const P of L) { let A = 0; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; A += a[0] * b[1] - b[0] * a[1]; }); const Q = A > 0 ? [...P].reverse() : P; for (let i = 1; i + 1 < Q.length; i++) for (const c of [Q[0], Q[i], Q[i + 1]]) { p.push(c[0], y, c[1]); n.push(0, 1, 0); u.push(c[2] ?? 0, c[3] ?? 0); } }
  const g = new BufferGeometry(); for (const [k, a, s] of [['position', p, 3], ['normal', n, 3], ['uv', u, 2]]) g.setAttribute(k, new BufferAttribute(new Float32Array(a), s)); return g;
}
export function squarePaving(F, M, R) {
  const { p, z0, band } = PANEL, h = p / 2, D = [], C = [], B = [], put = (T, P) => { const q = clip(P, R); if (q.length > 2) T.push(q); }; let n = 0;
  const strip = (a, b, w, y = 0) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, nx = -dz * w / 2, nz = dx * w / 2, u = (n++ * 0.37) % 1; put(B, [[a[0] + nx, a[1] + nz, u, 1], [b[0] + nx, b[1] + nz, u + l / 6, 1], [b[0] - nx, b[1] - nz, u + l / 6, 0], [a[0] - nx, a[1] - nz, u, 0]]); void y; };
  for (let i = Math.floor(R[0] / p); i * p < R[1]; i++) for (let j = Math.floor((R[2] - z0) / p); z0 + j * p < R[3]; j++) {
    const x = i * p, z = z0 + j * p, N = [x + h, z], E = [x + p, z + h], S = [x + h, z + p], W = [x, z + h]; put(D, [N, E, S, W]); for (const [c, a, b] of [[[x, z], N, W], [[x + p, z], N, E], [[x + p, z + p], E, S], [[x, z + p], S, W]]) put(C, [c, a, b]);
    for (const [a, b] of [[N, E], [E, S], [S, W], [W, N]]) { const e = band * 0.62 / Math.hypot(h, h), at = (t) => a.map((q, k) => q + (b[k] - q) * t); strip(at(e), at(1 - e), band); }   // (they end at the edge of the square bands)
    strip([x, z + band / 2], [x, z + p - band / 2], band); strip([x - band / 2, z], [x + p - band / 2, z], band);
  }
  F.add(M.pavingD, flat(D, 0)); F.add(M.paving2, flat(C, 0)); F.add(M.strip, flat(B, 0.004));
}
// six metres of band: slabs of 0.7 to 1.3 m, a dark joint at each end and along both sides, veined a little, dirt in the middle of some
export function stripSheet(k = 1) {
  const W = Math.round(2048 * k), H = Math.round(116 * k), [c, g] = canvas(W, H), R = rng(29), u = W / 6; let x = 0; const cut = []; while (x < 5.4) { cut.push(x); x += 0.7 + R() * 0.6; } cut.push(6);
  for (let i = 0; i + 1 < cut.length; i++) { const a = cut[i] * u, b = cut[i + 1] * u, v = 0.94 + R() * 0.09, t = R(), base = (t < 0.62 ? [214, 203, 189] : t < 0.85 ? [208, 199, 187] : [214, 197, 181]).map((q) => Math.min(255, q * v)); g.save(); g.beginPath(); g.rect(a, 0, b - a, H); g.clip(); g.fillStyle = `rgb(${base.map(Math.round).join(',')})`; g.fillRect(a, 0, b - a, H);
    for (let q = 0; q < 34; q++) { const X = a + R() * (b - a), Y = R() * H, r = (0.04 + R() * 0.16) * u, G = g.createRadialGradient(X, Y, 0, X, Y, r), col = R() < 0.55 ? '112,96,80' : '240,230,214'; G.addColorStop(0, `rgba(${col},${0.05 + R() * 0.1})`); G.addColorStop(1, `rgba(${col},0)`); g.fillStyle = G; g.fillRect(X - r, Y - r, 2 * r, 2 * r); }
    for (let q = 0; q < 900; q++) { g.fillStyle = R() < 0.6 ? 'rgba(104,86,74,0.18)' : 'rgba(250,240,228,0.2)'; g.fillRect(a + R() * (b - a), R() * H, (1 + R() * 4) * k, (1 + R() * 2) * k); } g.restore();
    g.strokeStyle = 'rgba(78,64,52,0.7)'; g.lineWidth = (1.2 + R() * 1.6) * k; g.beginPath(); g.moveTo(a, 0); g.lineTo(a + (R() - 0.5) * 3 * k, H); g.stroke(); }
  for (const y of [0, H]) { let t = 2, d = 0.5; for (let X = 0; X < W; X += 3 * k) { t = Math.max(0.8, Math.min(3, t + (R() - 0.5) * 0.7)); d = Math.max(0.2, Math.min(0.7, d + (R() - 0.5) * 0.12)); g.fillStyle = `rgba(78,64,52,${d})`; g.fillRect(X, y ? H - t * k : 0, 3 * k + 0.5, t * k); } }
  return tex(c);
}
export function build(ctx) { const { M } = shared(ctx), F = new Bag('square-paving'); squarePaving(F, M, [-10.2, 10.2, 45, 65]); return F.group(); }
