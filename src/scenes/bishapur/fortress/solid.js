// What of the fortress stands in a walker's way: every wall and tower of the plan higher than a step, looked up by 4 m squares. No imports but the plan.
import { WALLS, TOWERS, ROOMS, LINES, SHRUBS, inside } from './plan.js';
const at = (v, i) => (Array.isArray(v) ? v[Math.min(i, v.length - 1)] : v);
const pick = (v) => (Array.isArray(v) ? Math.max(...v) : v);
// a room's four sides as [a, b, is it the door's]
export const sides = (R) => R.p.map((a, i) => [a, R.p[(i + 1) % R.p.length], i === R.door]);
export const DOOR = 1.15;
export function solids(whole) {
  const S = [], add = (a, b, h) => S.push([a[0], a[1], b[0], b[1], h]), cells = new Map(), blocks = TOWERS.filter((t) => t.poly).map((t) => t.poly);
  for (const w of WALLS) if (whole || !w.fallen) for (let i = 1; i < w.pts.length; i++) if (whole || w.abs || w.ret || Math.max(at(w.now, i - 1), at(w.now, i)) > 1.1) add(w.pts[i - 1], w.pts[i], pick(w.w) / 2 + 0.25);
  for (const t of TOWERS) if (!t.poly) add(t.at, t.at, t.r + 0.4);
  for (const R of ROOMS) for (const [a, b, d] of sides(R)) if (whole && d) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = (l - DOOR) / 2 / l, at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; add(a, at(k), 0.5); add(at(1 - k), b, 0.5); } else if (whole || R.h > 0.9 || a === R.p[R.hole]) add(a, b, !whole && a === R.p[R.hole] ? 1.15 : 0.55);
  for (const l of LINES) if (whole || l.h > 0.9) for (let i = 1; i < l.pts.length; i++) add(l.pts[i - 1], l.pts[i], l.w / 2 + 0.2);
  if (!whole) for (const [x, z] of SHRUBS) add([x, z], [x, z], 0.6);
  const put = (i, j, s) => { const k = i * 4096 + j + 2048; cells.has(k) ? cells.get(k).push(s) : cells.set(k, [s]); };
  for (const s of S) for (let i = Math.floor((Math.min(s[0], s[2]) - s[4]) / 4); i <= Math.floor((Math.max(s[0], s[2]) + s[4]) / 4); i++) for (let j = Math.floor((Math.min(s[1], s[3]) - s[4]) / 4); j <= Math.floor((Math.max(s[1], s[3]) + s[4]) / 4); j++) put(i, j, s);
  return (x, z) => {
    for (const [ax, az, bx, bz, h] of cells.get(Math.floor(x / 4) * 4096 + Math.floor(z / 4) + 2048) || []) { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(x - ax - dx * t, z - az - dz * t) < h) return true; }
    return blocks.some((B) => inside(B, x, z));
  };
}
