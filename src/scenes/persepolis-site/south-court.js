// The sunk court between the buildings of the southern plain (building C's), dug in 1934 and still to be seen: a court about 28 x 36 m with a strip before building C's southern side, its floor 0.4 to 0.5 m under the floors round it, edged by dressed stone
// with a parapet of four-stepped merlons, and four small stairs down into it. Measured (M): the 1953 report's plan and levels, fig. 14, the elevations of the southern side with its stairs A and B and the views of C and D, fig. 15; laid on the
// satellite's lines (its southern wall, A, B, C and D all show; +-0.5 m). By B's foot stood two animals facing the court on slabs of 0.60 x 1.55 m, one an ibex by its body; two lying leopards of grey polished stone were found at the southern side of
// building C's eastern portico (the 1957 report, p. 70, pls 36 f.: T). Ours: that the second animal was an ibex too, the leopards' exact places, the plain walls on the east and north, how much of the parapet stands today.
import { contactShade } from './contact-shade.js';
import { Mesh, MeshBasicMaterial } from 'three';
import { terraceGroup } from './frame.js';
import { SB, merlonT, rnd } from './tachara-geo.js';
import { SOUTH } from './edge-light.js';
import { dryEarth, floors, put } from './mudworks.js';
import { landY } from './kit.js';
import { taPlain } from './tachara-ground.js';
import { statue } from './beast-statues.js';
import { scrubOn } from './scrub.js';

