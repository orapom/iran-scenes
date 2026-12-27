// The Treasury and the harem as built (part 8; complete state only: today only the footings, the bases and the rebuilt main wing stand). How sure each choice is: PLAN.md, "Part 8".
//  - the Treasury: mud-brick walls without a window, outside in piers with an arrow slot and recesses with three-stepped niches; low roofs over the narrow rooms, the great halls' raised over them
//    with openings under their eaves (the report's own suggestion); two courts open to the sky; a ramp and a stair to the roof; doorways of the northern court framed in painted rosettes;
//  - the harem's service rooms round its northern court and its long west wing below the Hadish: row on row of apartments, each a columned room with stepped niches and a side room.
import { CanvasTexture, Mesh, PlaneGeometry, RepeatWrapping, SRGBColorSpace } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { HT, HM, H_COLS, H_COURTS, H_DOORS, H_OUT, H_ROOMS, MUSEUM, T_AT, T_COLS, T_DOORS, T_OUT, T_RECESS, T_ROOMS, treasuryGroup, yT, yW } from './treasury-plan.js';
import { SB } from './tachara-geo.js';
import { cells, shell } from './treasury-mass.js';
import { lid, merlons } from './treasury-timber.js';
import { STAIRS } from './treasury-walls.js';
import { ground, lit, casts, hook, plasterWhole, ROOF } from './treasury-stone.js';
import { HAREM_DOOR } from './street-rooms.js';
import { taPlain } from './tachara-ground.js';
import { ARROW, Slots, slotLook } from './pier-slot.js';
import { NICHES, isApart, nicheCuts } from './harem-plan.js';
import { whole } from './slices.js';

