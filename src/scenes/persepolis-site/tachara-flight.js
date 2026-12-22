// One flight of the Tachara's stairs with its parapet and carvings (part 4), used four times: the southern stair's two flights
// and the later western stair's two. Flight frame: x from the foot (0) to the head (len), y up, z out from the platform's wall (0) over the
// steps (wide) to the parapet's outer face (wide + par). The carvings, as on the real ones: servants bringing food and vessels up
// the steps, one to a step, on the parapet's two faces and on the platform's wall; under the slope a band of rosettes, and in
// the triangle palms and the lion on the bull. `keep(x)`: how much of the parapet's height stands today (0..1).
import { merlonT, vn, rnd } from './tachara-geo.js';
import { PANEL } from './tachara-atlas.js';

const HP = 0.915;   // the parapet over the nosings: the servants' band 0.76 and its border 0.155
// a band of rosettes along T from O, following y(u)
export function rosettes(rp, map, o, len, y0 = () => 0, reps = PANEL.ros[2]) {
  for (let a = 0; a < len - 0.01; a += reps) { const e = Math.min(len, a + reps); rp.at(map).add('ros', { ...o, u0: a, u1: e, uOff: -a, hi: 0.155, y0, step: 0.09 }); }
}
export function flight(b, rp, map, { len, wide, par, n, R, y0, keep = () => 1, whole = false, seed = 1, wall = true, wood = null, boards = [] }) {
  const T = len / (n - 1), r = rnd(seed), at = () => b.at(map), line = (x) => Math.max(R, Math.min(n * R, R + (x / T) * R)), Z1 = wide, Z2 = wide + par;
  at();
  // ---------------------------------------------------------------- the steps: today worn hollow in the middle, some corners gone
  for (let i = 0; i < n - 1; i++) {
    const x0 = i * T, x1 = x0 + T, y = y0 + (i + 1) * R, id = r(), w = whole ? 0 : 0.012 + r() * 0.03, hol = (u) => (whole ? 0 : w * Math.sin(Math.PI * u) + 0.02 * vn(u * 6, i * 1.7, seed));
    b.grid((u, v) => [x0 + (v === 0 ? 0.015 : 0) + (x1 - x0 - 0.0) * v, y - hol(u) * (1 - v * 0.6), Z1 * u], whole ? 1 : 6, 1, [0, 1, 0], id, whole ? 0 : 0.35);
    b.grid((u, v) => [x0 + (v === 1 ? 0.015 : 0), y - R + (R - hol(u)) * v - (v === 0 ? (i ? 0.045 : 0.2) : 0), Z1 * u], whole ? 1 : 6, 1, [-1, 0, 0], id, whole ? 0 : 0.35);
  }
  // timber treads laid over the worn steps for today's visitors
  if (wood && !whole) for (const [i0, i1] of boards) for (let i = i0; i < i1; i++) { const x = i * T, y = y0 + (i + 1) * R + 0.035; for (const k of [0, 1]) wood.at(map).box(x + 0.02 + k * 0.15, x + 0.155 + k * 0.15, y, y + 0.035, 0.22, Z1 - 0.12, { id: r() }); for (const z of [0.4, Z1 - 0.35]) wood.at(map).box(x + 0.02, x + 0.3, y - 0.09, y, z, z + 0.05, { id: 0.2 }); }
  at();
  // ---------------------------------------------------------------- the parapet's body, its top as it stands
  const top = (x) => { const k = whole ? 1 : keep(x); return y0 + line(x) + HP * k + (whole || k > 0.97 ? 0 : 0.14 * (vn(x * 3.1, seed, 2) - 0.6) + 0.06 * (vn(x * 11, seed, 4) - 0.5)); }, nx = whole ? 40 : 90, bot = y0 - 0.3, e = 0.006;
  const fin = (u) => (whole || keep(u * len) > 0.97 ? 0 : 1);
  b.grid((u, v) => [len * u, bot + (top(len * u) - bot) * v, Z2 - e], nx, 2, [0, 0, 1], 0.4, 0);
  b.grid((u, v) => [len * u, y0 + (i0(u) + (top(len * u) - y0 - i0(u)) * v), Z1 + e], nx, 1, [0, 0, -1], 0.4, 0);
  function i0(u) { return Math.max(-0.2, line(len * u) - 2.2 * R); }
  b.grid((u, v) => [len * u, top(len * u) - (whole ? 0 : 0.03 * vn(u * 60, v * 3, seed)), Z1 + e + (par - 2 * e) * v], nx, whole ? 1 : 3, [0, 1, 0], 0.4, (u) => (whole ? 0 : fin(u) ? 2 : 0.4));
  b.q([0, bot, Z1 + e], [0, top(0), Z1 + e], [0, top(0), Z2 - e], [0, bot, Z2 - e], [-1, 0, 0], 0.4, 0);
  b.q([len, bot, Z1 + e], [len, top(len), Z1 + e], [len, top(len), Z2 - e], [len, bot, Z2 - e], [1, 0, 0], 0.4, whole ? 0 : 1);
  b.box(-0.01, len, bot, y0 + 0.17, Z2 - e, Z2 + 0.035, { id: 0.5, skip: '-y -d' });   // the plinth
  if (whole) for (let i = 0; i < n - 1; i++) merlonT(b, (i + 0.5) * T, y0 + (i + 1) * R + HP + R * 0.35, (Z1 + Z2) / 2, { scale: T * 0.93 / 0.425, id: r() });
  // ---------------------------------------------------------------- the carvings
  const F = { O: [0, 0, Z2], T: [1, 0, 0], N: [0, 0, 1] }, I = { O: [0, 0, Z1], T: [1, 0, 0], N: [0, 0, -1] }, Wl = { O: [0, 0, 0.004], T: [1, 0, 0], N: [0, 0, 1] };
  const slope = (u) => y0 + line(u);
  rp.at(map).add('tri', { ...F, u1: Math.min(len, PANEL.tri[2]), y0: () => y0 + 0.17, hi: (u) => Math.max(0.0, Math.min(1.9, line(u) - 0.17 - 0.16)), step: 0.06 });
  rosettes(rp, map, F, len, (u) => slope(u) - 0.155);
  for (let i = 0; i < n - 1; i++) {
    const xm = (i + 0.5) * T, h = 0.76, k = whole ? 1 : keep(xm), a = (i % 14) * 0.356, o = { u0: i * T, u1: (i + 1) * T, uOff: a - i * T + (0.356 - T) / 2, step: 0.05, y0: () => y0 + (i + 1) * R }, cap = whole ? h : Math.min(h, top(xm) - y0 - (i + 1) * R - 0.03);
    if (cap > 0.1) { rp.at(map).add(i % 28 < 14 ? 'servA' : 'servB', { ...F, ...o, hi: cap }); rp.at(map).add('servB', { ...I, ...o, hi: cap }); }
    if (wall && (whole || (i + 1) * R + h < 1.42)) rp.at(map).add('servA', { ...Wl, ...o, hi: h });
    void k;
  }
  if (whole) { rosettes(rp, map, F, len, (u) => slope(u) + 0.76); rosettes(rp, map, I, len, (u) => slope(u) + 0.76); if (wall) rosettes(rp, map, Wl, len, (u) => slope(u) + 0.8); }
}
