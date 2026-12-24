// The Hadish as built (part 6; complete state only: today its stones alone stand). How sure each choice is: PLAN.md, "Part 6".
//  - mud-brick walls between the stone frames, plastered pale, on the measured plan: hall, portico, the two apartments with their alcoves, the southern rooms, guardrooms, the stair
//    to the roof, the thick northern towers; doors where the report found their pivots;
//  - cedar beams on the columns in the antae's height, joists, planks, an earth roof with a stepped parapet;
//  - the upper court's walls, niched outside, the western gate passage and the eastern gate with its four columns.
import { Mesh } from 'three';
import { HD, WALLS, FRAMES, KIND, G, halfW, fullTop, hadishGroup, yF } from './hadish-plan.js';
import { SB } from './tachara-geo.js';
import { ground, casts, hook, lit } from './hadish-stone.js';
import { palaceLeaf, bronzeLook, goldLook } from './hall-doors.js';
import { mudWall } from './hundred-walls.js';
import { merlons } from './hundred-hall.js';

const Y = (h) => yF + h, BYID = new Map(FRAMES.map((f) => [f.id, f]));
// a ceiling under a flat earth roof: beams along u at `rows`, joists, planks; the roof's body to `top`
export function ceiling(wood, wall, [u0, u1, v0, v1], y0, by, top, rows, { bw = 0.24, js = 0.55, bh = 0.44 } = {}) {   // bh: the beams' height; over 0.44 a second beam lies on the first
  const bt = by + bh, jt = bt + 0.22, y = (h) => y0 + h; for (const v of rows) { wood.box(u0, u1, y(by), y(by + 0.44), v - bw, v + bw, { id: Math.abs(v) % 1, skip: '-s +s' }); if (bh > 0.44) wood.box(u0, u1, y(by + 0.44), y(bt), v - bw + 0.03, v + bw - 0.03, { id: (Math.abs(v) + 0.4) % 1, skip: '-s +s' }); }
  for (let u = u0 + js / 2; u < u1; u += js) wood.box(u - 0.09, u + 0.09, y(bt), y(jt), v0, v1, { id: Math.abs(u) % 1, skip: '-d +d' });
  wood.q([u0, y(jt), v0], [u1, y(jt), v0], [u1, y(jt), v1], [u0, y(jt), v1], [0, -1, 0], 0.5); wall.box(u0, u1, y(jt + 0.003), y(top), v0, v1, {});
}
export const parapet = (b, [u0, u1, v0, v1], y, th = 0.45, sides = 'nsew') => { if (sides.includes('s')) merlons(b, u0, u1, (s, yy, z) => [s, yy, v1 - z], y, th, 1.15, 1.0); if (sides.includes('n')) merlons(b, u0, u1, (s, yy, z) => [s, yy, v0 + z], y, th, 1.15, 1.0); if (sides.includes('w')) merlons(b, v0, v1, (s, yy, z) => [u0 + z, yy, s], y, th, 1.15, 1.0); if (sides.includes('e')) merlons(b, v0, v1, (s, yy, z) => [u1 - z, yy, s], y, th, 1.15, 1.0); };

