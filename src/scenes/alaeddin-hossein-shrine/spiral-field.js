// The scrollwork of the porticos' tile as bl14 shows it near: thin dark stems wound into large open circles, 0.6 to 0.9 m across, that touch one another;
// on them and between them, a hand's breadth apart, small white flowers of five petals with a coloured heart and an outline, and short amber leaves.
// The circles are packed into the shape, the largest first; then the flowers go along the stems, then into every gap that is left, each on its own stalk.
import { MeshStandardMaterial } from 'three';
import { rng } from '../../tex.js';
import { tilePainter } from '../../lib/shrine/tiles.js';
import { tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/spiral-field', name: { fa: 'گردش ختایی کاشی رواق', en: "The porticos' spiral scrollwork" },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 1.8, d: 0, h: 1.8 },
  sources: ['reference photos bl14, ls27 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#pass-25'], budget: { tris: 0, textures: 1 },
};
const TAU = Math.PI * 2;
export const SPIRAL = {
  turquoise: { ground: '#4d9698', stem: '#24345e', flowers: ['#efeade', '#efeade', '#e8d9c4'], hearts: ['#c9883c', '#a8474e', '#2f7f86', '#d9ae4e'], leaves: ['#c98f3c', '#b0643c', '#24345e'], line: '#22304f' },
  navy: { ground: '#262b52', stem: '#b98240', flowers: ['#ece7da', '#dfe3ea', '#ece7da'], hearts: ['#a8474e', '#c9883c', '#4f8fa0'], leaves: ['#c98f3c', '#c98f3c', '#5f9aa4'], line: '#15183a', split: '#c98f3c' },
  grey: { ground: '#6d7a9a', stem: '#ddd8ca', flowers: ['#ece7da', '#ece7da', '#c9b27a'], hearts: ['#8a4a58', '#c9883c', '#3a4668'], leaves: ['#c9b27a', '#ddd8ca', '#8a5a62'], line: '#363c5c', split: '#ddd8ca' },
  white: { ground: '#e4e1d6', stem: '#6f5a86', flowers: ['#c98f3c', '#5a9aa0', '#8a6a92'], hearts: ['#efe9da', '#a8474e', '#efe9da'], leaves: ['#6f5a86', '#5a9a9c', '#b98240'], line: '#5a4a6e', split: '#8a78a2' },
  yellow: { ground: '#dcb233', stem: '#5b3340', flowers: ['#ece2c4', '#b9ccd4', '#ece2c4'], hearts: ['#8a3f4a', '#4a6a8a', '#a85a34'], leaves: ['#5b3340', '#7f9fae', '#5b3340'], line: '#4a2a30', split: '#6d4450' },
};
// o: leaf: the leaves' size against the first drawing's (1), loose: tries for leaves that lie free in the gaps, pal, sym 'x' | 'xy', r: radii tried in turn, gap: least distance of two flowers, f: a flower's radius, inside(x, y): distance to the edge (metres), clip: outline, seed
export function spiralField(P, rect, o) {
  const { g, X, Y } = P, u = X(1) - X(0), c = { ...SPIRAL[o.pal], ...(o.col ?? {}) }, w = rect.x1 - rect.x0, h = rect.y1 - rect.y0, W = w / 2, H = o.sym === 'xy' ? h / 2 : h, R = rng(o.seed ?? 5), f0 = o.f ?? 0.026, gap = o.gap ?? 0.125, lf = o.leaf ?? 1;
  const ins = (x, y) => { const e = o.inside ? o.inside(x + rect.x0, y + rect.y0) : 9; return o.closed ? Math.min(e, x, y, o.sym === 'xy' ? 9 : h - y) : e; };
  const C = [], S = [], F = [], L = [];
  for (const r of o.r ?? [0.42, 0.33, 0.24, 0.16]) for (let t = 0; t < 900; t++) { const x = R() * W, y = R() * H; if (ins(x, y) < r * 0.96 || (x < r && x > r * 0.12) || W - x < r * 0.96 || (o.sym === 'xy' && H - y < r * 0.96) || (!o.closed && (x < r * 0.96 || y < r * 0.96))) continue; if (C.every((q) => Math.hypot(q[0] - x, q[1] - y) > (q[2] + r) * 0.97)) C.push([x, y, r]); }
  const near = (x, y, d) => F.some((q) => Math.hypot(q[0] - x, q[1] - y) < d);
  C.forEach(([x, y, r], i) => { let best = null; for (const q of C) if (q[0] !== x || q[1] !== y) { const d = Math.hypot(q[0] - x, q[1] - y); if (!best || d < best[1]) best = [q, d]; } const d = i % 2 ? 1 : -1, a0 = best ? Math.atan2(best[0][1] - y, best[0][0] - x) : R() * TAU, pts = [], N = 90, turns = r > 0.2 ? 1.75 : 1.3;
    for (let k = 0; k <= N; k++) { const t = k / N, a = a0 + d * t * turns * TAU, q = r * (1 - 0.66 * Math.pow(t, 0.9)) * (t < 0.03 ? 1 : 1); pts.push([x + Math.cos(a) * q, y + Math.sin(a) * q, a + d * Math.PI / 2]); } S.push(pts);
    const e = pts[N]; F.push([x, y, f0 * (r > 0.2 ? 1.75 : 1.3), R() * 6]); S.push([e, [x + (e[0] - x) * 0.4, y + (e[1] - y) * 0.4, 0]]);
    // along the stem, by turns on either side of it: a flower, a leaf, a flower
    let s = 0; for (let k = 1; k <= N; k++) { s += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); if (s < gap * 0.5) continue; s = 0; const z = L.length + F.length, side = z % 2 ? 1 : -1, [px, py, pa] = pts[k], off = 0.03 * lf, qx = px + Math.cos(pa + side * Math.PI / 2) * off, qy = py + Math.sin(pa + side * Math.PI / 2) * off; if (!near(px, py, gap * 0.98)) F.push([px, py, f0 * (0.85 + R() * 0.35), R() * 6]); else if (!near(qx, qy, f0 * 1.5)) L.push([px, py, pa + side * 0.55 * d, ((c.split ? 0.07 : 0.05) + R() * 0.02) * lf, side, z]); } });
  for (let t = 0; t < 14000; t++) { const x = R() * W, y = R() * H; if (ins(x, y) < f0 * 1.15 || near(x, y, gap)) continue; if (Math.min(W - x, o.closed ? 9 : x, o.sym === 'xy' ? H - y : 9, o.sym === 'xy' && !o.closed ? y : 9) < f0 * 1.3) continue; const on = F.length % 5 === 0 ? 1.35 : 0.72 + R() * 0.4; F.push([x, y, f0 * on, R() * 6]); let b = null; for (const p of S) for (let k = 0; k < p.length; k += 4) { const d = Math.hypot(p[k][0] - x, p[k][1] - y); if (!b || d < b[1]) b = [p[k], d]; } if (b && b[1] < 0.16) S.push([b[0], [(b[0][0] + x) / 2 + (y - b[0][1]) * 0.25, (b[0][1] + y) / 2 - (x - b[0][0]) * 0.25, 0], [x, y, 0], 'thin']); }
  for (let t = 0; t < (o.loose ?? 5000); t++) { const x = R() * W, y = R() * H; if (ins(x, y) < 0.03 || near(x, y, gap * 0.48) || L.some((q) => Math.hypot(q[0] - x, q[1] - y) < gap * 0.55)) continue; L.push([x, y, R() * TAU, (0.034 + R() * 0.014) * lf, 1, L.length]); }
  const lw = Math.max(1.1, 0.0032 * u), sw = (o.w ?? 0.0092) * u;
  const half = () => { g.lineCap = g.lineJoin = 'round'; for (const p of S) { const thin = p[p.length - 1] === 'thin', q = thin ? p.slice(0, -1) : p; g.strokeStyle = c.stem; g.lineWidth = thin ? sw * 0.6 : sw; g.beginPath(); if (thin) { g.moveTo(q[0][0] * u, q[0][1] * u); g.quadraticCurveTo(q[1][0] * u, q[1][1] * u, q[2][0] * u, q[2][1] * u); } else q.forEach(([x, y]) => g.lineTo(x * u, y * u)); g.stroke(); }
    for (const [x, y, a, l, s, z] of L) { g.save(); g.translate(x * u, y * u); g.rotate(a); const q = l * u; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(q * 0.25, s * q * 0.34, q * 0.7, s * q * 0.36, q, s * q * 0.1); g.bezierCurveTo(q * 0.7, s * q * 0.08, q * 0.4, -s * q * 0.02, 0, 0); g.fillStyle = c.leaves[z % 3]; g.fill(); if (c.split && z % 2 === 0) { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(q * 0.5, s * q * 0.5, q * 1.3, s * q * 0.5, q * 1.55, -s * q * 0.15); g.bezierCurveTo(q * 1.15, s * q * 0.2, q * 0.8, s * q * 0.05, q * 0.6, -s * q * 0.3); g.bezierCurveTo(q * 0.55, 0, q * 0.3, 0, 0, 0); g.fillStyle = c.split; g.fill(); } g.lineWidth = lw * 0.6; g.strokeStyle = c.line; g.globalAlpha = 0.6; g.stroke(); g.restore(); }
    F.forEach(([x, y, r, a], i) => { const q = r * u, n = r > f0 * 1.25 ? 6 : 5; g.fillStyle = c.line; for (let k = 0; k < n; k++) { const t = a + k / n * TAU; g.beginPath(); g.arc(x * u + Math.cos(t) * q * 0.62, y * u + Math.sin(t) * q * 0.62, q * 0.42 + lw, 0, TAU); g.fill(); } g.fillStyle = c.flowers[i % 3]; for (let k = 0; k < n; k++) { const t = a + k / n * TAU; g.beginPath(); g.arc(x * u + Math.cos(t) * q * 0.62, y * u + Math.sin(t) * q * 0.64, q * 0.36, 0, TAU); g.fill(); } g.fillStyle = c.hearts[i % c.hearts.length]; g.beginPath(); g.arc(x * u, y * u, q * (r > f0 * 1.25 ? 0.55 : 0.4), 0, TAU); g.fill(); if (r > f0 * 1.25) { g.fillStyle = c.flowers[(i + 1) % 3]; g.beginPath(); g.arc(x * u, y * u, q * 0.22, 0, TAU); g.fill(); } }); };
  g.save(); if (o.clip) { g.beginPath(); o.clip.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.closePath(); g.clip(); } else { g.beginPath(); g.rect(X(rect.x0), Y(rect.y1), w * u, h * u); g.clip(); } g.fillStyle = c.ground; g.fillRect(X(rect.x0), Y(rect.y1), w * u, h * u);
  for (const my of o.sym === 'xy' ? [0, 1] : [0]) for (const mx of [0, 1]) { g.save(); g.setTransform(mx ? -1 : 1, 0, 0, my ? 1 : -1, X(rect.x0) + (mx ? w * u : 0), my ? Y(rect.y1) : Y(rect.y0)); half(); g.restore(); } g.restore();
}
export const build = () => { const P = tilePainter({ W: 720, H: 720, w: 1.8, h: 1.8, seed: 1 }); spiralField(P, P.rect(0, 0, 1.8, 1.8), { pal: 'navy', sym: 'xy' }); return new MeshStandardMaterial({ map: tex(P.cv), roughness: 0.4 }); };
