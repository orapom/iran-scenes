// Small things of unknown use that the excavation plan draws round the ziggurat: a long strip in the north-west court, taken here for a raised
// brick walk along the temples' fronts, and outside the ring wall on the south-west a row of piers between two low terrace lines and a small
// house of three bays (NOTES.md#remains). Their places and widths are the plan's (±0.5 m); heights and what they were are inferred.
import { M } from './mason.js';
import { worn } from './worn.js';
import { solo } from './solo.js';
import { Mason } from './mason.js';
import { masonry } from './masonry-material.js';

export const meta = {
  id: 'chogha-zanbil/remains', name: { fa: 'بازمانده‌های کوچک گرد زیگورات', en: 'Small remains round the ziggurat' }, kind: 'building-part', place: 'chogha-zanbil', made: 'code',
  size: { w: 100, d: 120, h: 2.6 }, sources: ['NOTES.md#remains'], budget: { tris: 9000 },
};
export const WALK = [[-61.9, -37, -60.4, -8], [-59, -35, -57.7, -12], [-63.5, -8, -59.5, -2.2], [-64, 9.2, -60.3, 62]];   // (it stops at the round altar)
export const PIERS = [[-36, 87, 2.8, 3], [-27.5, 83.8, 2.6, 1.3], [-26.3, 91.6, 2, 2], [-17.4, 87.4, 1.7, 3.6], [-11.2, 86, 1.4, 4], [-7.4, 89.4, 2.6, 4.4], [2.3, 87.8, 1.3, 3], [6.5, 84.8, 1.7, 1.7], [15.5, 87.9, 1.4, 2.2], [33.8, 81.6, 2.6, 2.4], [0.2, 84.6, 1.5, 1.5], [-37.6, 101.4, 3, 2.5]];
export const TERRACES = [[-67, 82.4, -34, 82.9], [-34, 88.7, -8, 89], [-24, 83.2, 30, 84.6]];
export const HOUSE = { at: [-45, 94.6], deg: -7, back: [-8.6, -0.8, 8, 0.7], teeth: [-7.6, -1.6, 7.1], w: 2, d: 3.2 };

// two piers on the outer side of the ring wall near its west end, 1.4 m apart, and the thin bent wall round the court of the western temple
export const STUBS = [[-62.4, 71.6, 3, 6], [-58.3, 72.2, 2.6, 6.6]];
export const COURT_WALL = [[-89.6, 86], [-92.4, 88.6], [-94.8, 92], [-94.6, 94.6], [-92, 96.6], [-84.6, 99.4], [-76, 101], [-69, 101.8]];

