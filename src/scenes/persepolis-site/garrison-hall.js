// The garrison, the Hall of Thirty-two Columns and the rooms east of the Unfinished Gate as built (complete state only): plastered mud-brick walls on the plan of the footings, timber ceilings and earth roofs, the
// garrison's rooms halved by rows of square piers, their light from openings under the ceiling toward the corridors. Heights: the report thinks the soldiers' quarters by the Treasury about 5 m high; the hall's
// 6.6 m and every opening above a door are this model's (A, low). How sure each choice is: PLAN.md, "Part 10".
import { terraceGroup } from './frame.js';
import { cells } from './treasury-mass.js';
import { SB } from './tachara-geo.js';
import { EAST } from './edge-light.js';
import { add, cut, niches, put, ring, roof, whole } from './mudworks.js';
import { GH, GQ, H32, NR, PIERS, yG } from './garrison-plan.js';

const Y = (h) => yG + h;
export function garrisonHall(which, era = 'today') {
  const site = terraceGroup('garrison-hall-' + which); if (era !== 'complete') return site;
  const wall = new SB(), B = { wood: new SB(), earth: wall }, W = (r, h) => add(r, GH.shell, Y(h)), D = (r) => cut(r, yG, Y(GH.door)), R = (r, h) => cut(r, yG, Y(h) + 0.01), NI = { d: 0.5, y0: Y(0.45), y1: Y(4.3) };
  if (which === 'garrison') {
    const H = GH.rooms, slots = []; for (const [, z0, z1] of GQ.piers.filter((q, i) => i !== 1)) for (let z = z0 + 1.6; z < z1 - 0.8; z += 3.2) slots.push(cut([232.8, 235.5, z - 0.35, z + 0.35], Y(3.1), Y(3.9)), cut([251.9, 254.3, z - 0.35, z + 0.35], Y(3.1), Y(3.9)));
    const g0 = cells(GQ.solid.map((r) => W(r, H)), [...GQ.rooms.map((r) => R(r, H)), ...GQ.doors.map(D), ...slots, ...niches('v', 97, 199, 258.6, -1, NI)], { tol: 0.05 }); whole(wall, g0, GH.shell + 0.1);
    const g1 = cells([...GQ.thin.map((r) => W(r, 3.2)), ...PIERS.map((r) => W(r, 3.9))], [], { tol: 0.05 }); whole(wall, g1, GH.shell + 0.1);
    for (const r of GQ.rooms) { const P = GQ.piers.filter(([z]) => z > r[2] && z < r[3] && r[0] < 240 && r[1] > 250); roof(B, r, Y(P.length ? 4.32 : 4.1), Y(H), P.map(([z]) => z)); }
    ring(wall, [232.9, 258.6, 96.7, 199.6], Y(H), {}, 'swe'); ring(wall, [227.3, 258.6, 96.4, 105.2], Y(H), {}, 'n');
  } else if (which === 'hall') {
    const H = GH.hall, b0 = GH.beam + 0.6, [x0, x1, z0, z1] = H32.in; whole(wall, cells(H32.solid.map((r) => W(r, GH.rooms)), [...H32.rooms.map((r) => R(r, GH.rooms)), ...H32.doors.map(D), ...niches('v', 60, 92, 258.6, -1, NI)], { tol: 0.05 }), GH.shell + 0.1);
    // the hall's walls over the lower roofs round it, with openings under the eaves
    const up = [], win = []; for (const r of [[x0 - 2.1, x0 + 0.07, z0 - 2.1, z1 + 2.6], [x1, x1 + 1.9, z0 - 2.1, z1 + 2.6], [x0, x1, z0 - 2.1, z0], [x0, x1, z1, z1 + 2.6]]) up.push(add(r, Y(4.98), Y(H))); for (let z = z0 + 3.9; z < z1 - 2; z += 3.8) win.push(cut([x0 - 2.3, x0 + 0.1, z - 0.4, z + 0.4], Y(5.45), Y(5.95)), cut([x1 - 0.1, x1 + 2.1, z - 0.4, z + 0.4], Y(5.45), Y(5.95))); whole(wall, cells(up, win, { tol: 0.05 }), 99);
    for (const r of H32.rooms) roof(B, r, Y(4.1), Y(GH.rooms)); for (const x of [234.9, 239.2, 243.4, 247.6]) B.wood.box(x - 0.18, x + 0.18, b0, b0 + 0.38, z0 - 0.2, z1 + 0.2, { id: x % 1 }); roof(B, H32.in, b0 + 0.38, Y(H)); ring(wall, [x0 - 2.1, x1 + 1.9, z0 - 2.1, z1 + 2.6], Y(H)); ring(wall, [253.6, 258.6, 53, 92.3], Y(GH.rooms), {}, 'e');
    // the portico: beams on its two rows, joists across, the eaves toward the court
    const [a, c, d, e] = H32.porch, pb = GH.porchBeam; for (const x of [220.9, 224.6]) B.wood.box(x - 0.17, x + 0.17, pb, pb + 0.36, d - 0.2, e + 0.2, { id: x % 1 }); roof(B, [a, c, d, e], pb + 0.36, Y(GH.porch)); B.wood.box(a - 0.35, a + 0.1, pb + 0.3, pb + 0.62, d, e, { id: 0.3 }); B.wood.box(a - 0.5, a + 0.1, pb + 0.62, pb + 0.86, d, e, { id: 0.7 }); wall.box(a - 0.4, a + 0.4, pb + 0.86, Y(GH.porch) + 0.05, d, e, {}); ring(wall, [a - 0.4, c, d, e], Y(GH.porch) + 0.05, {}, 'w');
  } else {
    const H = GH.north, sm = GH.small; whole(wall, cells(NR.solid.map((r) => W(r, H)), [...NR.rooms.map((r) => R(r, H)), ...NR.doors.map(D), ...niches('v', 6, 54.5, 219.6, 1, NI), ...niches('u', 220.5, 232, 5.2, 1, NI), ...[15, 22, 36, 43].map((z) => cut([230.7, 232.9, z - 0.35, z + 0.35], Y(3.2), Y(4.0)))], { tol: 0.05 }), GH.shell + 0.1);
    whole(wall, cells([...NR.piers.map((r) => W(r, H - 0.4))], [], { tol: 0.05 }), GH.shell + 0.1); whole(wall, cells(NR.thin.map((r) => W(r, sm)), [], { tol: 0.05 }), GH.shell + 0.1);
    for (const r of NR.rooms) if (r[0] !== 235.0) roof(B, r, Y(4.5), Y(H)); roof(B, [235.0, 240.7, 49.1, 51.0], Y(4.5), Y(H)); for (const r of [[235.3, 239.0, 18.1, 30.0], [239.8, 247.7, 20.1, 27.4]]) { roof(B, r, Y(sm - 0.75), Y(sm)); }
    ring(wall, [219.6, 232.8, 5.2, 55.3], Y(H)); ring(wall, [234.6, 248.4, 17.4, 28.0], Y(sm), { h: 0.5, p: 0.8 }, 'nse');
  }
  put(site, EAST, wall, (which === 'garrison' ? (EAST.white ??= EAST.ground('plaster', { foot: yG, top: 5.2, coat: 'white' })) : (EAST.plaster ??= EAST.ground('plaster', { foot: yG, top: 5.2 }))), 'garrison-whole-' + which); put(site, EAST, B.wood, (EAST.beam ??= EAST.ground('beam', { color: 0xd8cfc6 })), 'garrison-ceiling-' + which);
  site.userData.tris = wall.tris + B.wood.tris; return site;
}
export const meta = {
  id: 'persepolis-site/garrison-hall', name: { fa: 'پادگان و تالار سی‌ودو ستون، کامل', en: 'The garrison and the Hall of Thirty-two Columns as built' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 39, d: 195, h: 8 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace'], budget: { tris: 120000 },
};
export function build(ctx = {}) { return garrisonHall('hall', ctx.era ?? 'complete'); }
