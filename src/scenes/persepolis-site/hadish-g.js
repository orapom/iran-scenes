// Palace G (part 6), the terrace's highest site, north of the Hadish's court. Today: a flat-topped hill of rock and stone chips between retaining walls, those on the east restored with their
// niches; along its southern edge the slabs that bedded its front; a few carved pieces of its stair; a keeper's hut. Nothing of the building itself remains, so nothing of
// it is built. As built: the platform two metres over the court and its southern front, 30.38 m long (its stones stand at palace H since antiquity: the report matched
// them to the marks here), with an L-shaped stair behind each end.
import { Mesh } from 'three';
import { HD, PG, hadishGroup, yC, yF } from './hadish-plan.js';
import { SB, merlonT, rnd, vn } from './tachara-geo.js';
import { HadishPanel, hadishAtlas } from './hadish-atlas.js';
import { ReliefPanel, taAtlas } from './tachara-atlas.js';
import { flight, rosettes } from './tachara-flight.js';
import { stone, ground, soil, casts, hook } from './hadish-stone.js';
import { mudWall } from './hundred-walls.js';
import { nearTo } from './hadish-stair.js';

const LF = 30.38, FH = 2.0;
// the carved front: lion and bull at both ends, framed panels, sixteen guards a side facing the middle; map: x along it from the viewer's left, d toward the viewer; keep(x): the height standing (m)
export function gFront(b, rh, rt, map, y0, { C = false, keep = () => 9 } = {}) {
  const top = (x) => Math.min(C ? FH : FH - 0.02, C ? 99 : keep(x)), e = 0.31, r = rnd(12.4); b.at(map);
  let x = 0; while (x < LF - 0.01) { const L = Math.min(LF - x, 1.1 + r() * 1.0), id = r(), g0 = C ? 0.001 : 0.006, m = Math.max(1, Math.round(L / (C ? 9 : 0.22))), a = x; b.grid((s, t) => { const q = a + g0 + (L - 2 * g0) * s; return [q, y0 - 0.25 + (top(q) + 0.25) * t, 0]; }, m, 1, [0, 0, 1], id, 0); b.grid((s, t) => { const q = a + g0 + (L - 2 * g0) * s; return [q, y0 + top(q) - (C ? 0 : 0.05 * vn(q * 5, t * 3, 2)), -e * t]; }, m, C ? 1 : 3, [0, 1, 0], id, C ? 0 : 1.7); b.grid((s, t) => { const q = a + g0 + (L - 2 * g0) * s; return [q, y0 - 0.25 + (top(q) + 0.25) * t, -e]; }, m, 1, [0, 0, -1], id, 0.9); x += L; }
  for (const [q, o] of [[0, -1], [LF, 1]]) b.q([q, y0 - 0.25, 0], [q, y0 + top(q), 0], [q, y0 + top(q), -e], [q, y0 - 0.25, -e], [o, 0, 0], 0.4, C ? 0 : 1.5);
  b.box(0, LF, y0 - 0.25, y0 + 0.16, 0, 0.035, { id: 0.55, skip: '-y -d' });
  const Hi = (o) => (u) => Math.max(0.02, Math.min(1.68, top(o(u)) - 0.2));
  const M2 = (s, y, d) => map(LF - s, y, d);   // the right half mirrored
  for (const [M, X] of [[map, (q) => q], [M2, (q) => LF - q]]) { const add = (p, a, u1) => rh.at(M).add(p, { O: [a, y0 + 0.17, 0.004], T: [1, 0, 0], N: [0, 0, 1], u1, step: 0.05, id: 0.42, hi: Hi((u) => X(a + u)) });
    add('glion', 0.1, 3.0); for (const [a, l] of [[4.3, 4.2], [8.5, 4.2], [12.7, 1.6]]) add('gfac', a, l); for (const a of [3.2, 14.38]) for (const [p, q, h0, h1] of [[a, a + 0.98, 0.2, 0.216], [a, a + 0.98, 1.84, 1.856], [a, a + 0.016, 0.2, 1.856], [a + 0.964, a + 0.98, 0.2, 1.856]]) if (C || top(X(a + 0.5)) > h1 + 0.05) b.at(M).box(p, Math.min(q, LF / 2), y0 + h0, y0 + h1, 0, 0.012, { id: 0.4 }); }
  if (C) { b.at(map).box(0, LF, y0 + FH, y0 + FH + 0.7, -e, 0, { id: 0.45, skip: '-y' }); rosettes(rt, map, { O: [0, y0 + FH + 0.53, 0.004], T: [1, 0, 0], N: [0, 0, 1] }, LF); for (let a = 0; a < LF - 0.05; a += 2.24) rt.at(map).add('palm', { O: [a, y0 + FH + 0.02, 0.004], T: [1, 0, 0], N: [0, 0, 1], u1: Math.min(2.24, LF - a), hi: 0.52, step: 0.08 }); for (let i = 0; i < 56; i++) merlonT(b.at(map), (i + 0.5) * LF / 56, y0 + FH + 0.7, -0.14, { th: 0.19, scale: 1.25, id: 0.4 }); }
}
export const moundG = (u, v) => { const s = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }; const k = s(0.3, 5, 25.4 - Math.abs(u)) * s(0.2, 6, v + 85.4) * s(-50.8, -56, v);
  return k * (1.05 + 0.7 * vn(u * 0.11, v * 0.11, 3) + 1.5 * Math.exp(-(((u - 3) / 6) ** 2 + ((v + 64) / 5) ** 2)) + 0.35 * (vn(u * 0.5, v * 0.5, 8) - 0.5) + 0.12 * (vn(u * 1.6, v * 1.6, 5) - 0.5)); };
