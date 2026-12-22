// The Tripylon's main stairway (part 7), facing the court between the Apadana and the Hall of a Hundred Columns: on each side of a carved middle one flight of twenty steps climbs outward
// to a landing, turns, and a second of eight climbs back inward to the portico (the report's elevations, 1:150). Its carvings, better kept than any here, show the nobles, Persians in
// their fluted tiaras and Medes in round caps, going up at their ease, talking, holding flowers or each other's hands; guards at the blank middle panel, lions on bulls in the corners.
// Wing frame: x outward from the axis, y the site's, z northward from the hall's middle; both wings alike, mirrored.
import { Mesh } from 'three';
import { NS, TP, step, tripylonGroup, yF } from './tripylon-plan.js';
import { SB, rnd, vn } from './tachara-geo.js';
import { ReliefPanel, taAtlas } from './tachara-atlas.js';
import { rosettes } from './tachara-flight.js';
import { TripylonPanel, tripylonAtlas, CELL } from './tripylon-atlas.js';
import { stone, casts, hook, nearTo } from './tripylon-stone.js';

const { R, T, x0, x1, x2, x3, xh, zA, zB, zC, zD, zE, par, L1, L2 } = NS, F0 = TP.foot, E = 0.006, TU = (x1 - xh) / 7;   // TU: the upper flight's tread
// the merlon of this stairway: four steps; in both faces a sunk window with a deeper slot in it, the head of a T (plates 63, 72); broken: its upper steps lost
export function merlonS(b, s, y, d, { id = 0.5, lost = 0, th = 0.2 } = {}) {
  const w = [0.5, 0.37, 0.24, 0.11], h = 0.145, n = 4 - lost, c = th / 2, o = { id, skip: '-y' }, B = (x0, x1, y0, y1, q, p = o) => b.box(s + x0, s + x1, y + y0, y + y1, d - q, d + q, p);
  for (let k = 0; k < n; k++) { const e = { id, fin: lost && k === n - 1 ? { '+y': 2 } : 0, skip: '-y' }, r = w[k] / 2, a = k * h, z = a + h; if (k > 1 || n < 3) { B(-r, r, a, z, c, e); continue; }
    // the two lower steps, split round the window
    B(-r, -0.09, a, z, c, e); B(0.09, r, a, z, c, e); }
  if (n < 3) return; B(-0.09, 0.09, 0, 0.29, c - 0.055); B(-0.09, -0.045, 0, 0.215, c - 0.016); B(0.045, 0.09, 0, 0.215, c - 0.016); B(-0.045, 0.045, 0, 0.012, c - 0.016); B(-0.09, 0.09, 0.255, 0.29, c - 0.016, { id });
}
export function tripylonStair(era = 'today') {
  const C = era === 'complete', { site, g } = tripylonGroup('tripylon-stair'), b = new SB(), rt = new TripylonPanel(), ro = new ReliefPanel(), r = rnd(7.7), top0 = yF + par, up = (n) => step(NS.mid + n);
  const M = (s) => (x, y, z) => [s * x, y, -z], tread = (xa, xb, za, zb, y, h, id) => { const w = C ? 0 : 0.01 + r() * 0.022, hol = (t) => w * Math.sin(Math.PI * t) + (C ? 0 : 0.012 * vn(t * 6, xa * 3, 1)); b.grid((p, q) => [xa + (xb - xa) * p, y - hol(q), za + (zb - za) * q], 1, C ? 1 : 7, [0, 1, 0], id, C ? 0 : 0.3); return hol; };
  // the parapets: one stone per stage of two steps, a merlon on each
  const wall = (xa, xb, za, zb, y0, y1, id = r()) => b.box(xa, xb, y0, y1, za + E, zb - E, { id, fin: { '+y': C ? 0 : 0.5, all: 0 }, skip: '-y' });
  const crown = (s, xm, y, z, along = 'x') => { if (!C && vn(xm * 1.7 + s * 5, z * 2.1, 3) > 0.8) return; b.at(along === 'x' ? M(s) : (p, yy, d) => [s * d, yy, -p]); merlonS(b, xm, y, z, { id: r(), lost: !C && r() < 0.22 ? 1 + Math.floor(r() * 2) : 0 }); b.at(M(s)); };
  for (const s of [-1, 1]) {
    const m = M(s); b.at(m); rt.at(m); ro.at(m);
    // ---------------------------------------------------------------- the lower flight and its outer parapet
    for (let i = 1; i <= 20; i++) { const xa = x0 + (i - 1) * T, xb = i === 20 ? x1 + 0.02 : xa + T, y = step(i), id = r(), h = tread(xa, xb, zC, zD, y, R, id); b.grid((p, q) => [xa, y - R - (i > 1 ? 0.03 : 0.3) + (R + (i > 1 ? 0.03 : 0.3) - h(p)) * q, zC + (zD - zC) * p], C ? 1 : 7, 1, [-1, 0, 0], id, C ? 0 : 0.3); }
    for (let k = 0; k < 10; k++) { const xa = x0 + k * CELL, xb = k === 9 ? x1 : xa + CELL, y = step(2 * k + 2) + par; wall(xa, xb, zD, zE, F0 - 0.4, y); crown(s, (xa + xb) / 2, y, (zD + zE) / 2); }
    // ---------------------------------------------------------------- the landing: twenty risers up outside, two more inside; its parapets
    tread(x1, x2, zC, zD, L1, R, 0.35); tread(x1, x2, zB, zC, step(21), R, 0.6); tread(x1, x2, zA, zB, L2, R, 0.45); b.q([x1, L1, zC], [x2, L1, zC], [x2, step(21), zC], [x1, step(21), zC], [0, 0, 1], 0.6); b.q([x1, step(21), zB], [x2, step(21), zB], [x2, L2, zB], [x1, L2, zB], [0, 0, 1], 0.45);
    wall(x1, x3, zD, zE, F0 - 0.4, L1 + par); b.box(x2, x3, F0 - 0.4, L1 + par, zC, zD + E, { id: r(), skip: '-y' }); b.box(x2, x3, F0 - 0.4, L2 + par, zA, zC, { id: r(), skip: '-y' });
    for (let i = 0; i < 5; i++) crown(s, x1 + 0.35 + i * 0.66, L1 + par, (zD + zE) / 2); for (let i = 0; i < 10; i++) { const z = zA + 0.36 + i * 0.68; crown(s, z, (z < zC ? L2 : L1) + par, (x2 + x3) / 2, 'z'); }
    // ---------------------------------------------------------------- the upper flight, inward to the portico, and the portico's parapet coming down beside it
    for (let i = 1; i <= 8; i++) { const xb = x1 - (i - 1) * TU, xa = i === 8 ? xh - 0.4 : xb - TU, y = up(i), id = r(), h = tread(xa, xb, zA, zB, y, R, id); b.grid((p, q) => [xb, y - R - 0.03 + (R + 0.03 - h(p)) * q, zA + (zB - zA) * p], C ? 1 : 7, 1, [1, 0, 0], id, C ? 0 : 0.3); }
    for (let k = 0; k < 4; k++) { const xb = x1 - k * 2 * TU, xa = Math.max(xh, xb - 2 * TU), y = Math.min(yF, up(2 * k + 2)) + par; if (xb > xa) { wall(xa, xb, zB, zC, F0 - 0.4, y); crown(s, (xa + xb) / 2, y, (zB + zC) / 2); } }
    // ---------------------------------------------------------------- the tower's foot: carved slabs beside the flight and the landing, plain ones beyond
    for (let k = 0; k < 4; k++) { const xb = x1 - k * 2 * TU, xa = k === 3 ? xh : xb - 2 * TU; b.box(xa, xb, F0 - 0.4, Math.min(yF, up(2 * k + 2)) + 1.02, zA - 0.3, zA, { id: r(), fin: { '+y': C ? 0 : 1.2 }, skip: '-y' }); } b.box(x1, x3, F0 - 0.4, L2 + 1.02, zA - 0.3, zA, { id: r(), fin: { '+y': C ? 0 : 1.2 }, skip: '-y' });
    if (C) b.box(x3, 16.94, F0 - 0.4, 1.0, zA - 0.28, zA + 0.03, { id: 0.4, skip: '-y' }); else for (let x = x3; x < 16.7;) { const l = Math.min(16.94 - x, 0.8 + r()); b.rock(x, x + l - 0.02, F0 - 0.4, 0.75 + r() * 0.3, zA - 0.55, zA + 0.02, { id: r(), fin: 1, amp: 0.06, wear: 0.04, step: 0.35, seed: x + s }); x += l; }
    b.box(x3 - 0.01, x3 + 0.05, F0 - 0.4, F0 + 0.05, zA, zE + 0.05, { id: 0.5, skip: '-y -s' }); b.box(x0, x3, F0 - 0.4, F0 + 0.05, zE - E, zE + 0.05, { id: 0.5, skip: '-y -d' });   // the plinth
    // ================================================================ the carvings
    const cut = 0.012, st = { step: 0.045 }, out = [0, 0, 1], inn = [0, 0, -1], X = [1, 0, 0], W = [-1, 0, 0];
    // the outer front: the lion on the bull and rows of palmettes under the climbing parapet; three guards by a blank panel at the landing
    for (let k = 0; k < 10; k++) rt.add('nS', { ...st, O: [x0, F0, zE], T: X, N: out, u0: k * CELL, u1: Math.min(x1 - x0, (k + 1) * CELL), lo: 0.05, hi: (2 * k + 2) * R + par - cut, id: 0.4 });
    rt.add('nF', { ...st, O: [x1, F0, zE], T: X, N: out, lo: 0.05, hi: L1 + par - F0 - cut, id: 0.45 });
    // the ends: eight guards, Persians and Medes by turns, looking north
    for (let i = 0; i < 4; i++) { const z = zA + i * 1.7325; rt.add('nE', { ...st, O: [x3, F0, z], T: [0, 0, 1], N: X, u1: 1.7325, lo: 0.05, hi: (z + 1.7 < zC ? L2 : L1) + par - F0 - cut, id: 0.4 }); }
    // the inner front, behind the lower flight: nobles climbing on the wall, the band over them, the leaning lion, a level band; over it more nobles on the portico's parapet
    const line = (x) => step(1) + (x - x0) / T * R + 0.8, Lv = 2.31, xm = x0 + (Lv - 0.155 - line(x0)) / R * T;
    for (let k = 0; k < 10; k++) rt.add('persS', { ...st, O: [x0, 0, zC], T: X, N: out, u0: k * CELL, u1: Math.min(x1 - x0, (k + 1) * CELL), hi: 0.8, y0: () => step(2 * k + 1), id: 0.42 });
    const bandEnd = Math.min(x1, xm + 0.9), rb = { O: [x0, 0, zC + 0.002], T: X, N: out }; rosettes(ro, m, rb, bandEnd - x0, (u) => line(x0 + u) + 0.012);
    rt.add('nT', { ...st, O: [x0 + 4.85, 1.1, zC], T: W, N: out, lo: (u) => Math.max(0, Math.min(1.2, line(x0 + 4.85 - u) + 0.17 - 1.1)), hi: 1.2, id: 0.45 }); rosettes(ro, m, { O: [x0, 0, zC + 0.002], T: X, N: out }, xm + 0.35 - x0, () => Lv);
    rt.add('persF', { ...st, O: [xh, yF - 0.13 - 0.01, zC], T: W, N: out, u1: xh - x0 - 0.02, hi: 0.8, id: 0.42 }); rt.add('persS', { ...st, O: [x1, 0, zC], T: W, N: out, u0: 2 * CELL, u1: 2 * CELL + 1.05, hi: 0.73, y0: () => yF - 0.23, id: 0.42 });
    // the Medes inside the outer parapet, round the landing, and on the tower's wall; the Persians inside the portico's parapet
    for (let k = 0; k < 10; k++) rt.add('medeS', { ...st, O: [x0, 0, zD], T: X, N: inn, u0: k * CELL, u1: Math.min(x1 - x0, (k + 1) * CELL), hi: Math.min(0.8, par + R - cut), y0: () => step(2 * k + 1), id: 0.4 });
    rt.add('medeF', { ...st, O: [x1, L1, zD], T: X, N: inn, u1: x2 - x1, hi: par - cut, id: 0.4 }); rt.add('medeF', { ...st, O: [x2, L1, zD], T: [0, 0, -1], N: W, u0: 0, u1: zD - zC, uOff: 3.1, hi: par - cut, id: 0.4 }); rt.add('medeF', { ...st, O: [x2, L2, zC], T: [0, 0, -1], N: W, u1: zC - zA, hi: par - cut, id: 0.4 });
    rt.add('medeF', { ...st, O: [x2, L2, zA], T: W, N: out, u1: x2 - x1, uOff: 5, hi: 0.8, id: 0.42 }); rosettes(ro, m, { O: [x1, 0, zA + 0.002], T: X, N: out }, x2 - x1, () => L2 + 0.84);
    for (let k = 0; k < 4; k++) { const L = 2 * TU, ua = k * L, ub = k === 3 ? x1 - xh : ua + L, k0 = CELL / L, y = () => up(2 * k + 1), o = { ...st, u0: ua, u1: ub, uOff: k * (CELL - L), y0: y, id: 0.42 }; void k0; rt.add('medeS', { ...o, O: [x1, 0, zA], T: W, N: out, hi: 0.8 }); rt.add('persS', { ...o, O: [x1, 0, zB], T: W, N: inn, hi: Math.min(0.8, par + R - cut) }); }
    rosettes(ro, m, { O: [x1, 0, zA + 0.002], T: W, N: out }, x1 - xh, (u) => Math.min(up(8), up(1) + u / TU * R) + 0.83);
    rt.add('guardP', { ...st, O: [xh, yF, zB], T: W, N: inn, u1: xh, hi: par - cut, id: 0.42 });
    // the ushers on the newels at the flights' feet
    rt.add('ush', { ...st, O: [x0, F0, zD + E], T: [0, 0, 1], N: W, u1: zE - zD - 2 * E, hi: 2 * R + par - cut }); rt.add('ush', { ...st, O: [x1, L2, zC - E], T: [0, 0, -1], N: X, u1: zC - zB - 2 * E, hi: up(2) - L2 + par - cut });
  }
  // ---------------------------------------------------------------- the middle: the portico's parapet, four guards a side facing the blank panel, sphinxes over them
  b.at(M(1)); for (let i = 0; i < 6; i++) wall(-xh + i * 2.6333, -xh + (i + 1) * 2.6333, zB, zC, F0 - 0.4, top0, 0.4 + 0.03 * i);
  for (let i = 0; i < 25; i++) crown(1, (i - 12) * 0.632, top0, (zB + zC) / 2);
  b.box(-x0, x0, F0 - 0.4, F0 + 0.05, zC - E, zC + 0.05, { id: 0.5, skip: '-y -d' }); rt.at(M(1)).add('nC', { O: [3.65, F0, zC], T: [-1, 0, 0], N: [0, 0, 1], lo: 0.05, hi: top0 - F0 - 0.012, step: 0.045, id: 0.42 });
  // the bench along the portico's back stands with the hall's walls; the landing's body under everything
  b.box(-xh, xh, F0 - 0.4, yF - 0.16, zA - 0.3, zB, { id: 0.5, fin: 1, skip: '-y' });
  const aT = taAtlas(era), aP = tripylonAtlas(era), mS = stone({ fresh: C, seed: 1.7 }), m0 = new Mesh(b.build(), mS), m1 = new Mesh(rt.build(), stone({ fresh: C, seed: 1.7, relief: aP })), m2 = new Mesh(ro.build(), stone({ fresh: C, seed: 1.7, relief: aT }));
  m0.name = 'tripylon-stair-stone'; m1.name = m2.name = 'tripylon-stair-reliefs'; casts(m0); hook(m0, (q, s, cam) => { if (nearTo(cam, 0, -23, 95)) { aT.start(); aP.start(); } }); g.add(m0, m1, m2);
  site.userData = { atlas: aP, tris: b.tris + (rt.i.length + ro.i.length) / 3 }; return site;
}
export const meta = {
  id: 'persepolis-site/tripylon-stair', name: { fa: 'پلکان شمالی کاخ سه‌دروازه', en: 'The Tripylon\'s northern stairway' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 27.7, d: 7, h: 4.1 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-7-the-tripylon'], budget: { tris: 190000 },
};
export function build(ctx = {}) { return tripylonStair(ctx.era); }
