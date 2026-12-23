// Painted panels for the niches of the palace: rosettes one over another, a tree of palmettes, lozenges, a plain field with a
// double border. The motifs are those of the glazed bricks of Susa; that they were painted on these walls is inferred.
import { Group, Mesh } from 'three';
import { Geo } from './geo.js';
import { surf } from './materials.js';
import { standalone } from './env.js';
export const meta = { id: 'apadana-of-susa/wallpaint', name: { fa: 'نقاشی دیوارها', en: 'Painted wall panels' }, kind: 'material', place: 'apadana-of-susa', made: 'code', size: { w: 1.6, d: 0.01, h: 5.6 }, sources: ['NOTES.md#friezes'], budget: { tris: 400 } };
const RED = [0.36, 0.13, 0.085], CREAM = [0.80, 0.70, 0.52], OCHRE = [0.62, 0.40, 0.16], BLUE = [0.15, 0.22, 0.27], GREEN = [0.20, 0.27, 0.17], BROWN = [0.20, 0.11, 0.075];
/** where a wall face lies: along 'x' or 'z', at c, looking to s; returns q(g, colour, corners [u, v][], how far proud) */
export const face = (ax, c, s) => { const P = ([u, v], o) => (ax === 'x' ? [u, v, c + s * o] : [c + s * o, v, u]), flip = (ax === 'x') !== (s > 0); return (g, col, K, o) => { g.tint(...col); const L = K.map((k) => P(k, o)); if (flip) L.reverse(); g.quad(...L); }; };
/** one panel, its middle at m, from y0 to y1, w half its width; kind 0 to 3 */
export function panel(g, q, m, y0, y1, w, kind, o = 0.014) {
  const ground = [RED, BLUE, CREAM, RED][kind], rect = (c, a, b, e, f, h = o) => q(g, c, [[a, b], [e, b], [e, f], [a, f]], h), edge = (c, d, t) => { rect(c, m - w + d, y0 + d, m + w - d, y0 + d + t, o + 0.004); rect(c, m - w + d, y1 - d - t, m + w - d, y1 - d, o + 0.004); rect(c, m - w + d, y0 + d, m - w + d + t, y1 - d, o + 0.004); rect(c, m + w - d - t, y0 + d, m + w - d, y1 - d, o + 0.004); };
  rect(ground, m - w, y0, m + w, y1); edge(kind === 2 ? RED : OCHRE, 0.05, 0.035); edge(kind === 2 ? BROWN : CREAM, 0.115, 0.014); const H = y1 - y0;
  const rose = (u, v, r, a, b) => { for (let k = 0; k < 12; k++) { const t = k * 0.5236, p = (e, f) => [u + Math.cos(e) * f, v + Math.sin(e) * f]; q(g, a, [p(t - 0.10, r * 0.34), p(t - 0.21, r * 0.86), p(t + 0.21, r * 0.86), p(t + 0.10, r * 0.34)], o + 0.005); } for (let k = 0; k < 4; k++) { const t = k * 1.5708, p = (e, f) => [u + Math.cos(e) * f, v + Math.sin(e) * f]; q(g, b, [[u, v], p(t, r * 0.26), p(t + 0.785, r * 0.26), p(t + 1.5708, r * 0.26)], o + 0.006); } };
  if (kind === 0) { const n = Math.max(1, Math.round((H - 0.4) / (w * 1.5))); for (let k = 0; k < n; k++) rose(m, y0 + 0.2 + (H - 0.4) * (k + 0.5) / n, w * 0.56, CREAM, OCHRE); }
  if (kind === 1) { const n = Math.max(3, Math.round(H / 0.42)), a = y0 + 0.24, b = y1 - 0.45; rect(OCHRE, m - 0.025, a, m + 0.025, b, o + 0.004); for (let k = 0; k < n; k++) { const v = a + (b - a) * (k + 0.4) / n, L = w * 0.66 * (1 - 0.45 * k / n); for (const s of [-1, 1]) { const K = [[m, v], [m + s * L * 0.55, v + 0.05], [m + s * L, v + 0.24], [m + s * L * 0.35, v + 0.14]]; q(g, k % 2 ? CREAM : OCHRE, s > 0 ? K : K.reverse(), o + 0.005); } } rose(m, b + 0.12, w * 0.3, CREAM, RED); }
  if (kind === 2) { const d = w * 0.5, n = Math.max(2, Math.floor((H - 0.4) / (d * 1.1))); for (let k = 0; k < n; k++) for (const u of k % 2 ? [0] : [-0.5, 0.5]) { const x = m + u * w * 0.9, v = y0 + 0.2 + (H - 0.4) * (k + 0.5) / n, e = d * 0.42; q(g, (k % 3) ? RED : GREEN, [[x - e, v], [x, v - e], [x + e, v], [x, v + e]], o + 0.004); q(g, OCHRE, [[x - e * 0.4, v], [x, v - e * 0.4], [x + e * 0.4, v], [x, v + e * 0.4]], o + 0.006); } }
}
export function build(env) { env = standalone(env, 'complete'); const g = new Geo(), G = new Group(), q = face('x', 0, 1); for (let k = 0; k < 4; k++) panel(g, q, (k - 1.5) * 2, 0.4, 4.2, 0.8, k); G.add(new Mesh(g.build(), surf(env.u, { tex: 'plaster', tile: [2, 2] }))); return G; }