export function makeRemains(m, L, now) {
  for (const [x, z, w, d] of STUBS) { const y = L.level(x, z + d / 2); m.at(x, z, 4); if (now) worn(m, [-w / 2, -d / 2, w / 2, d / 2], { foot: y, base: y - 1.8, h: y + 1.0, step: 0.8 }); else { m.box(-w / 2, w / 2, y - 1.8, y + 3.2, -d / 2, d / 2, { mat: M.plaster, foot: y }); m.crenels(-w / 2, w / 2, y + 3.2, -d / 2, d / 2, { pitch: 1.3 }); } m.back(); }
  for (let i = 0; i + 1 < COURT_WALL.length; i++) { const [[a, b], [c, d]] = [COURT_WALL[i], COURT_WALL[i + 1]], l = Math.hypot(c - a, d - b) / 2 + 0.2, x = (a + c) / 2, z = (b + d) / 2, y = L.level(x, z); m.at(x, z, Math.atan2(d - b, c - a) * 180 / Math.PI); if (now) worn(m, [-l, -0.45, l, 0.45], { foot: y, base: y - 0.6, h: y + 0.5, step: 1.2 }); else { m.box(-l, l, y - 0.6, y + 2.4, -0.4, 0.4, { mat: M.plaster, foot: y }); m.box(-l, l, y + 2.4, y + 2.5, -0.46, 0.46, { mat: M.brick, foot: y }); } m.back(); }
  for (const [x0, z0, x1, z1] of WALK) for (let z = z0; z < z1 - 0.1; z += (z1 - z0) / Math.round((z1 - z0) / 6)) {
    const e = Math.min(z1, z + (z1 - z0) / Math.round((z1 - z0) / 6)), h = now ? 0.10 + 0.05 * Math.sin(z * 1.7) : 0.09;
    m.box(x0 + 0.3, x1 - 0.3, -0.2, h, z, e, { faces: 't', mat: M.brick }); for (const x of [x0, x1 - 0.3]) m.box(x, x + 0.3, -0.2, h + 0.012, z, e, { faces: 'EWt', mat: M.brick }); }
  m.box(-64, -60.3, -0.2, 0.14, 61.9, 62, { mat: M.brick });
  const f = (x, z) => L.level(x, z);
  for (const [x0, z0, x1, z1] of TERRACES) { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.round(l / 6), deg = Math.atan2(z1 - z0, x1 - x0) * 180 / Math.PI; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, y = f(x, z), h = l / n / 2; m.at(x, z, deg); if (now) worn(m, [-h, -0.3, h, 0.3], { foot: y, base: y - 0.6, h: y + 0.28, step: 1.4 }); else m.box(-h, h, y - 0.6, y + 0.45, -0.3, 0.3, { mat: M.brick, foot: y }); m.back(); } }
  for (const [x, z, w, d] of PIERS) { const y = f(x, z); m.at(x, z, (x * 7) % 5); if (now) worn(m, [-w / 2, -d / 2, w / 2, d / 2], { cells: 2.4, foot: y, base: y - 0.6, h: y + 0.75, step: 0.6 }); else { m.box(-w / 2, w / 2, y - 0.6, y + 1.1, -d / 2, d / 2, { mat: M.plaster, foot: y }); m.box(-w / 2 - 0.07, w / 2 + 0.07, y + 1.1, y + 1.22, -d / 2 - 0.07, d / 2 + 0.07, { mat: M.brick, foot: y }); } m.back(); }
  { const { at: [x, z], deg, back: [a, b, c, d], teeth, w, d: D } = HOUSE, y = f(x, z), W = [[a, b, c, d], ...teeth.map((t) => [t - w / 2, d - 0.02, t + w / 2, d + D - 1.4])]; m.at(x, z, deg);
    if (now) { const solid = (u, v) => W.some((q) => u > q[0] && u < q[2] && v > q[1] && v < q[3]); for (const q of W) worn(m, q, { cells: 3.4, foot: y, base: y - 0.7, h: y + 0.85, step: 0.6, solid }); }
    else { for (const q of W) m.box(q[0], q[2], y - 0.7, y + 2.5, q[1], q[3], { mat: M.plaster, foot: y }); const z1 = d + D - 1.4; for (const [u, v] of [[-6.6, -5.1], [-4, -2.6], [-0.6, 2.2], [3.3, 6.1]]) m.box(u, v, y - 0.7, y + 2.5, z1 - 0.7, z1 - 0.02, { mat: M.plaster, foot: y }); for (const [u, v] of [[-5.1, -4], [2.2, 3.3]]) { m.box(u, v, y + 1.95, y + 2.5, z1 - 0.7, z1 - 0.02, { mat: M.plaster, foot: y, faces: 'NSu', solid: false }); m.box(u - 0.2, v + 0.2, y + 1.87, y + 2.0, z1 - 0.72, z1 + 0.02, { mat: M.wood, foot: y, solid: false }); }
      m.box(a, c, y + 2.5, y + 2.62, b, z1, { mat: M.plaster, foot: y, faces: 'NSEWt' }); m.box(a, c, y + 2.62, y + 2.85, z1 - 0.3, z1, { mat: M.plaster, foot: y }); m.box(a, c, y + 2.44, y + 2.5, d, d + D - 1.4, { mat: M.reed, faces: 'u', ao: 0.6 }); } m.back(); }
}
export function build() { const c = solo('complete'), m = new Mason(c.feet, 45); m.mat = M.brick; makeRemains(m, c.L, false); return m.mesh(c.brick ?? masonry({ age: 0 }), 'remains'); }
