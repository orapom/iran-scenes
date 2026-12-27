// The fort on Kuh-e Rahmat as built: no solid wall but a CORRIDOR along the ridge with walls, rooms and towers on both sides. Dug 1968-73 (Tajvidi 1976, pp. 188-213, plan fig. 136: M): the corridor 1.40 m wide at its door, then more than a metre wider, bending with the
// ridge; outer walls of 2.5 to 3 m, 7 to 8 m in all; outside pilasters and recesses by turns "like teeth", 2.3 m wide, 2.3 m apart, standing out 0.6 to 1 m; slits in the recesses;
// between pilasters seats of masonry; towers about 13.5 m broad every 28 m, on the outer side, with two or three long rooms side by side; barrel vaults of mud brick under flat roofs; the outside plastered WHITE with ornament in OCHRE RED "to be seen from afar",
// the rooms inside green. Ours (A): every height, the merlons, WHICH ornament the red was (here a band under the merlons: no page tells), everything outside the dug 86 m. Line: mountain-wall.js. One stretch, where the dig was, is hollow and can be walked.
import { whole } from './slices.js';
import { Mesh, MeshBasicMaterial } from 'three';
import { terraceGroup } from './frame.js';
import { SB } from './tachara-geo.js';
import { EAST } from './edge-light.js';
import { put } from './mudworks.js';
import { landY } from './kit.js';
import { RIDGE } from './mountain-wall.js';
// Slits (pp. 189, 191): OUTSIDE, in the recesses, loopholes whose shape he does not give (so plain narrow slits), painted ochre within so as to be dark, "nearly all" stopped with pieces of stone in antiquity; INSIDE, about a metre over the floor, narrow blind niches shaped like an arrow, some
// painted ochre too: ornament, or for weapons (O). Their sizes are ours. The walls' tops run with the slope (ours): no step from bay to bay.
import { sheet } from './pier-face.js';
import { FILL, OCHRE, Slots, WALL, slotLook } from './pier-slot.js';

