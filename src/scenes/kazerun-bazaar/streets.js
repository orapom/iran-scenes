// Today's wide streets and Shohada square, cut through the old town in the 20th century: asphalt, kerbs and pavements, the
// two-storey shop fronts along them, lamp posts, cars; the garden in the middle is garden.js, what stands before the
// bazaar's front square-street.js. In the 1920s none of it: only the market square of beaten earth.
import { Group, ShapeUtils, Vector2 } from 'three';
import { Bufs, hex } from './geo.js';
import { mats } from './mats.js';
import { STREETS, PLACES, ROUND, LANES, ALLEYS, distTo, inside, front, free, fronts, clearOf } from './layout.js';
import { reserved } from './old-town.js';
import { shop } from './shops.js';
import { COLS } from './car.js';
import { park } from './fleet.js';
import { garden, gardenPosts } from './garden.js';
import { squareStreet, streetPosts } from './square-street.js';
import { atWest } from './west-corner.js';
import { upper, gates } from './bazaar-front.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'kazerun-bazaar/streets', name: { fa: 'خیابان‌ها و میدان شهدا', en: 'Streets and Shohada Square' }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code',
  size: { w: 700, d: 700, h: 12 }, sources: ['places/kazerun-bazaar/NOTES.md#plan'], budget: { tris: 120000 },
};
const WALLS = ['#d9cbb0', '#cbbd9f', '#e2dccd', '#bfae8f', '#d8d3c6'].map(hex), GLASS = [0.05, 0.075, 0.09];
export const posts = [];
const near = (x, z, me, pad) => LANES.some((l) => distTo(l.pts, x, z) < l.w / 2 + pad) || ALLEYS.some((l) => distTo(l.pts, x, z) < l.w / 2 + pad) || STREETS.some((l) => l !== me && distTo(l.pts, x, z) < l.w / 2 + pad) || PLACES.some((p) => p !== me && inside(p.poly, x, z));

