// The halls round the tomb as rooms for the sky (src/lib/sky/rooms.js): little of the hour's colour gets into them, more of it near the
// doors that lead out to a court. Worked out from the plan: a door without a hall behind it leads outside. Every wall's own thickness stays out, for a hall's neighbour often covers only a part of its side.
import { DOMES, DOORS, HALLS } from './plan.js';

const inside = (x, z) => HALLS.some(({ rect: r }) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1), ring = (x, z, r) => Array.from({ length: 16 }, (_, i) => [x + r * Math.cos(i / 8 * Math.PI), z + r * Math.sin(i / 8 * Math.PI)]);
const flat = (d) => (d.ax === 'x' ? [d.x - d.w / 2, 0, d.z, d.x + d.w / 2, d.h, d.z] : [d.x, 0, d.z - d.w / 2, d.x, d.h, d.z + d.w / 2]);
const out = DOORS.filter((d) => (d.ax === 'x' ? !(inside(d.x, d.z - 1.5) && inside(d.x, d.z + 1.5)) : !(inside(d.x - 1.5, d.z) && inside(d.x + 1.5, d.z))));

export const ROOMS = HALLS.flatMap((h) => {
  const { x0, x1, z0, z1 } = h.rect, t = h.t || 0.9, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = Math.min(x1 - x0, z1 - z0) - 2 * t;
  const X0 = x0 + t, X1 = x1 - t, Z0 = z0 + t, Z1 = z1 - t;
  const open = out.filter((d) => d.x > x0 - 0.1 && d.x < x1 + 0.1 && d.z > z0 - 0.1 && d.z < z1 + 0.1).map((d) => { const [a, b, c, e, f, g] = flat(d); return [Math.max(X0, Math.min(X1, a)), b, Math.max(Z0, Math.min(Z1, c)), Math.max(X0, Math.min(X1, e)), f, Math.max(Z0, Math.min(Z1, g))]; });
  const top = h.id === 'khomeini' ? h.h + 3.2 : h.ceil === 'vault' ? h.h + w * 0.3 : h.h - 0.4, rooms = [{ box: [X0, -0.2, Z0, X1, top, Z1], open }];
  if (h.ceil === 'dome') {   // the dome's hollow over it, in three rings under its outer shell
    const o = DOMES.find((d) => d.id === h.id && Math.hypot(d.x - cx, d.z - cz) < 3.2), R = Math.min(w / 2, o ? o.r - 0.35 : 99), y1 = h.id === 'rawza' ? 18.8 : o ? o.top - 0.6 : h.h + R * 0.7;
    for (const [a, b, k] of [[0, 0.4, 0.95], [0.4, 0.7, 0.8], [0.7, 0.95, 0.5]]) rooms.push({ poly: ring(o ? o.x : cx, o ? o.z : cz, R * k), y: [h.h + (y1 - h.h) * a - 0.4, h.h + (y1 - h.h) * b - 0.2] });
  }
  return rooms;
}).concat(DOORS.filter((d) => !out.includes(d)).map((d) => { const [a, b, c, e, f, g] = flat(d), k = 0.9, x = d.ax === 'x' ? 0 : k, z = k - x; return { box: [a - x, b - 0.2, c - z, e + x, f, g + z] }; }));   // the doorways from hall to hall