const T = (r) => [r[0] + T_AT[0], r[1] + T_AT[0], r[2] + T_AT[1], r[3] + T_AT[1]], Y = (h) => yT + h, has = (r, x, z) => x > r[0] && x < r[1] && z > r[2] && z < r[3], mid = (r) => [(r[0] + r[1]) / 2, (r[2] + r[3]) / 2];
// the great halls' blocks (the Treasury's own metres)
const HALLS = [[5.25, 72.2, 5.7, 29.6], [5.55, 42.4, 33.7, 74.1], [5.4, 28.75, 78.1, 128.1]], OPEN17 = [52.0, 64.87, 52.1, 67.5], OPEN29 = [33.4, 57.54, 92.6, 116.7];
const PORCH = [[52.0, 64.87, 47.42, 52.1], [52.0, 64.87, 67.5, 72.16], [47.16, 52.0, 53.1, 66.53], [64.87, 69.57, 53.1, 66.53], [57.4, 61.83, 98.01, 111.34], [51.5, 54.05, 88.11, 92.6], [28.9, 33.4, 112.4, 115.46]];
export const treasuryHall = whole(function* treasuryHall(era = 'today') {
  const { site, g } = treasuryGroup('treasury-hall'); if (era !== 'complete') return site;
  yield;
  const wall = new SB(), wood = new SB(), roof = new SB(), steps = new SB(), slots = new Slots();
  // ================================================================ the Treasury
  { const S = (r, h) => ({ r: T(r), y0: Y(-0.6), y1: Y(h) }), hallOf = (x, z) => HALLS.some((h) => has(h, x, z)), topOf = (r) => (hallOf(...mid(r)) ? HT.hall : HT.low), W = 77.6, L = 133.9;
    const adds = [S(T_OUT, HT.low), ...HALLS.map((h) => S(h, HT.hall)), S([0, W, 0, 2.3], HT.wall), S([0, W, L - 2.5, L], HT.wall), S([0, 2.2, 0, L], HT.wall), S([W - 2.3, W, 0, L], HT.wall)];
    const cuts = [...T_ROOMS.map((r) => ({ r: T(r), y0: Y(0), y1: Y(topOf(r)) })), ...[OPEN17, OPEN29, ...PORCH].map((r) => ({ r: T(r), y0: Y(0), y1: Y(HT.low) })), ...T_DOORS.map((r) => ({ r: T(r), y0: Y(0), y1: Y(HT.door) })), ...STAIRS.map((r) => ({ r: T(r), y0: Y(0), y1: Y(HT.low) }))];
    // the outer face: recess 5 m high, the stepped niche in it from half a metre up, the pier's slot; the old outer walls' niches inside the halls
    for (const [r, k] of T_RECESS) { if (k < 4) { cuts.push({ r: T(r), y0: Y(k === 0 ? 0.0 : 0.5), y1: Y(k === 0 ? 4.9 : 4.9 - k * 0.3) }); continue; }
      cuts.push({ r: T(r), y0: Y(0.5), y1: Y(0.5 + ARROW.h) }); const q = T(r), u = r[1] - r[0] < 0.3, m = u ? (q[0] + q[1]) / 2 : (q[2] + q[3]) / 2, far = u ? r[2] > L / 2 : r[0] > W / 2, f = u ? T_AT[1] + (far ? L : 0) : T_AT[0] + (far ? W : 0), s = far ? -1 : 1; slots.cut(u ? (a, y, d) => [m + a, y, f + s * d] : (a, y, d) => [f + s * d, y, m + a], Y(0.5), { shape: ARROW, wall }); }   // the slot like an arrow, let into a box cut out for it
    // openings under the halls' eaves, over the low roofs
    HALLS.forEach(([a, b, c, d]) => { for (let x = a + 4.2; x < b - 2; x += 5.53) for (const z of [[c - 0.1, c + 1.95], [d - 2.0, d + 0.1]]) cuts.push({ r: T([x - 0.5, x + 0.5, ...z]), y0: Y(8.2), y1: Y(9.1) }); for (let z = c + 4.2; z < d - 2; z += 5.53) for (const x of [[a - 0.1, a + 2.0], [b - 1.75, b + 0.1]]) cuts.push({ r: T([...x, z - 0.5, z + 0.5]), y0: Y(8.2), y1: Y(9.1) }); });
    yield;
    shell(wall, cells(adds, cuts, { tol: 0.03 }), { skipUnder: Y(-0.5) });
    yield;
    // ceilings: beams on the columns' brackets, joists, planks, earth
    const colsIn = (r) => { const s = new Set(); for (const c of Object.values(T_COLS).flat()) if (has(T(r), c[0], c[1])) s.add(+c[1].toFixed(2)); return [...s]; };
    yield;
    for (const r of [...T_ROOMS, ...PORCH]) { const hall = hallOf(...mid(r)) && r[1] - r[0] > 12, big = (r[1] - r[0]) > 12 && hall, b = colsIn(r), top = hallOf(...mid(r)) ? HT.hall : HT.low, y = b.length ? (big ? HT.beam : HT.beamLow) + 0.42 : top - 1.15;
      lid(wood, roof, T(r), Y(y), Y(top + 0.03), { over: 0.02, p: 0.62, ...(b.length ? { ax: 'u', beams: b } : {}) }); }
    yield;
    // the porticoes' eaves toward the courts
    for (const [x0, x1, z0, z1] of [[52.0, 64.87, 51.95, 52.25], [52.0, 64.87, 67.35, 67.65], [51.85, 52.15, 53.1, 66.53], [64.72, 65.02, 53.1, 66.53], [57.25, 57.55, 98.01, 111.34]]) { const q = T([x0, x1, z0, z1]); wood.box(q[0], q[1], Y(6.35), Y(6.8), q[2], q[3], { id: 0.3 }); roof.box(q[0] - 0.06, q[1] + 0.06, Y(6.8), Y(HT.low + 0.12), q[2] - 0.06, q[3] + 0.06, {}); }
    yield;
    // parapets
    yield;
    const M = (x0, z0, x1, z1, h, n) => merlons(wall, x0 + T_AT[0], z0 + T_AT[1], x1 + T_AT[0], z1 + T_AT[1], Y(h), n, { p: 1.1, h: 0.85, cope: 0.2, th: 0.5 }), ring = ([a, b, c, d], h) => { M(a, c, b, c, h, [0, 1]); M(a, d, b, d, h, [0, -1]); M(a, c, a, d, h, [1, 0]); M(b, c, b, d, h, [-1, 0]); }; ring(T_OUT, HT.wall); for (const h of HALLS) ring(h, HT.hall);
    yield;
    // the ramp: 1.60 m up over 7.25 m, two wide steps, on to a landing; back over the passage in steps to the roof. The stair by the northern door, its foot walled up already in antiquity
    const B = (x0, x1, y1, z0, z1, y0 = -0.4) => { const q = T([x0, x1, z0, z1]); steps.box(q[0], q[1], Y(y0), Y(y1), q[2], q[3], { skip: '-y' }); }, ramp = (x0, x1, h0, h1, z0, z1) => { const q = T([x0, x1, z0, z1]); steps.q([q[0], Y(h0), q[2]], [q[1], Y(h1), q[2]], [q[1], Y(h1), q[3]], [q[0], Y(h0), q[3]], [0, 1, 0], 0.5, 0); for (const z of [q[2], q[3]]) steps.q([q[0], Y(-0.4), z], [q[1], Y(-0.4), z], [q[1], Y(h1), z], [q[0], Y(h0), z], [0, 0, z === q[2] ? -1 : 1], 0.5, 0); };
    B(57.6, 57.95, 0.32, 77.04, 78.25); ramp(57.95, 65.2, 0.32, 1.92, 77.04, 78.25); B(65.2, 66.4, 2.08, 77.04, 78.25); ramp(66.4, 73.5, 2.24, 3.85, 77.04, 78.25); B(73.5, 74.83, 3.85, 75.0, 78.25, 3.5); for (let i = 0; i < 26; i++) B(73.5 - (i + 1) * 0.55, 73.5 - i * 0.55, 3.85 + (i + 1) * 0.152, 75.0, 76.15, 3.5 + i * 0.152);
    for (let i = 0; i < 25; i++) B(63.55 - (i + 1) * 0.312, 63.55 - i * 0.312, (i + 1) * 0.152, 2.5, 3.75); B(54.4, 55.75, 3.85, 2.5, 5.65, 3.5); for (let i = 0; i < 25; i++) B(55.75 + i * 0.283, 55.75 + (i + 1) * 0.283, 3.85 + (i + 1) * 0.152, 4.4, 5.65, 3.55 + i * 0.152); { const q = T([63.56, 64.13, 2.45, 3.8]); wall.box(q[0], q[1], Y(0), Y(HT.low), q[2], q[3], {}); } }
  // ================================================================ the harem without its main wing
  { const cz = 297, big = (r) => H_COLS.west.some(([x, z]) => has(r, x, z)), base = (r) => ((r[2] + r[3]) / 2 > cz && r[0] < 134.5 ? yW : yT), gone = [MUSEUM[0], MUSEUM[1], MUSEUM[2], MUSEUM[3]], stairs = (r) => r[2] === 297, low = 5.2, rooms = H_ROOMS.filter((r) => !(r[0] > MUSEUM[0] && r[2] > MUSEUM[2] - 0.6)), W = yW + low;
    const adds = H_OUT.map((r) => (r[2] > 290 || r[3] < 335 && r[0] < 30 ? { r, y0: yW - 0.6, y1: W } : { r, y0: yW - 0.6, y1: Y(HM.low) })); for (const r of rooms) if (big(r)) adds.push({ r: [r[0] - 0.75, r[1] + 0.75, r[2] - 0.6, r[3] + 0.6], y0: yW - 0.6, y1: yW + HM.room });
    const topOf = (r) => (big(r) ? yW + HM.room : r[2] > cz ? W : Y(HM.low)), open6 = (r) => r[0] === 148.41;
    const cuts = [{ r: gone, y0: yW - 1, y1: 99 }, ...rooms.map((r) => ({ r, y0: base(r) - 0.02, y1: open6(r) || stairs(r) ? 99 : topOf(r) })), ...H_COURTS.map((r) => ({ r, y0: yT, y1: 99 })), { r: HAREM_DOOR, y0: yT - 0.02, y1: yT + 2.1 }, ...H_DOORS.map((r) => ({ r, y0: base(r) - 0.02, y1: base(r) + (base(r) === yW && r[0] > 124 ? HM.door + 0.7 : HM.door) })), ...NICHES.filter(({ r }) => !(r[0] > MUSEUM[0] && r[2] > MUSEUM[2])).flatMap((n) => nicheCuts(n, (n.r[2] > cz ? yW : yT) + 1.0)),
      // openings high in the columned rooms' side walls, over the lower roofs beside them (A: as the restorers gave the main hall)
      ...rooms.filter((r) => big(r) && isApart(r)).flatMap(([a, b, c, d]) => [0.27, 0.73].flatMap((k) => [[a - 0.85, a + 0.1], [b - 0.1, b + 0.85]].map((x) => ({ r: [...x, c + (d - c) * k - 0.6, c + (d - c) * k + 0.6], y0: yW + 5.5, y1: yW + 6.05 }))))];
    yield;
    shell(wall, cells(adds, cuts, { tol: 0.05 }), { skipUnder: yW - 0.5 });
    yield;
    for (const r of rooms) { if (open6(r) || stairs(r)) continue; const b = big(r) ? [...new Set(H_COLS.west.filter(([x, z]) => has(r, x, z)).map((c) => +c[1].toFixed(2)))] : null, top = topOf(r); lid(wood, roof, r, b ? yW + HM.wBeam + 0.4 : r[0] === 161.96 || r[0] === 143.7 ? yT + HM.porch + 0.32 : top - 0.75, top + 0.03, { over: 0.02, p: 0.62, ...(b ? { ax: 'u', beams: b } : {}) }); }
    yield;
    const M = (x0, z0, x1, z1, y, n) => merlons(wall, x0, z0, x1, z1, y, n, { p: 0.95, h: 0.7, cope: 0.15 }); M(171.1, 199.4, 171.1, 247, Y(HM.low), [-1, 0]); M(24.9, 299.5, 24.9, 332.45, W, [1, 0]); M(24.9, 332.45, 76, 332.45, W, [0, -1]); M(76, 332.45, 76, 346.3, W, [1, 0]); M(76, 346.3, 139.9, 346.3, W, [0, -1]); M(139.9, 332.45, 139.9, 346.3, W, [-1, 0]); M(139.24, 232.75, 143.7, 232.75, Y(HM.low), [0, -1]); M(159.6, 232.75, 164.09, 232.75, Y(HM.low), [0, -1]);
    wood.box(143.6, 159.7, Y(HM.porch), Y(HM.porch + 0.34), 232.0, 232.4, { id: 0.3 }); roof.box(143.5, 159.8, Y(HM.porch + 0.34), Y(HM.low + 0.15), 231.9, 232.85, {}); }
  yield;
  const P = (b, m, n, free) => { const o = new Mesh(b.build(), m); o.name = n; casts(o); hook(o); if (free) o.userData.noCollide = true; g.add(o); return o; };
  yield;
  P(wall, plasterWhole(), 'treasury-walls-whole'); { const o = new Mesh(slots.build(), slotLook(plasterWhole())); o.name = 'treasury-slots'; o.userData.noCollide = true; hook(o); g.add(o); } P(wood, ground('beam', { color: 0xd8cfc6 }), 'treasury-ceilings', true); P(roof, ground('plaster', { foot: -50, top: 90, color: ROOF }), 'treasury-roofs', true); P(steps, ground('plaster', { foot: -50, top: 90, color: 0xc8c6b0 }), 'treasury-ramp', true); rosettes(g);
  site.userData.tris = wall.tris + wood.tris + roof.tris; return site;
});
// the painted frames of the northern court's doorways: sixteen-petalled rosettes, white and blue on blue between red and white triangles (the report's reconstruction in colour)
function rosettes(g) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#2f5a86'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#e6e2d3'; x.fillRect(14, 0, 100, 128); for (let i = 0; i < 6; i++) for (const s of [0, 1]) { x.fillStyle = i % 2 ? '#a03a2c' : '#2f5a86'; x.beginPath(); const y = i * 21.33; x.moveTo(s ? 114 : 14, y); x.lineTo(s ? 98 : 30, y + 10.6); x.lineTo(s ? 114 : 14, y + 21.3); x.fill(); }
  x.translate(64, 64); for (let i = 0; i < 16; i++) { x.rotate(Math.PI / 8); x.fillStyle = i % 2 ? '#2f5a86' : '#a03a2c'; x.beginPath(); x.ellipse(0, -21, 3.7, 11, 0, 0, 7); x.fill(); } x.fillStyle = '#a03a2c'; x.beginPath(); x.arc(0, 0, 7, 0, 7); x.fill(); x.strokeStyle = '#2f5a86'; x.lineWidth = 2.5; x.beginPath(); x.arc(0, 0, 35, 0, 7); x.stroke();
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8;
  const L = [], w = 0.24, strip = (cx, y, cz, len, up, turn) => { const q = new PlaneGeometry(up ? w : len, up ? len : w), u = q.attributes.uv; for (let i = 0; i < u.count; i++) { const a = u.getX(i), b = u.getY(i); if (up) u.setXY(i, a, b * len / w); else u.setXY(i, b, a * len / w); } q.rotateY(turn).translate(cx, y, cz); L.push(q); };
  // [middle, the wall's face, clear width, axis of the wall, which way it looks]
  for (const [a, f, cw, ax, s] of [[48.84, 53.1, 1.15, 'u', 1], [67.88, 53.1, 1.68, 'u', 1], [48.84, 66.53, 1.1, 'u', -1], [67.82, 66.53, 1.3, 'u', -1], [59.74, 47.16, 1.5, 'v', 1], [65.27, 69.57, 1.4, 'v', -1], [49.0, 52.0, 1.2, 'v', 1]]) {
    const h = HT.door + 0.1, turn = ax === 'u' ? (s > 0 ? 0 : Math.PI) : s > 0 ? Math.PI / 2 : -Math.PI / 2, P = (o) => (ax === 'u' ? [a + o + T_AT[0], f + s * 0.012 + T_AT[1]] : [f + s * 0.012 + T_AT[0], a + o + T_AT[1]]); for (const k of [-1, 1]) { const [px, pz] = P(k * (cw / 2 + 0.05 + w / 2)); strip(px, Y(h / 2), pz, h, true, turn); } const [px, pz] = P(0); strip(px, Y(h + w / 2), pz, cw + 0.1 + 2 * w, false, turn); }
  const m = taPlain(0xffffff, 0.9); m.map = t; const o = new Mesh(mergeGeometries(L), lit(m, { roof: true }, 'complete')); o.name = 'treasury-rosettes'; o.userData.noCollide = true; hook(o); g.add(o);
}
export const meta = {
  id: 'persepolis-site/treasury-hall', name: { fa: 'خزانه و حرم‌سرا، کامل', en: 'The Treasury and the harem as built' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 230, d: 147, h: 11.5 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-8-the-treasury-and-the-harem'], budget: { tris: 330000 },
};
export function build(ctx = {}) { return treasuryHall(ctx.era ?? 'complete'); }
