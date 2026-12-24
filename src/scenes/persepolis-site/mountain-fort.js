// The fort on Kuh-e Rahmat as built: no solid wall but a CORRIDOR along the ridge with walls, rooms and towers on both sides. Dug 1968-73 (Tajvidi 1976, pp. 188-213, plan fig. 136: M): the corridor 1.40 m wide at its door, then more than a metre wider, bending with the
// ridge; outer walls of 2.5 to 3 m, 7 to 8 m in all; outside pilasters and recesses by turns "like teeth", 2.3 m wide, 2.3 m apart, standing out 0.6 to 1 m; arrow slits in the recesses, by 330 BC filled with stones and left as shallow niches, some painted ochre red;
// between pilasters seats of masonry; towers about 13.5 m broad every 28 m, on the outer side, with two or three long rooms side by side; barrel vaults of mud brick under flat roofs; the outside plastered WHITE with ornament in OCHRE RED "to be seen from afar",
// the rooms inside green. Ours (A): every height, the merlons, WHICH ornament the red was (here a band under the merlons and the slits: no page tells), everything outside the dug 86 m. Line: mountain-wall.js. One stretch, where the dig was, is hollow and can be walked.
import { Mesh, MeshBasicMaterial } from 'three';
import { terraceGroup } from './frame.js';
import { SB } from './tachara-geo.js';
import { merlons } from './treasury-timber.js';
import { EAST } from './edge-light.js';
import { put } from './mudworks.js';
import { landY } from './kit.js';
import { RIDGE } from './mountain-wall.js';
import { arrow } from './pier-face.js';

