// The unfinished tomb (part 9), 500 m south of the terrace: only the middle of its upper register was carved, partly on the rock, partly on blocks fitted into the rock's gaps: the king without his crown, the fire without
// its tongues, half the throne's upper rail, two guards blocked out on the left side wall. Below it the rock still stands in a bench 2.5 m high; before that the quarry's floor with its blocks cut free on
// three sides and never taken. The same in both states: it was never finished. Survey, plates 76-79; satellite for its place and the quarry's outline.
import { Mesh, MathUtils } from 'three';
import { REG, Y1, TOMB, tombGroup } from './tomb-plan.js';
import { SB, vn, rnd } from './tachara-geo.js';
import { ROCK, nearTomb } from './tomb-stone.js';
import { tombAtlas, TombPanel } from './tomb-atlas.js';
import { pit } from './tomb-land.js';
import { topAt } from './tomb-face.js';

const mix = MathUtils.lerp, ss = MathUtils.smoothstep;
export function tombQuarry(era = 'today') {
  const C = era === 'complete', R = ROCK.U, { site, g } = tombGroup('U', 'tomb-quarry'), atlas = tombAtlas('U'), b = new SB(), k = new SB(), fl = new SB(), rp = new TombPanel(), r = rnd(9.2), B = REG.w / 2, F = REG.face, Y = Y1, lo = REG.rail1[0], yb = Y + lo - 0.02, yq = 8.55, top = Y + REG.h;
  // the carved face, from the throne's upper rail up; the frame; the course over it, set a little forward
  const sheet = (u0, u1, y0, y1, o) => rp.add('top', { O: [-B, Y, F + o], T: [1, 0, 0], N: [0, 0, 1], u0: u0 + B, u1: u1 + B, lo: y0, hi: y1, step: 0.05, id: 0.45 }), st = REG.strip; sheet(-B + st, B - st, REG.rail1[1], REG.h, 0); sheet(-B + st, 0.1, lo, REG.rail1[1], 0.05); sheet(0.1, 3.985, lo, REG.rail1[1], 0.2); sheet(3.985, B - st, lo, REG.rail1[1], 0); sheet(-B, -B + st, lo, REG.h, REG.frame); sheet(B - st, B, lo, REG.h, REG.frame);
  b.q([0.1, Y + REG.rail1[1], F - 0.01], [3.985, Y + REG.rail1[1], F - 0.01], [3.985, Y + REG.rail1[1], F + 0.2], [0.1, Y + REG.rail1[1], F + 0.2], [0, 1, 0], 0.5, 0.6); for (const s of [-1, 1]) b.q([s * (B - st), yb, F - 0.02], [s * (B - st), top, F - 0.02], [s * (B - st), top, F + REG.frame], [s * (B - st), yb, F + REG.frame], [-s, 0, 0], 0.5, 0.2);
  for (let u = -4.4; u < 5.3;) { const L = Math.min(5.4 - u, 0.95 + r() * 0.9); if (!(u > 1.6 && u < 2.6)) b.rock(u + 0.01, u + L - 0.01, top - 0.16, top + 0.62, F - 1.3, F + 0.42, { id: r(), fin: 0.35, amp: 0.03, wear: 0.03, step: 0.4, seed: u, skip: '-y' }); u += L; } for (const u of [-5.4, 4.5]) b.rock(u, u + 0.95, top - 1.3, top - 0.02, F - 1.2, F + 0.16, { id: r(), fin: 0.3, amp: 0.02, wear: 0.02, skip: '' });
  b.box(B, B + 1.4, yb - 1.4, top + 0.1, F - 1.5, F + 0.1, { id: 0.4, fin: 1, skip: '-y' });
  b.box(-B - 0.05, B + 0.05, yb - 1.4, top + 0.02, F - 1.5, F - 0.03, { id: 0.4, fin: 1, skip: '-y' });
  // its left side wall: the rock and blocks over it, two guards roughed out as flat shapes with their spears
  { const s = -1, w1 = 2.5, u = -B; b.box(u - 1.3, u, yb - 3, Y + 6.6, F, w1, { id: 0.45, fin: { all: 1, '+s': 0.7 }, skip: '-y -s' }); b.rock(u - 1.25, u + 0.01, Y + 6.62, Y + 7.5, F + 0.05, w1 - 0.1, { id: 0.7, fin: 0.7, amp: 0.05, wear: 0.05 });
    const cutOut = (P, d) => { const n = P.length, mw = P.reduce((a, p) => a + p[0] / n, 0), my = P.reduce((a, p) => a + p[1] / n, 0); for (let i = 0; i < n; i++) { const [a, c] = P[i], [e, f] = P[(i + 1) % n]; b.q([u, c, a], [u, f, e], [u + d, f, e], [u + d, c, a], [0, (c + f) / 2 - my, (a + e) / 2 - mw], 0.5, 1); } }, y0 = Y + REG.rail1[1] + 0.05;
    for (const w of [2.05, 1.2]) { const Q = (x, y) => [w - x, y0 + y], poly = [[-0.23, 0], [-0.26, 0.55], [-0.2, 1.0], [-0.24, 1.25], [-0.16, 1.32], [-0.16, 1.66], [0.11, 1.66], [0.12, 1.4], [0.06, 1.28], [0.3, 1.22], [0.32, 1.02], [0.14, 0.88], [0.17, 0.0]].map((p) => Q(...p)); cutOut(poly, 0.07); fan(b, poly, u + 0.07); for (const [x, y1] of [[0.24, 1.98]]) b.box(u - 0.01, u + 0.06, y0 - 0.02, y0 + y1, w - x - 0.045, w - x + 0.045, { id: 0.5, fin: 1, skip: '-s' }); }
    b.box(u - 0.02, u + 0.1, y0 + 2.0, y0 + 2.2, F, w1, { id: 0.45, fin: 0.9, skip: '-s' }); void s; }
  // the right side: rock left standing, sloping back
  k.grid((p, t) => { const w = mix(F - 0.2, 3.4, p), y = mix(yb - 2.6, top + 0.5 - 0.9 * p, t); return [B + 0.02 + 0.5 * p * p + 0.35 * (vn(w * 0.8, y * 0.7, 2) - 0.4) * ss(p, 0.1, 0.4) + 0.1 * t, y, w]; }, 9, 14, [-1, 0, 0], 0.5, 1);
  // ---- the bench under it, the quarry's floor, its side walls
  const eg = (u) => 2.6 + 0.5 * (vn(u * 0.4, 1, 1) - 0.5); k.grid((p, t) => { const u = mix(-B - 0.6, B + 1.0, p), w = mix(F - 0.05, eg(u), t); return [u, yb - 0.02 - 0.35 * ss(t, 0.6, 1) - 0.2 * vn(u * 0.7, w * 0.8, 4) * t, w]; }, 26, 6, [0, 1, 0], 0.55, 1.1); k.grid((p, t) => { const u = mix(-B - 0.6, B + 1.0, p), y = mix(yq - 0.3, yb - 0.5, t); return [u, y, eg(u) + 0.12 * (1 - t) + 0.14 * (vn(u * 1.2, y * 1.6, 3) - 0.5)]; }, 40, 9, [0, 0, 1], 0.5, 1);
  const E = 27, fy = (w) => yq - 0.05 * Math.max(0, w - 4); fl.grid((p, t) => { const w = mix(2.2, E + 0.6, t), c = pit(w), u = mix(c[0] - 0.5, c[1] + 0.5, p); return [u, fy(w) + 0.16 * (vn(u * 0.8, w * 0.8, 2) - 0.5), w]; }, 20, 34, [0, 1, 0], 0.5, 1.2);
  for (const q of [0, 1]) { const s = q ? 1 : -1; k.grid((p, t) => { const w = mix(-1.05, E, p), u = pit(w)[q], tp = Math.max(fy(w) + 0.05, topAt('U', u, w, C) + 0.04), y = mix(fy(w) - 0.5, tp, t), a = Math.sin(t * Math.PI); return [u + s * 0.12 * (y - fy(w)) * (1 - t) + a * (0.5 * (vn(w * 0.4, y * 0.5, q + 3) - 0.5) + 0.2 * (vn(w * 1.5, y * 1.5, q) - 0.5)), y, w]; }, 46, 9, [-s, 0, 0], 0.5, 1); }
  // ---- the blocks: great ones marked off by slots two hands wide in a skew grid, some lifted out, some fallen (satellite, plates 77, 78)
  const bk = new SB(), A = -0.1, ca = Math.cos(A), sa = Math.sin(A); for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) { const gone = [[3, 0], [0, 1], [3, 2], [2, 4], [0, 5], [3, 5], [1, 3]].some(([a, c]) => a === i && c === j) || r() < 0.08; if (gone) continue; const x = -4.4 + i * 2.55, z = 6.2 + j * 2.35, w = 2.05 + 0.15 * r(), d = 1.8 + 0.2 * r(), h = 1.0 + 0.9 * r() - 0.09 * j; bk.at((s, y, q) => [x + s * ca + q * sa, y, z - s * sa + q * ca]); bk.rock(0, w, fy(z) - 0.3, fy(z) + h, 0, d, { id: r(), fin: 1, amp: 0.1, wear: 0.08, step: 0.36, seed: i * 7 + j * 3 }); }
  for (const [x, y, z, a, t, s] of [[-7.0, 11.0, 3.6, 0.5, 0.35, 1.0], [-7.6, 10.2, 5.4, 0.9, 0.5, 0.9], [-6.4, 9.0, 8.6, 0.3, 0.2, 1.1], [4.6, 8.0, 21, 0.6, 0.25, 0.9], [-2, 7.7, 23.5, 1.1, 0.15, 1.0], [5.6, 8.7, 12.4, 0.4, 0.5, 0.8]]) { bk.at((p, q, d) => { const c = Math.cos(t), e = Math.sin(t), P = p * c - q * e, Q = p * e + q * c; return [x + P * Math.cos(a) + d * Math.sin(a), y + Q, z - P * Math.sin(a) + d * Math.cos(a)]; }); bk.rock(-0.8 * s, 0.8 * s, -0.5 * s, 0.5 * s, -0.6 * s, 0.6 * s, { id: r(), fin: 0.95, amp: 0.07, wear: 0.06, step: 0.35, seed: x + z, skip: '' }); }
  // the stretch of rough wall low on the left of its mouth (plate 77)
  bk.at((s, y, d) => [-13.2 + s * 0.93 - d * 0.36, y, 19.5 + s * 0.36 + d * 0.93]); for (let y = 0; y < 5; y++) for (let s = 0; s < 6.2;) { const l = 0.6 + r() * 0.7; if (y < 4 || r() > 0.4) bk.rock(s, s + l - 0.03, 6.1 + y * 0.55, 6.1 + (y + 1) * 0.55 - 0.03, 0, 0.8, { id: r(), fin: 1.05, amp: 0.09, wear: 0.07, step: 0.35, seed: s + y * 5 }); s += l; }
  const S = R.stone({ seed: 8.8, look: { kind: 'quarry', runs: 0.7, dark: 0.6, joints: 0.05, veins: 0.04, cells: [0.3, 0.4], tone: 0.12 } }), M = (q, n) => { const o = new Mesh(q.build(), S); o.name = n; R.casts(o); R.hook(o, (a, s, cam) => { if (!atlas.started && nearTomb(cam, 'U', 160)) atlas.start(); }); g.add(o); return o; };
  const m1 = M(b, 'tomb-U-face'), m2 = M(k, 'tomb-U-rock'), m3 = M(fl, 'tomb-U-floor'), m4 = M(bk, 'tomb-U-blocks'), rel = new Mesh(rp.build(), R.stone({ seed: 8.8, relief: atlas, look: { kind: 'front', runs: 0.3, crusted: 0.32 }, tint: [0.72, 0.8, 0.97] })); rel.name = 'tomb-U-carving'; R.casts(rel); R.hook(rel); g.add(rel); void m1; void m2; void m4; void TOMB;
  site.userData.floor = [m3]; site.userData.atlas = atlas; site.userData.tris = b.tris + k.tris + bk.tris; return site;
}
// a flat many-cornered face at x = X, looking to +x, cut into triangles from its middle line
function fan(b, P, X) { const n = P.length, m = P.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n], [0, 0]); for (let i = 0; i < n; i++) { const a = P[i], c = P[(i + 1) % n]; b.q([X, m[1], m[0]], [X, a[1], a[0]], [X, c[1], c[0]], [X, m[1], m[0]], [1, 0, 0], 0.5, 1); } }
export const meta = {
  id: 'persepolis-site/tomb-quarry', name: { fa: 'آرامگاه ناتمام', en: 'The unfinished tomb' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 16, d: 30, h: 9 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-9-the-tombs-on-the-mountain'], budget: { tris: 60000 },
};
export function build(ctx = {}) { const s = tombQuarry(ctx.era); s.userData.atlas.start(); return s; }
