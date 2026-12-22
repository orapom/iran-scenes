// Today's wide streets and Shohada square, cut through the old town in the 20th century: asphalt, kerbs and pavements, the
// two-storey shop fronts along them, lamp posts, the round island with its white tower of curved slabs
// (com-shohada-square-of-kazerun-1, -2, -10). In the 1920s none of it: only the market square of beaten earth.
import { Group, ShapeUtils, Vector2 } from 'three';
import { Bufs, hex } from './geo.js';
import { mats } from './mats.js';
import { STREETS, PLACES, ROUND, LANES, ALLEYS, distTo, inside, front, free, fronts, clearOf } from './layout.js';
import { reserved } from './old-town.js';
import { shop } from './shops.js';
import { car, COLS } from './car.js';
import { tower } from './tower.js';
import { upper, gates } from './bazaar-front.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'kazerun-bazaar/streets', name: { fa: 'خیابان‌ها و میدان شهدا', en: 'Streets and Shohada Square' }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code',
  size: { w: 700, d: 700, h: 12 }, sources: ['places/kazerun-bazaar/NOTES.md#plan'], budget: { tris: 120000 },
};
const WALLS = ['#d9cbb0', '#cbbd9f', '#e2dccd', '#bfae8f', '#d8d3c6'].map(hex), GLASS = [0.05, 0.075, 0.09];
export const posts = [];
const near = (x, z, me, pad) => LANES.some((l) => distTo(l.pts, x, z) < l.w / 2 + pad) || ALLEYS.some((l) => distTo(l.pts, x, z) < l.w / 2 + pad) || STREETS.some((l) => l !== me && distTo(l.pts, x, z) < l.w / 2 + pad) || PLACES.some((p) => p !== me && inside(p.poly, x, z));

