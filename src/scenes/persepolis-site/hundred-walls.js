// The mud-brick walls of the Hall of a Hundred Columns, its court, the Army Road's rooms and the Unfinished Gate (part 5), all by one builder from the
// walls' plan (hundred-plan.js). Today: the restored footings, about a metre high, plastered in straw-tempered mud, their tops rounded over
// and worn, the outer faces broken by niches stepped back three times (photographs). As built: the same outline carried up to its height,
// plastered, with its openings. The hall's own walls stand on a stone course 0.55 m high (the report).
import { whole } from './slices.js';
import { Mesh } from 'three';
import { FRAMES, G, HC, KIND, WALLS, halfW, hallGroup, yF, fullTop } from './hundred-plan.js';
import { SB, vn, rnd } from './tachara-geo.js';
import { HALL, ROAD } from './hundred-stone.js';

const STEP = [0.19, 0.38, 0.57], RUN = 0.27;   // a niche's three steps back, each step's width; piers and niches alternate at half the column interval
// the outline of a niched face: how far it lies behind the pier's face at a
export function recess(a, a0, a1) {
  if (a < a0 + 1.3 || a > a1 - 1.3) return 0;
  const p = G, t = (((a - a0 - 1.3) % p) + p) % p, w = p * 0.5; if (a0 + 1.3 + Math.floor((a - a0 - 1.3) / p) * p + w > a1 - 1.3) return 0;
  if (t >= w) return 0; const e = Math.min(t, w - t), k = Math.min(2, Math.floor(e / RUN)); return STEP[k];
}
function breaks(a0, a1, ref) {
  const B = []; for (let q = ref[0] + 1.3; q < ref[1] - 1.3; q += G) for (const x of [0, RUN, 2 * RUN, G / 2 - 2 * RUN, G / 2 - RUN, G / 2]) if (q + x > a0 + 0.02 && q + x < a1 - 0.02) B.push(q + x); return B;
}
// w: { r, ax, n, o, f }; opts: h (over y0), y0 (a number or f(a)), low (today's rounded footing), cut: holes [a, b, bottom, top] in the wall (over y0), back: [a, b, c0, c1] where it is thinner
export function mudWall(b, w, { h = 1.05, y0 = 0, low = true, cut = [], thin = [], seed = 0, st = null, course = 0 } = {}) {
  const [u0, u1, v0, v1] = w.r, al = w.ax === 'u', A0 = al ? u0 : v0, A1 = al ? u1 : v1, C0 = al ? v0 : u0, C1 = al ? v1 : u1, map = al ? (a, y, c) => [a, y, c] : (a, y, c) => [c, y, a], Yo = typeof y0 === 'function' ? y0 : () => y0;
  b.at(map); if (st) st.at(map);
  const holes = [...cut, ...(w.o || []).map(([c, x]) => [c - x / 2, c + x / 2, -0.3, low ? 99 : Math.min(2.5, h - 0.4)])], X = new Set([A0, A1]);
  for (const [a, e] of [...holes, ...thin]) { if (a > A0) X.add(a); if (e < A1) X.add(e); } if (w.n) for (const q of breaks(A0, A1, [A0, A1])) X.add(q);
  const P = [...X].sort((p, q) => p - q).filter((p, i, s) => !i || p - s[i - 1] > 1e-4), wav = (a, c) => 0.09 * (vn(a * 0.35 + seed, c * 0.4, 1) - 0.5) + 0.05 * (vn(a * 1.3, c * 1.1 + seed, 2) - 0.5);
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], e = P[i + 1], m = (a + e) / 2, th = thin.find((q) => m > q[0] && m < q[1]), rc = w.n ? recess(m, A0, A1) : 0; let c0 = th ? th[2] : C0, c1 = th ? th[3] : C1; if (w.n > 0) c1 -= rc; if (w.n < 0) c0 += rc;
    // the solid stretches in height
    let S = [[-0.3, h]]; for (const q of holes) if (m > q[0] && m < q[1]) S = S.flatMap(([p, t]) => [[p, Math.min(t, q[2])], [Math.max(p, q[3]), t]]).filter(([p, t]) => t - p > 0.02);
    if (rc && !low) S = S.flatMap(([p, t]) => (t > h - 0.7 && p < h - 0.7 ? [[p, h - 0.7], [h - 0.7, t]] : [[p, t]]));   // as built the niches end under the wall's head
    const c0n = c0, c1n = c1;
    for (const [p, t] of S) {
      if (rc && !low) { const hd = p >= h - 0.71; c0 = hd && w.n < 0 ? C0 : c0n; c1 = hd && w.n > 0 ? C1 : c1n; }
      const capd = low && t === h, L = e - a, n = low ? Math.max(1, Math.round(L / 0.9)) : 1, T = c1 - c0, side = capd ? t - 0.24 : t, yy = Yo(m), bt = p < 0 ? p : p;
      for (let k = 0; k < n; k++) {
        const x0 = a + L * k / n, x1 = a + L * (k + 1) / n, H = (x, c) => yy + side + (capd ? wav(x, c) : 0), out = capd ? 0.035 : 0;
        const lo = yy + (st && p < 0.1 ? course : bt);
        for (const [c, q] of [[c0, -1], [c1, 1]]) {
          const f = q > 0 ? 1 : 0; b.q([x0, lo, c], [x1, lo, c], [x1, H(x1, c), c], [x0, H(x0, c), c], [0, 0, q], 0.5, 0);
          if (out) { b.q([x0, H(x0, c), c], [x1, H(x1, c), c], [x1, H(x1, c), c + q * out], [x0, H(x0, c), c + q * out], [0, -1, 0], 0.5, 0); } void f;
        }
        // the rounded top, a little wider than the wall
        if (capd) b.grid((s, r) => { const x = x0 + (x1 - x0) * s, c = c0 - out + (T + 2 * out) * r, z = 2 * r - 1; return [x, H(x, r < 0.5 ? c0 : c1) + 0.27 * Math.sqrt(Math.max(0, 1 - Math.abs(z) ** 3)) * (0.9 + 0.35 * vn(x * 0.8 + seed, c, 5)), c]; }, 1, 8, [0, 1, 0], 0.5, 0);
      }
      if (!capd) b.q([a, yy + t, c0], [e, yy + t, c0], [e, yy + t, c1], [a, yy + t, c1], [0, 1, 0], 0.5, 0);
      if (p > 0) b.q([a, yy + p, c0], [e, yy + p, c0], [e, yy + p, c1], [a, yy + p, c1], [0, -1, 0], 0.5, 0);
      for (const [x, q] of [[a, -1], [e, 1]]) { const lo = yy + (st && p < 0.1 ? course : p); if (capd) b.grid((s, r) => { const z = 2 * s - 1, c = c0 + T * s, top = yy + side + wav(x, s < 0.5 ? c0 : c1) + 0.27 * Math.sqrt(Math.max(0, 1 - Math.abs(z) ** 3)) * (0.9 + 0.35 * vn(x * 0.8 + seed, c, 5)); return [x, lo + (top - lo) * r, c]; }, 8, 1, [q, 0, 0], 0.5, 0); else b.q([x, lo, c0], [x, yy + t, c0], [x, yy + t, c1], [x, lo, c1], [q, 0, 0], 0.5, 0); }
      if (st && p < 0.1) { let q = a; const r = rnd(m + 77); while (q < e - 0.01) { const l = Math.min(e - q, 1.1 + r() * 1.3), z = low ? r() * 0.03 : 0; st.box(q + 0.004, q + l - 0.004, yy - 0.3, yy + course - z, c0 - 0.02 - z, c1 + 0.02 + z, { id: r(), fin: low ? 0.35 : 0.05, skip: '-y' }); q += l; } }
    }
  }
  const id = (s, y, d) => [s, y, d]; b.at(id); if (st) st.at(id);
}
const BYID = new Map(FRAMES.map((f) => [f.id, f]));
// the holes the stone frames need in a wall, and where niches make it thinner
export function frameCuts(w, low) {
  const cut = [], thin = [];
  for (const id of w.f || []) {
    const f = BYID.get(id), W = halfW(f.k), a = f.c - W, e = f.c + W, top = fullTop(f.k), K = KIND[f.k];
    if (!f.nd) { cut.push([a, e, f.k === 'W' ? K.base : -0.3, low ? 99 : top]); if (f.k === 'W' && !low) cut.push(); continue; }
    // a niche: the wall behind it whole; its front part cut away for the frame
    const inner = w.ax === 'u' ? (f.nd > 0 ? [w.r[2], HC.h * -1 - K.nD] : [HC.h + K.nD, w.r[3]]) : (f.nd > 0 ? [w.r[0], -HC.h - K.nD] : [HC.h + K.nD, w.r[1]]);
    thin.push([a, e, ...inner, top]);
  }
  return { cut, thin };
}
export const hundredWalls = whole(function* hundredWalls(era = 'today') {
  const { site, g } = hallGroup('hundred-walls'); if (era === 'complete') return site;
  const h = new SB(), c = new SB(), st = new SB();
  for (const [i, w] of WALLS.entries()) { if (i % 4 === 3) yield;
    const hall = w.g === 'hall', { cut, thin } = frameCuts(w, true);
    mudWall(w.g === 'court' ? c : h, w, { h: hall ? 1.32 : w.g === 'low' ? 1.0 : w.g === 'wing' ? 1.25 : 1.12, y0: yF, cut, thin, seed: i * 3.7, st: hall ? st : null, course: 0.5 });
    // under and before the niches the wall's own stone course runs on, a ledge at the niche's foot
    for (const q of thin) { const p = w.ax === 'u' ? (q[2] > 0 ? [HC.h, q[2]] : [q[3], -HC.h]) : (q[2] > 0 ? [HC.h, q[2]] : [q[3], -HC.h]); const B = [q[0], q[1], yF - 0.3, yF + KIND.W.base, Math.min(...p), Math.max(...p)]; w.ax === 'u' ? st.box(...B, { id: q[0] % 1, fin: 0.4, skip: '-y' }) : st.box(B[4], B[5], B[2], B[3], B[0], B[1], { id: q[0] % 1, fin: 0.4, skip: '-y' }); }
  }
  const T = (b, m, L, n) => { const o = new Mesh(b.build(), m); o.name = n; L.casts(o); L.hook(o); g.add(o); };
  yield; T(h, HALL.ground('mud'), HALL, 'hundred-footings'); yield; T(c, ROAD.ground('mud'), ROAD, 'hundred-court-footings'); T(st, HALL.stone({ seed: 2.2 }), HALL, 'hundred-course');
  site.userData.tris = h.tris + c.tris + st.tris; return site;
});
export const meta = {
  id: 'persepolis-site/hundred-walls', name: { fa: 'پی دیوارهای تالار صدستون', en: 'The footings of the Hall of a Hundred Columns' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 90, d: 194, h: 1.6 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-5-the-hall-of-a-hundred-columns'], budget: { tris: 120000 },
};
export function build(ctx = {}) { return hundredWalls(ctx.era); }
