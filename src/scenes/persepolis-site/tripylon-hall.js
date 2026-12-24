// The Tripylon as built (part 7; complete state only). The plan of the walls, doors and rooms is the report's; the heights are this model's choice (PLAN.md, "Part 7"):
//  - thick mud-brick walls, plastered pale, round the high square hall; two porticoes between towers; corridors, guardrooms and storerooms under a lower roof;
//  - cedar beams on the man-bulls' saddles, two high, so that the crowned heads stand clear of the joists, joists, planks, earth roofs behind stepped merlons;
//  - the inner courtyard with its two porches, the vestibule to the south, the western rooms on wooden columns.
import { Mesh, CylinderGeometry, Float32BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { COLS, FRAMES, KIND, PORCH, TP, WALLS, WOOD, fullTop, halfW, tripylonGroup, yF, yW } from './tripylon-plan.js';
import { SB } from './tachara-geo.js';
import { ground, casts, hook, lit } from './tripylon-stone.js';
import { palaceLeaf, bronzeLook, goldLook } from './hall-doors.js';
import { mudWall } from './hundred-walls.js';
import { merlons } from './hundred-hall.js';
import { ceiling, parapet } from './hadish-hall.js';

const Y = (h) => yF + h, BYID = new Map(FRAMES.map((f) => [f.id, f]));
export function tripylonHall(era = 'today') {
  const { site, g } = tripylonGroup('tripylon-hall'); if (era !== 'complete') return site;
  const wall = new SB(), wood = new SB(), door = new SB(), brz = new SB(), gld = new SB(), B = TP.beam, RT = TP.roof, LO = TP.low;
  // ---------------------------------------------------------------- the walls: the doorways' stones and the wide gateways cut out of them
  WALLS.forEach((w, i) => { const f = w.f && BYID.get(w.f), base = w.fl - yF, cut = [], o = []; if (f) cut.push([f.c - halfW + 0.01, f.c + halfW - 0.01, -0.3, fullTop - base - 0.01]); for (const [c, x, h] of w.o || []) (h || x > 1.9 ? cut.push([c - x / 2, c + x / 2, -0.3, h || 3.6]) : o.push([c, x])); mudWall(wall, { ...w, f: null, o }, { h: w.H - base, y0: w.fl, low: false, cut, seed: i }); });
  // the walls of the corridors stand on rooms of two levels: close their feet down to the lower one
  // ---------------------------------------------------------------- the ceilings
  ceiling(wood, wall, [-7.75, 7.75, -7.8, 7.8], yF, B, RT, [-TP.cv, TP.cv], { bh: 0.98 }); ceiling(wood, wall, [-7.95, 7.95, -17.3, -10.45], yF, B, RT, [-15.5], { bh: 0.98 }); ceiling(wood, wall, [-7.8, 7.8, 10.45, 17.6], yF, B, RT - 0.6 - 1.0 + 1.0, [15.8], { bh: 0.98 });
  const low = (u0, u1, v0, v1, rows = [], y = 0) => ceiling(wood, wall, [u0, u1, v0, v1], yF, LO - 1.3 + y, LO + y, rows, { bw: 0.17, js: 0.5 });
  for (const s of [-1, 1]) { const u = (a, b) => (s > 0 ? [a, b] : [-b, -a]); low(...u(10.3, 14.4), -14.85, -11.5, [], 4); low(...u(10.3, 14.4), -10.5, 9.4, [], 4); low(...u(10.45, 14.4), 10.4, 16.6, [], 4); }
  low(-33.0, 15.0, 29.4, 32.25); low(-27.7, -16.95, 18.1, 27.7, [20.9, 24.6]); low(-27.7, -16.95, 13.45, 16.65); low(-27.7, -16.9, 5.0, 11.9, [8.45]); merlons(wall, 14.2, 16.94, (t, yy, z) => [t, yy, 17.9 - z], Y(TP.mid), 0.45, 1.1, 1.0); merlons(wall, -16.94, -10.6, (t, yy, z) => [t, yy, 17.9 - z], Y(TP.mid), 0.45, 1.1, 1.0); merlons(wall, 10.6, 14.2, (t, yy, z) => [t, yy, 17.9 - z], Y(TP.mid), 0.45, 1.1, 1.0); low(-23.8, -16.9, -3.45, 3.85); low(-27.7, -24.9, -3.45, 3.85); low(-26.4, -16.9, -11.65, -4.6, [-8.1]); low(-42.1, -27.5, -11.65, -4.6, [-8.1]); low(-45.1, -42.9, -11.65, -4.6); low(-31.6, -29.2, -3.45, 32.0);
  // the courtyard's porches along its two long sides, and their eaves
  for (const [a, c, e] of [[-15.1, -8.55, 1], [8.45, 13.0, -1]]) { const t = PORCH.filter((p) => p[0] * e < 0); for (const [, v] of t) wood.box(a, c, Y(5.1), Y(5.5), v - 0.18, v + 0.18, { id: v % 1 }); for (let v = 18.2; v < 28.4; v += 0.5) wood.box(a, c, Y(5.5), Y(5.68), v - 0.08, v + 0.08, { id: v % 1, skip: '-y' }); const x = e > 0 ? c : a; wood.box(x - 0.12, x + 0.12, Y(5.45), Y(5.95), 17.9, 28.4, { id: 0.3 }); wood.q([a, Y(5.66), 17.9], [c, Y(5.66), 17.9], [c, Y(5.66), 28.4], [a, Y(5.66), 28.4], [0, -1, 0], 0.5); wall.box(a, c, Y(5.67), Y(LO), 17.9, 28.4, {}); merlons(wall, 17.9, 28.4, (s, yy, z) => [e > 0 ? c - z : a + z, yy, s], Y(LO), 0.4, 1.1, 0.8); }
  // the porticoes' eaves, beam on beam
  for (const [y0, y1, z] of [[B, B + 0.45, 0], [B + 0.45, B + 0.85, 0.12], [B + 0.85, B + 1.2, 0.24], [B + 1.2, RT, 0.36]]) { wood.box(-7.88, 7.88, Y(y0), Y(y1), -17.35 - z, -16.7, { id: y0 % 1 }); wood.box(-7.71, 7.71, Y(y0), Y(Math.min(y1, RT - 0.6)), 17.0, 17.6 + z, { id: y0 % 1 }); }
  // the roofs' merlons: hall and northern portico, the towers a little higher, the low roofs outside
  merlons(wall, -7.8, 7.8, (s, yy, z) => [s, yy, -17.6 + z], Y(RT), 0.45, 1.1, 1.0); merlons(wall, -10.5, 10.37, (s, yy, z) => [s, yy, 10.48 - z], Y(RT), 0.45, 1.1, 1.0); for (const [x, e] of [[-10.53, 1], [10.37, -1]]) merlons(wall, -14.8, 10.48, (s, yy, z) => [x + e * z, yy, s], Y(RT), 0.45, 1.1, 1.0);
  merlons(wall, -7.73, 7.73, (s, yy, z) => [s, yy, 17.6 - z], Y(RT - 0.6), 0.45, 1.1, 1.0); for (const [x, e] of [[-10.53, 1], [10.53, -1]]) merlons(wall, 10.48, 17.9, (s, yy, z) => [x + e * z, yy, s], Y(RT - 1.6), 0.45, 1.1, 1.0);
  for (const s of [-1, 1]) { const u = (a, b) => (s > 0 ? [a, b] : [-b, -a]), x = s * 16.94; parapet(wall, [...u(7.9, 16.94), TP.n, -14.8], Y(RT + 1.2)); merlons(wall, -14.8, 17.9, (t, yy, z) => [x - s * z, yy, t], Y(TP.mid), 0.45, 1.1, 1.0); }
  merlons(wall, -45.9, -16.94, (s, yy, z) => [s, yy, -12.96 + z], Y(LO), 0.45, 1.1, 1.0); merlons(wall, -12.96, -3.4, (s, yy, z) => [-45.9 + z, yy, s], Y(LO), 0.45, 1.1, 1.0); merlons(wall, -45.9, -33.2, (s, yy, z) => [s, yy, -3.4 - z], Y(LO), 0.45, 1.1, 1.0); merlons(wall, -3.4, 33.4, (s, yy, z) => [-33.2 + z, yy, s], Y(LO), 0.45, 1.1, 1.0); merlons(wall, -33.2, 15.13, (s, yy, z) => [s, yy, 33.4 - z], Y(LO), 0.45, 1.1, 1.0); merlons(wall, 17.9, 33.4, (s, yy, z) => [15.13 - z, yy, s], Y(LO), 0.45, 1.1, 1.0);
  // the long passage to the Apadana's southern porch: an outer wall along it (its northern side; the report's plan)
  mudWall(wall, { r: [-45.9, -16.94, -17.0, -15.85], ax: 'u', o: [] }, { h: 4.2, y0: 3.83, low: false }); merlons(wall, -45.9, -16.94, (s, yy, z) => [s, yy, -17.0 + z], 8.03, 0.4, 1.1, 0.8);
  // ---------------------------------------------------------------- the doors: two leaves in each great doorway, standing open into the hall
  for (const f of FRAMES) { const K = KIND.A, into = f.id === 'south' || f.id === 'east' ? -1 : 1, w = K.w / 2, d0 = into * f.T / 2;
    for (const h of [-1, 1]) { const an = 92 * Math.PI / 180, c = Math.cos(an), sn = Math.sin(an); const M = (a, y, t) => { const x = h * w - h * (a * c + t * sn), z = d0 + into * (a * sn - t * c) + into * 0.05; return f.ax === 'u' ? [f.c + x, y, f.t + z] : [f.t + z, y, f.c - x]; }; palaceLeaf(door.at(M), brz.at(M), gld.at(M), w, Y(0.07), Y(K.h + 0.04), 0.055); } }
  // ---------------------------------------------------------------- the wooden columns of the western rooms, plastered and painted, on stone discs
  const gs = []; for (const [u, v] of WOOD) { const y = u < -26.3 ? 3.75 : yW, top = Y(LO - 1.3); for (const [r0, r1, a, c] of [[0.42, 0.44, y, y + 0.22], [0.34, 0.4, y + 0.22, y + 0.36], [0.2, 0.235, y + 0.36, top - 0.5], [0.36, 0.24, top - 0.5, top]]) { const q = new CylinderGeometry(r0, r1, c - a, 20, 1).translate(u, (a + c) / 2, v).toNonIndexed(); q.deleteAttribute('uv'); q.setAttribute('aS', new Float32BufferAttribute(new Float32Array(q.attributes.position.count * 2).fill(0.5), 2)); gs.push(q); } }
  const T = (geo, m, n) => { const o = new Mesh(geo, m); o.name = n; casts(o); hook(o); g.add(o); return o; };
  T(wall.build(), ground('plaster', { foot: yF, top: Y(RT) }), 'tripylon-walls'); T(wood.build(), ground('beam', { color: 0xd8cfc6 }), 'tripylon-ceiling'); T(door.at((s, y, d) => [s, y, d]).build(), ground('door', { color: 0xb59a8a }), 'tripylon-doors'); for (const [b, m, n] of [[brz, bronzeLook(), 'bronze'], [gld, goldLook(), 'gold']]) T(b.at((s, y, d) => [s, y, d]).build(), lit(m, { roof: true }), 'tripylon-doors-' + n).userData.noCollide = true; T(mergeGeometries(gs), ground('plaster', { foot: -50, top: 90, color: 0xa8604c }), 'tripylon-posts');
  site.userData.tris = wall.tris + wood.tris + door.tris; void COLS; return site;
}
export const meta = {
  id: 'persepolis-site/tripylon-hall', name: { fa: 'کاخ سه‌دروازه، کامل', en: 'The Tripylon as built' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 63, d: 51.2, h: 15.8 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-7-the-tripylon'], budget: { tris: 60000 },
};
export function build(ctx = {}) { return tripylonHall(ctx.era ?? 'complete'); }
