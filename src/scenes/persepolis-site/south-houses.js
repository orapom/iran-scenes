// The houses of the southern plain, and at the terrace's own southern foot the columned pavilion of the south-western corner and the fortification's inner wall behind the harem and the Treasury. Today: pale restored footings, column plinths,
// floors of white pebbles and grey plaster (the satellite). As built: walls whole, timber roofs, the halls standing higher; every height is this model's (A, low). Plan: south-houses-plan.js; the pavilion's sixteen columns and the inner wall's line:
// the report's fig. 21 (the pavilion later than the wall, its columns of an unknown order).
import { CylinderGeometry, Mesh, MeshBasicMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { terraceGroup } from './frame.js';
import { yS } from './hadish-plan.js';
import { SB, rnd } from './tachara-geo.js';
import { cells } from './treasury-mass.js';
import { capLook } from './treasury-stone.js';
import { shaft, bracket, CAP } from './treasury-timber.js';
import { SOUTH } from './edge-light.js';
import { add, cut, dryEarth, floors, footings, put, ring, roof, whole } from './mudworks.js';
import { cushion } from './garrison-columns.js';
import { landY } from './kit.js';
import { HOUSES, gridOf } from './south-houses-plan.js';

const PAV = [11, 14.2, 17.4, 20.6].flatMap((x) => [304.6, 307.8, 311, 314.2].map((z) => [x, z])), WALL = [[139.6, 254, 344.6, 348.4]], TOW = [[231, 254, 343.4, 349.6]];
// the ground's height read once every 4 m and taken straight between: the houses ask for it tens of thousands of times
const grid4 = (f) => { const M = new Map(), at = (i, j) => { const k = i * 4096 + j; let v = M.get(k); if (v === undefined) M.set(k, v = f(i * 4, j * 4)); return v; }; return (x, z) => { const u = x / 4, w = z / 4, i = Math.floor(u), j = Math.floor(w), a = u - i, b = w - j; return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b; }; };
export function southHouses(which, era = 'today') {
  const C = era === 'complete', site = terraceGroup('south-houses-' + which), st = new SB(), r = rnd(which.length * 1.7), solid = [];
  if (which === 'foot') {   // at the terrace's southern foot, on the low ground
    PAV.forEach(([x, z], i) => { if (!C && [3, 7, 10].includes(i)) return; st.box(x - 0.42, x + 0.42, yS - 0.1, yS + 0.14, z - 0.42, z + 0.42, { id: r(), fin: C ? 0.1 : 0.7, skip: '-y' }); cushion(st, x, yS + 0.14, z, { r: 0.36, id: r(), worn: C ? 0 : 1, seed: i }); solid.push([x, yS, z, C ? 4 : 0.4]); });
    const w = new SB(), B = { wood: new SB(), earth: w };
    if (C) { PAV.forEach(([x, z]) => { shaft(B.wood, x, yS + 0.34, yS + 4.4 - CAP.h, z, 0.23, 12, r()); bracket(B.wood, x, yS + 4.4 - CAP.h, z, 'v', { id: r(), far: true }); }); for (const x of [11, 14.2, 17.4, 20.6]) B.wood.box(x - 0.15, x + 0.15, yS + 4.4, yS + 4.72, 303, 315.8, { id: 0.4 }); const R = [9.6, 22, 303.2, 315.6]; roof(B, R, yS + 4.72, yS + 5.4); ring(w, R, yS + 5.4, { h: 0.5, p: 0.85, cope: 0.14, th: 0.4 });
      const H = -4.6; whole(w, cells([...WALL.map((q) => add(q, H, 4.4)), ...TOW.map((q) => add(q, H, 6.6))], [cut([171, 175, 343, 349], H, -1.2)], { tol: 0.03 }), H); ring(w, WALL[0], 4.4, { p: 1.4, h: 1.0 }); ring(w, TOW[0], 6.6, { p: 1.4, h: 1.0 }); put(site, SOUTH, w, SOUTH.ground('plaster', { foot: -4.2, top: 7 }), 'south-foot-whole'); put(site, SOUTH, B.wood, SOUTH.ground('beam', { color: 0xd8cfc6 }), 'south-foot-timber'); }
    else footings(site, SOUTH, capLook(SOUTH.ground('mud'), -3.2), cells([...WALL.map((q) => add(q)), ...TOW.map((q) => add(q))], [cut([163, 186, 340, 352])], { tol: 0.05 }), { name: 'south-foot-wall', y: -3.15, h: 0.4, seed: 5, step: 1.4, half: 1.4 });
  } else {
    const H = HOUSES[which], Y = grid4((x, z) => landY(x, z, C)), [adds, cuts] = gridOf(H), mid = H.wall[0], y0 = Math.max(...H.wall.map(([a, b, c, d]) => Y((a + b) / 2, (c + d) / 2)));
    void mid; const fl = C ? y0 : Y, put2 = (rects, m, n, up) => { const b = new SB(); floors(b, rects, fl, { s: C ? 40 : 3.4, up, ...(C ? { e: 0.7 } : {}) }); put(site, SOUTH, b, m, n, { casts: false }); };
    put2(C ? [...H.roofs, ...H.door] : H.roofs, C ? SOUTH.ground('plaster', { foot: -50, top: 90, color: 0xcbb9a0 }) : dryEarth(SOUTH, { grass: 0.45, red: 0.55 }), `south-floor-${which}`, 0.06); if (H.yard) put2(H.yard, dryEarth(SOUTH, { grass: 0.12, red: 0.1, gravel: 0.75 }), `south-yard-${which}`, 0.08); if (H.grey) put2(H.grey, dryEarth(SOUTH, { grass: 0.05, red: 0.05, gravel: 0.85 }), `south-grey-${which}`, 0.09);
    for (const [x, z] of H.col) { const y = C ? y0 : Y(x, z), q = H.big || 0.42; st.box(x - q, x + q, y - 0.2, y + 0.24, z - q, z + q, { id: r(), fin: C ? 0.1 : 0.7, skip: '-y' }); if (H.big) cushion(st, x, y + 0.24, z, { r: 0.86, h: 0.34, seat: 0.5, id: r(), worn: C ? 0 : 1, seed: x }); else cushion(st, x, y + 0.24, z, { r: 0.36, id: r(), worn: C ? 0 : 1, seed: x }); solid.push([x, y, z, C ? 5 : 0.6, q]); }
    const piers = (H.pier || []).map(([x, z]) => add([x - 0.7, x + 0.7, z - 0.7, z + 0.7]));
    if (!C) footings(site, SOUTH, (SOUTH.mud ??= capLook(SOUTH.ground('mud'), -12)), cells([...adds], cuts, { tol: 0.07 }), { name: 'south-walls-' + which, y: Y, h: 0.5, seed: which.length, step: which === 'pavilion' ? 1.2 : 2.8, half: 0.6, rise: 0.22 }), piers.length && footings(site, SOUTH, SOUTH.mud, cells(piers, [], { tol: 0.05 }), { name: 'south-piers-' + which, y: Y, h: 0.5, seed: 3, rise: 0.12, half: 0.4 });
    else {
      const w = new SB(), B = { wood: new SB(), earth: w }, lift = ({ r: q }, h) => add(q, y0 - 1.2, y0 + h), inHigh = (q) => H.high.some((z) => (q[0] + q[1]) / 2 > z[0] && (q[0] + q[1]) / 2 < z[1] && (q[2] + q[3]) / 2 > z[2] && (q[2] + q[3]) / 2 < z[3]),
        // the walls round and between the high rooms are carried up to their roofs, every other one ends at the low roofs
        pad = which === 'pavilion' ? 3.8 : 1.3, tall = adds.flatMap(({ r: q }) => H.high.map((z) => [Math.max(q[0], z[0] - pad), Math.min(q[1], z[1] + pad), Math.max(q[2], z[2] - pad), Math.min(q[3], z[3] + pad)]).filter((q) => q[1] - q[0] > 0.2 && q[3] - q[2] > 0.2));
      whole(w, cells([...adds.map((a) => lift(a, H.low)), ...tall.map((q) => lift({ r: q }, H.h)), ...piers.map((p) => lift(p, H.low - 0.9))], cuts.map((c) => cut(c.r, y0, y0 + 2.4)), { tol: 0.05 }), y0 - 1);
      const open = H.open || []; for (const q of H.roofs) { const top = y0 + (inHigh(q) && H.high.length ? H.h : H.low), beams = [...new Set(H.col.filter(([x, z]) => x > q[0] && x < q[1] && z > q[2] && z < q[3]).map((c) => c[1]))], parts = open.reduce((L, o) => L.flatMap((a) => (o[0] >= a[1] || o[1] <= a[0] || o[2] >= a[3] || o[3] <= a[2] ? [a] : [[a[0], o[0], a[2], a[3]], [o[1], a[1], a[2], a[3]], [o[0], o[1], a[2], o[2]], [o[0], o[1], o[3], a[3]]].filter((p) => p[1] - p[0] > 0.3 && p[3] - p[2] > 0.3))), [q]); for (const p of parts) roof(B, p, top - (beams.length ? 1.0 : 0.75), top, beams);
        for (const [x, z] of H.col) if (x > q[0] && x < q[1] && z > q[2] && z < q[3]) { const yb = top - 1.42; shaft(B.wood, x, y0 + (H.big ? 0.58 : 0.44), yb - CAP.h, z, H.big ? 0.42 : 0.25, 14, r()); bracket(B.wood, x, yb - CAP.h, z, 'u', { id: r(), far: true, k: 1 }); } ring(w, [q[0] - 0.9, q[1] + 0.9, q[2] - 0.9, q[3] + 0.9], top, { h: 0.6, p: 0.95, cope: 0.14, th: 0.4 }); }
      put(site, SOUTH, w, (SOUTH.plaster ??= SOUTH.ground('plaster', { foot: -11, top: -4 })), 'south-whole-' + which); put(site, SOUTH, B.wood, (SOUTH.beam ??= SOUTH.ground('beam', { color: 0xd8cfc6 })), 'south-timber-' + which);
    }
  }
  put(site, SOUTH, st, SOUTH.stone({ fresh: C, seed: 4.6, tint: [1.08, 1.04, 0.98] }), 'south-bases-' + which, { noCollide: true });
  if (solid.length) { const m = new Mesh(mergeGeometries(solid.map(([x, y, z, h, q = 0.42]) => new CylinderGeometry(q, q, h, 8).translate(x, y + h / 2, z))), new MeshBasicMaterial({ visible: false })); m.name = 'south-columns-solid'; site.add(m); }
  return site;
}
export const meta = {
  id: 'persepolis-site/south-houses', name: { fa: 'خانه‌های دشت جنوبی', en: 'The houses of the southern plain' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 250, d: 280, h: 9 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace'], budget: { tris: 140000 },
};
export function build(ctx = {}) { return southHouses('pavilion', ctx.era); }
