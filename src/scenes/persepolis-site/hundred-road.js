// The Army Road (part 5): the walled avenue from the Gate of All Nations eastward to the court of the Unfinished Gate, with the narrow rooms on
// both its sides. The gate's own part (gate.js) draws the road's two faces as far as tx 115; from there on, and behind those faces, they are here:
// today low footings with rounded tops and gravel (the timber walk: road-walk.js; the seats at its end: show-stand.js); as built walls 6.2 m high (as the gate's part), roofed rooms.
import { Mesh } from 'three';
import { terraceGroup, topH } from './frame.js';
import { RD } from './hundred-plan.js';
import { SB, vn } from './tachara-geo.js';
import { mudWall } from './hundred-walls.js';
import { merlons } from './hundred-hall.js';
import { ROAD } from './hundred-stone.js';

export function hundredRoad(era = 'today') {
  const C = era === 'complete', site = terraceGroup('hundred-road'), b = new SB(), wood = new SB(), T = (geo, m, n) => { const o = new Mesh(geo, m); o.name = n; ROAD.hook(o); site.add(o); return o; };
  RD.walls.forEach((w, i) => { const [x0, x1, z0, z1] = w.r, front = Math.abs(z0) < 7.1 && Math.abs(z1) < 7.1; mudWall(b, w, C ? { h: front ? 6.2 : z0 < -16.2 && w.ax === 'v' || z1 < -29 ? 4.6 : 5.4, y0: 0.03, low: false, seed: i } : { h: front ? 1.1 : 1.0, y0: (x) => (w.ax === 'u' ? topH(x, (z0 + z1) / 2) : topH((x0 + x1) / 2, x)) - 0.02, seed: i * 2.9 }); });
  if (C) {
    for (const [a, e, c, d, y] of [[70.6, 150.4, -13.95, -6.8, 4.7], [59.9, 114.4, 6.95, 11.35, 4.7], [118, 141.4, 6.95, 11.35, 4.7], [67.3, 70.5, -47, -16.2, 3.9]]) { b.box(a, e, y, y + 0.6, c, d, {}); const al = e - a > d - c; for (let q = (al ? a : c) + 0.3; q < (al ? e : d); q += 0.7) al ? wood.box(q - 0.1, q + 0.1, y - 0.24, y, c, d, { id: q % 1, skip: '-d +d' }) : wood.box(a, e, y - 0.24, y, q - 0.1, q + 0.1, { id: q % 1, skip: '-s +s' }); }
    merlons(b, RD.xj, RD.xe, (s, y, d) => [s, y, -4.7 - d], 6.2, 0.45, 1.1, 0.95); merlons(b, RD.xj + 2.5, RD.xe, (s, y, d) => [s, y, 4.7 + d], 6.2, 0.45, 1.1, 0.95);
    for (const [a, e, z, k] of [[70.4, 150.6, -16.1, 1], [59.7, 115.2, 14.6, -1], [117.7, 141.4, 14.6, -1]]) merlons(b, a, e, (s, y, d) => [s, y, z + k * d], 5.4, 0.4, 1.1, 0.8);
    const w = T(wood.build(), ROAD.ground('beam', { color: 0xc9bcae }), 'hundred-road-ceilings'); ROAD.casts(w);
  }
  const m = T(b.build(), ROAD.ground(C ? 'plaster' : 'mud', C ? { foot: 0.03, top: 5.4 } : {}), 'hundred-road-walls'); ROAD.casts(m);
  // the road's surface from the gate's gravel to the court
  const f = new SB(); f.grid((s, t) => { const x = 113.5 + 30 * s, z = -4.75 + 9.5 * t; return [x, Math.max(0.03, topH(x, z)) + 0.03 + (C ? 0 : 0.03 * (vn(x * 0.5, z * 0.5, 1) - 0.5)), z]; }, 30, 10, [0, 1, 0]);
  T(f.build(), ROAD.ground(C ? 'plaster' : 'gravel', C ? { foot: -50, top: 90, color: 0xe8dfd0 } : {}), 'hundred-road-surface');
  site.userData.tris = b.tris; return site;
}
export const meta = {
  id: 'persepolis-site/hundred-road', name: { fa: 'خیابان سپاهیان', en: 'The Army Road' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 98, d: 62, h: 7.2 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-5-the-hall-of-a-hundred-columns'], budget: { tris: 60000 },
};
export function build(ctx = {}) { return hundredRoad(ctx.era); }