export function hadishHall(era = 'today') {
  const { site, g } = hadishGroup('hadish-hall'); if (era !== 'complete') return site;
  const wall = new SB(), wood = new SB(), door = new SB(), brz = new SB(), gld = new SB(), RT = HD.roof, B = HD.beam;
  // ---------------------------------------------------------------- the walls, cut for the frames; a niche keeps the wall behind it
  WALLS.forEach((w, i) => {
    const fs = (w.f || []).map((k) => BYID.get(k)), cut = fs.map((f) => [f.c - halfW(f.k) + 0.01, f.c + halfW(f.k) - 0.01, f.k === 'W' ? 0.39 : -0.3, fullTop(f.k) - 0.01]); mudWall(wall, w, { h: RT, y0: yF, low: false, cut, seed: i });
    for (const f of fs) if (f.niche) { const back = f.t - f.niche * f.T / 2, a = f.c - halfW('W'), c = f.c + halfW('W'), q = f.niche > 0 ? [w.r[0], back] : [back, w.r[1]]; wall.box(...q, Y(0.38), Y(fullTop('W')), a, c, {}); }
  });
  // ---------------------------------------------------------------- the ceilings
  const q = (n) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * G);
  ceiling(wood, wall, [-13.3, 13.3, -13.35, 13.35], yF, B, RT, q(6)); ceiling(wood, wall, [-13.3, 13.3, -25.4, -15.5], yF, B, RT, [-19.72, -23.53]);
  for (const s of [-1, 1]) { const u = (a, b) => (s > 0 ? [a, b] : [-b, -a]); ceiling(wood, wall, [...u(15, 26.45), -5.65, 5.75], yF, B, RT, [-G / 2, G / 2]); ceiling(wood, wall, [...u(14.8, 26.45), 7.25, 14.05], yF, 5.6, RT, []); ceiling(wood, wall, [...u(15, 26.45), -15.0, -7.1], yF, 5.6, RT, []); ceiling(wood, wall, [...u(14.8, 26.45), -23.5, -15.5], yF, 5.6, RT, []); }
  wall.q([-28.05, Y(RT - 0.02), -25.1], [28.05, Y(RT - 0.02), -25.1], [28.05, Y(RT - 0.02), 15.1], [-28.05, Y(RT - 0.02), 15.1], [0, 1, 0]);
  // the portico's eaves, beam on beam; the parapets
  for (const [y0, y1, z] of [[B, B + 0.45, 0], [B + 0.45, B + 0.85, 0.12], [B + 0.85, B + 1.2, 0.24], [B + 1.2, RT, 0.36]]) wood.box(-13.3, 13.3, Y(y0), Y(y1), -25.0 - z, -24.3, { id: y0 % 1 });
  parapet(wall, [-HD.W, HD.W, HD.n + 2.36, HD.s], Y(RT), 0.45, 'ew'); merlons(wall, -HD.W, HD.W, (s, yy, z) => [s, yy, HD.s - z], Y(RT), 0.45, 1.15, 1.0); merlons(wall, -17.7, 17.7, (s, yy, z) => [s, yy, -25.45 + z], Y(RT), 0.45, 1.15, 1.0);
  for (const s of [-1, 1]) { const u = s > 0 ? [17.78, HD.W] : [-HD.W, -17.78]; wall.box(...u, Y(RT - 0.02), Y(RT + 1.5), HD.n, -23.48, { skip: '-y' }); parapet(wall, [...u, HD.n, -23.48], Y(RT + 1.5)); }   // the towers, a little higher
  // ---------------------------------------------------------------- the stair to the roof (room 15): round a square newel
  { wall.box(19.95, 21.55, Y(0), Y(RT), -22.35, -18.0, {}); const P = [[22.05, -17.3], [22.05, -22.9], [19.45, -22.9], [19.45, -17.3]], per = []; let L = 0; for (let i = 0; i < 4; i++) { const a = P[i], c = P[(i + 1) % 4], l = Math.hypot(c[0] - a[0], c[1] - a[1]); per.push([a, c, L, l]); L += l; }
    for (let i = 0; i < 58; i++) { const s = (i * 0.33) % L, e = per.find((p) => s >= p[2] && s < p[2] + p[3]), t = (s - e[2]) / e[3], u = e[0][0] + (e[1][0] - e[0][0]) * t, v = e[0][1] + (e[1][1] - e[0][1]) * t, al = Math.abs(e[1][1] - e[0][1]) > 1, y = (i + 1) * RT / 58; al ? wall.box(u - 0.5, u + 0.5, Y(y - 0.34), Y(y), v - 0.18, v + 0.18, {}) : wall.box(u - 0.18, u + 0.18, Y(y - 0.34), Y(y), v - 0.55, v + 0.55, {}); } }
  // ---------------------------------------------------------------- the doors, single leaves standing open into the rooms (the report's plan)
  for (const [id, hinge, into] of [['south', 1, -1], ['nE', -1, 1], ['nW', -1, 1], ['east', 1, 1], ['west', 1, -1], ['9S', 1, 1], ['9N', 1, -1], ['10S', -1, 1], ['10N', -1, -1]]) {
    const f = BYID.get(id), K = KIND[f.k], w = K.w, d0 = into * f.T / 2, an = 96 * Math.PI / 180, c = Math.cos(an), sn = Math.sin(an), sx = hinge * w / 2;
    const M = (a, y, t) => { const x = sx - hinge * (a * c + t * sn), z = d0 + into * (a * sn - t * c) + into * 0.05; return f.ax === 'u' ? [f.c + x, y, f.t + z] : [f.t + z, y, f.c - x]; };
    palaceLeaf(door.at(M), brz.at(M), gld.at(M), w, Y(0.07), Y(K.h + 0.04));
  }
  // the benches along the portico's walls
  for (const [a, c] of [[-13.2, -9.6], [-5.7, 5.7], [9.6, 13.2]]) wall.box(a, c, Y(0), Y(0.42), -15.55, -15.12, {}); for (const s of [-1, 1]) wall.box(s > 0 ? 12.82 : -13.25, s > 0 ? 13.25 : -12.82, Y(0), Y(0.42), -23.4, -18.95, {});
  // ---------------------------------------------------------------- the upper court: its walls, the western passage, the eastern gate
  const CW = 5.2, GT = 7.7, cw = (r, ax, o = [], n = 0, h = CW) => mudWall(wall, { r, ax, o, n }, { h, y0: yF, low: false, seed: r[0] });
  cw([-25.87, -23.2, -58, HD.n], 'v', [[-42.77, 1.74]], -1); cw([-19.75, -17.8, -58, HD.n], 'v', [[-42.6, 1.95]]); cw([-23.2, -19.75, -40.0, -38.6], 'u', [[-21.5, 1.3]]); cw([-23.2, -19.75, -46.0, -44.6], 'u', [[-21.5, 1.3]]);
  for (const r of [[23.65, 25.87, -30.7, HD.n], [23.65, 25.87, -58, -47.2]]) cw(r, 'v', [], 1); for (const r of [[17.8, 20.1, -30.7, HD.n], [17.8, 20.1, -58, -47.2]]) cw(r, 'v', []);
  cw([17.5, 33.6, -33.3, -30.7], 'u', [[22.0, 1.2]], 1, GT); cw([17.5, 33.6, -47.2, -44.5], 'u', [[22.0, 1.2]], -1, GT); cw([31.0, 33.6, -44.5, -33.3], 'v', [[-38.95, 2.2]], 1, GT); cw([17.5, 20.2, -44.5, -33.3], 'v', [[-38.95, 2.2]], -1, GT);
  ceiling(wood, wall, [20.1, 31.1, -44.6, -33.2], yF, 6.3, GT, [-37.1, -40.85]); parapet(wall, [17.5, 33.6, -47.2, -30.7], Y(GT));
  for (const [a, c, u, t] of [[-58, -27.6, -25.87, 1], [-58, -27.6, -17.8, -1], [-30.7, -27.6, 25.87, -1], [-58, -47.2, 25.87, -1], [-58, -47.2, 17.8, 1]]) merlons(wall, a, c, (s, yy, z) => [u + t * z, yy, s], Y(CW), 0.4, 1.1, 0.9);
  ceiling(wood, wall, [-23.25, -19.7, -58, HD.n], yF, 4.0, CW - 0.02, []); wall.box(-23.25, -19.7, Y(4.7), Y(CW - 0.01), -58, HD.n, {});
  const T = (b, m, n) => { const o = new Mesh(b.build(), m); o.name = n; casts(o); hook(o); g.add(o); return o; };
  T(wall, ground('plaster', { foot: yF, top: Y(RT) }), 'hadish-walls'); T(wood, ground('beam', { color: 0xd8cfc6 }), 'hadish-ceiling'); T(door, ground('door', { color: 0xb59a8a }), 'hadish-doors'); for (const [b, m, n] of [[brz, bronzeLook(), 'bronze'], [gld, goldLook(), 'gold']]) T(b, lit(m, { roof: true }), 'hadish-doors-' + n).userData.noCollide = true;
  site.userData.tris = wall.tris + wood.tris + door.tris; return site;
}
export const meta = {
  id: 'persepolis-site/hadish-hall', name: { fa: 'کاخ هدیش، کامل', en: 'The Hadish as built' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 61.7, d: 73.6, h: 13 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-6-the-hadish-and-the-palaces-d-g-h'], budget: { tris: 120000 },
};
export function build(ctx = {}) { return hadishHall(ctx.era ?? 'complete'); }