export const FORT = { cor: 1.1, inn: 3.7, out: 3.9, bay: 4.6, pil: 2.3, deep: 0.8, tower: 13.5, pitch: 28, reach: 6.1, wall: 6.2, high: 9.2, dug: 11 };   // d > 0: toward the terrace; dug: the ridge's stretch with its inside
export function mountainFort() {
  const site = terraceGroup('mount-wall'), w = new SB(), red = new SB(), earth = new SB(), inside = new SB(), floor = new SB(), solid = new SB(), F = FORT, id = (s, y, d) => [s, y, d];
  for (let k = 1; k < RIDGE.length; k++) {
    const [x0, z0] = RIDGE[k - 1], [x1, z1] = RIDGE[k], L = Math.hypot(x1 - x0, z1 - z0), cx = (x1 - x0) / L, cz = (z1 - z0) / L, M = (s, y, d) => [x0 + cx * s - cz * d, y, z0 + cz * s + cx * d], at = (s, d) => { const p = M(s, 0, d); return landY(p[0], p[2], true); };
    const span = (a, b, d0, d1) => { const g = []; for (let i = 0; i <= 4; i++) for (const d of [d0, (d0 + d1) / 2, d1]) g.push(at(a + (b - a) * i / 4, d)); return [Math.min(...g), Math.max(...g)]; }, dug = k === F.dug, fy0 = at(0, 0), fy1 = at(L, 0), FY = (s) => fy0 + (fy1 - fy0) * s / L + 0.9;
    const deck = (a, b, y, d0, d1) => earth.at(M).q([a, y + 0.02, d0], [b, y + 0.02, d0], [b, y + 0.02, d1], [a, y + 0.02, d1], [0, 1, 0], 0.4, 0), crown = (a, b, y, d, s) => { const A = M(a, 0, d), Z = M(b, 0, d); w.at(id); merlons(w, A[0], A[2], Z[0], Z[2], y, [-cz * -s, cx * -s], { p: 1.15, h: 0.95, cope: 0.18, th: 0.5 }); red.at(id); const o = [-cz * s, cx * s]; red.q([A[0] + o[0] * 0.02, y - 0.62, A[2] + o[1] * 0.02], [Z[0] + o[0] * 0.02, y - 0.62, Z[2] + o[1] * 0.02], [Z[0] + o[0] * 0.02, y - 0.2, Z[2] + o[1] * 0.02], [A[0] + o[0] * 0.02, y - 0.2, A[2] + o[1] * 0.02], [o[0], 0, o[1]], 0.5, 0); };
    // a face of pilasters and recesses from a to b at depth d, looking toward s: the recess is the wall itself, the pilasters stand before it; in each recess a slit and at its foot a seat
    const teeth = (a, b, lo, top, d, s) => { const n = Math.max(1, Math.round((b - a) / F.bay)), q = (b - a) / n; for (let i = 0; i < n; i++) { const c = a + (i + 0.5) * q, e = d + s * F.deep; w.at(M).box(c - F.pil / 2, c + F.pil / 2, lo, top - 1.05, Math.min(d, e), Math.max(d, e), { skip: '-y' });
      const m = n > 1 ? a + i * q : a + 0.75; if (n > 1 && !i) continue; const g = at(m, d + s * 0.5), P = (u, y) => M(u, y, d + s * 0.015), o = M(0, 0, s), z = M(0, 0, 0); arrow(red.at(id), P, m, g + 1.1, [o[0] - z[0], o[2] - z[2]], { w: 0.2, h: 1.5 }); w.at(M).box(m - 0.72, m + (n > 1 ? 0.72 : 0.35), g - 1.5, g + 0.42, Math.min(d, d + s * 0.5), Math.max(d, d + s * 0.5), { skip: '-y' }); } };
    const n = Math.max(1, Math.round(L / F.pitch)), T = Math.min(F.tower, L * 0.55 / n), cuts = []; for (let i = 0; i < n; i++) cuts.push([(i + 0.5) * L / n - T / 2, (i + 0.5) * L / n + T / 2]);
    // the curtains, stepping with the slope bay by bay; at the ridge's bends they run on into one another
    const gaps = [0, ...cuts.flat(), L]; for (let i = 0; i < gaps.length; i += 2) { const a0 = gaps[i], b0 = gaps[i + 1], m = Math.max(1, Math.round((b0 - a0) / F.bay)); for (let j = 0; j < m; j++) { const a = a0 + (b0 - a0) * j / m, b = a0 + (b0 - a0) * (j + 1) / m, ea = a < 0.01 ? -1.6 : a, eb = b > L - 0.01 ? L + 1.6 : b, [lo, hi] = span(a, b, -F.out, F.inn), top = hi + F.wall, foot = lo - 4.5;
      if (dug) { w.at(M).box(ea, eb, foot, top, F.cor, F.inn, { skip: '-y' }); w.box(ea, eb, foot, top, -F.out, -F.cor, { skip: '-y' }); w.box(ea, eb, FY(a) + 3.2, top, -F.cor, F.cor, {}); } else w.at(M).box(ea, eb, foot, top, -F.out, F.inn, { skip: '-y' });
      deck(ea, eb, top, -F.out, F.inn); teeth(a, b, foot, top, -F.out, -1); teeth(a, b, foot, top, F.inn, 1); crown(ea, eb, top, -F.out, -1); crown(ea, eb, top, F.inn, 1); } }
    // the towers: over the corridor and out before the outer face
    cuts.forEach(([a, b]) => { const D = F.out + F.reach, [lo, hi] = span(a, b, -D, F.inn), top = hi + F.high - (hi - lo) * 0.35, foot = lo - 4.5; w.at(M);
      if (dug) { const R = ROOMS(a); w.box(a, b, foot, top, F.cor, F.inn, { skip: '-y' }); w.box(a, b, FY((a + b) / 2) + 3.6, top, -D, F.cor, {}); for (const [p, q, d0, d1] of R.walls) w.box(p, q, foot, FY((a + b) / 2) + 3.6, d0, d1, { skip: '-y' }); for (const [p, q, d0, d1] of R.over) w.box(p, q, FY((p + q) / 2) + 2.05, FY((a + b) / 2) + 3.6, d0, d1, {}); }
      else w.box(a, b, foot, top, -D, F.inn, { skip: '-y' });
      deck(a, b, top, -D, F.inn); teeth(a + 0.2, b - 0.2, foot, top, -D, -1); teeth(a + 0.2, b - 0.2, foot, top, F.inn, 1); crown(a, b, top, -D, -1); crown(a, b, top, F.inn, 1);
      for (const [s, o] of [[a, -1], [b, 1]]) { const A = M(s, 0, -D), Z = M(s, 0, F.inn); w.at(id); merlons(w, A[0], A[2], Z[0], Z[2], top, [-cx * o, -cz * o], { p: 1.15, h: 0.95, cope: 0.18, th: 0.5 }); w.at(M); } });
    if (dug) hollow({ M, L, FY, at, T: cuts[0], inside, floor, solid });
  }
  put(site, EAST, w, EAST.ground('plaster', { foot: -90, top: 190, coat: 'white' }), 'mount-wall-whole'); put(site, EAST, red, EAST.ground('plaster', { foot: -90, top: 190, color: 0xb8765c }), 'mount-wall-red', { casts: false, noCollide: true }); put(site, EAST, earth, EAST.ground('plaster', { foot: -90, top: 190, color: 0xd2bd9c }), 'mount-wall-roofs', { casts: false, noCollide: true });
  put(site, EAST, inside, EAST.ground('plaster', { foot: -90, top: 190, color: 0xd6e6dc }), 'mount-fort-inside', { casts: false, noCollide: true }); put(site, EAST, floor, EAST.ground('plaster', { foot: -90, top: 190, color: 0xb9a98d }), 'mount-fort-floor', { casts: false });
  const m = new Mesh(solid.build(), new MeshBasicMaterial({ side: 2 })); m.name = 'mount-fort-solid'; m.layers.disableAll(); site.add(m); site.userData.tris = w.tris + red.tris; return site;
}
// the dug tower's rooms: two long ones side by side, a passage from the corridor into the first, a door from it into the second (after rooms 7 and 8 of the plan)
export const ROOMS = (a) => { const o = -FORT.out, b = a + FORT.tower, r0 = a + 2.4, r1 = b - 2.4; return { r0, r1, r7: [r0, r1, o - 2.3, o - 0.6], r8: [r0, r1, o - 5.0, o - 3.3], way: [r1 - 1.3, r1 - 0.2, o - 0.6, -FORT.cor], door: [r0 + 0.5, r0 + 1.5, o - 3.3, o - 2.3],
  walls: [[a, r1 - 1.3, o - 0.6, -FORT.cor], [r1 - 0.2, b, o - 0.6, -FORT.cor], [a, r0, o - FORT.reach, o - 0.6], [r1, b, o - FORT.reach, o - 0.6], [r0, r1, o - FORT.reach, o - 5.0], [r0, r0 + 0.5, o - 3.3, o - 2.3], [r0 + 1.5, r1, o - 3.3, o - 2.3]], over: [[r1 - 1.3, r1 - 0.2, o - 0.6, -FORT.cor], [r0 + 0.5, r0 + 1.5, o - 3.3, o - 2.3]] }; };
