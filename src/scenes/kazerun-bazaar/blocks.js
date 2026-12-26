// The town round the lanes: walls and doors along the open alleys, and flat-roofed courtyard houses filling the blocks behind
// the shops, laid along the lanes' own direction. The blocks' outlines are the real ones, the houses in them are not
// surveyed (NOTES.md#plan). Tiles of 90 m, so what is behind the camera is not drawn.
import { Group } from 'three';
import { Bufs, hex } from './geo.js';
import { mats } from './mats.js';
import { ALLEYS, LANES, STREETS, PLACES, distTo, inside, free } from './layout.js';
import { reserved } from './old-town.js';
import { houseWall } from './house-wall.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'kazerun-bazaar/houses', name: { fa: 'خانه‌های پیرامون', en: 'Houses round the bazaar' }, kind: 'building', place: 'kazerun-bazaar', made: 'code',
  size: { w: 640, d: 640, h: 9 }, sources: ['places/kazerun-bazaar/NOTES.md#plan'], budget: { tris: 160000 },
};
const TH = Math.atan2(162.5, 190), CO = Math.cos(TH), SI = Math.sin(TH);   // the grid's turn: along Bazar-e Now
const TODAY = ['#eae0cb', '#ddd0b6', '#f0ebe0', '#d9cfba', '#d6c5a8', '#e6e2d8'].map(hex), OLD = ['#dcc9a6', '#d2bb94', '#e2d5b8', '#cbb28b'].map(hex);
const DOOR = [[0.05, 0.12, 0.16], [0.16, 0.05, 0.04], [0.1, 0.1, 0.1], [0.2, 0.2, 0.19], [0.03, 0.1, 0.06]];
export const trees = [];   // [x, z, kind, scale]: courts and alleys give the trees their places

