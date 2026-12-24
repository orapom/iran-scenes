// The stand of seats for the evening show, today only: eleven rising rows of moulded chairs in a western block, nine in an eastern one, on a frame of green-painted steel south-east of the Army Road's end, looking south over
// the court of the Hall of a Hundred Columns. A flight of nine plates goes up at its western edge from the boardwalk, another in the middle; a gangway joins the middle aisle to the bank behind. Plan: the satellite (±0.3 m,
// moved 2.6 m south as the Army Road stands here); rows, chairs, steps, rails: the base's round pictures from the air and the ground (refs official/tour-air/06, tour-ground/show-stand-full, base-gallery/khiaban-sepahian).
// Heights: nine steps of the photograph at 18 cm (ours), the rows' rise after the bank behind it (ours).
import { Mesh } from 'three';
import { terraceGroup, topH, yN } from './frame.js';
import { SB, rnd } from './tachara-geo.js';
import { taPlain } from './tachara-ground.js';
import { ROAD } from './hundred-stone.js';
import { Pipes } from './pipework.js';

const A = 6.1 * Math.PI / 180, O = [155.7, -3.7], CA = Math.cos(A), SA = Math.sin(A);
const at = (u, y, v) => [O[0] + u * CA + v * SA, y, O[1] + u * SA - v * CA];   // u along the rows from the west, v toward the back
export const ROWS = 11, P = 1.02, RISE = 0.3, V0 = 1.25, UW = [0, 1.55], UM = [16.0, 17.7], UE = [28.1, 29.1], TOP = 29.1;
const back = (u) => (u < UM[1] ? V0 + ROWS * P + 0.75 : V0 + 9 * P + 0.75);
export function showStand(era = 'today') {
  const site = terraceGroup('court-show-stand'); if (era === 'complete') return site;
  const y0 = topH(...at(8, 0, 0).filter((_, i) => i !== 1)) - 0.04, yF = y0 + 9 * 0.18, steel = new SB(at), walk = new SB(at), seat = new SB(at), wall = new SB(at), rail = new Pipes(), under = new Pipes(), r = rnd(8.8);
  const yR = (k) => yF + k * RISE;
  // the front gangway and each row's floor with its riser; the aisles' steps, two to a row
  walk.box(0, TOP, yF - 0.05, yF, 0, V0, { id: 0.4 }); steel.box(0, TOP, yF - 0.22, yF - 0.05, -0.04, 0.02, {});
  for (const [u0, u1, n] of [[UW[1], UM[0], ROWS], [UM[1], UE[0], 9]]) for (let k = 0; k < n; k++) { const v = V0 + k * P, y = yR(k + 1); walk.box(u0, u1, y - 0.04, y, v, v + P + (k === n - 1 ? 0.75 : 0), { id: r(), skip: '-y' }); steel.box(u0, u1, y - RISE, y - 0.04, v - 0.012, v, { id: r() }); }
  for (const [u0, u1, n] of [[...UW, ROWS], [...UM, ROWS], [...UE, 9]]) for (let k = 0; k < n * 2; k++) { const v = V0 + k * P / 2, y = yF + (k + 1) * RISE / 2; walk.box(u0, u1, y - 0.035, y, v, v + P / 2 + 0.04 + (k === n * 2 - 1 ? 0.75 : 0), { id: r(), skip: '-y' }); steel.box(u0, u1, y - RISE / 2, y - 0.03, v - 0.01, v, { id: r() }); }
  // the two flights up from the ground: plates between green cheeks, a pipe rail either side
  for (const [u0, u1] of [UW, UM]) { for (let k = 0; k < 9; k++) { const v = -(9 - k) * 0.31, y = y0 + (k + 1) * 0.18 - (k === 8 ? 0.004 : 0); walk.box(u0 + 0.05, u1 - 0.05, y - 0.035, y, v, v + 0.34, { id: 0.9 }); steel.box(u0 + 0.05, u1 - 0.05, y - 0.18, y - 0.03, v - 0.01, v, { id: 0.1 }); }
    for (const u of [u0, u1]) { const s = 0.035, B = (a, b, c, d) => { steel.q([u - s, a, b], [u - s, c, d], [u - s, c + 0.3, d], [u - s, a + 0.3, b], [-1, 0, 0]); steel.q([u + s, a, b], [u + s, c, d], [u + s, c + 0.3, d], [u + s, a + 0.3, b], [1, 0, 0]); steel.q([u - s, a + 0.3, b], [u + s, a + 0.3, b], [u + s, c + 0.3, d], [u - s, c + 0.3, d], [0, 1, 0]); steel.q([u - s, a, b], [u + s, a, b], [u + s, a + 0.3, b], [u - s, a + 0.3, b], [0, 0, -1]); }; B(y0 - 0.06, -2.86, yF - 0.14, 0);
      rail.rail([at(u, y0 + 0.24, -2.8), at(u, yF + 0.16, -0.05)], { h: 0.92, every: 1.35, bars: [1] }); } }
  // rails: along the front between the flights, up the western edge, down the eastern one, along the back
  const R = (L, o) => rail.rail(L.map(([u, y, v]) => at(u, y, v)), { h: 1.0, every: 1.9, ...o });
  R([[UW[1], yF, 0.03], [UM[0], yF, 0.03]]); R([[UM[1], yF, 0.03], [TOP - 0.03, yF, 0.03], [TOP - 0.03, yF, V0], [TOP - 0.03, yR(9), V0 + 9 * P], [TOP - 0.03, yR(9), back(TOP) - 0.03], [UM[1], yR(9), back(TOP) - 0.03]]);
  R([[0.03, yF, 0.03], [0.03, yF, V0], [0.03, yR(ROWS), V0 + ROWS * P], [0.03, yR(ROWS), back(0) - 0.03], [UM[0] + 0.1, yR(ROWS), back(0) - 0.03]]);
  // the way from the middle aisle's head to the bank behind
  { const v0 = back(UM[0]), a = at(16.9, 0, v0 + 3.6), yb = topH(a[0], a[2]) + 0.05, n = 8, ya = yR(ROWS); for (let k = 0; k < n; k++) { const y = ya + (yb - ya) * (k + 0.5) / n, v = v0 + k * 3.6 / n; walk.box(16.35, 17.45, y - 0.04, y, v - 0.02, v + 3.6 / n, { id: r() }); } for (const u of [16.35, 17.45]) R([[u, ya, v0], [u, yb, v0 + 3.6]], { every: 1.8 }); }
  // what carries it: rows of standards with their braces, dark between; an ochre wall under the front between the flights
  for (let u = 0.1; u <= TOP; u += 2.88) for (let v = 0.1; v < back(u); v += 2.04) { const k = Math.max(0, Math.floor((v - V0) / P) + 1), top = Math.min(yR(k), yR(u < UM[1] ? ROWS : 9)) - 0.06, p = at(u, 0, v), y = topH(p[0], p[2]) - 0.05; if (top - y < 0.2) continue; under.rod(at(u, y, v), at(u, top, v), 0.03, 5); if (v > 1 && top - y > 0.9) under.rod(at(u, y + 0.15, v), at(u, top - RISE * 2, Math.max(0.1, v - 2.04)), 0.02, 4); }
  for (const u of [0, TOP]) { steel.at((s, y, d) => at(u + s, y, d)); for (let k = 0; k < (u ? 9 : ROWS); k++) steel.box(-0.02, 0.02, yR(k + 1) - RISE - 0.16, yR(k + 1), V0 + k * P, V0 + (k + 1) * P, {}); } steel.at(at);
  for (const [u0, u1] of [[UW[1] + 0.1, UM[0] - 0.1], [UM[1] + 0.1, TOP - 0.4]]) wall.rock(u0, u1, y0 - 0.3, yF - 0.24, 0.12, 0.42, { id: 0.5, fin: 1, amp: 0.02, wear: 0.02, step: 0.7, seed: u0 });
  // the chairs: a moulded shell each, its back curled over, folded arms between; a few stand a little askew
  const prof = [[0.40, 0.40], [0.42, 0.44], [0.22, 0.42], [0.09, 0.42], [0.03, 0.5], [-0.02, 0.68], [-0.05, 0.82], [-0.085, 0.84]], q = (t) => { const i = Math.min(prof.length - 2, Math.floor(t * (prof.length - 1))), f = t * (prof.length - 1) - i; return [0, 1].map((c) => prof[i][c] + (prof[i + 1][c] - prof[i][c]) * f); };
  for (const [u0, u1, n] of [[UW[1] + 0.12, UM[0] - 0.12, ROWS], [UM[1] + 0.12, UE[0] - 0.12, 9]]) { const m = Math.floor((u1 - u0) / 0.53), w = (u1 - u0) / m; for (let k = 0; k < n; k++) for (let i = 0; i < m; i++) { const u = u0 + (i + 0.5) * w, y = yR(k + 1), v = V0 + k * P + 0.62, id = r(), a = (r() - 0.5) * 0.05;
      seat.grid((s, t) => { const [d, h] = q(t), e = (s - 0.5) * 2, c = 0.035 * e * e * (t > 0.45 ? 1 : 0.6); return [u + e * 0.225 * (t > 0.85 ? 0.93 : 1) + a * d, y + h - 0.02 + (t < 0.45 ? c : 0), v - d + (t > 0.45 ? -c : 0)]; }, 2, 7, [0, 1, -1], id, 0);
      steel.box(u + w / 2 - 0.018, u + w / 2 + 0.018, y, y + 0.6, v - 0.12, v - 0.06, { skip: '-y -d' }); steel.box(u + w / 2 - 0.022, u + w / 2 + 0.022, y + 0.58, y + 0.62, v - 0.36, v, { skip: '-y' }); } }
  const T = (b, m, name, o = {}) => { const e = new Mesh(b.build(), m); e.name = name; ROAD.hook(e); if (!o.thin) ROAD.casts(e); if (o.free) e.userData.noCollide = true; site.add(e); return e; }, L = (c, k) => { const m = ROAD.lit(taPlain(c, k)); m.side = 2; return m; };
  T(walk, L(0xa3a496, 0.62), 'court-show-stand-walk', { free: true }); T(steel, L(0x9ca28a, 0.6), 'court-show-stand-steel', { free: true }); T(seat, L(0xd0c6ae, 0.55), 'court-show-stand-seats'); T(wall, ROAD.ground('mud'), 'court-show-stand-wall');
  for (const [p, c, n] of [[rail, 0xaeb3a4, 'rails'], [under, 0x74776e, 'frame']]) { const m = p.mesh(L(c, 0.5), 'court-show-stand-' + n); ROAD.hook(m); ROAD.casts(m); site.add(m); }
  site.userData.tris = walk.tris + steel.tris + seat.tris; return site;
}
export const meta = {
  id: 'persepolis-site/show-stand', name: { fa: 'جایگاه تماشاگران نمایش شبانه', en: 'The seats of the evening show' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 29.1, d: 17, h: 6 }, sources: ['places/persepolis-site/NOTES.md#from-the-official-sources'], budget: { tris: 45000 },
};
export function build(ctx = {}) { return showStand(ctx.era); }