export function* streets(B, old) {
  const open = [], A = B.of('asphalt'), p = B.of('house'), r = rng(8); posts.length = 0;
  const poly = (P, y, m, col, lamp) => { const v = P.map((q) => new Vector2(q[0], -q[1])), tri = ShapeUtils.triangulateShape(v, []), b = B.of(m), i0 = b.count; for (const q of P) b.v(q[0], y, q[1], 0, 1, 0, q[0], q[1], col, 1, lamp); for (const t of tri) { const [p0, p1, p2] = t.map((k) => v[k]), up = (p1.x - p0.x) * (p2.y - p0.y) - (p1.y - p0.y) * (p2.x - p0.x) > 0; b.i.push(...(up ? t : [...t].reverse()).map((k) => i0 + k)); } };
  for (const q of PLACES) if (q.id !== 'coppersmiths' && q.id !== 'crossing' && (q.both || !old)) poly(q.poly, q.id === 'dyers' ? 0 : -0.05, old ? 'earth' : q.id === 'dyers' ? 'terrazzo' : 'asphalt', [1, 1, 1], old ? 0.12 : q.id === 'dyers' ? 0.4 : 0.95);
  const built = fronts(old);
  const facade = (a, b, seed, me) => {   // one house front with its shop below and windows above
    const f = front(a, b, { lane: 'street', side: 1, i: 0, depth: 4.4, trade: ['grocer', 'clothes', 'shoes', 'cloth', 'spices', 'pots'][seed % 6], seed }), m = [f.x, f.z]; if ([-1, 0.5, 3].some((k) => [-0.5, 0, 0.5].some((u) => reserved(f.x - f.out[0] * k + f.R[0] * f.w * u, f.z - f.out[1] * k + f.R[1] * f.w * u, old)))) return;
    if (![-0.45, 0, 0.45].every((u) => !near(f.x + f.R[0] * f.w * u, f.z + f.R[1] * f.w * u, me, 0.1))) return;
    if (![1, 2.5, 4.3].every((k) => free(m[0] - f.out[0] * k, m[1] - f.out[1] * k, 0.2, old, null) && [-0.4, 0.4].every((u) => free(m[0] + f.R[0] * f.w * u - f.out[0] * k, m[1] + f.R[1] * f.w * u - f.out[1] * k, 0.2, old, null)))) f.depth = 0;
    if (!old && (Math.hypot(f.x + 55, f.z + 180) < 17 || Math.hypot(f.x + 74, f.z + 166) < 8)) return;   // the building site before the glass block (north-street.js)
    f.cream = !old && me.id === 'shohada' && f.x > ROUND.c[0] + 20 && f.z > -108; clearOf([f], built); if (f.depth) built.push(f);
    const o = shop(B, f, 'shed', { sky: 1, old }); if (o) open.push(o);
    if (f.cream) { upper(B, f, seed); return; }   // the bazaar's own front
    if (old || !f.depth || (seed * 31) % 100 < 35 || atWest(f.x, f.z)) return;
      // the upper storey
    const P = (u, y, d = 0) => [f.x + f.R[0] * u - f.out[0] * d, y, f.z + f.R[1] * u - f.out[1] * d], c = WALLS[seed % WALLS.length], h = 7.6 + (seed % 5) * 0.18, hw = f.w / 2, y0 = 4.24, w = { col: c, sky: 1, lamp: 0.2 };
    p.quad(P(-hw, y0, -0.25), P(hw, y0, -0.25), P(hw, h, -0.25), P(-hw, h, -0.25), w); p.quad(P(hw, y0, 4.4), P(-hw, y0, 4.4), P(-hw, h, 4.4), P(hw, h, 4.4), w); p.quad(P(-hw, y0, 4.4), P(-hw, y0, -0.25), P(-hw, h, -0.25), P(-hw, h, 4.4), w); p.quad(P(hw, y0, -0.25), P(hw, y0, 4.4), P(hw, h, 4.4), P(hw, h, -0.25), w); p.quad(P(-hw, h, -0.25), P(hw, h, -0.25), P(hw, h, 4.4), P(-hw, h, 4.4), w); p.quad(P(-hw, y0, 0), P(hw, y0, 0), P(hw, y0, -0.25), P(-hw, y0, -0.25), { ...w, sky: 0.5 });
    const lit = (seed * 17) % 10 < 4 ? 0.9 : 0.05, yaw = Math.atan2(f.out[0], f.out[1]); for (const u of f.w > 3.6 ? [-0.25, 0.25] : [0]) { const k = P(u * f.w, 0, -0.26); B.of('paint').box(k[0], 5.4, k[2], 1.15, 1.35, 0.05, { yaw, col: [0.7, 0.7, 0.68], sky: 1, lamp: 0.2 }); B.of('paint').box(k[0], 5.46, k[2], 1.03, 1.23, 0.07, { yaw, col: lit > 0.5 ? [0.35, 0.3, 0.2] : GLASS, sky: 1, lamp: lit }); }
  };
  const edges = (P, me) => { const v = P.map((q) => new Vector2(q[0], -q[1])), Q = ShapeUtils.isClockWise(v) ? P : [...P].reverse(); Q.forEach((a, i) => { const b = Q[(i + 1) % Q.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 3.6)); for (let k = 0; k < n; k++) { const e = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; facade(e(k / n), e((k + 1) / n), 100 + i * 41 + k * 7, me); } }); };
  for (const q of PLACES) if (q.id === 'shohada' || q.id === 'dyers') { edges(q.poly, q); yield; }
  if (old) return open;
  for (const s of STREETS) {
    const q = s.path, hw = s.w / 2, n = Math.ceil(q.len / 4);
    for (let i = 0; i < n; i++) {
      const a = i * q.len / n, b = (i + 1) * q.len / n, P = (u, t, y) => { const k = q.at(u, t); return [k[0], y, k[1]]; }, lp = (u) => 0.3 + 0.65 * Math.exp(-(((u % 24) - 12) ** 2) / 40);
      for (let j = 0; j < 4; j++) { const t0 = -hw + j * hw / 2, t1 = t0 + hw / 2, y = -0.06; A.quad(P(a, t0, y), P(a, t1, y), P(b, t1, y), P(b, t0, y), { uv: [[t0, a], [t1, a], [t1, b], [t0, b]], lamp: [lp(a), lp(a), lp(b), lp(b)] }); }
      const mid = q.at((a + b) / 2, 0); if (i % 2 === 0 && !near(mid[0], mid[1], s, 2) && !(s.bed && distTo(s.bed, mid[0], mid[1]) < 6)) B.of('paint').quad(P(a, -0.07, -0.045), P(a, 0.07, -0.045), P(b, 0.07, -0.045), P(b, -0.07, -0.045), { col: [0.6, 0.6, 0.57], lamp: 0.2 });
      for (const e of [-1, 1]) {   // pavement, kerb
        const m = q.at((a + b) / 2, e * (hw - 1.5)); if (near(m[0], m[1], s, 0.6)) continue; const t0 = e * hw, t1 = e * (hw - 3), T = B.of('terrazzo'), k = [P(a, t0, 0.02), P(a, t1, 0.02), P(b, t1, 0.02), P(b, t0, 0.02)], c = [P(a, t1, -0.06), P(b, t1, -0.06), P(b, t1, 0.02), P(a, t1, 0.02)]; if (e > 0) { k.reverse(); } else c.reverse();
        T.quad(...k, { col: [0.95, 0.95, 0.98], lamp: lp(a) + 0.1, uv: e > 0 ? [[t0, b], [t1, b], [t1, a], [t0, a]] : [[t0, a], [t1, a], [t1, b], [t0, b]] }); B.of('paint').quad(...c, { col: i % 2 ? [0.6, 0.45, 0.03] : [0.7, 0.7, 0.68], lamp: 0.2 });
      }
      const u = a % 24; if (u <= 12 && u + q.len / n > 12) for (const e of [i % 2 ? 1 : -1]) { const c = q.at((a + b) / 2, e * (hw - 2.7)), d = q.at((a + b) / 2, e * (hw - 5)); if (!near(c[0], c[1], s, 1)) lampPost(B, c, d); }
    }
    if (s.bed) bed(B, s.bed);
    const m = Math.round(q.len / 4.3); for (const e of [-1, 1]) for (let i = 0; i < m; i++) { const a = q.at(i * q.len / m, e * hw), b = q.at((i + 1) * q.len / m, e * hw); e > 0 ? facade(b, a, 300 + i * 13 + s.w, s) : facade(a, b, 700 + i * 17 + s.w, s); if (i % 4 === 3) yield; }
    yield;
  }
  garden(B); yield; squareStreet(B); gates(B); posts.push(...gardenPosts, ...streetPosts);
  // cars: some parked along the kerbs, those that drive are in traffic.js
  let k = 0; for (const s of STREETS) for (let u = 14 + r() * 8; u < s.path.len - 14; u += 9 + r() * 26) for (const e of [-1, 1]) { if (r() < 0.45) continue; const c = s.path.at(u, e * (s.w / 2 - 4.1)), d = s.path.dir(u); if (near(c[0], c[1], s, 4) || Math.hypot(c[0], c[1]) > 330) continue; park(c[0], c[1], Math.atan2(d[0] * e, d[1] * e), COLS[k++ % 8]); }
  // what drives round the island and through the square: traffic.js
  return open;
}
// the planted strip between the two roadways of Hazrati Street (satellite image: line and breadth; plants and trees placed by eye)
const BED = 3.6; export const BED_TREES = [];
{ const s = STREETS.find((q) => q.bed), r = rng(31); for (let i = 1; i < s.bed.length; i++) { const [a, b] = [s.bed[i - 1], s.bed[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let u = 3; u < l - 1; u += 4.4) { const t = u / l, o = (r() - 0.5) * 3; BED_TREES.push([a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / l * o, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / l * o, 'broad', 0.6 + r() * 0.4]); } } BED_TREES.push([172.5, 223.5, 'broad', 0.8], [167.5, 229.5, 'broad', 0.7], [177, 220, 'broad', 0.55]); }   // the last three: before the hall's south-western end
function bed(B, pts) {
  const n = pts.length, D = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), at = (i, t, y) => [pts[i][0] + D[i][0] * t, y, pts[i][1] + D[i][1] * t], both = (m, q, o) => { B.of(m).quad(...q, o); };
  const W = (i) => (i === 0 || i === n - 1 ? 0.8 : BED);
  for (let i = 0; i < n - 1; i++) { const j = i + 1, a = W(i), b = W(j), uv = (q) => q.map((p) => [p[0], p[2]]), g = [at(i, a, 0.16), at(j, b, 0.16), at(j, -b, 0.16), at(i, -a, 0.16)]; both('lawn', g, { col: [0.95, 0.86, 0.7], lamp: 0.3, uv: uv(g) });
    for (const e of [-1, 1]) { const k = [at(i, e * a, -0.06), at(j, e * b, -0.06), at(j, e * b, 0.2), at(i, e * a, 0.2)], t = [at(i, e * a, 0.2), at(j, e * b, 0.2), at(j, e * (b - 0.25), 0.2), at(i, e * (a - 0.25), 0.2)]; if (e < 0) { k.reverse(); t.reverse(); } both('paint', k, { col: i % 2 ? [0.6, 0.45, 0.03] : [0.7, 0.7, 0.68], lamp: 0.3 }); both('white', t, { col: [0.7, 0.68, 0.63], lamp: 0.3 }); } }
}
function lampPost(B, c, d) {
  const m = B.of('paint'), col = [0.3, 0.32, 0.33]; m.lathe(c[0], 0, c[1], [[0.12, 0], [0.12, 0.4], [0.07, 0.5], [0.05, 8]], 8, { col }); m.bar([c[0], 7.9, c[1]], [d[0], 8.5, d[1]], 0.06, { col }); B.of('glow').bar([d[0] + (c[0] - d[0]) * 0.3, 8.33, d[1] + (c[1] - d[1]) * 0.3], [d[0], 8.42, d[1]], 0.16, { col: [1, 1, 1] }); posts.push([c[0], c[1], 0.2]);
}
export function build(ctx) { const B = new Bufs(); for (const _ of streets(B, false)); return B.meshes(mats(ctx), new Group()); }
