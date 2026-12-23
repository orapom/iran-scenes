// The southern fortification as built, from the terrace's south-western corner to the eastern wall. By the excavation report (1953): no doubt that a strong mud-brick wall of the kind dug in the north and east protected the low southern step
// (pp. 43, 62, 264); a remnant of it was traced south of the Treasury, its inner face about 11 m from the terrace's edge (p. 206, n. 1; the key of fig. 21: "R southern fortification"); it once towered above the harem's roof (p. 255); such walls rose
// 10 to 15 m over the terrace's edge (p. 62). Its line: fig. 21, whose broken line is the reconstructed inner face, the outer one the terrace's own edge (T). Ours (A): the tops, the two thick places carried up as towers, the loopholes, the merlons,
// and the last 14 m in the east, where the plan has no line. Not built: the service gate the report
// postulates at the south-eastern corner (p. 63): the model's slope lies too high outside it. The harem stands about 5 m further west here than on the plan (PLAN.md, Part 8), so the yard west of it and the wall there are narrower. Today: nothing of it but what south-houses.js shows.
import { ShapeUtils, Vector2 } from 'three';
import { terraceGroup } from './frame.js';
import { SB } from './tachara-geo.js';
import { merlons } from './treasury-timber.js';
import { SOUTH } from './edge-light.js';
import { put } from './mudworks.js';
import { casts as shade } from './treasury-stone.js';   // its shadow on the Treasury's street
import { casts as shade2 } from './hadish-stone.js';   // and on the low yards by the harem

const IN = 0.3, FOOT = -5.6;   // set back from the masonry's edge; the walls start under the ground
export const TOP = { wall: 5.8, tower: 8.3 };   // 10 and 12.5 m over the low ground at the edge
// each stretch in plan (terrace metres), going round; the numbers in `bare` are sides that meet the next stretch: no merlons there
export const STRETCH = [
  { k: 'tower', p: [[3 + IN, 296.9], [18.2, 296.9], [19.9, 316.2], [6.2, 316.2]], bare: [0] },                                  // over the south-western corner, against the high terrace
  { k: 'wall', p: [[6.3, 316.1], [19.9, 316.1], [20.9, 329], [24.8, 329], [24.8, 332.5], [35.5, 332.5], [35.5, 341.5], [77.6, 345.5], [77.6, 353.2], [31.3, 348.7], [30.7, 340.2], [24.7, 341.2], [23.7, 334.2], [17.3, 335.2], [14.2, 315.9]], bare: [0, 3, 4, 7, 14] },
  { k: 'tower', p: [[77.8, 346.35], [138.7, 346.35], [138.7, 361.7], [77.8, 361.2]], bare: [] },                               // the long bastion with the founder's inscriptions on its foot, behind the harem's southern rooms
  { k: 'wall', p: [[138.6, 344.6], [229, 344.6], [229, 348.6], [254, 347.6], [268.4, 341], [268.4, 350.6], [254, 353.7], [218.5, 354.2], [138.6, 355.2]], bare: [4, 8] },
];
export function southFort(era = 'today') {
  const site = terraceGroup('fort-south'); if (era !== 'complete') return site; const w = new SB(), slot = new SB();
  for (const { k, p, bare } of STRETCH) {
    const y = TOP[k], P = p.map(([x, z]) => new Vector2(x, z)), turn = ShapeUtils.area(P) > 0 ? 1 : -1, T = ShapeUtils.triangulateShape(P, []);
    for (const [a, b, c] of T) w.q([p[a][0], y, p[a][1]], [p[b][0], y, p[b][1]], [p[c][0], y, p[c][1]], [p[c][0], y, p[c][1]], [0, 1, 0], 0.5, 0);
    const plates = (w.fill ??= []); for (let h = FOOT + 1.4; h < y; h += 1.3) for (const t of T) for (const i of t) plates.push(p[i][0], h, p[i][1]);   // for the walk alone (walk-mass.js)
    p.forEach(([x0, z0], i) => {
      const [x1, z1] = p[(i + 1) % p.length], L = Math.hypot(x1 - x0, z1 - z0), ex = (x1 - x0) / L, ez = (z1 - z0) / L, out = [turn * ez, -turn * ex];
      w.q([x0, FOOT, z0], [x1, FOOT, z1], [x1, y, z1], [x0, y, z0], [out[0], 0, out[1]], 0.5, 0); if (bare.includes(i)) return;
      merlons(w, x0, z0, x1, z1, y, [-out[0], -out[1]], { p: 1.4, h: 1.1, cope: 0.2, th: 0.5 });
      if (out[1] > 0.5 || out[0] < -0.5) for (let j = 0, n = Math.floor((L - 1.5) / 4.6); j < n; j++) { const s = (j + 0.5) * L / n, q = (a, h) => [x0 + ex * (s + a) + out[0] * 0.012, y + h, z0 + ez * (s + a) + out[1] * 0.012]; slot.q(q(-0.11, -3.6), q(0.11, -3.6), q(0.11, -2.2), q(-0.11, -2.2), [out[0], 0, out[1]], 0.1, 0); }   // the loopholes of the outer face
    });
  }
  // the ground in the step of the wall in the east, over the slope's foot
  const fl = new SB(); fl.grid((a, b) => [226 + 42.4 * a, -3.07 + 0.42 * b * Math.min(1, a * 2.5), 342.4 + 7 * b], 14, 4, [0, 1, 0], 0.5, 0); put(site, SOUTH, fl, SOUTH.ground('plaster', { foot: -50, top: 90, color: 0xe2d6c2 }), 'fort-south-ground', { casts: false, noCollide: true });
  put(site, SOUTH, w, SOUTH.ground('plaster', { foot: -4.2, top: 9 }), 'fort-south-whole').traverse((o) => { if (o.isMesh) { shade(o); shade2(o); } }); put(site, SOUTH, slot, SOUTH.ground('beam', { color: 0x2a221b }), 'fort-south-loopholes', { casts: false, noCollide: true }); site.userData.tris = w.tris; return site;
}
export const meta = {
  id: 'persepolis-site/south-fort', name: { fa: 'استحکامات جنوبی', en: 'The southern fortification' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 266, d: 66, h: 14 }, sources: ['src/scenes/persepolis-site/PLAN.md#the-complete-state-dated-23-december-2026'], budget: { tris: 60000 },
};
export function build(ctx = {}) { return southFort(ctx.era || 'complete'); }
