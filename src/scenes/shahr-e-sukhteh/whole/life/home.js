// Who is at home: for each building the people and animals of its courts, rooms and roof, each with something to do, placed from the plan alone (always
// the same for the same house), clear of walls, doorways, stairs and of the spot where the map lets a visitor down. furnish.js keeps their places free
// and lays out what they work with. That grain was ground, wool spun, bread baked and goats kept at home is known; who sits where is ours.
import { inPoly, rnd } from '../mesh.js';
import { spot } from '../spot.js';
import { roofThings } from '../things/roof-things.js';
const edge = (R, x, z) => { let e = 9; for (const r of R) for (let a = 0, b = r.length - 1; a < r.length; b = a++) { const p = r[a], q = r[b], dx = q[0] - p[0], dz = q[1] - p[1], t = Math.min(1, Math.max(0, ((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz || 1))); e = Math.min(e, Math.hypot(x - p[0] - dx * t, z - p[1] - dz * t)); } return e; };
const line = (s, x, z) => { const dx = s.b[0] - s.a[0], dz = s.b[1] - s.a[1], t = Math.min(1.1, Math.max(-0.4, ((x - s.a[0]) * dx + (z - s.a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - s.a[0] - dx * t, z - s.a[1] - dz * t) - s.w / 2; };
export function homeFolk(T) {
  const B = T.B; if (B.folk) return B.folk; const r = rnd(T.seed * 17 + 23), F = [], A = [], K = [], used = []; B.folk = { people: F, beasts: A, things: K };
  const place = (q, wall, m, tries = 26) => { const X = q.p.map((p) => p[0]), Z = q.p.map((p) => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z), R = [q.p, ...(q.holes || [])], s = spot(q), ax = s[0] - Math.sin(s[2]) * 0.9, az = s[1] - Math.cos(s[2]) * 0.9;
    for (let i = 0; i < tries; i++) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); if (!inPoly(q.p, x, z) || R.slice(1).some((h) => inPoly(h, x, z)) || edge(R, x, z) < wall) continue; if (Math.hypot(x - s[0], z - s[1]) < m + 0.75 || Math.hypot(x - ax, z - az) < m + 0.5) continue; if (B.doors.some((d) => Math.hypot(d.c[0] - x, d.c[1] - z) < d.w / 2 + d.t / 2 + m + 0.35)) continue; if (B.stairs.some((e) => line(e, x, z) < m + 0.25) || B.hearths.some((h) => Math.hypot(h[0] - x, h[1] - z) < m + 0.55) || used.some((u) => Math.hypot(u[0] - x, u[1] - z) < u[2] + m)) continue; used.push([x, z, m]); return [x, z]; } return null; };
  const who = (o) => F.push({ y: 'g', when: 'day', ...o }), dirs = (a) => [Math.sin(a), Math.cos(a)];
  for (const [n, q] of B.rooms.entries()) {
    if (q.open && q.a > 9) for (let k = 0; k < Math.min(T.known ? 5 : 1, 1 + Math.floor(q.a / 45)); k++) {
      if (!T.known && r() > 0.5) continue; const p = place(q, 0.85, 0.7); if (!p) continue; const [x, z] = p, a = r() * 6.28, [u, v] = dirs(a), t = r();
      if (t < 0.34) { who({ x, z, rot: a, pose: 'kneelPick', body: 'woman', outfit: 'gown', n }); K.push(['quern', x + u * 0.5, z + v * 0.5, a, n], ['basket', x + v * 0.55, z - u * 0.55, 0, n]); }
      else if (t < 0.52) { who({ x, z, rot: a, pose: 'sitCross', body: 'woman', outfit: 'gown', n, when: 'both' }); K.push(['mat', x, z, a, n], ['wool', x + v * 0.5 + u * 0.2, z - u * 0.5 + v * 0.2, 0, n]); }
      else if (t < 0.68) { who({ x: x - u * 0.55, z: z - v * 0.55, rot: a, pose: 'sitCross', body: 'man', outfit: 'gownMan', n, when: 'both' }, 0); who({ x: x + u * 0.55, z: z + v * 0.55, rot: a + 3.14, pose: 'sitCross', body: r() < 0.5 ? 'man' : 'woman', outfit: 'gown', n, when: 'both' }); const L = F[F.length - 1]; if (L.body === 'man') L.outfit = 'kilt'; K.push(['mat', x, z, a, n], ['bowl', x + v * 0.3, z - u * 0.3, 0, n]); }
      else if (t < 0.8) { who({ x: x - u * 0.4, z: z - v * 0.4, rot: a, pose: 'sitCross', body: 'girl', outfit: 'gownGirl', n }); who({ x: x + u * 0.45, z: z + v * 0.45, rot: a + 3, pose: 'sitCross', body: 'boy', outfit: 'kiltBoy', n }); K.push(['toys', x, z, a, n]); }
      else if (t < 0.92) { who({ x, z, rot: a, pose: 'squatPick', body: 'man', outfit: 'kilt', n }); K.push(['basket', x + u * 0.45, z + v * 0.45, 0, n], ['reeds', x + v * 0.75, z - u * 0.75, a, n]); }
      else who({ x, z, rot: a, pose: 'headLoad', body: 'woman', outfit: 'gown', n, load: 'jar' });
    }
    if (q.open && q.a > 14 && r() < (T.known ? 0.5 : 0.24)) { const k = r(), N = k < 0.45 ? 1 + Math.floor(r() * 2) : 1, kind = k < 0.45 ? 'goat' : k < 0.75 ? 'sheep' : 'dog'; for (let i = 0; i < N; i++) { const p = place(q, 0.85, 0.6, 14); if (p) A.push({ x: p[0], z: p[1], rot: r() * 6.28, kind, pose: r() < 0.55 ? 'lie' : 'stand', n }); } }
    if (!q.open && q.a > 6 && q.box[3] > 2) { const h = B.hearths.find((e) => inPoly(q.p, e[0], e[1])); if (h && r() < (T.known ? 0.8 : 0.3)) { const s = spot(q), N = 1 + Math.floor(r() * 2); for (let i = 0; i < 12 && F.filter((f) => f.n === n).length < N; i++) { const a = r() * 6.28, [u, v] = dirs(a), x = h[0] - u * 1.0, z = h[1] - v * 1.0; if (!inPoly(q.p, x, z) || edge([q.p], x, z) < 0.42 || Math.hypot(x - s[0], z - s[1]) < 1.0 || B.doors.some((d) => Math.hypot(d.c[0] - x, d.c[1] - z) < d.w / 2 + 0.75) || used.some((e) => Math.hypot(e[0] - x, e[1] - z) < 0.85)) continue; used.push([x, z, 0.45]); who({ x, z, rot: a, pose: 'sitCross', body: r() < 0.55 ? 'woman' : 'man', outfit: 'gown', n, when: 'night' }); const L = F[F.length - 1]; if (L.body === 'man') L.outfit = 'gownMan'; } } }
  }
  if (!T.known) for (const [k, x, z, t] of roofThings(T)) if (k === 'mat' && r() < 0.4) { const g = r() < 0.5 ? 1 : -1, X = x - Math.sin(t) * 1.0 * g, Z = z + Math.cos(t) * 1.0 * g, q = B.rooms.find((e) => !e.open && inPoly(e.p, X, Z)); if (q) F.push({ x: X, z: Z, rot: Math.atan2(x - X, z - Z), pose: 'kneelPick', body: r() < 0.7 ? 'woman' : 'girl', outfit: 'gown', y: 'r', when: 'day' }); const L = F[F.length - 1]; if (q && L.body === 'girl') { L.outfit = 'gownGirl'; L.pose = 'sitCross'; } }
  return B.folk;
}
