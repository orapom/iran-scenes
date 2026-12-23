// The twin-mouthed cave in use as a coffee house: a cement floor with a band of river stones; what stands on it is in cafe-furniture.js,
// cafe-planter.js and cafe-front.js (tangetikabkazerun2.jpg, -3.jpg, mount-tange-tikab-of-kazerun.jpg). The
// rock itself is in field.js; what lies behind the photographed half of the hall is our inference.
import { Group } from 'three';
import { Kit, groundY } from './kit.js';
import { stone } from './stone-material.js';
import { strip } from './plaza.js';
import { TWIN, CAFE_Y, TERRACE_Y } from './site.js';
import { twinCave } from './field.js';
import { P, build as furniture } from './cafe-furniture.js';
import { A0, A1, Q, build as front } from './cafe-front.js';
import { build as planter } from './cafe-planter.js';
export const meta = {
  id: 'tang-e-tikab/twin-cave', name: { fa: 'قهوه‌خانهٔ غار دودهانه', en: 'Coffee house of the twin cave' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 26.9, d: 27.3, h: 1.9 }, sources: ['places/tang-e-tikab/NOTES.md#twin-cave'], budget: { tris: 16000 },
};
export function build(ctx) {
  const g = new Group(), f = new Kit(), y = CAFE_Y;
  // one cement floor to the hall's real outline, a little into the rock all round, and the apron and two steps before the mouths
  f.of(5).color('#c9bda6'); const inside = (a, q) => (q < 2.2 && Math.abs(a + 0.5) < 7.6) || [[0, 0.3], [0, 1], [0.6, 0.3], [-0.6, 0.3]].some(([e, h]) => { const [x, z] = P(a + e, q); return twinCave(x, y + h, z) > -0.9; });
  for (let q = -4.02; q < 23; q += 0.4) for (let a = -15, s = null; a <= 15.01; a += 0.4) { const on = a < 14.9 && inside(a, q + 0.2) && !(q < Q[3] && a > A0 - 0.2 && a < A1); if (on && s === null) s = a; if (!on && s !== null) { f.floor([P(s - 0.2, q), P(a - 0.2, q), P(a - 0.2, q + 0.4), P(s - 0.2, q + 0.4)], y + 0.02); s = null; } }
  f.floor([P(-8, -4.8), P(-2.2, -4.8), P(-2.2, -3.9), P(-8, -3.9)], y + 0.026, 2); f.floor([P(-8, -5.5), P(-2.2, -5.5), P(-2.2, -4.7), P(-8, -4.7)], y - 0.24, 1.75); f.of(7).color('#ffffff'); strip(f, [[...P(-3.9, -3.9), y + 0.034], [...P(-3.8, 2.6), y + 0.034], [...P(-3, 6.2), y + 0.034], [...P(-1, 8.7), y + 0.034], [...P(2.2, 10.2), y + 0.034], [...P(6.4, 11.6), y + 0.034]], 0.95); g.add(f.mesh(stone(ctx), 'cafe-floor'));
  // the floor's body before the mouths: a low wall of squared stone from the terrace's ground up to the floor
  { const B = new Kit(), C = [P(-8.4, 3), P(-8.4, -4), P(7.2, -4), P(7.2, 3)], lo = (p) => Math.min(TERRACE_Y, groundY(p[0], p[1])) - 0.7; B.of(0); for (let i = 0; i < 3; i++) { const a = C[i], b = C[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 1.2), low = (t) => i === 1 && t * L - 8.4 > A0 && t * L - 8.4 < A1; for (let j = 0; j < n; j++) { const e = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], p = e(j / n), q = e((j + 1) / n), yl = Math.min(lo(p), lo(q)), T = low((j + 0.5) / n) ? y - 0.17 : y + 0.02; B.quad([p[0], yl, p[1]], [q[0], yl, q[1]], [q[0], T, q[1]], [p[0], T, p[1]], [L * j / n, yl], [L * (j + 1) / n, y]); B.quad([q[0], yl, q[1]], [p[0], yl, p[1]], [p[0], T, p[1]], [q[0], T, q[1]], [L * j / n, yl], [L * (j + 1) / n, y]); } } g.add(B.mesh(stone(ctx), 'cafe-base')); }
  const things = new Group(); let made = false; const make = () => { made = true; things.add(furniture(ctx), front(ctx), planter(ctx)); }; g.add(things); if (ctx.standalone) make(); g.userData.update = (t, dt, cam) => { const on = Math.hypot(cam.position.x - TWIN.c[0], cam.position.z - TWIN.c[2]) < 66; if (on && !made) make(); things.visible = on; }; return g;   // from the big cave the room is black: what stands in it is not drawn
}