export function palaceG(era = 'today') {
  const C = era === 'complete', { site, g } = hadishGroup('hadish-g'), b = new SB(), mud = new SB(), rh = new HadishPanel(), rt = new ReliefPanel(), r = rnd(8.8), c = HD.court, n = HD.gN, T = (q, m, name) => { const o = new Mesh(q.build(), m); o.name = name; casts(o); hook(o); g.add(o); return o; };
  // the retaining walls round the platform and the upper court's eastern side; niched outside
  const h = C ? PG.y - yC : 2.62, w = (q, ax, nn, hh = h) => mudWall(mud, { r: q, ax, n: nn }, { h: hh, y0: yC, low: !C, seed: q[2] });
  w([-c, c, n, n + 1.3], 'u', -1); w([c - 1.3, c, n + 1.3, C ? -53 : -47.9], 'v', 1); w([-c, -c + 1.3, n + 1.3, -54.9], 'v', -1);
  if (C) {
    w([c - 1.3, c, -53, -47.9], 'v', 1, HD.rise); mud.box(-c + 1.2, c - 1.2, PG.y - 0.3, PG.y, n + 1.2, PG.v - 2.3, { skip: '-y' }); for (const [a, e] of [[-c + 1.2, -17.8], [17.0, c - 1.2]]) mud.box(a, e, yF - 0.3, PG.y, -53, -52.75, { skip: '-y' }); b.box(-12.9, 12.1, yF - 0.3, PG.y - 0.004, PG.v - 2.4, PG.v - 0.31, { id: 0.4, skip: '-y' });
    // the southern front, its stairs: a lower flight coming north, a landing, an upper flight behind the front
    gFront(b, rh, rt, (x, y, d) => [PG.f0 + x, y, PG.v + d], yF, { C: true }); const R = FH / 18, W0 = 1.77;
    for (const s of [-1, 1]) { const e = s < 0 ? PG.f0 : PG.f1, S = { par: 0.3, R, whole: true };
      flight(b, rt, (x, y, z) => [e + s * (0.1 + z), y, PG.v + 2.35 - x], { ...S, len: 2.38, wide: W0, n: 8, y0: yF, seed: 51, wall: false }); b.at((q, y, d) => [q, y, d]); b.box(Math.min(e, e + s * 2.2), Math.max(e, e + s * 2.2), yF - 0.3, yF + 8 * R, PG.v - 2.1, PG.v - 0.03, { id: 0.4, skip: '-y' });
      for (let i = 0; i < 10; i++) { const a = e - s * i * 0.32, q = e - s * (i + 1) * 0.32; b.box(Math.min(a, q), Math.max(a, q), yF - 0.3, yF + (9 + i) * R, PG.v - 2.1, PG.v - 0.31, { id: r(), skip: '-y' }); } b.box(Math.min(e + s * 2.2, e - s * 3.3), Math.max(e + s * 2.2, e - s * 3.3), yF - 0.3, PG.y + 0.7, PG.v - 2.4, PG.v - 2.1, { id: 0.45, skip: '-y' }); }
    for (const [a, q, m] of [[n, PG.v - 2.6, (s, y, z) => [c - z, y, s]], [n, PG.v - 2.6, (s, y, z) => [-c + z, y, s]], [-c, c, (s, y, z) => [s, y, n + z]]]) { mud.at(m).box(a, q, PG.y, PG.y + 0.8, 0, 0.45, {}); for (let i = 0, k = Math.round((q - a) / 0.95); i < k; i++) merlonT(mud, a + (i + 0.5) * (q - a) / k, PG.y + 0.8, 0.22, { th: 0.42, scale: 1.8 }); } mud.at((s, y, d) => [s, y, d]);
  } else {
    const fl = new SB(); fl.grid((p, q) => { const u = -c + 0.4 + (2 * c - 0.8) * p, v = n + 0.4 + (-50.9 - n - 0.4) * q; return [u, yF - 0.05 + moundG(u, v), v]; }, 62, 44, [0, 1, 0], 0.5, 0); T(fl, soil(), 'hadish-g-mound').castShadow = true;
    // the front's bedding slabs, the carved pieces near the south-western corner, rubble on the slopes
    for (let u = PG.f0; u < 14.2;) { const L = 0.8 + r() * 1.3; if (r() > 0.22) b.rock(u + 0.02, u + L - 0.02, yF - 0.15, yF + 0.04 + 0.05 * r(), -51.6 + r() * 0.15, -50.45 - r() * 0.15, { id: r(), fin: 0.7, amp: 0.03, wear: 0.03, step: 0.4, seed: u }); u += L; }
    for (const [u, v, a] of [[-17.6, -49.6, 0.3], [-20.4, -50.6, -0.5]]) { const L = 1.5, q = Math.cos(a), k = Math.sin(a), m = (s, y, d) => [u + s * q + d * k, yF - 0.05 + y, v - s * k + d * q]; b.at(m).rock(0, L, 0, 0.95, -0.38, -0.01, { id: r(), fin: { all: 1.2, '+d': 0.1 }, amp: 0.04, wear: 0.04, step: 0.3, seed: u }); rt.at(m).add('servA', { O: [0.05, 0.08, 0.035], T: [1, 0, 0], N: [0, 0, 1], u1: L - 0.1, hi: 0.76, step: 0.05 }); }
    b.at((s, y, d) => [s, y, d]); for (let i = 0; i < 90; i++) { const u = (r() - 0.5) * 46, v = -84 + r() * 32, k = 0.1 + r() * r() * 0.35; b.rock(u - k, u + k, yF - 0.12 + moundG(u, v), yF - 0.05 + moundG(u, v) + k * (0.5 + r() * 0.6), v - k * 0.8, v + k * 0.8, { id: r(), fin: 1.3, amp: k * 0.35, wear: 0.03, step: k, seed: i }); }
    { const y = yF + moundG(-10.7, -60.7) - 0.5, q = new SB(); q.box(-12.6, -8.8, y, y + 2.9, -62.9, -58.5, {}); T(q, ground('mud'), 'hadish-g-hut'); const t = new SB(); t.box(-12.85, -8.55, y + 2.9, y + 3.02, -63.15, -58.25, {}); t.box(-11.2, -10.3, y + 0.5, y + 2.5, -58.5, -58.44, {}); T(t, ground('steel', { color: 0xd8d8d4 }), 'hadish-g-hut-roof'); }
  }
  T(mud, ground(C ? 'plaster' : 'mud', C ? { foot: yC, top: PG.y } : {}), 'hadish-g-walls'); const aH = hadishAtlas(era), aT = taAtlas(era), m = T(b, stone({ fresh: C, seed: 3.6 }), 'hadish-g-stone'); hook(m, (q, s, cam) => { if (nearTo(cam, m, 100)) { aH.start(); aT.start(); } });
  if (rh.i.length) g.add(new Mesh(rh.build(), stone({ fresh: C, seed: 3.6, relief: aH }))); if (rt.i.length) g.add(new Mesh(rt.build(), stone({ fresh: C, seed: 3.6, relief: aT })));
  site.userData.tris = b.tris + mud.tris; return site;
}
export const meta = {
  id: 'persepolis-site/hadish-g', name: { fa: 'کاخ G', en: 'Palace G' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 51.7, d: 38, h: 6 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-6-the-hadish-and-the-palaces-d-g-h'], budget: { tris: 110000 },
};
export function build(ctx = {}) { return palaceG(ctx.era); }