export function streets(B, old) {
  const open = [], A = B.of('asphalt'), p = B.of('house'), r = rng(8); posts.length = 0;
  const poly = (P, y, m, col, lamp) => { const v = P.map((q) => new Vector2(q[0], -q[1])), tri = ShapeUtils.triangulateShape(v, []), b = B.of(m), i0 = b.count; for (const q of P) b.v(q[0], y, q[1], 0, 1, 0, q[0], q[1], col, 1, lamp); for (const t of tri) { const [p0, p1, p2] = t.map((k) => v[k]), up = (p1.x - p0.x) * (p2.y - p0.y) - (p1.y - p0.y) * (p2.x - p0.x) > 0; b.i.push(...(up ? t : [...t].reverse()).map((k) => i0 + k)); } };
  for (const q of PLACES) if (q.id !== 'coppersmiths' && (q.both || !old)) poly(q.poly, q.id === 'dyers' ? 0 : -0.05, old ? 'earth' : q.id === 'dyers' ? 'terrazzo' : 'asphalt', [1, 1, 1], old ? 0.12 : q.id === 'dyers' ? 0.4 : 0.95);
  const built = fronts(old);
  const facade = (a, b, seed, me) => {   // one house front with its shop below and windows above
    const f = front(a, b, { lane: 'street', side: 1, i: 0, depth: 4.4, trade: ['grocer', 'clothes', 'shoes', 'cloth', 'spices', 'pots'][seed % 6], seed }), m = [f.x, f.z]; if ([-1, 0.5, 3].some((k) => [-0.5, 0, 0.5].some((u) => reserved(f.x - f.out[0] * k + f.R[0] * f.w * u, f.z - f.out[1] * k + f.R[1] * f.w * u, old)))) return;
    if (![-0.45, 0, 0.45].every((u) => !near(f.x + f.R[0] * f.w * u, f.z + f.R[1] * f.w * u, me, 0.1))) return;
    if (![1, 2.5, 4.3].every((k) => free(m[0] - f.out[0] * k, m[1] - f.out[1] * k, 0.2, old, null) && [-0.4, 0.4].every((u) => free(m[0] + f.R[0] * f.w * u - f.out[0] * k, m[1] + f.R[1] * f.w * u - f.out[1] * k, 0.2, old, null)))) f.depth = 0;
    clearOf([f], built); if (f.depth) built.push(f);
    const o = shop(B, f, 'shed', { sky: 1, old }); if (o) open.push(o);
    if (!old && me.id === 'shohada' && f.x > ROUND.c[0] + 20) { upper(B, f, seed); return; }   // the bazaar's own front
    if (old || !f.depth || (seed * 31) % 100 < 35) return;   // the upper storey
    const P = (u, y, d = 0) => [f.x + f.R[0] * u - f.out[0] * d, y, f.z + f.R[1] * u - f.out[1] * d], c = WALLS[seed % WALLS.length], h = 7.6 + (seed % 5) * 0.18, hw = f.w / 2, y0 = 4.24, w = { col: c, sky: 1, lamp: 0.2 };
    p.quad(P(-hw, y0, -0.25), P(hw, y0, -0.25), P(hw, h, -0.25), P(-hw, h, -0.25), w); p.quad(P(hw, y0, 4.4), P(-hw, y0, 4.4), P(-hw, h, 4.4), P(hw, h, 4.4), w); p.quad(P(-hw, y0, 4.4), P(-hw, y0, -0.25), P(-hw, h, -0.25), P(-hw, h, 4.4), w); p.quad(P(hw, y0, -0.25), P(hw, y0, 4.4), P(hw, h, 4.4), P(hw, h, -0.25), w); p.quad(P(-hw, h, -0.25), P(hw, h, -0.25), P(hw, h, 4.4), P(-hw, h, 4.4), w); p.quad(P(-hw, y0, 0), P(hw, y0, 0), P(hw, y0, -0.25), P(-hw, y0, -0.25), { ...w, sky: 0.5 });
    const lit = (seed * 17) % 10 < 4 ? 0.9 : 0.05, yaw = Math.atan2(f.out[0], f.out[1]); for (const u of f.w > 3.6 ? [-0.25, 0.25] : [0]) { const k = P(u * f.w, 0, -0.26); B.of('paint').box(k[0], 5.4, k[2], 1.15, 1.35, 0.05, { yaw, col: [0.7, 0.7, 0.68], sky: 1, lamp: 0.2 }); B.of('paint').box(k[0], 5.46, k[2], 1.03, 1.23, 0.07, { yaw, col: lit > 0.5 ? [0.35, 0.3, 0.2] : GLASS, sky: 1, lamp: lit }); }
  };
  const edges = (P, me) => { const v = P.map((q) => new Vector2(q[0], -q[1])), Q = ShapeUtils.isClockWise(v) ? P : [...P].reverse(); Q.forEach((a, i) => { const b = Q[(i + 1) % Q.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 3.6)); for (let k = 0; k < n; k++) { const e = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; facade(e(k / n), e((k + 1) / n), 100 + i * 41 + k * 7, me); } }); };
  for (const q of PLACES) if (q.id === 'shohada' || q.id === 'dyers') edges(q.poly, q);
  if (old) return open;
  for (const s of STREETS) {
    const q = s.path, hw = s.w / 2, n = Math.ceil(q.len / 4);
    for (let i = 0; i < n; i++) {
      const a = i * q.len / n, b = (i + 1) * q.len / n, P = (u, t, y) => { const k = q.at(u, t); return [k[0], y, k[1]]; }, lp = (u) => 0.3 + 0.65 * Math.exp(-(((u % 24) - 12) ** 2) / 40);
      for (let j = 0; j < 4; j++) { const t0 = -hw + j * hw / 2, t1 = t0 + hw / 2, y = -0.06; A.quad(P(a, t0, y), P(a, t1, y), P(b, t1, y), P(b, t0, y), { uv: [[t0, a], [t1, a], [t1, b], [t0, b]], lamp: [lp(a), lp(a), lp(b), lp(b)] }); }
      const mid = q.at((a + b) / 2, 0); if (i % 2 === 0 && !near(mid[0], mid[1], s, 2)) B.of('paint').quad(P(a, -0.07, -0.045), P(a, 0.07, -0.045), P(b, 0.07, -0.045), P(b, -0.07, -0.045), { col: [0.6, 0.6, 0.57], lamp: 0.2 });
      for (const e of [-1, 1]) {   // pavement, kerb
        const m = q.at((a + b) / 2, e * (hw - 1.5)); if (near(m[0], m[1], s, 0.6)) continue; const t0 = e * hw, t1 = e * (hw - 3), T = B.of('terrazzo'), k = [P(a, t0, 0.02), P(a, t1, 0.02), P(b, t1, 0.02), P(b, t0, 0.02)], c = [P(a, t1, -0.06), P(b, t1, -0.06), P(b, t1, 0.02), P(a, t1, 0.02)]; if (e > 0) { k.reverse(); } else c.reverse();
        T.quad(...k, { col: [0.95, 0.95, 0.98], lamp: lp(a) + 0.1, uv: e > 0 ? [[t0, b], [t1, b], [t1, a], [t0, a]] : [[t0, a], [t1, a], [t1, b], [t0, b]] }); B.of('paint').quad(...c, { col: i % 2 ? [0.6, 0.45, 0.03] : [0.7, 0.7, 0.68], lamp: 0.2 });
      }
      const u = a % 24; if (u <= 12 && u + q.len / n > 12) for (const e of [i % 2 ? 1 : -1]) { const c = q.at((a + b) / 2, e * (hw - 2.7)), d = q.at((a + b) / 2, e * (hw - 5)); if (!near(c[0], c[1], s, 1)) lampPost(B, c, d); }
    }
    const m = Math.round(q.len / 4.3); for (const e of [-1, 1]) for (let i = 0; i < m; i++) { const a = q.at(i * q.len / m, e * hw), b = q.at((i + 1) * q.len / m, e * hw); e > 0 ? facade(b, a, 300 + i * 13 + s.w, s) : facade(a, b, 700 + i * 17 + s.w, s); }
  }
  island(B); gates(B);
  // cars: some parked along the kerbs, taxis waiting round the island (they stand still)
  let k = 0; for (const s of STREETS) for (let u = 14 + r() * 8; u < s.path.len - 14; u += 9 + r() * 26) for (const e of [-1, 1]) { if (r() < 0.45) continue; const c = s.path.at(u, e * (s.w / 2 - 4.1)), d = s.path.dir(u); if (near(c[0], c[1], s, 4) || Math.hypot(c[0], c[1]) > 330) continue; car(B, c[0], c[1], Math.atan2(d[0] * e, d[1] * e), COLS[k++ % 8]); posts.push([c[0] + d[0], c[1] + d[1], 1], [c[0] - d[0], c[1] - d[1], 1]); }
  for (let i = 0; i < 9; i++) { const a = 0.3 + i * 0.36 + r() * 0.1, R = 21.5 + (i % 2) * 4, x = ROUND.c[0] + Math.cos(a) * R, z = ROUND.c[1] + Math.sin(a) * R; if (!inside(PLACES[2].poly, x, z)) continue; car(B, x, z, -a + Math.PI, COLS[(i * 3 + 1) % 8]); posts.push([x, z, 1.6]); }
  return open;
}
function lampPost(B, c, d) {
  const m = B.of('paint'), col = [0.3, 0.32, 0.33]; m.lathe(c[0], 0, c[1], [[0.12, 0], [0.12, 0.4], [0.07, 0.5], [0.05, 8]], 8, { col }); m.bar([c[0], 7.9, c[1]], [d[0], 8.5, d[1]], 0.06, { col }); B.of('glow').bar([d[0] + (c[0] - d[0]) * 0.3, 8.33, d[1] + (c[1] - d[1]) * 0.3], [d[0], 8.42, d[1]], 0.16, { col: [1, 1, 1] }); posts.push([c[0], c[1], 0.2]);
}
function island(B) {   // the painted kerb, a low stone planter behind it, grass, the tiers under the monument, a floodlight mast
  const [x, z] = ROUND.c, R = ROUND.r * 0.55, k = B.of('paint'), w = B.of('white'), N = 60;
  for (let i = 0; i < N; i++) {
    const a = -i / N * 6.2832, b = -(i + 1) / N * 6.2832, P = (q, r, y) => [x + Math.cos(q) * r, y, z + Math.sin(q) * r], ring = (m, r0, y0, r1, y1, o) => B.of(m).quad(P(a, r0, y0), P(b, r0, y0), P(b, r1, y1), P(a, r1, y1), o), st = { col: [0.86, 0.8, 0.7], lamp: 0.4 };
    ring('paint', R, -0.05, R, 0.4, { col: Math.floor(i / 5) % 4 === 3 ? [0.08, 0.2, 0.42] : [0.72, 0.62, 0.05], lamp: 0.4 }); ring('white', R, 0.4, R - 0.55, 0.4, st); ring('white', R - 0.55, 0.4, R - 0.55, 0.95, st); ring('white', R - 0.55, 0.95, R - 1, 0.95, st);
    ring('leaf', R - 1, 0.9, 4.4, 1.15, { col: [0.13, 0.19, 0.05], lamp: 0.3 });
  }
  const G = [[-157, 88], [-172, 100], [-178, 107], [-176, 113], [-168, 117], [-155, 120], [-140, 120], [-125, 117], [-110, 111], [-101, 104], [-100, 98], [-108, 88], [-127, 76], [-130, 88], [-142, 93], [-153, 89]].map(([e, n]) => [e, -n]), GV = G.map((q) => new Vector2(q[0], -q[1]));   // the garden north of the round (satellite image): lawn, three paved plots, a low kerb
  for (const t of ShapeUtils.triangulateShape(GV, [])) { const [a, b, c] = t.map((i) => G[i]), up = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0, q = up ? [a, b, c] : [a, c, b]; const L = B.of('leaf'), i0 = L.count; for (const k of q) L.v(k[0], 0.34, k[1], 0, 1, 0, k[0], k[1], [0.12, 0.17, 0.05], 1, 0.25); L.i.push(i0, i0 + 1, i0 + 2); }
  for (let i = 0; i < G.length; i++) { const a = G[i], b = G[(i + 1) % G.length]; if ([a, b].some((q) => Math.hypot(q[0] - x, q[1] - z) < R + 1.5)) continue; k.bar([a[0], 0.17, a[1]], [b[0], 0.17, b[1]], 0.4, { col: i % 4 === 3 ? [0.08, 0.2, 0.42] : [0.72, 0.62, 0.05], lamp: 0.3 }); }
  for (const [e, n, a, b] of [[-162, 106, 13, 13], [-143, 111, 12, 8], [-117, 103, 9, 9]]) B.of('paver').quad([e - a / 2, 0.36, -n + b / 2], [e + a / 2, 0.36, -n + b / 2], [e + a / 2, 0.36, -n - b / 2], [e - a / 2, 0.36, -n - b / 2], { col: [1.15, 1.1, 1.02], lamp: 0.3 });
  w.lathe(x, 1.0, z, [[4.4, 0], [4.4, 0.45], [3.6, 0.45], [3.6, 0.85], [3, 0.85], [3, 1.1], [0.01, 1.1]], 40, { col: [0.86, 0.8, 0.7], lamp: 0.5 });
  tower(B, x, z, 2.1);
  const mx = x + R * 0.72, mz = z - R * 0.45; k.lathe(mx, 0.9, mz, [[0.3, 0], [0.24, 1], [0.13, 19]], 12, { col: [0.42, 0.2, 0.07], lamp: 0.3 }); for (let i = 0; i < 8; i++) { const a = i * 0.785, c = [mx + Math.cos(a) * 0.9, mz + Math.sin(a) * 0.9]; k.bar([mx, 19.6, mz], [c[0], 19.7, c[1]], 0.07, { col: [0.1, 0.1, 0.1] }); B.of('glow').box(c[0], 19.35, c[1], 0.45, 0.3, 0.3, { yaw: -a, col: [1, 1, 1], skip: '' }); }
}
export function build(ctx) { const B = new Bufs(); streets(B, false); return B.meshes(mats(ctx), new Group()); }