function hollow({ M, L, FY, T, inside, floor, solid }) {
  const R = ROOMS(T[0]), V = (b) => b.at(M), SPR = 1.75;
  // a vaulted space from s0 to s1, d0 to d1, vaulted across its short side: green walls up to the springing, the vault, the floor; open: gaps in its walls [side, from, to]: '-d' '+d' '-s' '+s'
  const room = (s0, s1, d0, d1, open = [], sag = 1) => { const along = s1 - s0 > d1 - d0, h = (along ? d1 - d0 : s1 - s0) / 2 * sag, wall = (P, a, b, out, side) => { const G = open.filter((o) => o[0] === side).sort((p, q) => p[1] - q[1]), cut = [a, ...G.flatMap((o) => [o[1], o[2]]), b]; for (let i = 0; i < cut.length; i += 2) if (cut[i + 1] - cut[i] > 0.01) { for (const [B, top] of [[inside, SPR], [solid, 1.9]]) { const p = P(cut[i]), q = P(cut[i + 1]); V(B).q([p[0], FY(p[0]) - 0.1, p[1]], [q[0], FY(q[0]) - 0.1, q[1]], [q[0], FY(q[0]) + top, q[1]], [p[0], FY(p[0]) + top, p[1]], out, 0.5, 0); } } };
    wall((s) => [s, d0], s0, s1, [0, 0, 1], '-d'); wall((s) => [s, d1], s0, s1, [0, 0, -1], '+d'); wall((d) => [s0, d], d0, d1, [1, 0, 0], '-s'); wall((d) => [s1, d], d0, d1, [-1, 0, 0], '+s');
    const n = Math.max(2, Math.ceil((along ? s1 - s0 : d1 - d0) / 1.2)); V(inside).grid((u, t) => { const a = Math.PI * t, c = (1 - Math.cos(a)) / 2, s = along ? s0 + (s1 - s0) * u : s0 + (s1 - s0) * c, d = along ? d0 + (d1 - d0) * c : d0 + (d1 - d0) * u; return [s, FY(s) + SPR + h * Math.sin(a), d]; }, n, 12, [0, -1, 0], 0.5, 0);
    // the vault's two ends
    for (const [e, o] of along ? [[s0, 1], [s1, -1]] : [[d0, 1], [d1, -1]]) for (let i = 0; i < 12; i++) { const P = (t) => { const a = Math.PI * t, c = (1 - Math.cos(a)) / 2; return along ? [e, FY(e) + SPR + h * Math.sin(a), d0 + (d1 - d0) * c] : [s0 + (s1 - s0) * c, FY(s0 + (s1 - s0) * c) + SPR + h * Math.sin(a), e]; }, Q = (t) => { const p = P(t); return [p[0], FY(p[0]) + SPR, p[2]]; }; V(inside).q(Q(i / 12), Q((i + 1) / 12), P((i + 1) / 12), P(i / 12), along ? [o, 0, 0] : [0, 0, o], 0.5, 0); }
    V(floor).grid((u, t) => { const s = s0 + (s1 - s0) * u; return [s, FY(s), d0 + (d1 - d0) * t]; }, Math.max(2, Math.ceil((s1 - s0) / 1.5)), 2, [0, 1, 0], 0.5, 0); };
  const c = FORT.cor - 0.02, e = 0.03; room(0.3, L - 1.4, -c, c, [['-d', R.way[0], R.way[1]], ['+s', -0.7, 0.7]], 0.62); room(L - 1.45, L + 1.75, -0.7, 0.7, [['-s', -0.7, 0.7], ['+s', -0.7, 0.7]], 0.5);
  room(R.way[0] + e, R.way[1] - e, R.way[2] - 0.05, R.way[3] + 0.05, [['-d', R.way[0] + e, R.way[1] - e], ['+d', R.way[0] + e, R.way[1] - e]], 0.5); room(R.r7[0] + e, R.r7[1] - e, R.r7[2] + e, R.r7[3] - e, [['+d', R.way[0] + e, R.way[1] - e], ['-d', R.door[0] + e, R.door[1] - e]], 0.8); room(R.door[0] + e, R.door[1] - e, R.door[2] - 0.05, R.door[3] + 0.05, [['-d', R.door[0] + e, R.door[1] - e], ['+d', R.door[0] + e, R.door[1] - e]], 0.9); room(R.r8[0] + e, R.r8[1] - e, R.r8[2] + e, R.r8[3] - e, [['+d', R.door[0] + e, R.door[1] - e]], 0.8);
}
export const meta = {
  id: 'persepolis-site/mountain-fort', name: { fa: 'باروی کوه رحمت، با راهرو و اتاق‌ها', en: 'The fort on Kuh-e Rahmat, with its corridor and rooms' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 385, d: 740, h: 110 }, sources: ['places/persepolis-site/NOTES.md#the-fort-on-kuh-e-rahmat'], budget: { tris: 190000 },
};
export function build() { return mountainFort(); }
