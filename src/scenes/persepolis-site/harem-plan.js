// The harem's rooms by kind, worked out from its measured plan (treasury-plan.js): which rooms are apartments' columned main rooms, which way each doorway runs and
// whether it had a door, which side a niche opens to, where a wall is free for a torch. The rules are the excavation report's own description of the harem (pp. 255-263):
// main rooms open on the corridors through doorways about 1.35 m wide with stone sills and doors turning into the room; the 1 m doorways to the side rooms had neither sill nor door.
import { FRAMES, H_COLS, H_COURTS, H_DOORS, H_NICHES, H_ROOMS, MUSEUM, floorY, halfW, yT, yW } from './treasury-plan.js';

export const has = (r, x, z, e = 0) => x > r[0] - e && x < r[1] + e && z > r[2] - e && z < r[3] + e, mid = (r) => [(r[0] + r[1]) / 2, (r[2] + r[3]) / 2];
export const west = (r) => r[2] > 297 && r[0] < 134.5;                             // the west wing, on its own level in this model
export const APART = H_ROOMS.filter((r) => [...H_COLS.west, ...H_COLS.south].some(([x, z]) => has(r, x, z)));   // the columned main rooms: 16 in the west wing, 6 in the main wing
export const inMain = (r) => r[0] > MUSEUM[0] - 0.5 && r[2] > MUSEUM[2] - 0.6 && r[3] < MUSEUM[3];
export const isApart = (r) => APART.includes(r);
export const foot = (r) => (inMain(r) ? yT + 0.02 : floorY(...mid(r)) + (r[1] < 129.5 && r[2] > 299 ? 0.1 : 0.03));   // the finished floor of a room
const open = [...H_ROOMS, ...H_COURTS], roomAt = (x, z) => open.find((r) => has(r, x, z));
// doorways: ax the wall's run ('u': along x, one walks along z), c its middle, w its clear width, t0..t1 through the wall, a and b the rooms before (smaller t) and behind it
export const DOORS = H_DOORS.map((q) => {
  const [x, z] = mid(q), n = roomAt(x, q[2] - 0.25), s = roomAt(x, q[3] + 0.25), w = roomAt(q[0] - 0.25, z), e = roomAt(q[1] + 0.25, z), u = n && s && n !== s, v = w && e && w !== e;
  if (!u && !v) return null; const ax = u && (!v || q[1] - q[0] < q[3] - q[2] + 0.6) ? 'u' : 'v';
  return ax === 'u' ? { ax, c: x, w: q[1] - q[0], t0: n[3], t1: s[2], a: n, b: s, q } : { ax, c: z, w: q[3] - q[2], t0: w[1], t1: e[0], a: w, b: e, q };
}).filter((d) => d && d.t1 - d.t0 > 0.3 && d.w > 0.7 && d.w < 2);
export const LEAVES = DOORS.filter((d) => (isApart(d.a) !== isApart(d.b)) && d.w > 1.02 || d.w > 1.2), CURTAINS = DOORS.filter((d) => !LEAVES.includes(d));
// niches: the side they open to: [axis 'u' | 'v', sign from the niche toward its room]
const side = ([a, b, c, d]) => { const x = (a + b) / 2, z = (c + d) / 2; for (const [ax, s, px, pz] of [['u', -1, x, c - 0.25], ['u', 1, x, d + 0.25], ['v', -1, a - 0.25, z], ['v', 1, b + 0.25, z]]) if (((ax === 'u') === (b - a > d - c)) && roomAt(px, pz)) return [ax, s, roomAt(px, pz)]; return null; };
export const NICHES = H_NICHES.map((r) => ({ r, side: side(r) })).filter((n) => n.side);
// a niche as the one whole wall shows it (cut in the rock of the northern middle apartment): 1.90 m high over its sill, 1.69 m wide at the face, two steps of 0.17 m in from it on each side and above, 0.69 m deep
export const nicheCuts = ({ r, side: [ax, s] }, y, tall = 1.9) => [0, 1, 2].map((k) => { const e = 0.17 * k, o = 0.34 - 0.17 * (2 - k), D = ax === 'u' ? r[3] - r[2] : r[1] - r[0], cut = k ? D - (0.345 + (k - 1) * 0.17) * Math.min(1, D / 0.69) : 0, q = r.slice(), i = ax === 'u' ? 0 : 2, j = ax === 'u' ? 2 : 0;
  q[i] -= o; q[i + 1] += o; if (s > 0) q[j] += k ? D - cut : 0; else q[j + 1] -= k ? D - cut : 0; return { r: q, y0: y, y1: y + tall - 0.34 + e }; });
// a free place on a room's wall for a torch near `want` (0..1 along it): wall 'n' | 's' | 'w' | 'e'; null when doors and niches leave none
const busy = [...H_DOORS, ...NICHES.map((n) => (n.side[0] === 'u' ? [n.r[0] - 0.34, n.r[1] + 0.34, n.r[2], n.r[3]] : [n.r[0], n.r[1], n.r[2] - 0.34, n.r[3] + 0.34])), ...FRAMES.map((f) => { const w = halfW(f.k) + 0.1; return f.ax === 'u' ? [f.c - w, f.c + w, f.t - 1, f.t + 1] : [f.t - 1, f.t + 1, f.c - w, f.c + w]; })];
export function wallSpot(r, wall, want = 0.5) {
  const u = wall === 'n' || wall === 's', a = u ? r[0] : r[2], b = u ? r[1] : r[3], t = wall === 'n' ? r[2] : wall === 's' ? r[3] : wall === 'w' ? r[0] : r[1], n = wall === 'n' || wall === 'w' ? 1 : -1;
  for (let k = 0; k < 40; k++) { const c = a + (b - a) * want + (k & 1 ? -1 : 1) * Math.ceil(k / 2) * 0.15; if (c < a + 0.3 || c > b - 0.3) continue; const x = u ? c : t - n * 0.2, z = u ? t - n * 0.2 : c; if (!busy.some((q) => has(q, x, z, 0.2))) return u ? { x: c, z: t, nx: 0, nz: n } : { x: t, z: c, nx: n, nz: 0 }; }
  return null;
}
export const meta = {
  id: 'persepolis-site/harem-plan', name: { fa: 'اتاق‌ها و درهای حرم‌سرا', en: 'The harem\'s rooms and doorways by kind' }, kind: 'terrain', place: 'persepolis-site', made: 'code',
  size: { w: 146, d: 147, h: 3 }, sources: ['src/scenes/persepolis-site/PLAN.md#the-harem-again-23-december-2026'],
};
