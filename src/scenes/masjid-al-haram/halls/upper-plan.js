// The third expansion's upper block in plan: which columns stand there, its windows and doors along the outer wall, and the
// escalators up to it. The outline, wells and skylights are surveyed (outlines.js); doors and escalators are estimated.
import { NORTH_UP, NORTH_IN, STAIRS_UP, inside, edgeDist } from './outlines.js';
import { box } from './geo.js';

export const meta = {
  id: 'masjid-al-haram/halls-upper-plan', name: { fa: 'نقشهٔ بخش بالایی توسعهٔ سوم', en: "Plan of the third expansion's upper block" }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 420, d: 210, h: 13 }, sources: ['places/masjid-al-haram/notes/halls.md#upper-block'], budget: { tris: 2000 },
};
export const Y2 = 23.4, DECK = 36, CEIL = 34.98, DOOR = { w: 3.0, h: 4.6 };
export const inUpper = (x, z, m = 1.6) => inside(NORTH_IN, x, z) && edgeDist(NORTH_IN, x, z) > m;
// every 4.4 m along the wall a window; on the front over the terrace five of them are doors: [x, z, turn, door?, edge, metres along it]
const DOORS_AT = [90, 45, 2, -45, -87];
const slots = (P) => {
  const S = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor((l - 2) / 4.4); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; S.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), false, i, l * t]); } });
  for (const x of DOORS_AT) { let best = null, d = 1e9; for (const s of S) if (s[1] > -252 && s[1] < -215 && Math.abs(s[0] - x) < d) { d = Math.abs(s[0] - x); best = s; } if (best) best[3] = true; }
  return S;
};
export const SLOTS = slots(NORTH_UP), SLOTS_IN = slots(NORTH_IN);   // the front's edges are the same in both
export const DOORS_UP = SLOTS.filter((s) => s[3]);
// boxes along the block's wall from y0 to y1, `t` thick, `shift` metres inside its line, open at the doors when `gaps`
export function wall(y0, y1, t, gaps, extra = 0, P = NORTH_UP, shift = 0) {
  const out = [], S = P === NORTH_IN ? SLOTS_IN : SLOTS; P.forEach((a, i) => {
    const b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, ry = Math.atan2(-uz, ux);
    const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, q = inside(P, mx - uz * 0.3, mz + ux * 0.3) ? shift : -shift, cuts = gaps ? S.filter((s) => s[3] && s[4] === i).map((s) => s[5]).sort((p, q) => p - q) : []; let from = -t * 0.4;
    for (const c of [...cuts, null]) { const to = c === null ? l + t * 0.4 : c - DOOR.w / 2 - extra, m = (from + to) / 2; const g = box(to - from, y1 - y0, t, 0, (y0 + y1) / 2, 0); g.rotateY(ry); g.translate(a[0] + ux * m - uz * q, 0, a[1] + uz * m + ux * q); out.push(g); if (c !== null) from = c + DOOR.w / 2 + extra; }
  }); return out;
}
// how near an eye on the terrace is to an open door
export const doorDist = (x, z) => Math.min(...DOORS_UP.map((d) => Math.hypot(d[0] - x, d[1] - z)));
export const onUp = (x, z, m = 0) => STAIRS_UP.some(([x0, z0, x1, z1]) => { const l = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / l, uz = (z1 - z0) / l, al = (x - x0) * ux + (z - z0) * uz; return al > -m - (m ? 2 : 0) && al < l + m + (m ? 2 : 0) && Math.abs((x - x0) * uz - (z - z0) * ux) < 1.9 + m; });
