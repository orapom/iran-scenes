// The Tripylon's southern stairway (part 7): six steps from the inner courtyard up to the vestibule on the way to the Hadish and the harem. Parapets stepped in four stages with a rounded
// edge; outside, nine Persian guards on each; inside, Persian and Median servants climbing with covered dishes, skins and a lamb; ushers on the newels (the report's 1:30 drawing).
import { Mesh } from 'three';
import { SS, tripylonGroup, yF, yW } from './tripylon-plan.js';
import { SB, rnd, vn } from './tachara-geo.js';
import { ReliefPanel, taAtlas } from './tachara-atlas.js';
import { rosettes } from './tachara-flight.js';
import { TripylonPanel, tripylonAtlas } from './tripylon-atlas.js';
import { stone, casts, hook, nearTo } from './tripylon-stone.js';

export function tripylonSouth(era = 'today') {
  const C = era === 'complete', { site, g } = tripylonGroup('tripylon-south'), b = new SB(), rt = new TripylonPanel(), ro = new ReliefPanel(), r = rnd(3.3), { half: W, par, foot, head, wall, n, R } = SS, T = (head - foot) / n, X = W + par, y = (i) => yF + i * R, L = wall - foot;
  for (let i = 1; i <= n; i++) { const v0 = foot + (i - 1) * T, v1 = i === n ? 29.5 : v0 + T, w = C ? 0 : 0.012 + r() * 0.02, id = r(), h = (t) => w * Math.sin(Math.PI * t); b.grid((p, q) => [-W + 2 * W * p, y(i) - h(p) * (i === n && q > 0.5 ? 0.3 : 1), v0 + (v1 - v0) * q], C ? 1 : 8, i === n ? 4 : 1, [0, 1, 0], id, C ? 0 : 0.3); b.grid((p, q) => [-W + 2 * W * p, y(i) - R - 0.04 + (R + 0.04 - h(p)) * q, v0], C ? 1 : 8, 1, [0, 0, -1], id, C ? 0 : 0.3); }
  // the parapets in four stages, each stone's top edge rounded over
  const S = [[0, 0.62, 1], [0.62, 1.32, 3], [1.32, 2.02, 5], [2.02, L, 6]], H = 0.78, rr = 0.07;
  for (const k of [-1, 1]) {
    const m = (z, yy, d) => [k * d, yy, foot + z]; b.at(m);
    S.forEach(([a, c, i], j) => { const t = y(i) + H, id = r(); b.box(a, c, yF - 0.3, t - rr, W, X, { id, skip: '-y +y' }); b.grid((p, q) => { const an = Math.PI * q, z = a + (c - a) * p; return [z, t - rr + rr * Math.sin(an) * (C ? 1 : 0.8 + 0.3 * vn(z * 5, j, k)), (W + X) / 2 - Math.cos(an) * par / 2]; }, C ? 1 : 8, 8, [0, 1, 0], id, C ? 0 : 0.35); for (const [z, o] of [[a, -1], [c, 1]]) b.grid((p, q) => { const an = Math.PI * p; return [z, t - rr + rr * Math.sin(an) * q, (W + X) / 2 - Math.cos(an) * par / 2]; }, 8, 1, [o, 0, 0], id, 0); });
    // outside the guards climbing in a border of rosettes; inside the servants; the usher at the foot
    rt.at(m); ro.at(m); const out = [0, 0, 1], inn = [0, 0, -1], Z = [1, 0, 0];
    S.forEach(([a, c, i]) => { rt.add('sG', { O: [0.12, 0, X], T: Z, N: out, u0: Math.max(0, a - 0.12), u1: Math.min(2.41, c - 0.12), hi: 0.8 - 0.06, y0: () => y(i) - 0.1, step: 0.045, id: 0.42 }); rosettes(ro, m, { O: [a, 0, X + 0.002], T: Z, N: out }, c - a, () => y(i) - 0.28); });
    for (let i = 1; i <= n; i++) { const a = (i - 1) * T, j = S.find((q) => a + T / 2 < q[1]); ro.at(m).add(i % 2 ? 'servA' : 'servB', { O: [0, 0, W], T: Z, N: inn, u0: a, u1: a + T, uOff: i * 0.356 - a, hi: Math.min(0.8, y(j[2]) + H - rr - y(i) - 0.01), y0: () => y(i), step: 0.045, id: 0.42 }); }
    rt.at(m).add('ush', { O: [0, yF, W + 0.004], T: [0, 0, 1], N: [-1, 0, 0], u1: par - 0.008, uOff: 0.02, hi: R + H - rr, step: 0.045, id: 0.4 });
    b.at(m).box(-0.05, L, yF - 0.3, yF + 0.04, X - 0.01, X + 0.05, { id: 0.5, skip: '-y' });
  }
  const aT = taAtlas(era), aP = tripylonAtlas(era), m0 = new Mesh(b.build(), stone({ fresh: C, seed: 2.7 })), m1 = new Mesh(rt.build(), stone({ fresh: C, seed: 2.7, relief: aP })), m2 = new Mesh(ro.build(), stone({ fresh: C, seed: 2.7, relief: aT }));
  m0.name = 'tripylon-south-stone'; casts(m0); hook(m0, (q, s, cam) => { if (nearTo(cam, 0, 27, 60)) { aT.start(); aP.start(); } }); g.add(m0, m1, m2); void yW; site.userData.tris = b.tris + (rt.i.length + ro.i.length) / 3; return site;
}
export const meta = {
  id: 'persepolis-site/tripylon-south', name: { fa: 'پلکان جنوبی کاخ سه‌دروازه', en: 'The Tripylon\'s southern stairway' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 3, d: 4, h: 1.7 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-7-the-tripylon'], budget: { tris: 40000 },
};
export function build(ctx = {}) { return tripylonSouth(ctx.era); }
