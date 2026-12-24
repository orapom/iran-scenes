// The Hall of a Hundred Columns as built (part 5; complete state only: today only its stones and footings stand). How sure each choice is: PLAN.md, "Part 5".
//  - mud-brick walls between the stone frames on a stone course, 3.4 m thick, plastered pale; the measured plan of the hall, its portico
//    between two wings, the corridors and store rooms on three sides, their outer faces niched in three steps;
//  - the roof on the columns: beams north-south in the bulls' saddles, joists, planks, earth; the hall stands above the lower roofs of the corridors, so that an
//    opening over each of its twenty-seven niches lets light in (the report's own suggestion); a parapet of stepped merlons;
//  - no doors: the report looked for pivots and found none: heavy curtains, drawn aside.
import { Mesh } from 'three';
import { COLS, FRAMES, G, HC, WALLS, hallGroup, yF, KIND, halfW } from './hundred-plan.js';
import { SB } from './tachara-geo.js';
import { HALL, ROAD } from './hundred-stone.js';
import { mudWall, frameCuts } from './hundred-walls.js';
import { EAST } from './edge-light.js';
import { COL } from './hundred-column.js';

const Y = (h) => yF + h, N9 = [-5, -4, -3, -1, 0, 1, 3, 4, 5];
export function merlons(b, a, e, map, y, th = 0.5, p = 1.25, h = 1.15) {   // a coping, stepped merlons on it
  const n = Math.max(1, Math.round((e - a) / p)), q = (e - a) / n; b.at(map); b.box(a, e, y, y + 0.35, 0, th, {});
  for (let i = 0; i < n; i++) { const c = a + (i + 0.5) * q; for (let k = 0; k < 4; k++) { const w = q * (0.42 - k * 0.1); b.box(c - w, c + w, y + 0.35 + k * h / 4.6, y + 0.35 + (k + 1) * h / 4.6, 0, th, { skip: '-y' }); } }
  b.at((s, yy, d) => [s, yy, d]);
}
export function hundredHall(era = 'today') {
  const { site, g } = hallGroup('hundred-hall'); if (era !== 'complete') return site;
  const wall = new SB(), court = new SB(), st = new SB(), wood = new SB(), floor = new SB(), cloth = new SB(), { h, nw, w, cor, out, south, wing, pu, roof, low } = HC, H = { hall: roof, wing: roof, low, court: 5.4 };
  WALLS.forEach((q, i) => {
    const { cut, thin } = frameCuts(q, false), hall = q.g === 'hall';
    // the openings over the niches, above the corridors' roofs
    if (hall) for (const id of q.f) if (/^n[swe]-?\d/.test(id)) { const f = FRAMES.find((x) => x.id === id); cut.push([f.c - 0.7, f.c + 0.7, 11.75, 12.75]); }
    // over a niche the wall comes back to its full thickness: a second piece above the frame
    mudWall(q.g === 'court' ? court : wall, q, { h: H[q.g], y0: yF, low: false, cut, thin, seed: i, st: hall ? st : null, course: 0.55 });
    for (const t of thin) { const a = t[2] > 0 ? HC.h : t[3], c = t[2] > 0 ? t[2] : -HC.h, B = (y0, y1) => (q.ax === 'u' ? wall.box(t[0], t[1], Y(y0), Y(y1), a, c, {}) : wall.box(a, c, Y(y0), Y(y1), t[0], t[1], {})), m = (t[0] + t[1]) / 2; B(t[4], 11.75); B(12.75, roof); for (const e of [-1, 1]) { const x0 = e < 0 ? t[0] : m + 0.7, x1 = e < 0 ? m - 0.7 : t[1]; q.ax === 'u' ? wall.box(x0, x1, Y(11.75), Y(12.75), a, c, {}) : wall.box(a, c, Y(11.75), Y(12.75), x0, x1, {}); }
      const S = [t[0], t[1], Y(-0.3), Y(KIND.W.base), a, c]; q.ax === 'u' ? st.box(...S, { skip: '-y' }) : st.box(a, c, S[2], S[3], S[0], S[1], { skip: '-y' }); }
  });
  // ---------------------------------------------------------------- the ceiling: twin beams in the saddles, joists, planks, earth
  const by = COL.saddle - 0.02, bt = by + 0.46, jt = bt + 0.22, bp = by + 0.94, jp = bp + 0.22;   // the portico's joists lie higher, on beams two high: its man-bulls' crowns need the room
  for (let i = 0; i < 10; i++) { const u = (i - 4.5) * G; wood.box(u - 0.26, u + 0.26, Y(by), Y(bt), -h - 0.4, h + 0.4, { id: i * 0.1, skip: '-d +d' }); }
  for (let i = 0; i < 8; i++) { const u = (i - 3.5) * G; wood.box(u - 0.26, u + 0.26, Y(by), Y(bt), -wing - 0.5, -nw + 0.4, { id: i * 0.12 }); wood.box(u - 0.23, u + 0.23, Y(bt), Y(bp), -wing - 0.5, -nw + 0.4, { id: i * 0.12 + 0.05 }); }
  for (let v = -h + 0.3; v < h; v += 0.62) wood.box(-h, h, Y(bt), Y(jt), v - 0.1, v + 0.1, { id: v % 1, skip: '-s +s' });
  for (let v = -wing - 0.3; v < -nw; v += 0.62) wood.box(-pu, pu, Y(bp), Y(jp), v - 0.1, v + 0.1, { id: v % 1, skip: '-s +s' });
  wood.q([-w, Y(jt), -nw], [w, Y(jt), -nw], [w, Y(jt), w], [-w, Y(jt), w], [0, -1, 0], 0.5); wood.q([-w, Y(jp), -wing - 0.5], [w, Y(jp), -wing - 0.5], [w, Y(jp), -nw], [-w, Y(jp), -nw], [0, -1, 0], 0.5);
  wall.box(-w + 0.02, w - 0.02, Y(jt + 0.06), Y(roof), -nw + 0.02, w - 0.02, { skip: '-y' }); wall.box(-cor, cor, Y(jp + 0.06), Y(roof), -wing + 0.02, -nw + 0.02, { skip: '-y' });
  // the portico's eaves over the open front: beam on beam stepping out
  for (const [y0, y1, z] of [[bp, bp + 0.25, 0.5], [bp + 0.25, bp + 0.5, 0.62], [bp + 0.5, roof - Y(0) + yF, 0.74]]) wood.box(-pu - 0.3, pu + 0.3, Y(y0), Y(Math.min(y1, roof)), -wing - z, -wing + 0.6, { id: y0 % 1 });
  // the corridors' and guardrooms' ceilings, lower
  const lid = (a, b, c, d, y) => { for (let q = (b - a > d - c ? a : c) + 0.3; q < (b - a > d - c ? b : d); q += 0.6) b - a > d - c ? wood.box(q - 0.09, q + 0.09, Y(y - 0.24), Y(y), c, d, { id: q % 1, skip: '-d +d' }) : wood.box(a, b, Y(y - 0.24), Y(y), q - 0.09, q + 0.09, { id: q % 1, skip: '-s +s' }); wood.q([a, Y(y), c], [b, Y(y), c], [b, Y(y), d], [a, Y(y), d], [0, -1, 0], 0.5); wall.box(a - 0.05, b + 0.05, Y(y + 0.06), Y(low), c - 0.05, d + 0.05, { skip: '-y' }); };
  lid(-cor, -w, -34.35, 40.05, 10.95); lid(w, cor, -34.35, 37.35, 10.95); lid(-w, cor, w, 40.05, 10.95);
  for (const k of [-1, 1]) for (const [a, b] of [[31.2, 34.25], [w, cor]]) lid(k > 0 ? a : -b, k > 0 ? b : -a, -49, -nw, 8.9);
  for (const [a, b, c, d] of [[-40.9, -37.8, -141.4, -wing - 0.1]]) { court.box(a - 0.05, b + 0.05, Y(4.6), Y(5.4), c, d, {}); }
  // ---------------------------------------------------------------- the parapets
  const M = (b, r, y, inn = 0.5, p) => { const [a, e, c, d] = r; merlons(b, a, e, (s, yy, z) => [s, yy, c + z], y, inn, p); merlons(b, a, e, (s, yy, z) => [s, yy, d - z], y, inn, p); merlons(b, c, d, (s, yy, z) => [a + z, yy, s], y, inn, p); merlons(b, c, d, (s, yy, z) => [e - z, yy, s], y, inn, p); };
  M(wall, [-w, w, -nw + 0.0, w], Y(roof)); M(wall, [-out, -pu, -wing, -nw + 0.5], Y(roof)); M(wall, [pu, out, -wing, -nw + 0.5], Y(roof)); merlons(wall, -pu, pu, (s, yy, z) => [s, yy, -wing - 0.7 + z], Y(roof));
  merlons(wall, -nw + 0.5, south, (s, yy, z) => [-out + z, yy, s], Y(low)); merlons(wall, -nw + 0.5, south, (s, yy, z) => [out - z, yy, s], Y(low)); merlons(wall, -out, out, (s, yy, z) => [s, yy, south - z], Y(low));
  for (const k of [-1, 1]) wall.box(k > 0 ? cor : -out, k > 0 ? out : -cor, Y(low), Y(roof), -wing, -nw + 0.5, {});   // the wings' outer walls carried up to the portico's height
  wall.box(-pu - 3.3, -pu, Y(8.9), Y(roof), -50.6, -nw, {}); wall.box(pu, pu + 3.3, Y(8.9), Y(roof), -50.6, -nw, {});
  for (const [a, c, map] of [[-141.4, -wing - 0.2, (s, yy, z) => [-out + z, yy, s]], [-141.4, -wing - 0.2, (s, yy, z) => [-34.5 - z, yy, s]]]) merlons(court, a, c, map, Y(5.4), 0.4, 1.1, 0.9);
  // ---------------------------------------------------------------- the floors: a white coat over mud plaster (the report); the curtains
  for (const [a, e, c, d] of [[-out + 0.5, out - 0.5, -wing - 0.6, 34.88], [-34.38, out - 0.5, 34.88, 40.05]]) floor.q([a, Y(0.012), c], [e, Y(0.012), c], [e, Y(0.012), d], [a, Y(0.012), d], [0, 1, 0]);
  for (const f of FRAMES) if (f.rel) { const K = KIND[f.k], D = K.D / 2, inn = f.k === 'G' ? -f.face : f.ax === 'u' ? (f.t < 0 ? 1 : -1) : (f.t < 0 ? 1 : -1), top = K.h - 0.1, P = (s, y, d) => (f.ax === 'u' ? [f.c + s, y, f.t + d] : [f.t + d, y, f.c - s]);
    cloth.at(P); for (const k of [-1, 1]) cloth.grid((u, v) => { const wd = K.w * (0.17 + 0.05 * Math.sin(v * 3)), s = k * (K.w / 2 - 0.02 - wd * u); return [s, Y(0.12 + (top - 0.12) * v), inn * (D + 0.12) + 0.07 * Math.sin(u * 19 + k) * (1.1 - v * 0.6)]; }, 18, 8, [0, 0, inn], 0.5, 0);
    wood.at(P); wood.box(-halfW(f.k) + 0.5, halfW(f.k) - 0.5, Y(top), Y(top + 0.09), inn * (D + 0.12) - 0.045, inn * (D + 0.12) + 0.045, { id: 0.2 }); wood.at((s, y, d) => [s, y, d]); }
  const T = (b, m, L, n) => { const o = new Mesh(b.build(), m); o.name = n; L.casts(o); L.hook(o); g.add(o); return o; };
  T(wall, HALL.ground('plaster', { foot: yF, top: Y(roof) }), HALL, 'hundred-walls-whole'); T(court, ROAD.ground('plaster', { foot: yF, top: Y(5.4) }), ROAD, 'hundred-court-whole');
  for (const o of g.children) if (/-whole$/.test(o.name)) EAST.casts(o);   // they shade the garrison beside them too
  T(st, HALL.stone({ fresh: true, seed: 2.2 }), HALL, 'hundred-course');
  T(wood, HALL.ground('beam', { color: 0xd8cfc6 }), HALL, 'hundred-ceiling'); const fl = T(floor, HALL.ground('plaster', { foot: -50, top: 90, color: 0xfaf6ee }), HALL, 'hundred-floor'); fl.castShadow = false;
  const cm = HALL.ground('plaster', { foot: -50, top: 90, color: 0xa07a6c }); cm.side = 2; T(cloth, cm, HALL, 'hundred-curtains').userData.noCollide = true;
  site.userData.tris = wall.tris + court.tris + st.tris + wood.tris; site.userData.floor = fl; return site;
}
export const meta = {
  id: 'persepolis-site/hundred-hall', name: { fa: 'تالار صدستون، کامل', en: 'The Hall of a Hundred Columns as built' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 88.2, d: 96, h: 15.2 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-5-the-hall-of-a-hundred-columns'], budget: { tris: 160000 },
};
export function build(ctx = {}) { return hundredHall(ctx.era ?? 'complete'); }
void N9; void COLS;
