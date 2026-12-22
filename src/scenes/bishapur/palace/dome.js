// The hall's dome, complete state only: over the square of 22.9 m, four squinches (half cones from the corners) turn it
// into an octagon, and a tall dome rises to 23 m over the floor. The excavators' reading, doubted by some because the
// walls look slight and allowed by a study of the piers' thickness (NOTES.md#palace); no dome stone survives, so its
// face is left plain plaster.
import { Group } from 'three';
import { SQ, TOP } from './plan.js';
import { buffer, wholeColour } from './masonry.js';

export const meta = {
  id: 'bishapur/palace-dome', name: { fa: 'گنبد تالار (بازسازی)', en: 'The hall\'s dome (reconstruction)' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 25.4, d: 25.4, h: 15 },
  sources: ['places/bishapur/NOTES.md#palace (published height 23 m; dome proposal and its critics)', 'b003', 'b086'],
  budget: { tris: 16000 },
};

export function build(ctx = {}) {
  const B = buffer(), R = SQ.x, Y0 = 7.9, YS = 12.1, YD = 12.6, N = 64, G = new Group(); G.name = 'palace-dome';
  const col = (d) => (p, n) => wholeColour([p[0], Math.max(p[1], 1), p[2]], n, d, 'wall');
  const a = 4.75;   // the octagon's half side: the squinch's chord runs from (R, a) to (a, R)
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const A = [sx * R, Y0, sz * SQ.z], on = (t) => { const s = (1 + t) / 2; return [sx * (R + (a - R) * s), Y0 + (YS - Y0 - 0.25) * Math.sqrt(Math.max(0, 1 - t * t)), sz * (a + (SQ.z - a) * s)]; };
    const nn = [-sx * 0.6, -0.5, -sz * 0.6], K = 20;
    for (let i = 0; i < K; i++) {
      const t0 = i / K * 2 - 1, t1 = (i + 1) / K * 2 - 1, p = on(t0), q = on(t1), M = 5;
      for (let m = 0; m < M; m++) { const e = (o, f) => [A[0] + (o[0] - A[0]) * f, A[1] + (o[1] - A[1]) * f, A[2] + (o[2] - A[2]) * f]; B.quad(e(p, m / M), e(q, m / M), e(q, (m + 1) / M), e(p, (m + 1) / M), nn, (v, n) => col(0.3 + 0.24 * Math.min(1, Math.hypot(v[0] - A[0], v[2] - A[2]) / 5))(v, n)); }
      // the octagon's face over the squinch
      B.quad(p, q, [q[0], YD, q[2]], [p[0], YD, p[2]], [-sx * 0.7, 0, -sz * 0.7], col(0.6));
    }
  }
  // octagon to circle, then the shell inside and out
  const oct = (th) => { const c = Math.cos(th), s = Math.sin(th), A1 = Math.max(Math.abs(c) / R, Math.abs(s) / SQ.z), A2 = (Math.abs(c) + Math.abs(s)) / (R + a); return 1 / Math.max(A1, A2); };
  const RD = R - 0.35, prof = [];   // [radius, y] up the inside
  for (let i = 0; i <= 22; i++) { const t = i / 22 * Math.PI / 2; prof.push([RD * Math.cos(t), YD + 0.7 + (TOP.crown - YD - 0.7) * Math.pow(Math.sin(t), 0.94)]); }
  // the angles: even steps, and the octagon's own corners
  const cA = Math.atan2(a, R), ang = [...Array(N).keys()].map((k) => k / N * 2 * Math.PI); for (let q = 0; q < 4; q++) ang.push(q * Math.PI / 2 + cA, (q + 1) * Math.PI / 2 - cA, q * Math.PI / 2 + Math.PI / 4); ang.sort((p, q) => p - q); ang.push(2 * Math.PI);
  const sqr = (t) => 1.006 / Math.max(Math.abs(Math.cos(t)) / R, Math.abs(Math.sin(t)) / SQ.z);
  for (let k = 0; k < ang.length - 1; k++) {
    const t0 = ang[k], t1 = ang[k + 1]; if (t1 - t0 < 1e-5) continue; const at = (r, y, t) => [r * Math.cos(t), y, r * Math.sin(t)], cn = [-Math.cos((t0 + t1) / 2), -0.2, -Math.sin((t0 + t1) / 2)];
    B.quad(at(oct(t0) * 1.004, YD - 0.06, t0), at(oct(t1) * 1.004, YD - 0.06, t1), at(RD, YD + 0.7, t1), at(RD, YD + 0.7, t0), cn, col(0.56));
    // the roof over the squinches, from the drum out to the walls
    { const p = Math.min(RD + 0.9, sqr(t0)), q = Math.min(RD + 0.9, sqr(t1)); if (sqr(t0) > p + 0.01 || sqr(t1) > q + 0.01) { const f = (v) => wholeColour(v, [0, 1, 0], 1, 'top'); B.quad(at(p, TOP.hall, t0), at(q, TOP.hall, t1), at(Math.max(q, sqr(t1)), TOP.hall, t1), at(Math.max(p, sqr(t0)), TOP.hall, t0), [0, 1, 0], f); } }
    for (let i = 0; i < prof.length - 1; i++) {
      const [r0, y0] = prof[i], [r1, y1] = prof[i + 1], ny = (r) => Math.sqrt(Math.max(0, 1 - (r / RD) ** 2)), nr = (r, t, s) => { const y = ny(r) * 1.05, q = r / RD, l = Math.hypot(q, y); return [s * q / l * Math.cos(t), s * y / l, s * q / l * Math.sin(t)]; };
      B.quad(at(r0, y0, t0), at(r0, y0, t1), at(r1, y1, t1), at(r1, y1, t0), nr((r0 + r1) / 2, (t0 + t1) / 2, -1), col(0.56 + 0.1 * i / prof.length), [nr(r0, t0, -1), nr(r0, t1, -1), nr(r1, t1, -1), nr(r1, t0, -1)]);
      const o = (r) => r * (1 + 1.0 / RD), u = (y, i2) => y + 0.9 * i2 / prof.length;
      B.quad(at(o(r0), u(y0, i), t0), at(o(r0), u(y0, i), t1), at(o(r1), u(y1, i + 1), t1), at(o(r1), u(y1, i + 1), t0), nr((r0 + r1) / 2, (t0 + t1) / 2, 1), col(1), [nr(r0, t0, 1), nr(r0, t1, 1), nr(r1, t1, 1), nr(r1, t0, 1)]);
    }
    // the low drum outside, standing on the roof
    const rO = RD + 1.0; B.quad(at(rO, TOP.hall - 0.1, t0), at(rO, TOP.hall - 0.1, t1), at(rO, YD + 0.75, t1), at(rO, YD + 0.75, t0), [-cn[0], 0, -cn[2]], col(1));
  }
  G.add(B.mesh(ctx.plaster, 'palace-dome-shell'));
  return G;
}
