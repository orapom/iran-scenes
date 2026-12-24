// The Tachara's platform (part 4), 2.41 m over the southern court. Today: the great smooth slabs of the lower course (1.42 m, joints
// 2-4 m apart), set back on them the rough blocks of the upper course, some shifted, some gone; on top gravel and spring grass,
// the walls' base course as broken lines of blocks between the frames, the slabs that bedded the columns (the plan of the
// remains). As built: both courses flush and polished, the floor red plaster (its red was found in the north-west rooms).
import { Mesh } from 'three';
import { TA, WALLS, FRAMES, COLS, frameW, tacharaGroup, yC, yF } from './tachara-plan.js';
import { SB, rnd, vn } from './tachara-geo.js';
import { taStone, TONE, taLight, casts, shadowHook } from './tachara-stone.js';
import { gateGroundMaterial } from './gate-ground.js';
import { taGround } from './tachara-ground.js';

export function tacharaPlatform(era = 'today') {
  const C = era === 'complete', { site, g } = tacharaGroup('tachara-platform'), r = rnd(4.7), b = new SB(), { W, n, s, tier } = TA, yT = yC + tier;
  // ---------------------------------------------------------------- the lower course, slab by slab round the four sides
  const side = (map, L, skip = []) => {
    b.at(map); let a = 0;
    while (a < L - 0.01) {
      let w = Math.min(L - a, 1.7 + r() * 2.4); if (L - a - w < 0.9) w = L - a; const id = r(), lift = C ? 0 : (r() - 0.5) * 0.02, e = C ? 0.002 : 0.006, shift = C ? 0 : r() * 0.012;
      if (skip.some(([p, q]) => a + w / 2 > p && a + w / 2 < q)) { a += w; continue; }
      b.q([a + e, yC - 0.3, shift], [a + w - e, yC - 0.3, shift], [a + w - e, yT + lift, shift], [a + e, yT + lift, shift], [0, 0, 1], id, C ? 0 : r() < 0.2 ? 0.3 : 0);
      b.q([a + e, yT + lift, shift], [a + w - e, yT + lift, shift], [a + w - e, yT + lift, -1.3], [a + e, yT + lift, -1.3], [0, 1, 0], id, C ? 0 : 0.5);
      for (const [x, o] of [[a + e, -1], [a + w - e, 1]]) b.q([x, yC - 0.3, shift], [x, yT + lift, shift], [x, yT + lift, -0.3], [x, yC - 0.3, -0.3], [o, 0, 0], id, 1);
      a += w;
    }
  };
  side((x, y, d) => [-W + x, y, s + d], 2 * W);                    // south, behind the stairs
  side((x, y, d) => [W - x, y, n - d], 2 * W);                     // north
  side((x, y, d) => [W + d, y, s - x], s - n);                     // east
  side((x, y, d) => [-W - d, y, n + x], s - n);                    // west
  b.at((x, y, d) => [x, y, d]);
  b.q([-W + 0.05, yT - 0.05, n + 0.05], [W - 0.05, yT - 0.05, n + 0.05], [W - 0.05, yT - 0.05, s - 0.05], [-W + 0.05, yT - 0.05, s - 0.05], [0, 1, 0], 0.5, 1);   // the fill under the joints
  // ---------------------------------------------------------------- the upper course
  const run = (ax, c, a0, a1, out, dep, keep = 1) => {   // along ax from a0 to a1, its outer face at c looking along `out`
    let a = a0;
    while (a < a1 - 0.05) {
      let w = Math.min(a1 - a, 1.0 + r() * 1.5); if (a1 - a - w < 0.6) w = a1 - a;
      const lost = r() > keep, off = C ? 0 : (r() - 0.35) * 0.2, id = r(), h = C ? yF - 0.01 : yF - 0.02 + (r() - 0.6) * 0.24 - (lost ? 0.55 : 0), two = !C && r() < 0.35, c0 = c - out * (dep + off), c1 = c - out * off;
      const bx = (y0, y1, o) => { const g0 = (0.012 + r() * 0.03) * (C ? 0.12 : 1), p = ax === 'u' ? [a + g0, a + w - g0, y0, y1, Math.min(c0, c1), Math.max(c0, c1)] : [Math.min(c0, c1), Math.max(c0, c1), y0, y1, a + g0, a + w - g0]; if (C) b.box(...p, { id, fin: 0, skip: '-y' }); else b.rock(...p, { id: o ?? id, fin: { all: 1, '+y': 1 }, amp: 0.085, wear: 0.04, step: 0.16, seed: a * 3 + c, fq: 1.5 }); };
      if (two && !lost) { const m = yT + (h - yT) * (0.4 + r() * 0.2); bx(yT - 0.02, m); bx(m, h, r()); } else bx(yT - 0.02, h);
      a += w;
    }
  };
  const set = C ? 0 : 0.78;
  run('v', W - set, n + (C ? 0 : 0.9), s - (C ? 0 : 0.4), 1, 1.0, 0.93); run('v', -W + set, n + (C ? 0 : 1.0), s - (C ? 0 : 0.3), -1, 1.0, 0.9); run('u', n + set, -W + set, W - set, -1, 1.0, 0.8);
  for (const k of [-1, 1]) run('u', s - (C ? 0 : 0.12), k > 0 ? 9.2 : -W + 0.3, k > 0 ? W - 0.3 : -9.2, 1, 1.0, 0.95);
  // the western entrance stands on the outer line: its own footing out to the stair's landing
  if (!C) { b.box(-W + 0.01, -W + 1.2, yT - 0.02, yF, -7.0, -4.2, { id: 0.4, fin: { all: 1, '+y': 0.5 }, skip: '-y' }); }
  // the front between the stairs: the portico's edge stones (the carved front stands before them: tachara-stair.js)
  // ---------------------------------------------------------------- the walls' base course, today: blocks 0.38 high, gaps where they are lost
  if (!C) for (const w of WALLS) {
    let [u0, u1, v0, v1] = w.r; if (u0 <= -W) { u0 = -W + 0.86; u1 += 0.2; } if (u1 >= W) { u1 = W - 0.86; u0 -= 0.2; } if (v0 <= n) { v0 = n + 0.86; v1 += 0.2; }   // the outer walls' stones on the set-back course
    const al = w.ax === 'u', a0 = al ? u0 : v0, a1 = al ? u1 : v1, c0 = al ? v0 : u0, c1 = al ? v1 : u1, outer = Math.abs(c0) > 12.9 || Math.abs(c1) > 12.9 || c1 < -20 || c0 > 16.5;
    const cuts = FRAMES.filter((f) => w.f?.includes(f.id)).map((f) => [f.c - frameW(f.k) + (f.k === 'W' ? 0.3 : -0.02), f.c + frameW(f.k) - (f.k === 'W' ? 0.3 : -0.02), f.k === 'W']).sort((x, y) => x[0] - y[0]);
    for (const [x0, x1] of cuts.filter((q) => q[2])) { const p = [x0 - 0.45, x1 + 0.45, yF - 0.05, yF + 0.375, c0 + 0.01, c1 - 0.01]; al ? b.rock(...p, { id: r(), fin: { all: 1, '+d': 0.4, '-d': 0.4 }, amp: 0.02, wear: 0.03, seed: x0 }) : b.rock(p[4], p[5], p[2], p[3], p[0], p[1], { id: r(), fin: 0.7, amp: 0.02, wear: 0.03, seed: x0 }); }
    let a = a0; const step = (to) => { while (a < to - 0.35) {
      const L = Math.min(to - a, 0.9 + r() * 1.5), lost = r() < (outer ? 0.42 : 0.3), h = 0.3 + r() * 0.12, sh = (r() - 0.5) * 0.12, id = r();
      if (!lost) { const p = [a + 0.02, a + L - 0.03, yF - 0.06, yF + h, c0 + 0.03 + sh, c1 - 0.03 + sh]; const o = { id, fin: { all: 1, '+y': 1 }, amp: 0.06, wear: 0.045, step: 0.2, seed: a * 5 + c0, fq: 1.5 }; al ? b.rock(...p, o) : b.rock(p[4], p[5], p[2], p[3], p[0], p[1], o); }
      a += L; } a = to; };
    for (const [x0, x1, win] of cuts) { step(x0 - (win ? 0.46 : 0)); a = x1 + (win ? 0.46 : 0); } step(a1);
  }
  // the columns' bedding slabs and the stones lying about the northern rooms
  if (!C) { for (const [u, v, k] of COLS) if (k === 'hall' || (k === 'north' && r() < 0.8)) { const R = k === 'hall' ? 0.95 : 0.8, a = (0.85 + r() * 0.3) * R, c = (0.85 + r() * 0.3) * R, ju = (r() - 0.5) * 0.2, jv = (r() - 0.5) * 0.2; { const q = r() * 6, P = Array.from({ length: 11 }, (_, i) => { const t = (i + r() * 0.5) / 11 * 6.283, m = 1 / Math.max(Math.abs(Math.cos(t)), Math.abs(Math.sin(t))); return [Math.cos(t) * a * Math.min(m, 1.22) * (0.84 + r() * 0.2), Math.sin(t) * c * Math.min(m, 1.22) * (0.84 + r() * 0.2)]; }), h = yF + 0.012 + r() * 0.03, id = r(), hh = (x, y) => h + 0.02 * (vn(x * 2 + q, y * 2, 3) - 0.5); for (let i = 0; i < 11; i++) { const p = P[i], o = P[(i + 1) % 11], X = u + ju, Z = v + jv; b.grid((s, t) => { const x = (p[0] + (o[0] - p[0]) * s) * t, y = (p[1] + (o[1] - p[1]) * s) * t; return [X + x, hh(x, y) - (t === 1 ? 0.012 : 0), Z + y]; }, 1, 5, [0, 1, 0], id, 0.7); b.q([X + p[0], yF - 0.1, Z + p[1]], [X + o[0], yF - 0.1, Z + o[1]], [X + o[0], hh(...o) - 0.012, Z + o[1]], [X + p[0], hh(...p) - 0.012, Z + p[1]], [p[0], 0, p[1]], id, 1); } } }
    for (const [u, v, a, c, h] of [[-6.9, -13.0, 1.3, 0.35, 0.5], [6.0, 12.4, 0.3, 0.2, 0.22], [-3, 13.5, 0.28, 0.2, 0.2], [9.8, -1.5, 0.6, 0.4, 0.45], [-10.9, 6.6, 0.8, 0.45, 0.5], [-11.8, -2.2, 0.35, 0.7, 0.45], [2.4, -14.3, 0.45, 0.35, 0.55], [12.0, 9.3, 0.6, 0.3, 0.3]]) b.rock(u - a, u + a, yF - 0.05, yF + h, v - c, v + c, { id: r(), fin: 1.4, amp: Math.min(0.08, 0.16 * Math.min(a, c)), wear: 0.03, step: 0.2, seed: u + v }); }
  const m = new Mesh(b.build(), taStone({ tone: TONE.tachara, fresh: C, seed: 2.9 })); m.name = 'tachara-courses'; casts(m); shadowHook(m); g.add(m);
  // ---------------------------------------------------------------- the floor
  const f = new SB(), x1 = W - (C ? 0.02 : set + 0.25), z0 = n + (C ? 0.02 : set + 0.25), z1 = TA.front - 0.32;
  const Hf = (u, v) => (C ? yF : yF - 0.035 + 0.05 * (vn(u * 0.4, v * 0.4, 1) - 0.5) + 0.03 * (vn(u * 1.3, v * 1.3, 2) - 0.5));
  const patch = (a0, a1, c0, c1, st) => f.grid((p, q) => { const u = a0 + (a1 - a0) * p, v = c0 + (c1 - c0) * q; return [u, Hf(u, v), v]; }, Math.ceil((a1 - a0) / st), Math.ceil((c1 - c0) / st), [0, 1, 0], 0.5, 0);
  patch(-x1, x1, z0, s - 0.45, C ? 8 : 0.8); patch(-TA.stairU, TA.stairU, s - 0.45, z1, C ? 8 : 0.8);
  const fl = new Mesh(f.build(), C ? taLight(redFloor(), { roof: true }) : taGround('floor')); fl.name = 'tachara-floor'; fl.receiveShadow = false; g.add(fl);
  site.userData = { tris: b.tris };
  return site;
}
// red-coated lime plaster, trodden: the shared plaster with its colour turned (the red surface found in the palace's floors)
function redFloor() { return gateGroundMaterial('plaster', { foot: -50, top: 90, color: 0xa95c47, roughness: 0.62 }); }
export const meta = {
  id: 'persepolis-site/tachara-platform', name: { fa: 'صفهٔ تچر', en: 'The Tachara\'s platform' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 28.9, d: 41.7, h: 2.8 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-4-the-tachara'], budget: { tris: 60000 },
};
export function build(ctx = {}) { return tacharaPlatform(ctx.era); }
