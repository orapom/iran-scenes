// The two shopping complexes behind the lanes, Zeytoun and the north-eastern part of Berlian, and the free-standing block west of the main lane: outlines and
// flat grey roofs in panels from the satellite image, the names from OpenStreetMap. No photo of any of them was found: walls, heights, doors, the course of the corridors and
// everything inside are INFERRED from such arcades elsewhere (one storey of shops, a panelled ceiling with tube lights, terrazzo). The shops are shops.js; the corridors lie in layout.js.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { rng } from '../../tex.js';
import { LANES, MALLS, distTo, ring, inside } from './layout.js';
import { front, sheet } from './north-kit.js';
import { tube } from './prayer-kit.js';
export const meta = {
  id: 'kazerun-bazaar/mall', name: { fa: 'مجتمع‌های زیتون و برلیان، راهروها و پوستهٔ بیرونی (حدسی)', en: 'Zeytoun and Berlian complexes, corridors and shell (inferred)' }, kind: 'building', place: 'kazerun-bazaar', made: 'code',
  size: { w: 55, d: 60, h: 6 }, sources: ['places/kazerun-bazaar/NOTES.md#zeytoun-and-the-rest-of-berlian'], budget: { tris: 16000 },
};
export const inMall = (x, z, pad = 0) => MALLS.some((m) => inside(m.poly, x, z) || (pad > 0 && distTo((m.rim ||= [...m.poly, m.poly[0]]), x, z) < pad));
const CEIL = 3.86, WALL = [0.8, 0.74, 0.63];
// the ceiling over one corridor, its lights, and a closed end where it leads nowhere
export function mallLane(B, l) {
  const q = l.path, hw = l.w / 2 + 0.2, n = Math.ceil(q.len / 1.2), W = B.of('white'), p = B.of('paint'), P = (s, t, y) => { const a = q.at(s, t); return [a[0], y, a[1]]; };
  for (let i = 0; i < n; i++) { const a = i * q.len / n, b = (i + 1) * q.len / n; W.quad(P(b, -hw, CEIL), P(b, hw, CEIL), P(a, hw, CEIL), P(a, -hw, CEIL), { col: [0.84, 0.83, 0.79], sky: 0.42, lamp: 0.8 }); p.bar(P(a, -hw, CEIL - 0.012), P(a, hw, CEIL - 0.012), 0.03, { col: [0.55, 0.55, 0.53], sky: 0.4, lamp: 0.7 }); }
  for (const t of [-1.2, -0.6, 0, 0.6, 1.2]) for (let i = 0; i < n; i++) p.bar(P(i * q.len / n, t, CEIL - 0.012), P((i + 1) * q.len / n, t, CEIL - 0.012), 0.025, { col: [0.55, 0.55, 0.53], sky: 0.4, lamp: 0.7 });
  for (let s = 2.4; s < q.len - 1; s += 3.6) { const a = P(s - 0.6, 0, CEIL - 0.07), b = P(s + 0.6, 0, CEIL - 0.07); p.bar(a, b, 0.12, { col: [0.7, 0.7, 0.68], sky: 0.4, lamp: 0.8 }); a[1] -= 0.07; b[1] -= 0.07; B.of('glow').bar(a, b, 0.05, { col: [1, 1, 1] }); }
  { const s = q.len, d = q.dir(s), a = q.at(s, -hw), b = q.at(s, hw), f = front(B, a, b), k = { sky: 0.4, lamp: 0.7 };   // a glazed double door that is locked, a board above it left blank
    f.q('white', 0, 0, f.L, CEIL, 0, { col: [0.82, 0.78, 0.7], ...k }); f.bx('body', f.L / 2, 0.05, 1.9, 2.35, 0, 0.04, { col: [0.04, 0.05, 0.055], ...k }); for (const u of [-0.95, 0, 0.95]) f.bx('metal', f.L / 2 + u, 0, 0.07, 2.45, 0.02, 0.09, { col: [0.6, 0.6, 0.58], ...k }); for (const y of [0, 1, 2.4]) f.bx('metal', f.L / 2, y, 1.95, 0.08, 0.02, 0.09, { col: [0.6, 0.6, 0.58], ...k }); f.bx('paint', f.L / 2, 2.62, 2.4, 0.55, 0, 0.08, { col: [0.03, 0.16, 0.13], ...k }); }
}
export function mallShells(B) {
  MALLS.forEach((m, k) => {
    const r = rng(77 + k), P = m.poly, H = m.h, near = LANES.filter((l) => l.roof === 'flat'), col = WALL.map((v) => v * (0.94 + 0.05 * k));
    P.forEach((a, i) => {
      const f = front(B, P[(i + 1) % P.length], a), n = Math.max(1, Math.round(f.L / 1)), way = (u) => { const c = f.P(u, 0); return near.some((l) => distTo(l.pts, c[0], c[2]) < l.w / 2 + 0.35); };
      for (let j = 0; j < n; j++) { const u0 = j * f.L / n, u1 = (j + 1) * f.L / n, y0 = way((u0 + u1) / 2) ? 3.3 : -0.05; f.q('limed', u0, y0, u1, H, 0, { col, sky: 0.9, lamp: 0.15, uv: [[u0, y0], [u1, y0], [u1, H], [u0, H]] }); if (y0 > 0) f.q('limed', u1, 3.3, u0, H, -0.02, { col, sky: 0.4, lamp: 0.4 }); }
      f.bx('white', f.L / 2, H - 0.12, f.L + 0.1, 0.12, -0.24, 0.06, { col: [0.68, 0.65, 0.58] }); f.q('limed', f.L, H - 0.45, 0, H, -0.24, { col, sky: 1 });
      for (let u = 2.2; u < f.L - 1.4; u += 3.4 + r() * 1.6) { if (way(u - 1) || way(u + 1)) continue; if (r() < 0.3) { f.bx('metal', u, 0, 1.15, 2.15, 0, 0.05, { col: [[0.2, 0.26, 0.24], [0.33, 0.31, 0.27], [0.14, 0.2, 0.28]][Math.floor(r() * 3)] }); f.bx('white', u, 2.15, 1.45, 0.12, 0, 0.14, { col: [0.6, 0.57, 0.5] }); } else if (r() < 0.75) { f.bx('body', u, H - 1.75, 0.95, 0.7, 0, 0.03, { col: [0.04, 0.05, 0.055] }); for (const e of [-0.32, 0, 0.32]) f.bx('paint', u + e, H - 1.8, 0.025, 0.8, 0.03, 0.09, { col: [0.25, 0.25, 0.24] }); f.bx('white', u, H - 1.83, 1.15, 0.07, 0, 0.12, { col: [0.62, 0.6, 0.53] }); } if (r() < 0.3) f.bx('paint', u + 1.3, 0.2, 0.09, H - 0.3, 0.02, 0.12, { col: [0.42, 0.42, 0.4] }); }
    });
    sheet(B, 'house', P, H - 0.45, [0.6, 0.62, 0.58]);
    // the roof in panels with tar joints, coolers and vents on it
    const e0 = Math.min(...P.map((p) => p[0])), e1 = Math.max(...P.map((p) => p[0])), z0 = Math.min(...P.map((p) => p[1])), z1 = Math.max(...P.map((p) => p[1])), c = Math.cos(0.76), s = Math.sin(0.76), M = [(e0 + e1) / 2, (z0 + z1) / 2], R = Math.hypot(e1 - e0, z1 - z0) / 2, at = (u, v) => [M[0] + c * u + s * v, M[1] - s * u + c * v];
    for (const w of [0, 1]) for (let v = -R; v < R; v += 5.2) for (let u = -R; u < R; u += 1.3) { const a = w ? at(v, u) : at(u, v), b = w ? at(v, u + 1.3) : at(u + 1.3, v); if (inside(P, ...a) && inside(P, ...b)) B.of('paint').bar([a[0], H - 0.44, a[1]], [b[0], H - 0.44, b[1]], 0.06, { col: [0.16, 0.16, 0.15] }); }
    for (let i = 0; i < 26; i++) { const p = at((r() - 0.5) * 2 * R, (r() - 0.5) * 2 * R); if (!inside(P, ...p) || distTo(ring(P), ...p) < 1.5) continue; if (i % 3) B.of('paint').box(p[0], H - 0.42, p[1], 1, 0.95, 0.95, { yaw: 0.76, col: [0.5, 0.52, 0.5] }); else B.of('metal').lathe(p[0], H - 0.45, p[1], [[0.12, 0], [0.12, 0.8], [0.2, 0.85], [0.2, 1], [0.004, 1.1]], 8, { col: [0.45, 0.45, 0.44] }); }
  });
}
export function mallsAt(M) { const B = new Bufs(), g = new Group(); g.name = 'malls'; mallShells(B); return B.meshes(M, g, { tile: 60 }); }
export function build(ctx) { const g = mallsAt(mats(ctx)), o = new Group(); g.position.set(-28, 0, 110); o.add(g); return o; }
