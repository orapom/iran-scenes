// The Tripylon's floors and what stands on them today (part 7): the portico, hall and courtyard 2.7 m over the northern court, the western rooms and the southern vestibule 0.9 m higher; the
// benches of the two porticoes, the steps between the levels. Today: pale gravel over the old brick floor, the restored walls of brown clay (whole footings in the west, a kerb in the
// north, nothing in the east, which had washed away), broken stones laid in heaps. As built: floors under a red coat (analogy with the Tachara) on their footings.
import { Mesh } from 'three';
import { FLOORS, FRAMES, NS, TP, WALLS, halfW, tripylonGroup, yF, yW } from './tripylon-plan.js';
import { SB, rnd, vn } from './tachara-geo.js';
import { mudWall } from './hundred-walls.js';
import { RUBBLE, groundAt } from './tripylon-ground.js';
import { stone, ground, gravel, casts, hook } from './tripylon-stone.js';

const BYID = new Map(FRAMES.map((f) => [f.id, f]));
// steps between two levels: from (a0, y0) to (a1, y1) along ax, across [c0, c1]
export const STEPS = [
  ['u', -14.4, -16.94, -14.55, -13.25, 2.74, 3.83, 7], ['v', -10.4, -8.3, -13.05, -11.75, 2.74, 3.69, 6], ['v', 18.0, 16.45, -13.3, -11.9, 2.74, 3.69, 6], ['u', -15.0, -17.0, 22.45, 23.95, 2.74, yW, 6],
];
export function tripylonPlatform(era = 'today') {
  const C = era === 'complete', { site, g } = tripylonGroup('tripylon-platform'), fl = new SB(), b = new SB(), mud = new SB(), r = rnd(4.17);
  for (const [u0, u1, v0, v1, y, here] of FLOORS) {
    if (!C && !here) continue; const n = C ? 1 : Math.ceil((u1 - u0) / 0.9), m = C ? 1 : Math.ceil((v1 - v0) / 0.9), hs = STEPS.filter((s) => s[6] === y && s[0] === 'v' && s[3] > u0 && s[4] < u1 && Math.min(s[1], s[2]) > v0 - 2 && Math.max(s[1], s[2]) < v1 + 2);
    // a floor's stairwells are cut out of it (the steps come up through it)
    let cells = [[u0, u1, v0, v1]]; for (const s of hs) { const [a, c, d, e] = [s[3], s[4], Math.min(s[1], s[2]), Math.max(s[1], s[2])]; cells = cells.flatMap(([p, q, w, z]) => (a >= q || c <= p || d >= z || e <= w ? [[p, q, w, z]] : [[p, a, w, z], [c, q, w, z], [a, c, w, Math.max(w, d)], [a, c, Math.min(z, e), z]].filter(([i, j, k, l]) => j - i > 0.02 && l - k > 0.02))); }
    for (const [p, q, w, z] of cells) { const a = C ? 1 : Math.max(1, Math.round(n * (q - p) / (u1 - u0))), c = C ? 1 : Math.max(1, Math.round(m * (z - w) / (v1 - v0))); fl.grid((s, t) => { const u = p + (q - p) * s, v = w + (z - w) * t; return [u, y - (C ? 0 : 0.03 - 0.035 * (vn(u * 0.5, v * 0.5, 3) - 0.5) - 0.014 * (vn(u * 1.7, v * 1.7, 2) - 0.5)), v]; }, a, c, [0, 1, 0], 0.5, 0); }
    if (y > yF + 0.1 || C) for (const [k, x] of [['-s', u0], ['+s', u1]]) b.q([x, -0.2, v0], [x, y - 0.03, v0], [x, y - 0.03, v1], [x, -0.2, v1], [k === '+s' ? 1 : -1, 0, 0], 0.5, 1);
    if (y > yF + 0.1 || C) for (const [k, z] of [[-1, v0], [1, v1]]) b.q([u0, -0.2, z], [u1, -0.2, z], [u1, y - 0.03, z], [u0, y - 0.03, z], [0, 0, k], 0.5, 1);
  }
  for (const [ax, a0, a1, c0, c1, y0, y1, n] of STEPS) for (let i = 0; i < n; i++) { const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n + (i === n - 1 ? Math.sign(a1 - a0) * 0.12 : 0), y = y0 + (y1 - y0) * (i + 1) / n, o = { id: r(), fin: C ? 0.1 : 0.7, skip: '-y' }, A = [Math.min(p, q), Math.max(p, q)]; ax === 'u' ? b.box(...A, y0 - 0.2, y, c0, c1, o) : b.box(c0, c1, y0 - 0.2, y, ...A, o); }
  // the benches of the porticoes, 0.53 deep, 0.495 high
  const bench = (u0, u1, v0, v1) => (C ? b.box(u0, u1, yF - 0.05, yF + 0.495, v0, v1, { id: r(), skip: '-y' }) : b.rock(u0, u1, yF - 0.05, yF + 0.46, v0, v1, { id: r(), fin: 0.5, amp: 0.03, wear: 0.03, step: 0.5, seed: u0 + v0 }));
  for (const [a, c] of [[-7.88, -2.6], [2.6, 7.88]]) { bench(a, c, -11.05, -10.5); bench(a, c, 10.48, 11.02); } for (const k of [-1, 1]) if (C || k < 0) { bench(...(k < 0 ? [-7.9, -7.36] : [7.36, 7.9]), -14.7, -11.1); bench(...(k < 0 ? [-7.73, -7.2] : [7.2, 7.73]), 11.1, 17.6); }
  if (C) {   // the footings under the outer walls, down to the street on the east
    for (const [q, w, e, z] of [[14.2, 16.94, TP.n, 17.9], [12.96, 15.13, 17.9, 33.4]]) b.box(q + 0.02, w - 0.02, TP.harem - 0.4, yF - 0.02, e + 0.02, z - 0.02, { id: 0.4, fin: 1, skip: '-y' });
    b.box(-15.0, 14.2, 0, yF - 0.02, TP.n + 0.02, -14.7, { id: 0.4, fin: 1, skip: '-y' });
    // out of the north-eastern guardroom, down along the wall to the street by the harem
    const n = 30, y1 = TP.harem, R = (yF - y1) / n; b.box(16.9, 18.7, y1 - 0.4, yF, -13.9, -12.3, { id: 0.35, skip: '-y' }); for (let i = 1; i < n; i++) b.box(16.9, 18.7, y1 - 0.4, yF - i * R, -12.3 + (i - 1) * 0.31, -12.3 + i * 0.31, { id: r(), fin: 0.1, skip: '-y' });
    for (let i = 0; i < 10; i++) b.box(18.62, 18.9, y1 - 0.4, yF - Math.min(29, i * 3) * R + 0.7, i ? -12.3 + (i * 3 - 3) * 0.31 : -13.9, -12.3 + i * 3 * 0.31, { id: r(), skip: '-y' });
  } else {
    // ---------------------------------------------------------------- the clay walls; along the hall's north and east low kerbs of cut stone
    WALLS.forEach((w, i) => { const L = w.lowE ? [[{ ...w, r: [w.r[0], 0, w.r[2], w.r[3]] }, w.low], [{ ...w, r: [0, w.r[1], w.r[2], w.r[3]] }, w.lowE]] : [[w, w.low]], f = w.f && BYID.get(w.f), W = halfW + 0.04;
      for (const [q, h] of L) if (h > 0.6) mudWall(mud, q, { h: Math.max(0.12, h - 0.14), y0: w.fl, low: true, cut: f ? [[f.c - W, f.c + W, -0.3, 99]] : [], seed: i * 1.7 });
      else if (h > 0) { const [u0, u1, v0, v1] = q.r, al = q.ax === 'u', a0 = al ? u0 : v0, a1 = al ? u1 : v1; for (const [p, e] of f && a0 < f.c - W && a1 > f.c + W ? [[a0, f.c - W], [f.c + W, a1]] : f ? [a0 < f.c ? [a0, f.c - W] : [f.c + W, a1]] : [[a0, a1]]) { const n = Math.max(1, Math.round((e - p) / 1.9)); for (let j = 0; j < n; j++) { const x0 = p + (e - p) * j / n + 0.006, x1 = p + (e - p) * (j + 1) / n - 0.006, o = { id: r(), fin: 0.3, skip: '-y' }; al ? b.box(x0, x1, w.fl - 0.1, w.fl + h, v0, v1, o) : b.box(u0, u1, w.fl - 0.1, w.fl + h, x0, x1, o); } } } });
    // the platform's northern edge west and east of the stair, and its torn eastern side: rough blocks in the earth
    for (let v = -14.5; v < 27; v += 1.1 + r() * 1.6) if (r() < 0.62 && (v < RUBBLE.v0 - 0.4 || v > RUBBLE.v1 + 0.4)) { const u = 13.1 + r() * 2.6, h = 0.3 + r() * 0.5; b.rock(u - 0.35 - r() * 0.4, u + 0.4 + r() * 0.3, 1.7, yF - 0.4 + h * 0.8 - Math.max(0, u - 13.6) * 0.45, v - 0.3 - r() * 0.3, v + 0.35 + r() * 0.3, { id: r(), fin: 1.5, amp: 0.14, wear: 0.07, step: 0.28, seed: v }); }
    // broken stones laid out on the floors (photographs, in kind): along the southern portico and in the courtyard's western half
    for (const [u, v, a, c, h] of [[-6.6, 5.9, 0.45, 0.32, 0.42], [-6.9, -5.6, 0.4, 0.5, 0.36], [6.5, 6.4, 0.55, 0.36, 0.5], [6.2, -6.6, 0.4, 0.34, 0.3], [5.4, 12.4, 0.7, 0.45, 0.6], [6.6, 13.6, 0.5, 0.4, 0.42], [4.3, 13.5, 0.36, 0.3, 0.32], [-6.2, 13.3, 0.8, 0.5, 0.55], [-4.9, 14.4, 0.45, 0.4, 0.4], [-11.8, 19.3, 0.6, 0.45, 0.5], [-13.2, 20.4, 0.5, 0.55, 0.45], [-12.4, 21.6, 0.42, 0.34, 0.35], [-13.6, 26.3, 0.7, 0.5, 0.55], [-11.7, 27.0, 0.5, 0.36, 0.42], [6.5, 20.7, 0.6, 0.45, 0.4], [9.4, 24.9, 0.5, 0.5, 0.35], [8.2, 26.6, 0.42, 0.3, 0.3], [5.9, -13.6, 0.5, 0.35, 0.4], [-6.3, -16.4, 0.4, 0.3, 0.32]]) b.rock(u - a, u + a, yF - 0.08, yF + h, v - c, v + c, { id: r(), fin: 1.45, amp: 0.13, wear: 0.05, step: 0.22, seed: u + v, fq: 1.7 });
    for (let i = 0; i < 46; i++) { const u = -14.4 + r() * 5.2, v = 18.6 + r() * 9, q = 0.1 + r() * 0.16; b.rock(u - q, u + q * 1.2, yF - 0.05, yF + q * 1.3, v - q, v + q, { id: r(), fin: 1.5, amp: 0.07, wear: 0.03, step: 0.2, seed: i }); }
    // the dry-stone wall along the eastern edge: fieldstones in rough courses, and under the doorway the great rough blocks of its footing (photograph)
    { const { u, v0, v1, foot } = RUBBLE; let k = 0; for (let v = v0; v < v1 - 0.1; v += 0.545) b.box(u - 0.66, u - 0.13, yF - 2.5, yF - 0.14, v, v + 0.545, { id: 0.1, fin: 1.4, skip: '-y' }); for (let y = -2.3; y < -0.08; k++) { const h = 0.17 + 0.16 * r(); for (let v = v0 + r() * 0.2; v < v1;) { const l = 0.2 + 0.4 * r() * r() + 0.14 * r(), m = v + l / 2, y0 = yF + y + (r() - 0.5) * 0.09, d = 0.09 * r(); if (y0 + h > foot(m) - 0.1 && Math.abs(m) > 2.35) b.rock(u - 0.62, u + 0.02 - d, y0 + 0.012, Math.min(yF - 0.04, y0 + h + 0.02 * r()), v + 0.008, v + l - 0.008, { id: r(), fin: 1.2, amp: 0.1, wear: 0.075, step: 0.19, seed: k * 3.1 + v, fq: 2.6, skip: '-s' }); v += l; } y += h; }
      for (const [a, c, y0, y1, e] of [[-2.5, -0.9, -0.62, -0.06, 0.25], [-0.86, 1.05, -0.6, -0.08, 0.1], [1.1, 2.5, -0.64, -0.05, 0.3], [-2.7, -0.2, -1.25, -0.64, 0.75], [-0.1, 2.7, -1.3, -0.66, 0.6], [-3.0, -1.3, -2.1, -1.27, 1.25], [-1.2, 0.8, -2.2, -1.32, 1.05], [0.9, 3.1, -2.2, -1.32, 1.4]]) b.rock(u - 0.8, u + e, yF + y0, yF + y1, a, c, { id: r(), fin: 1.4, amp: 0.24, wear: 0.12, step: 0.17, seed: a * 3 + y0, fq: 1.9 }); }
    // the fallen lintel piece and slabs below the eastern doorway
    for (const [u, v, a, c, h] of [[13.0, 4.3, 0.7, 0.5, 0.7], [13.4, -3.6, 0.5, 0.6, 0.5], [13.9, 1.9, 0.35, 0.4, 0.3]]) { const y = groundAt(u, v); b.rock(u - a, u + a, y - 0.3, y + h, v - c, v + c, { id: r(), fin: 1.3, amp: 0.1, wear: 0.05, step: 0.24, seed: u - v }); }
    // along the hall's western side the finds laid out between the clay wall and the rope, and two heaps of small rubble before the northern doorway's western flank (the same photograph, the satellite)
    for (const [u, v, a, c, h] of [[-7.1, -1.6, 0.42, 0.5, 0.42], [-7.2, -0.4, 0.34, 0.42, 0.5], [-7.0, 0.7, 0.45, 0.36, 0.36], [-7.15, 1.9, 0.36, 0.5, 0.46], [-6.9, 3.3, 0.5, 0.4, 0.4], [-7.1, 4.6, 0.36, 0.42, 0.5], [-6.3, -2.6, 0.3, 0.36, 0.3], [-6.2, 1.4, 0.3, 0.26, 0.3]]) b.rock(u - a, u + a, yF - 0.08, yF + h, v - c, v + c, { id: r(), fin: 1.4, amp: 0.12, wear: 0.05, step: 0.22, seed: u * 2 + v, fq: 1.7 });
    for (const [cu, cv, R0, n, H] of [[-5.3, -6.9, 1.15, 120, 0.6], [-3.6, -5.6, 0.95, 60, 0.28]]) for (let i = 0; i < n; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * R0, q = 0.055 + r() * 0.075, u = cu + Math.cos(a) * d, v = cv + Math.sin(a) * d * 0.8, y = yF + H * Math.max(0, 1 - d / R0) * (0.55 + 0.45 * r()); b.rock(u - q, u + q * 1.3, y - 0.05, y + q * 1.3, v - q, v + q, { id: r(), fin: 1.4, amp: 0.04, wear: 0.025, step: 0.2, seed: i * 1.3 + cu, fq: 3 }); }
  }
  const m = new Mesh(b.build(), stone({ fresh: C, seed: 2.9 })), f = new Mesh(fl.build(), C ? ground('plaster', { foot: -50, top: 90, color: 0xc8735a, roughness: 0.7 }) : gravel()); m.name = 'tripylon-stones'; f.name = 'tripylon-floor'; casts(m); hook(m); hook(f); g.add(m, f);
  if (mud.tris) { const q = new Mesh(mud.build(), ground('mud')); q.name = 'tripylon-clay-walls'; casts(q); hook(q); g.add(q); }
  site.userData.tris = b.tris + fl.tris + mud.tris; void NS; return site;
}
export const meta = {
  id: 'persepolis-site/tripylon-platform', name: { fa: 'کف و پای دیوارهای کاخ سه‌دروازه', en: 'The Tripylon\'s floors and footings' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 63, d: 54, h: 4.5 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-7-the-tripylon'], budget: { tris: 175000 },
};
export function build(ctx = {}) { return tripylonPlatform(ctx.era); }
