// What the bridges are laid of: stones set on any slope (stonework.js sets them on upright faces only), rings of arch stones, the underside of a
// vault, a paved way. Rubble in lime and ash, after pl. IX and the survey of 1931 ("the usual unsquared stone, set in hard cement").
import { Stonework, toneOf } from '../neighbours/stonework.js';
import { ROUGH, SQUARED } from '../palace/stone-shapes.js';
export const meta = {
  id: 'bishapur/bridge-masonry', name: { fa: 'سنگ‌چین پل‌ها: لاشه‌سنگ در ملات آهک و خاکستر', en: 'Masonry of the bridges: rubble in lime and ash' }, kind: 'material', place: 'bishapur', made: 'code',
  size: { w: 0.35, d: 0.1, h: 0.2 }, sources: ['g1-pl09', 'survey of 1931, p. 177', 'places/bishapur/NOTES.md#the-bridges'], budget: { tris: 400000 },
};
// river limestone, greyer than the palace's stones
const pale = (c, k = 1) => { const m = c[0] * 0.3 + c[1] * 0.58 + c[2] * 0.12; return c.map((v, i) => (v * 0.52 + m * 0.48 * [1.03, 0.99, 0.9][i]) * k * 0.86); }, grey = (r, k = 1) => pale(toneOf(r), k);
export class BridgeWork extends Stonework {
  finish(name, core, stone) { return super.finish(name, core, stone, [13, 46]); }   // (a bridge is seen whole from its bank: no change of stones in the middle of it)
  put(x, y, z, n, l, h, d, a, kind, tone) { super.put(x, y, z, n, l, h, d, a, kind, pale(tone)); }
  loose(x, y, z, s, tone, tilt) { super.loose(x, y, z, s, pale(tone ?? toneOf(this.r)), tilt); }
  // one stone on a face of any slope: p its middle, U along, V up the face, N out of it
  lay(p, U, V, N, l, h, d, kind, tone) { const q = this.patch(p[0], p[2], p[1]); q.S[kind].push([U[0] * l, U[1] * l, U[2] * l, 0, V[0] * h, V[1] * h, V[2] * h, 0, N[0] * d, N[1] * d, N[2] * d, 0, ...p, 1]); q.T[kind].push(tone); }
  squared() { return ROUGH + Math.floor(this.r() * SQUARED); }
  // the ring of long stones round an arch on the side t = side of a bridge; P(s, t) -> [x, z]; arch: from, to, rise
  ring(B, [a, b, h], side, n) {
    const m = (a + b) / 2, w = (b - a) / 2, sg = Math.sign(side), N2 = B.n(0, sg), N = [N2[0], 0, N2[1]], len = B.ring ?? 0.5; let th = 0.03;
    while (th < Math.PI - 0.03) { const c = Math.cos(th), q = Math.sin(th), step = (0.17 + this.r() * 0.07) / Math.hypot(w * q, h * c), t = th + step / 2, C = Math.cos(t), Q = Math.sin(t), nl = Math.hypot(C / w, Q / h), ds = C / w / nl, dy = Q / h / nl, k = len * (0.85 + this.r() * 0.3), [x, z] = B.at(m + C * w + ds * k / 2, side + sg * 0.015), D = B.n(ds, 0), T = B.n(-dy * sg, 0);
      this.lay([x, B.spring + Q * h + dy * k / 2, z], [D[0], dy, D[1]], [T[0], ds * sg, T[1]], N, k * 1.1, step * Math.hypot(w * q, h * c) * 1.08, 0.13 + this.r() * 0.05, this.squared(), grey(this.r, 1.03)); th += step; }
  }
  // the underside of a vault, laid in courses from side to side
  soffit(B, [a, b, h], t0, t1) {
    const m = (a + b) / 2, w = (b - a) / 2, K = 30, J = Math.ceil((t1 - t0) / 1.2), pt = (th, t, out = 0) => { const c = Math.cos(th), q = Math.sin(th), l = Math.hypot(c / w, q / h), [x, z] = B.at(m + c * w + c / w / l * out, t); return [x, B.spring + q * h + q / h / l * out, z]; };
    for (let i = 0; i < K; i++) for (let j = 0; j < J; j++) { const p = Math.PI * i / K, q = Math.PI * (i + 1) / K, u = t0 + (t1 - t0) * j / J, v = t0 + (t1 - t0) * (j + 1) / J; this.quad(pt(p, u), pt(p, v), pt(q, v), pt(q, u), 0.6 + 0.12 * this.r()); }
    for (let th = 0.02; th < Math.PI - 0.02;) { const c = Math.cos(th), q = Math.sin(th), L = Math.hypot(w * q, h * c), ch = 0.15 + this.r() * 0.08, st = ch / L, tm = th + st / 2, C = Math.cos(tm), Q = Math.sin(tm), l = Math.hypot(C / w, Q / h), N2 = B.n(-C / w / l, 0), N = [N2[0], -Q / h / l, N2[1]], A = B.n(0, 1), U = [A[0], 0, A[1]], V = [N[1] * U[2] - N[2] * U[1], N[2] * U[0] - N[0] * U[2], N[0] * U[1] - N[1] * U[0]];
      for (let t = t0; t < t1 - 0.05;) { const k = Math.min(t1 - t, 0.22 + this.r() * 0.3); if (this.r() < 0.93) this.lay(pt(tm, t + k / 2), U, V, N, k * 1.1, ch * 1.08, 0.07 + this.r() * 0.05, this.squared(), grey(this.r, 0.92)); t += k; } th += st; }
  }
  // a paved way: P(s, t) -> [x, y, z]; stones sunk in their bed, worn along the middle
  paving(P, s0, s1, t0, t1) {
    const a = Math.ceil((s1 - s0) / 1.1), b = Math.ceil((t1 - t0) / 1.1), at = (i, j) => P(s0 + (s1 - s0) * i / a, t0 + (t1 - t0) * j / b);
    for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) this.quad(at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), 0.78 + 0.16 * this.r());
    for (let s = s0 + 0.1; s < s1;) { const w = 0.26 + this.r() * 0.16; for (let t = t0; t < t1 - 0.1;) { const l = 0.28 + this.r() * 0.36, p = P(s + w / 2, t + l / 2), q = P(s + w / 2 + 0.3, t + l / 2), k = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), F = [(q[0] - p[0]) / k, (q[1] - p[1]) / k, (q[2] - p[2]) / k], o = P(s + w / 2, t + l / 2 + 0.3), m = Math.hypot(o[0] - p[0], o[2] - p[2]), U = [(o[0] - p[0]) / m, 0, (o[2] - p[2]) / m], N = [U[1] * F[2] - U[2] * F[1], U[2] * F[0] - U[0] * F[2], U[0] * F[1] - U[1] * F[0]], sg = N[1] < 0 ? -1 : 1;
      if (t + l < t1 + 0.1 && this.r() < 0.94) this.lay([p[0], p[1] - 0.012, p[2]], U.map((v) => v * sg), F, N.map((v) => v * sg), l * 1.05, w * 1.05, 0.05 + this.r() * 0.02, this.r() < 0.5 ? this.squared() : Math.floor(this.r() * ROUGH), grey(this.r, 0.9)); t += l; } s += w; }
  }
}
export { grey };
export function build(ctx = {}) { const S = new BridgeWork(3); S.slab([[-2, -0.5], [2, -0.5], [2, 0.5], [-2, 0.5]], 0, () => 1.6, { style: 'small' }); const G = S.finish('sample', ctx.mat, ctx.mat); G.userData.near({ position: { x: 0, y: 1, z: 4 } }); return G; }