export const FORT = { cor: 1.1, inn: 3.7, out: 3.9, bay: 4.6, pil: 2.3, deep: 0.8, tower: 13.5, pitch: 28, reach: 6.1, wall: 6.2, over: 2.6, dug: 11 };   // d > 0: toward the terrace; over: a tower's height over the wall's; dug: the ridge's stretch with its inside
const HOLE = { w: 0.16, h: 1.35, head: 0, tip: 0, deep: 0.6, foot: 0.2 }, NICHE = { w: 0.11, h: 1.05, head: 0.21, tip: 0.25, deep: 0.3, foot: 0.08 }, hash = (n) => { const s = Math.sin(n * 91.7) * 9631.7; return s - Math.floor(s); };
export const mountainFort = whole(function* mountainFort() {
  const site = terraceGroup('mount-wall'), w = new SB(), red = new SB(), earth = new SB(), inside = new SB(), floor = new SB(), solid = new SB(), slits = new Slots(), niches = new Slots(), F = FORT, id = (s, y, d) => [s, y, d], G = (x, z) => landY(x, z, true);
  // a parapet along u from 0 to L, its foot on the line ya..yb: P(u, y, t), t inward from the face: a breast wall that hides the walk, stepped merlons on it, the red band under it
  const crown = (P, L, ya, yb) => { const Y = (u) => ya + (yb - ya) * u / L, B = 0.7, th = 0.5, k = Math.max(1, Math.round(L / 1.15)), q = L / k; w.at(P);
    w.q([0, ya, -0.05], [L, yb, -0.05], [L, yb + B, -0.05], [0, ya + B, -0.05], [0, 0, -1]); w.q([0, ya, th], [L, yb, th], [L, yb + B, th], [0, ya + B, th], [0, 0, 1]); w.q([0, ya + B, -0.05], [L, yb + B, -0.05], [L, yb + B, th], [0, ya + B, th], [0, 1, 0]); w.q([0, ya, -0.05], [L, yb, -0.05], [L, yb, 0], [0, ya, 0], [0, -1, 0]);
    for (let i = 0; i < k; i++) { const c = (i + 0.5) * q; for (let t = 0; t < 4; t++) { const h = q * (0.47 - t * 0.12), y0 = Y(c) + B + t * 0.24; w.box(c - h, c + h, t ? y0 : Math.min(Y(c - h), Y(c + h)) + B - 0.01, y0 + 0.24, 0, th - 0.08, { skip: '-y' }); } }
    red.at(P).q([0, ya - 0.62, -0.04], [L, yb - 0.62, -0.04], [L, yb - 0.2, -0.04], [0, ya - 0.2, -0.04], [0, 0, -1]); w.at(id); red.at(id); };
  // how high the ground stands round each bend of the line: the walls' tops meet there
  const knot = RIDGE.map(([x, z]) => { let h = -99; for (let i = -1; i < 9; i++) h = Math.max(h, i < 0 ? G(x, z) : G(x + 3.5 * Math.cos(i * 0.785), z + 3.5 * Math.sin(i * 0.785))); return h + F.wall; });
  // half of each bend, signed, as a tangent: the two walls' lines at the depth d meet d times that far from the bend
  const bend = RIDGE.map((p, i) => { const a = RIDGE[i - 1], b = RIDGE[i + 1]; if (!a || !b) return 0; const u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]]; return Math.tan(Math.atan2(v[1] * u[0] - v[0] * u[1], u[0] * v[0] + u[1] * v[1]) / 2); });
  for (let k = 1; k < RIDGE.length; k++) { yield;
    const [x0, z0] = RIDGE[k - 1], [x1, z1] = RIDGE[k], L = Math.hypot(x1 - x0, z1 - z0), cx = (x1 - x0) / L, cz = (z1 - z0) / L, M = (s, y, d) => [x0 + cx * s - cz * d, y, z0 + cz * s + cx * d], at = (s, d) => { const p = M(s, 0, d); return G(p[0], p[2]); }, dug = k === F.dug, fy0 = at(0, 0), fy1 = at(L, 0), FY = (s) => fy0 + (fy1 - fy0) * s / L + 0.9;
    const span = (a, b, d0, d1) => { let lo = 1e9, hi = -1e9; const n = Math.ceil((b - a) / 1.2), m = Math.ceil((d1 - d0) / 1.5); for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const y = at(a + (b - a) * i / n, d0 + (d1 - d0) * j / m); lo = Math.min(lo, y); hi = Math.max(hi, y); } return [lo, hi]; };
    // the walls' top along the stretch: over the highest ground across it, smoothed, one line from bend to bend
    const N = Math.max(2, Math.round(L / F.bay)), raw = Array.from({ length: N + 1 }, (_, i) => span(Math.max(0, (i - 0.5) * L / N), Math.min(L, (i + 0.5) * L / N), -F.out, F.inn)[1] + F.wall); let line = raw.slice(); line[0] = knot[k - 1]; line[N] = knot[k];
    for (let r = 0; r < 4; r++) line = line.map((y, i) => (i && i < N ? Math.max((line[i - 1] + 2 * y + line[i + 1]) / 4, raw[i] - 1.2) : y));
    const top = (s) => { const u = Math.min(N, Math.max(0, s / L * N)), i = Math.min(N - 1, Math.floor(u)); return line[i] + (line[i + 1] - line[i]) * (u - i); };
    // one face, looking toward g (-1, +1), at the depth d from a to b: pilasters `pil` on it, a slit in every recess between two of them, a seat of masonry under it; roof(s): the face's own top
    const face = (a, b, foot, d, g, pil, roof, turn = false) => { const O0 = M(0, 0, 0), O1 = turn ? M(g, 0, 0) : M(0, 0, g), O = [O1[0] - O0[0], 0, O1[2] - O0[2]], P = turn ? (s, y, e) => M(d - g * e, y, s) : (s, y, e) => M(s, y, d - g * e), cuts = [a, ...pil, b], gr = (s, e) => { const p = P(s, 0, -e); return G(p[0], p[2]); };
      for (let i = 0; i + 1 < cuts.length; i++) { const u0 = cuts[i], u1 = cuts[i + 1], full = i && i + 2 < cuts.length, m = (u0 + u1) / 2, low = Math.min(roof(u0), roof(u1), roof(m)) - 1.2, y = gr(m, 0.6) + 1.0, r = hash(k * 31 + i * 7 + a + g * 3), has = full && y + HOLE.h < low; sheet(w, P, O, u0, u1, foot, low, has ? [{ c: m, y, shape: HOLE, kind: r < 0.85 ? FILL : OCHRE, seed: r * 50 + i, stop: 0.1 + 0.12 * hash(r * 9) }] : [], slits);
        for (let j = 0, n = Math.max(1, Math.round((u1 - u0) / 2.4)); j < n; j++) { const p = u0 + (u1 - u0) * j / n, q = u0 + (u1 - u0) * (j + 1) / n; w.q(P(p, low, 0), P(q, low, 0), P(q, roof(q), 0), P(p, roof(p), 0), O); }
        if (has) { w.at(P).box(m - 0.72, m + 0.72, foot, y - 0.55, -0.5, 0, { skip: '-y +d' }); w.at(id); } }
      for (const c of pil) { w.at(P).box(c - F.pil / 2, c + F.pil / 2, foot, Math.min(roof(c - F.pil / 2), roof(c + F.pil / 2)) - 1.05, -F.deep, 0, { skip: '-y +d' }); w.at(id); } };
    const n = Math.max(1, Math.round(L / F.pitch)), T = Math.min(F.tower, L * 0.55 / n), cuts = []; for (let i = 0; i < n; i++) cuts.push([(i + 0.5) * L / n - T / 2, (i + 0.5) * L / n + T / 2]);
    const deck = (a, b, ya, yb, d0, d1, a1 = a, b1 = b) => { for (const [B, e] of [[w, 0], [earth, 0.03]]) { B.at(M).q([a, ya + e, d0], [b, yb + e, d0], [b1, yb + e, d1], [a1, ya + e, d1], [0, 1, 0], 0.4, 0); B.at(id); } }, S0 = (d) => d * bend[k - 1], S1 = (d) => L - d * bend[k];   // where the face at the depth d begins and ends
    // the curtains between the towers; at the ridge's bends they run on into one another
    const gaps = [0, ...cuts.flat(), L]; for (let i = 0; i < gaps.length; i += 2) { const a = gaps[i], b = gaps[i + 1], first = a < 0.01, last = b > L - 0.01, ea = first ? -1.6 : a, eb = last ? L + 1.6 : b, A = (d) => (first ? S0(d) : a), Z = (d) => (last ? S1(d) : b), foot = span(ea, eb, -F.out - 1, F.inn + 1)[0] - 2.5, m = Math.max(1, Math.round((b - a) / F.bay)), pil = Array.from({ length: m }, (_, j) => a + (b - a) * (j + 0.5) / m), S = [a, ...Array.from({ length: N - 1 }, (_, j) => (j + 1) * L / N).filter((s) => s > a + 0.3 && s < b - 0.3), b];
      for (const [d, g] of [[-F.out, -1], [F.inn, 1]]) face(A(d), Z(d), foot, d, g, pil, top);
      for (let j = 0; j + 1 < S.length; j++) { const p = S[j], q = S[j + 1], ya = top(p), yb = top(q), P = (d) => (j ? p : A(d)), Q = (d) => (j + 2 < S.length ? q : Z(d)); deck(P(-F.out), Q(-F.out), ya, yb, -F.out, F.inn, P(F.inn), Q(F.inn)); for (const [d, g] of [[-F.out, -1], [F.inn, 1]]) crown((u, y, t) => M(P(d) + u, y, d - g * t), Q(d) - P(d), ya, yb); w.at(M); if (dug) { const c = Math.max(FY(p), FY(q)) + 3.3; w.mass(p, q, foot, Math.min(ya, yb), F.cor, F.inn); w.mass(p, q, foot, Math.min(ya, yb), -F.out, -F.cor); w.mass(p, q, c, Math.min(ya, yb), -F.cor, F.cor); } else w.mass(p, q, foot, Math.min(ya, yb), -F.out, F.inn); w.at(id); }
      if (k === 1 && !i) face(-F.out, F.inn, foot, 0, -1, [], () => top(0), true); if (k === RIDGE.length - 1 && i + 2 >= gaps.length) face(-F.out, F.inn, foot, L, 1, [], () => top(L), true); }
    // the towers: over the corridor and out before the outer face
    cuts.forEach(([a, b]) => { const D = F.out + F.reach, y = Math.max(top(a), top((a + b) / 2), top(b), span(a, b, -D, F.inn)[1] + F.wall - 1) + F.over, foot = span(a - 1, b + 1, -D - 1, F.inn + 1)[0] - 2.5, H = () => y, c = (a + b) / 2, pil = [a + F.pil / 2, c, b - F.pil / 2];
      face(a, b, foot, -D, -1, pil, H); face(a, b, foot, F.inn, 1, pil, H); for (const [s, g] of [[a, -1], [b, 1]]) { face(-D, -F.out, foot, s, g, [-D + F.pil / 2, -F.out - F.pil / 2], H, true); face(-F.out, F.inn, top(s) - 0.6, s, g, [], H, true); }   // (inside the curtain's own thickness nothing: there the corridor runs through)
      deck(a, b, y, y, -D, F.inn);
      crown((u, h, t) => M(a + u, h, -D + t), b - a, y, y); crown((u, h, t) => M(a + u, h, F.inn - t), b - a, y, y); crown((u, h, t) => M(a + t, h, -D + u), D + F.inn, y, y); crown((u, h, t) => M(b - t, h, -D + u), D + F.inn, y, y);
      w.at(M); if (dug) { const R = ROOMS(a), up = FY(c) + 3.7; w.mass(a, b, foot, y, F.cor, F.inn); w.mass(a, b, up, y, -D, F.cor); for (const [p, q, d0, d1] of R.walls) w.mass(p, q, foot, up, d0, d1); } else w.mass(a, b, foot, y, -D, F.inn); w.at(id); });
    if (dug) hollow({ M, L, FY, T: cuts[0], inside, floor, solid, niches });
  }
  yield;
  const white = () => EAST.ground('plaster', { foot: -90, top: 190, coat: 'white' }), green = () => EAST.ground('plaster', { foot: -90, top: 190 }), off = { casts: false, noCollide: true };
  yield;
  put(site, EAST, w, white(), 'mount-wall-whole'); put(site, EAST, slits, slotLook(white()), 'mount-wall-slits', off); put(site, EAST, red, EAST.ground('plaster', { foot: -90, top: 190, color: 0xb8765c }), 'mount-wall-red', off); put(site, EAST, earth, EAST.ground('plaster', { foot: -90, top: 190, color: 0xd2bd9c }), 'mount-wall-roofs', off);
  yield;
  put(site, EAST, inside, green(), 'mount-fort-inside', off); put(site, EAST, niches, slotLook(green()), 'mount-fort-niches', off); put(site, EAST, floor, EAST.ground('plaster', { foot: -90, top: 190, color: 0xb9a98d }), 'mount-fort-floor', { casts: false });
  const m = new Mesh(solid.build(), new MeshBasicMaterial({ side: 2 })); m.name = 'mount-fort-solid'; m.layers.disableAll(); site.add(m); site.userData.tris = w.tris + red.tris + slits.tris; return site;
});
// the dug tower's rooms: two long ones side by side, a passage from the corridor into the first, a door from it into the second (after rooms 7 and 8 of the plan)
export const ROOMS = (a) => { const o = -FORT.out, b = a + FORT.tower, r0 = a + 2.4, r1 = b - 2.4; return { r0, r1, r7: [r0, r1, o - 2.3, o - 0.6], r8: [r0, r1, o - 5.0, o - 3.3], way: [r1 - 1.3, r1 - 0.2, o - 0.6, -FORT.cor], door: [r0 + 0.5, r0 + 1.5, o - 3.3, o - 2.3],
  walls: [[a, r1 - 1.3, o - 0.6, -FORT.cor], [r1 - 0.2, b, o - 0.6, -FORT.cor], [a, r0, o - FORT.reach, o - 0.6], [r1, b, o - FORT.reach, o - 0.6], [r0, r1, o - FORT.reach, o - 5.0], [r0, r0 + 0.5, o - 3.3, o - 2.3], [r0 + 1.5, r1, o - 3.3, o - 2.3]], over: [[r1 - 1.3, r1 - 0.2, o - 0.6, -FORT.cor], [r0 + 0.5, r0 + 1.5, o - 3.3, o - 2.3]] }; };