const F = -11.45, D = 0.46;   // the floors round the court; how far it lies under them
export const COURT = { x0: 60, x1: 101, xw: 74.2, zn: 673.6, zs: 709.8, zh: 706.15, y: F - D };
// the two rectangles of the court (terrace metres), for the opening in the ground
export const courtQuads = (g = 0) => [[COURT.x0, COURT.x1, COURT.zh, COURT.zs], [COURT.xw, COURT.x1, COURT.zn, COURT.zh + 0.01]].map(([a, b, c, d]) => [[a - g, c - g], [b + g, c - g], [b + g, d + g], [a - g, d + g]]);
export const inCourt = (x, z) => x > COURT.x0 && x < COURT.x1 && z < COURT.zs && z > (x < COURT.xw ? COURT.zh : COURT.zn);
// the stairs: the side they come down from (its map: s along the edge, d into the court), the middle of the way, its width, risers, tread
const S = [
  { id: 'A', map: (s, y, d) => [68.0 - s, y, COURT.zs - d], w: 1.68, n: 4, t: 0.375 },
  { id: 'B', map: (s, y, d) => [86.4 - s, y, COURT.zs - d], w: 3.06, n: 6, t: 0.375, beasts: true },
  { id: 'C', map: (s, y, d) => [76.0 + s, y, COURT.zn + d], w: 2.0, n: 5, t: 0.36 },
  { id: 'D', map: (s, y, d) => [COURT.xw + d, y, 684.9 - s], w: 2.6, n: 5, t: 0.36 },
];
const P = 0.54, TH = 0.34, SLAB = 0.42;   // the merlons' pitch, the parapet's thickness, its height under them
function steps(b, q, C, r, id0) {
  const { w, n, t } = q, h = D / n, L = n * t, y = COURT.y, box = (a, c, e, f, g, i, k = 0.1) => (C ? b.box(a, c, e, f, g, i, { id: id0 + r() * 0.2, fin: 0, skip: '-y' }) : b.rock(a, c, e, f, g, i, { id: id0 + r() * 0.3, fin: 0.6, amp: 0.015, wear: 0.03, step: 0.4, seed: r() * 30, skip: '-y' }));
  b.at(q.map); for (let i = 0; i < n; i++) box(-w / 2, w / 2, y - 0.15, y + D - i * h, i * t - (i ? 0 : 0.35), (i + 1) * t);
  // the cheeks: blocks stepping down with the way, rounded on top, a merlon on each
  const m = Math.max(3, Math.round(L / 0.5)), p = (L + 0.1) / m; for (const e of [-1, 1]) for (let i = 0; i < m; i++) { const a = e * (w / 2 + TH / 2), top = y + D * (1 - (i + 0.5) / m) + 0.4, d0 = i * p, d1 = (i + 1) * p; if (!C && r() < (q.id === 'B' ? 0.75 : 0.5)) { box(a - TH / 2, a + TH / 2, y - 0.15, y + D * (1 - i / m) * 0.8 + 0.08, d0, d1); continue; } box(a - TH / 2, a + TH / 2, y - 0.15, top, d0, d1 - 0.004); if (C) turned(b, q, a, top, (d0 + d1) / 2, p / P * 0.98, id0); }
}
// a merlon standing across the edge's line, on a stair's cheek
function turned(b, q, a, y, d, k, id) { b.at((s, h, e) => q.map(a - e, h, d + s)); merlonT(b, 0, y, 0, { th: TH * 0.8, id, scale: Math.min(1, k) }); b.at(q.map); }
export function southCourt(era = 'today') {
  const C = era === 'complete', site = terraceGroup('south-court'), r = rnd(23.9), st = new SB(), y = COURT.y, { x0, x1, xw, zn, zs, zh } = COURT, solid = new SB(), Y = (x, z) => Math.max(landY(x, z, C), F - 0.12);
  // the southern edge: a course from the court's floor to the ground, the parapet's slabs on it, the merlons
  const gaps = S.slice(0, 2).map((q) => { const m = q.map(0, 0, 0)[0], h = q.w / 2 + TH; return [m - h, m + h]; }).sort((a, b) => a[0] - b[0]), runs = [[x0, gaps[0][0]], [gaps[0][1], gaps[1][0]], [gaps[1][1], x1]];
  st.at((s, h, d) => [s, h, zs + d]);
  for (const [a, b] of runs) { let s = a; while (s < b - 0.05) { let e = s + 1.5 + r() * 1.1; if (b - e < 0.8) e = b; const id = r(), up = C ? 1 : r() < 0.3 ? 1 : r() < 0.55 ? 0.6 : 0;
    if (C) { st.box(s, e - 0.004, y - 0.15, F + 0.02, 0, 0.42, { id, fin: 0, skip: '-y' }); st.box(s, e - 0.004, F + 0.02, F + SLAB - 0.07, 0.03, 0.03 + TH, { id: id * 0.9, fin: 0, skip: '-y' }); st.box(s, e - 0.004, F + SLAB - 0.07, F + SLAB, 0, 0.06 + TH, { id: id * 0.9, fin: 0 }); }
    else { st.rock(s, e - 0.012, y - 0.15, F + 0.03 - r() * 0.03, 0, 0.42, { id, fin: 0.75, amp: 0.03, wear: 0.05, step: 0.3, seed: s, skip: '-y' }); if (up) { const w = up < 1 ? 0.35 + r() * 0.4 : 1; st.rock(s + 0.02, s + (e - s) * w, F, F + SLAB * (up < 1 ? 0.7 : 1), 0.04, 0.04 + TH, { id: r(), fin: 0.8, amp: 0.04, wear: 0.06, step: 0.25, seed: s + 3, skip: '-y' }); if (up === 1 && r() < 0.5) merlonT(st, s + 0.45, F + SLAB - 0.01, 0.04 + TH / 2, { th: TH * 0.85, id: 0.4, fin: 0.7, tiers: 2 + Math.floor(r() * 2) }); } } s = e; }
    if (C) { const n = Math.round((b - a) / P); for (let i = 0; i < n; i++) merlonT(st, a + (i + 0.5) * (b - a) / n, F + SLAB, 0.03 + TH / 2, { th: TH * 0.85, id: 0.3 + 0.4 * r() }); solid.box(a, b, y, F + 0.95, zs, zs + 0.42, {}); } else solid.box(a, b, y, F + 0.3, zs, zs + 0.42, {}); }
  for (const [i, q] of S.entries()) { steps(st, q, C, r, 0.2 + i * 0.15); solid.at(q.map); const L = q.n * q.t + 0.1; for (const e of [-1, 1]) solid.box(e * (q.w / 2 + TH / 2) - TH / 2, e * (q.w / 2 + TH / 2) + TH / 2, y, F + (C ? 0.8 : 0.25), 0, L, {}); } solid.at((a, b, c) => [a, b, c]);
  // the edge of building C's floor: a kerb of dressed stone round its corner, broken by the stair D; the northern edge likewise
  const kerb = (map, a, b) => { st.at(map); let s = a; while (s < b - 0.05) { let e = s + 1.3 + r(); if (b - e < 0.7) e = b; (C ? st.box(s, e - 0.004, y - 0.15, F + 0.01, -0.5, 0, { id: r(), fin: 0, skip: '-y' }) : st.rock(s, e - 0.01, y - 0.15, F + 0.01 - r() * 0.05, -0.45, 0, { id: r(), fin: 0.85, amp: 0.04, wear: 0.06, step: 0.35, seed: s, skip: '-y' })); s = e; } };
  kerb((s, h, d) => [xw + d, h, 684.9 - s], -(zh - 684.9), -1.3 - TH); kerb((s, h, d) => [xw + d, h, 684.9 - s], 1.3 + TH, 684.9 - zn); kerb((s, h, d) => [s, h, zh + d], x0, xw); kerb((s, h, d) => [s, h, zn + d], 77 + TH, x1); st.at((a, b, c) => [a, b, c]);
  // the floor: beaten earth; today earth again, with a bank run down along the edges nobody mended
  const fl = new SB(), R = [[x0, x1, zh, zs], [xw, x1, zn, zh]]; floors(fl, R, C ? y : (x, z) => y + 0.05 * Math.sin(x * 0.31) * Math.cos(z * 0.23) + 0.1 * Math.max(0, 1 - Math.min(x1 - x, z - zn) / 3), { s: C ? 20 : 1.4, up: 0.01, e: 0.02 });
  put(site, SOUTH, fl, C ? SOUTH.ground('plaster', { foot: -50, top: 90, color: 0xb9a98d }) : dryEarth(SOUTH, { grass: 0.4, red: 0.35, gravel: 0.15 }), 'south-court-floor', { casts: false });
  // the ground's ragged edge outside is brought up to the stone all round
  { const g = new SB(), W = 1.6, edge = (x, z, nx, nz, L) => { const ux = -nz, uz = nx; g.grid((a, b) => { const X = x + ux * L * a + nx * W * b, Z = z + uz * L * a + nz * W * b, h = Y(X, Z); return [X, b < 0.01 ? F - 0.005 : F - 0.005 + (h - 0.03 - F) * b, Z]; }, Math.ceil(L / 2), 3, [0, 1, 0], 0.5, 0); };
    edge(x1, zs + 0.4, 0, 1, x1 - x0); edge(x1, zn, 1, 0, zs + 0.4 - zn); put(site, SOUTH, g, C ? SOUTH.ground('plaster', { foot: -50, top: 90, color: 0xb9a98d }) : dryEarth(SOUTH, { grass: 0.45, red: 0.55 }), 'south-court-edge', { casts: false }); }
  if (C) { const w = new SB(), b = [[x1, x1 + 1.2, zn - 0.6, zs + 0.4], [77.6, x1, zn - 1.2, zn - 0.02]]; for (const [a, c, d, e] of b) { w.box(a, c, y - 0.1, F + 3.4, d, e, { id: r(), skip: '-y' }); } put(site, SOUTH, w, (SOUTH.green ??= SOUTH.ground('plaster', { foot: -11, top: -4, color: 0xd6e6dc })), 'south-court-walls'); }
  else { const L = []; for (let i = 0; i < 260; i++) { const x = x0 + r() * (x1 - x0), z = zn + r() * (zs - zn); if (inCourt(x, z) && !S.some((q) => { const [a, , c] = q.map(0, 0, 1); return Math.hypot(a - x, c - z) < 2.4; })) L.push([x, y - 0.03, z, 0.08 + 0.26 * r() ** 2, r()]); } scrubOn(site, L, 'south-court-weeds'); }
  // B's two slabs; the beasts on them as built
  const q = S[1], foot = q.n * q.t + 0.55; st.at(q.map); for (const e of [-1, 1]) { const a = e * (q.w / 2 + TH / 2); if (C) st.box(a - 0.3, a + 0.3, y - 0.1, y + 0.1, foot, foot + 1.55, { id: 0.6, skip: '-y' }); else st.rock(a - 0.3, a + 0.3, y - 0.1, y + 0.09, foot, foot + 1.55, { id: 0.6 + e * 0.1, fin: 0.7, amp: 0.02, wear: 0.05, step: 0.3, seed: 4 + e, skip: '-y' }); solid.at(q.map); solid.box(a - 0.3, a + 0.3, y, y + (C ? 1.7 : 0.1), foot, foot + 1.55, {}); const f0 = q.map(a - 0.3, 0, foot), f1 = q.map(a + 0.3, 0, foot + 1.55), X9 = [f0[0], f1[0]].sort((p, w) => p - w), Z9 = [f0[2], f1[2]].sort((p, w) => p - w); site.add(contactShade([...X9, ...Z9], y + 0.035, C ? {} : { reach: 0.2, k: 0.28 })); if (C) site.add(contactShade([(X9[0] + X9[1]) / 2 - 0.2, (X9[0] + X9[1]) / 2 + 0.2, Z9[0] + 0.17, Z9[1] - 0.17], y + 0.185 + 0.004, { reach: 0.05, k: 0.4 })); }
  put(site, SOUTH, st, SOUTH.stone({ fresh: C, seed: 7.4, tint: C ? [1.02, 1, 0.96] : [1.1, 1.06, 1.0] }), 'south-court-stone', { noCollide: false });
  const jobs = []; if (C) { const pale = SOUTH.stone({ fresh: true, seed: 3.1, tint: [1.22, 1.17, 1.06] }), dark = SOUTH.lit(taPlain(0x9a9c9a, 0.34)), stand = (kind, m, o) => jobs.push(statue(kind, m, o).then((g) => { SOUTH.casts(g); SOUTH.hook(g); g.userData.noCollide = true; site.add(g); }));
    for (const e of [-1, 1]) { const [x, , z] = q.map(e * (q.w / 2 + TH / 2), 0, foot + 0.775); stand('ibex', pale, { at: [x, y + 0.09, z], turn: Math.PI / 2, scale: 1.02, tone: 0.5 + e * 0.1 }); }
    for (const [i, x] of [65.6, 70.6].entries()) { stand('leopard', dark, { at: [x, F + 0.02, 692.4], turn: Math.PI / 2, tone: 0.4 + i * 0.2 }); solid.at((a, b, c) => [a, b, c]); solid.box(x - 0.2, x + 0.2, F, F + 0.3, 692.0, 692.8, {}); } }
  if (C) { const b = new SB(); b.box(x1 - 0.65, x1, y, y + 0.36, zn + 0.3, zs - 0.45, { skip: '-y' }); put(site, SOUTH, b, SOUTH.green ??= SOUTH.ground('plaster', { foot: -11, top: -4, color: 0xd6e6dc }), 'south-court-bench'); }   // the low bench along the whole eastern wall, 65 cm wide (Tajvidi pp. 118-127: M)
  site.userData.ready = Promise.all(jobs);
  const m = new Mesh(solid.build(), new MeshBasicMaterial({ visible: false })); m.name = 'south-court-solid'; site.add(m); return site;
}
export const meta = {
  id: 'persepolis-site/south-court', name: { fa: 'حیاط گود دشت جنوبی با جان‌پناه کنگره‌دار', en: 'The sunk court of the southern plain with its stepped parapet' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 42, d: 37, h: 1.9 }, sources: ['places/persepolis-site/NOTES.md#the-court-on-the-southern-plain'], budget: { tris: 180000 },
};
export function build(ctx = {}) { return southCourt(ctx.era); }
