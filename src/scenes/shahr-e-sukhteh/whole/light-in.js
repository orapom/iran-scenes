// The light inside a room, worked out at every corner of its walls, floor and things while the building is made, so that it costs nothing while one
// walks: by day the sky's light that falls in by each doorway, strong before it and fading into the depth of the room; by night (and weakly by
// day) the hearth, the oven and the lamps that stand there. `day`: 0.12-0.5, what the ground's material takes as its light; `fire`: 0-2.
import { inPoly } from './mesh.js';
const PI = Math.PI;
// B: the building, Y: its floor heights, mouths: the two mouths of a doorway (raise.js), glow: [[x, y, z, open air, kind]...], filled while the rooms are furnished
export function roomLights(B, Y, mouths, headOf, glow) {
  const at = (x, z) => B.rooms.findIndex((r) => inPoly(r.p, x, z) && !(r.holes || []).some((h) => inPoly(h, x, z))), IN = B.rooms.map(() => []), lit = B.rooms.map((q) => !!q.open), made = [], P = [];
  for (const d of B.doors) { const m = mouths(B, d).map(([ax, az, bx, bz, open]) => { const l = Math.hypot(bx - ax, bz - az) || 1, nx = (bz - az) / l, nz = (ax - bx) / l, x = (ax + bx) / 2, z = (az + bz) / 2; return { x, z, nx, nz, w: l, h: headOf(d), open, i: at(x + nx * 0.2, z + nz * 0.2) }; }); P.push(m); if (m.some((e) => e.open)) for (const e of m) if (e.i >= 0) lit[e.i] = true; }
  for (const m of P) for (const e of m) { if (e.i < 0 || B.rooms[e.i].open) continue; const o = m.filter((f) => f !== e), s = o.some((f) => f.open) || (!o.length && !e.open) ? 1 : o.some((f) => f.i >= 0 && lit[f.i]) ? 0.3 : 0.07; IN[e.i].push({ ...e, y: Y[B.rooms[e.i].l] + e.h * 0.58, a: e.w * e.h, s }); }
  const fire = (i) => { const q = B.rooms[i], near = (g) => g.room === undefined ? (g.room = at(g[0], g[2])) === i : g.room === i; void q;
    return (x, y, z, a, b, c) => { let v = 0; for (const g of glow) { if (!near(g)) continue; const k = g[4] === 2 ? 0.42 : g[4] === 1 ? 0.8 : 1, dx = g[0] - x, dy = g[1] + (g[4] === 2 ? 0.05 : 0.32) - y, dz = g[2] - z, r2 = dx * dx + dy * dy + dz * dz, r = Math.sqrt(r2) || 1; v += k * (0.14 + 0.95 * Math.max(0, (a * dx + b * dy + c * dz) / r)) / (0.45 + r2); } return Math.min(2, v); }; };
  const day = (i) => { const D = IN[i], q = B.rooms[i], y0 = Y[q.l]; return (x, y, z, a, b, c) => { let v = 0.215;
    for (const e of D) { const dx = e.x - x, dy = e.y - y, dz = e.z - z, r2 = dx * dx + dy * dy + dz * dz + 0.02, r = Math.sqrt(r2), n = Math.max(0, (a * dx + b * dy + c * dz) / r), f = Math.max(0, -(dx * e.nx + dz * e.nz) / r); v += e.s * (0.13 / (1 + r2 * 0.13) + 2.7 * e.a * n * f / (PI * r2 + e.a * 0.7)); }
    if (b < -0.5) v *= 1.15; else if (y - y0 < 0.06 && b < 0.5) v *= 0.8; return Math.min(0.5, v); }; };
  // soot: over the hearths and ovens the walls and the ceiling are black with smoke, round them the floor with ash
  const soot = (i) => (x, y, z, b) => { let v = 0; for (const g of glow) { if (g[4] === 2 || (g.room === undefined ? (g.room = at(g[0], g[2])) : g.room) !== i) continue; const d2 = (g[0] - x) ** 2 + (g[2] - z) ** 2; if (d2 > 9) continue; const h = y - g[1] + 0.1; v += (b > 0.7 ? 0.8 * Math.exp(-d2 / 0.4) : (0.15 + 0.85 * Math.min(1, Math.max(0, h / 1.7))) * Math.exp(-d2 / 2.6)) * (g[3] ? 0.6 : 1.15); } return Math.min(1, v); };
  return (i) => (i < 0 ? null : made[i] ||= { soot: glow.length ? soot(i) : null, day: B.rooms[i].open ? null : day(i), fire: fire(i), mul: true, i });
}