function hollow({ M, L, FY, T, inside, floor, solid, niches }) {
  const R = ROOMS(T[0]), V = (b) => b.at(M), HIGH = 2.3, LOW = 1.75;
  // a vaulted space from s0 to s1, d0 to d1, vaulted across its short side: green walls up to the springing, the vault, the floor; open: doorways in its walls [side, from, to, how much of a half circle their arch is]: '-d' '+d' '-s' '+s'; arrows: niches like arrows in them [side, at, painted]
  const room = (s0, s1, d0, d1, open = [], sag = 1, { spr = HIGH, arrows = [] } = {}) => { const along = s1 - s0 > d1 - d0, h = (along ? d1 - d0 : s1 - s0) / 2 * sag;
    const wall = (P, a, b, out, side) => { const G = open.filter((o) => o[0] === side).sort((p, q) => p[1] - q[1]), cut = [a, ...G.flatMap((o) => [o[1], o[2]]), b], Y = (u) => FY(P(u)[0]), sq = (B, u0, u1, y0, y1, y2 = y0, y3 = y1) => { const p = P(u0), q = P(u1); V(B).q([p[0], Y(u0) + y0, p[1]], [q[0], Y(u1) + y2, q[1]], [q[0], Y(u1) + y3, q[1]], [p[0], Y(u0) + y1, p[1]], out, 0.5, 0); };
      for (let i = 0; i < cut.length; i += 2) { if (cut[i + 1] - cut[i] < 0.01) continue; sq(solid, cut[i], cut[i + 1], -0.1, 1.9); let u = cut[i];
        for (const [, c, paint] of arrows.filter((q) => q[0] === side && q[1] > cut[i] + 0.3 && q[1] < cut[i + 1] - 0.3).sort((p, q) => p[1] - q[1])) { const H = NICHE.head / 2, y0 = Y(c) + 1.0, y1 = y0 + NICHE.h, col = (u0, u1, f0, f1) => { const p = P(u0), q = P(u1); V(inside).q([p[0], f0(u0), p[1]], [q[0], f0(u1), q[1]], [q[0], f1(u1), q[1]], [p[0], f1(u0), p[1]], out, 0.5, 0); }; sq(inside, u, c - H, -0.1, spr); col(c - H, c + H, (v) => Y(v) - 0.1, () => y0); col(c - H, c + H, () => y1, (v) => Y(v) + spr);
          inside.at((s, y, d) => [s, y, d]); niches.cut((s, y, d) => { const q = P(c + s); return M(q[0] - out[0] * d, y, q[1] - out[2] * d); }, y0, { shape: NICHE, kind: paint ? OCHRE : WALL, wall: inside }); u = c + H; }
        sq(inside, u, cut[i + 1], -0.1, spr); }
      // over a doorway: the wall above its arch
      for (const [, a0, b0, k = 0.5] of G) if (spr > LOW) for (let i = 0; i < 12; i++) { const f = (t) => [a0 + (b0 - a0) * (1 - Math.cos(Math.PI * t)) / 2, LOW + (b0 - a0) / 2 * k * Math.sin(Math.PI * t)], [u0, y0] = f(i / 12), [u1, y1] = f((i + 1) / 12); sq(inside, u0, u1, y0, spr, y1, spr); } };
    wall((s) => [s, d0], s0, s1, [0, 0, 1], '-d'); wall((s) => [s, d1], s0, s1, [0, 0, -1], '+d'); wall((d) => [s0, d], d0, d1, [1, 0, 0], '-s'); wall((d) => [s1, d], d0, d1, [-1, 0, 0], '+s');
    const n = Math.max(2, Math.ceil((along ? s1 - s0 : d1 - d0) / 1.2)); V(inside).grid((u, t) => { const a = Math.PI * t, c = (1 - Math.cos(a)) / 2, s = along ? s0 + (s1 - s0) * u : s0 + (s1 - s0) * c, d = along ? d0 + (d1 - d0) * c : d0 + (d1 - d0) * u; return [s, FY(s) + spr + h * Math.sin(a), d]; }, n, 12, [0, -1, 0], 0.5, 0);
    // the vault's two ends
    for (const [e, o, side] of along ? [[s0, 1, '-s'], [s1, -1, '+s']] : [[d0, 1, '-d'], [d1, -1, '+d']]) { if (spr === LOW && open.some((q) => q[0] === side)) continue; for (let i = 0; i < 12; i++) { const P = (t) => { const a = Math.PI * t, c = (1 - Math.cos(a)) / 2; return along ? [e, FY(e) + spr + h * Math.sin(a), d0 + (d1 - d0) * c] : [s0 + (s1 - s0) * c, FY(s0 + (s1 - s0) * c) + spr + h * Math.sin(a), e]; }, Q = (t) => { const p = P(t); return [p[0], FY(p[0]) + spr, p[2]]; }; V(inside).q(Q(i / 12), Q((i + 1) / 12), P((i + 1) / 12), P(i / 12), along ? [o, 0, 0] : [0, 0, o], 0.5, 0); } }
    V(floor).grid((u, t) => { const s = s0 + (s1 - s0) * u; return [s, FY(s), d0 + (d1 - d0) * t]; }, Math.max(2, Math.ceil((s1 - s0) / 1.5)), 2, [0, 1, 0], 0.5, 0); };
  const c = FORT.cor - 0.02, e = 0.03, D = (o) => ({ spr: LOW, ...o }), row = (side, a, b, step, k = 0) => { const n = Math.max(1, Math.round((b - a) / step)); return Array.from({ length: n }, (_, i) => [side, a + (b - a) * (i + 0.5) / n, (i + k) % 3 !== 2]); };
  room(0.3, L - 1.4, -c, c, [['-d', R.way[0] + e, R.way[1] - e], ['+s', -0.7, 0.7]], 0.62, { arrows: [...row('+d', 1, L - 2, 3.4), ...row('-d', 1, L - 2, 3.4, 1).filter((q) => Math.abs(q[1] - (R.way[0] + R.way[1]) / 2) > 1.1)] }); room(L - 1.45, L + 1.75, -0.7, 0.7, [['-s', -0.7, 0.7], ['+s', -0.7, 0.7]], 0.5, D());
  room(R.way[0] + e, R.way[1] - e, R.way[2] - 0.05, R.way[3] + 0.05, [['-d', R.way[0] + e, R.way[1] - e], ['+d', R.way[0] + e, R.way[1] - e]], 0.5, D()); room(R.r7[0] + e, R.r7[1] - e, R.r7[2] + e, R.r7[3] - e, [['+d', R.way[0] + e, R.way[1] - e], ['-d', R.door[0] + e, R.door[1] - e, 0.9]], 0.8, { arrows: [...row('+d', R.r7[0], R.way[0] - 0.4, 2.6), ...row('-d', R.door[1] + 0.4, R.r7[1], 2.6, 2)] });
  room(R.door[0] + e, R.door[1] - e, R.door[2] - 0.05, R.door[3] + 0.05, [['-d', R.door[0] + e, R.door[1] - e, 0.9], ['+d', R.door[0] + e, R.door[1] - e, 0.9]], 0.9, D()); room(R.r8[0] + e, R.r8[1] - e, R.r8[2] + e, R.r8[3] - e, [['+d', R.door[0] + e, R.door[1] - e, 0.9]], 0.8, { arrows: [...row('-d', R.r8[0], R.r8[1], 2.6), ...row('+d', R.door[1] + 0.4, R.r8[1], 2.6, 1)] });
}
export const meta = {
  id: 'persepolis-site/mountain-fort', name: { fa: 'باروی کوه رحمت، با راهرو و اتاق‌ها', en: 'The fort on Kuh-e Rahmat, with its corridor and rooms' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 385, d: 740, h: 110 }, sources: ['places/persepolis-site/NOTES.md#the-fort-on-kuh-e-rahmat'], budget: { tris: 190000 },
};
export function build() { return mountainFort(); }