export function houses(M, old) { const it = housesSteps(M, old); for (;;) { const r = it.next(); if (r.done) return r.value; } }
export function* housesSteps(M, old) {   // the same with a stop after each row of blocks, each alley and each tile (a build in steps: the page goes on meanwhile)
  const group = new Group(), tiles = {}, r = rng(old ? 5 : 6), LIM = 330; group.name = 'houses'; trees.length = 0;
  const B = (x, z) => (tiles[`${Math.floor(x / 90)},${Math.floor(z / 90)}`] ||= new Bufs());
  const world = (a, b) => [a * CO + b * SI, -a * SI + b * CO];
  // what stands near one 28 m square, so that each point is tried against little
  let near = null; const DIAG = 21, reach = (pts, x, z, d) => distTo(pts, x, z) < d + DIAG;
  const gather = (x, z) => ({ lanes: LANES.filter((l) => reach(l.pts, x, z, l.w / 2 + 4.75)), alleys: ALLEYS.filter((l) => reach(l.pts, x, z, l.w / 2 + 0.3)), streets: old ? [] : STREETS.filter((l) => reach(l.pts, x, z, l.w / 2 + 4.7)), places: PLACES.filter((p) => (p.both || !old) && (inside(p.poly, x, z) || p.poly.some((a, i) => reach([a, p.poly[(i + 1) % p.poly.length]], x, z, 4.7)))) });
  const ok = (x, z) => { if (reserved(x, z, old)) return false; for (const l of near.lanes) if (distTo(l.pts, x, z) < l.w / 2 + 4.75) return false; for (const l of near.alleys) if (distTo(l.pts, x, z) < l.w / 2 + 0.3) return false; for (const l of near.streets) if (distTo(l.pts, x, z) < l.w / 2 + 4.7) return false;
    for (const p of near.places) { if (inside(p.poly, x, z)) return false; if (!['parking', 'hosseiniyeh-square', 'abuzar-parking'].includes(p.id) && p.edges.some((e) => distTo(e, x, z) < 4.7)) return false; } return true; };
  for (const p of PLACES) p.edges = p.poly.map((a, i) => [a, p.poly[(i + 1) % p.poly.length]]);
  const cell = (a, b, w, d) => {
    const st = 1.6, na = Math.max(1, Math.ceil(w / st)), nb = Math.max(1, Math.ceil(d / st)); let n = 0, N = 0;
    for (let i = 0; i <= na; i++) for (let j = 0; j <= nb; j++) { const [x, z] = world(a - w / 2 + w * i / na, b - d / 2 + d * j / nb); N++; if (ok(x, z)) n++; }
    if (n === N) { house(a, b, w, d); return; } if (n === 0) return; if (Math.max(w, d) < 2.4) return;
    if (w >= d) { const k = w > 10 ? 0.42 + r() * 0.16 : 0.5; cell(a - w / 2 + w * k / 2, b, w * k, d); cell(a + w / 2 - w * (1 - k) / 2, b, w * (1 - k), d); } else { const k = d > 10 ? 0.42 + r() * 0.16 : 0.5; cell(a, b - d / 2 + d * k / 2, w, d * k); cell(a, b + d / 2 - d * (1 - k) / 2, w, d * (1 - k)); }
  };
  const block = (b, x, z, w, d, h, col, para = 0.45) => {   // walls, roof, parapet
    const P = (u, y, v) => { return [x + u * CO + v * SI, y, z - u * SI + v * CO]; }, W = w / 2, D = d / 2, o = { col }, y = h - para, k = b.of('house');
    for (const [a, c, e, f] of [[-W, D, W, D], [W, -D, -W, -D], [W, D, W, -D], [-W, -D, -W, D]]) { k.quad(P(a, 0, c), P(e, 0, f), P(e, h, f), P(a, h, c), { ...o, sky: [0.6, 0.6, 1, 1] }); k.quad(P(e * 0.96, y, f * 0.96), P(a * 0.96, y, c * 0.96), P(a, h, c), P(e, h, f), o);
      if (old || h < 3) continue; const A = P(a, 0, c), Z = P(e, 0, f), L = Math.hypot(Z[0] - A[0], Z[2] - A[2]), m = [(A[0] + Z[0]) / 2 - (Z[2] - A[2]) / L * 1.2, (A[2] + Z[2]) / 2 + (Z[0] - A[0]) / L * 1.2]; if (L < 2) continue;   // a wall that looks on an open square, or an upper floor that rises over its neighbours
      const low = PLACES.some((p) => ['parking', 'hosseiniyeh-square', 'abuzar-parking'].includes(p.id) && [0, 1.6, 3.4].some((k) => inside(p.poly, m[0] + (m[0] - (A[0] + Z[0]) / 2) / 1.2 * k, m[1] + (m[1] - (A[2] + Z[2]) / 2) / 1.2 * k))); if (low || h > 6) houseWall(b, [A[0], A[2]], [Z[0], Z[2]], h, Math.abs(Math.round(m[0] * 7 + m[1] * 13)) % 997 + 1, { low, col }); }
    k.quad(P(-W, y, D), P(W, y, D), P(W, y, -D), P(-W, y, -D), { col: col.map((c, i) => c * [0.97, 0.95, 0.92][i]) });
  };
  function house(a, b, w, d) {
    if (w > 15 || d > 15) { if (w >= d) { const k = 0.4 + r() * 0.2; house(a - w / 2 + w * k / 2, b, w * k, d); house(a + w / 2 - w * (1 - k) / 2, b, w * (1 - k), d); } else { const k = 0.4 + r() * 0.2; house(a, b - d / 2 + d * k / 2, w, d * k); house(a, b + d / 2 - d * (1 - k) / 2, w, d * (1 - k)); } return; }
    const [x, z] = world(a, b), t = B(x, z), C = old ? OLD : TODAY, tone = 0.88 + r() * 0.16, col = C[Math.floor(r() * C.length)].map((c) => c * tone), h = (old ? 3.6 : 3.9) + Math.floor(r() * 1.7) * 3 * (Math.min(w, d) > 5 ? 1 : 0) + r() * 0.6;
    if (Math.min(w, d) > 8.5 && r() < 0.72) {   // rooms round a court, one or two trees in it
      const e = Math.min(w, d) * 0.29, at = (u, v) => world(a + u, b + v), h2 = 3.5 + r() * 0.5; let q = at(0, -d / 2 + e / 2); block(t, ...q, w, e, h, col); q = at(0, d / 2 - e * 0.35); block(t, ...q, w, e * 0.7, h2, col); q = at(-w / 2 + e * 0.35, e * 0.15); block(t, ...q, e * 0.7, d - e * 1.7, h2, col); if (r() < 0.6) { q = at(w / 2 - e * 0.35, e * 0.15); block(t, ...q, e * 0.7, d - e * 1.7, 2.7, col, 0.1); } else { q = at(w / 2 - 0.15, e * 0.15); block(t, ...q, 0.3, d - e * 1.7, 2.7, col, 0.01); }
      if (r() < 0.6) { const p = at((r() - 0.5) * w * 0.2, (r() - 0.3) * d * 0.2); trees.push([p[0], p[1], r() < (old ? 0.6 : 0.35) ? 'palm' : 'orange', 0.8 + r() * 0.5]); }
    } else {
      block(t, x, z, w, d, h, col);
      if (!old && Math.min(w, d) > 4) { const p = world(a + (r() - 0.5) * w * 0.5, b + (r() - 0.5) * d * 0.5), k = r(); if (k < 0.3) t.of('paint').box(p[0], h - 0.4, p[1], 0.95, 0.95, 0.9, { yaw: TH, col: [0.45, 0.5, 0.5] }); else if (k < 0.55) { t.of('paint').lathe(p[0], h - 0.1, p[1], [[0.55, 0], [0.6, 0.1], [0.6, 1.2], [0.3, 1.4], [0.01, 1.42]], 10, { col: k < 0.42 ? [0.75, 0.76, 0.76] : [0.06, 0.16, 0.35] }); } else if (k < 0.68) block(t, ...p, 2.6, 2.6, h + 2.2, col, 0.1); }
    }
  }
  for (let a = -LIM - 100; a < LIM + 100; a += 28) for (let b = -LIM - 100; b < LIM + 100; b += 28) { const [x, z] = world(a + 14, b + 14); if (Math.hypot(x - 20, z + 60) < LIM + 20) { near = gather(x, z); cell(a + 14, b + 14, 28, 28); yield; } }
  // the alleys: a wall each side with doors, stone and plaster below, a paved or earthen strip between
  for (const l of ALLEYS) {
    const q = l.path, n = Math.round(q.len / 3), hw = l.w / 2, L = q.len; yield;
    for (let i = 0; i < n; i++) {
      const s0 = i * L / n, s1 = (i + 1) * L / n, m = q.at((s0 + s1) / 2, 0), b = B(m[0], m[1]), F = b.of(old ? 'earth' : 'asphalt'), P = (s, t, y) => { const k = q.at(s, t); return [k[0], y, k[1]]; };
      F.quad(P(s0, -hw, -0.02), P(s0, hw, -0.02), P(s1, hw, -0.02), P(s1, -hw, -0.02), { uv: [[0, s0], [l.w, s0], [l.w, s1], [0, s1]], sky: 0.85, lamp: 0.3 });
      for (const e of [-1, 1]) {
        const H = 2.9 + ((i * 7 + (e > 0 ? 3 : 0)) % 5) * 0.28, bad = s0 < (l.bare || 0) || [0.1, 0.5, 0.9].some((k) => { const c = q.at(s0 + (s1 - s0) * k, e * (hw + 0.2)), far = q.at(s0 + (s1 - s0) * k, e * (hw + 1.6)); return reserved(far[0], far[1], old) || LANES.some((o) => distTo(o.pts, c[0], c[1]) < o.w / 2 + 0.1) || ALLEYS.some((o) => o !== l && distTo(o.pts, c[0], c[1]) < o.w / 2) || (!old && STREETS.some((o) => distTo(o.pts, c[0], c[1]) < o.w / 2)) || PLACES.some((p) => (p.both || !old) && inside(p.poly, c[0], c[1])) || reserved(c[0], c[1], old); });
        if (bad) continue; const w = b.of(old ? 'old' : i % 4 === 1 ? 'stone' : 'old'), a0 = e > 0 ? s1 : s0, a1 = e > 0 ? s0 : s1, T = e * hw, U = e * (hw + 0.35), o = { sky: [0.6, 0.6, 0.95, 0.95], lamp: 0.28, col: [1, 0.98, 0.94] };
        w.quad(P(a0, T, -0.1), P(a1, T, -0.1), P(a1, T, H), P(a0, T, H), o); w.quad(P(a1, U, -0.1), P(a0, U, -0.1), P(a0, U, H), P(a1, U, H), o); w.quad(P(a0, T, H), P(a1, T, H), P(a1, U, H), P(a0, U, H), { ...o, sky: 1 }); for (const [s, f] of [[a0, 1], [a1, 0]]) { const k = [P(s, U, -0.1), P(s, T, -0.1), P(s, T, H), P(s, U, H)]; if (!f) k.reverse(); w.quad(...k, o); }
        if ((i * 5 + (e > 0 ? 2 : 0)) % 7 < 2) { const c = q.at((s0 + s1) / 2, e * (hw - 0.03)), d = q.dir((s0 + s1) / 2), yaw = Math.atan2(-e * -d[1], -e * d[0]), dc = old ? [0.24, 0.15, 0.09] : DOOR[(i + (e > 0 ? 2 : 0)) % 5]; b.of(old ? 'wood' : 'paint').box(c[0], 0, c[1], 1.15, 2.15, 0.1, { yaw, col: old ? [0.7, 0.6, 0.5] : dc, sky: 0.8, lamp: 0.35 }); b.of('paint').box(c[0], 0, c[1], 0.02, 2.15, 0.12, { yaw, col: [0.02, 0.02, 0.02] }); }
      }
      if (i % 5 === 2 && !old) { const c = q.at((s0 + s1) / 2, hw - 0.12); b.of('paint').bar([c[0], 0, c[1]], [c[0], 6, c[1]], 0.1, { col: [0.36, 0.34, 0.31] }); b.of('glow').bar([c[0], 5.2, c[1]], [m[0] + (c[0] - m[0]) * 0.5, 5.3, m[1] + (c[1] - m[1]) * 0.5], 0.1, { col: [1, 1, 1] }); }
    }
  }
  for (const [k, b] of Object.entries(tiles)) { const g = new Group(); g.name = `tile ${k}`; b.meshes(M, g); group.add(g); yield; }
  void free; return group;
}
export function build(ctx) { return houses(mats(ctx), false); }
