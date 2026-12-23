// The vaulted crossing (negah-5; from the lane negah-6): the old lane runs up to a cross wall full of torn paper, the next lane leaves
// to the left at an angle, a narrow blind arch with a shutter stands on the left, a broad one on the right; over it one web with folds
// rising from the corners and two openings for light. The shape is after the two photos, by eye; WHERE it stands in the bazaar no source
// says: it is put at the bend of the Shah Hamzeh lane, whose course is inferred too (NOTES.md#crossing).
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { XR } from './layout.js';
import { portal, curve } from './vault.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'kazerun-bazaar/crossing', name: { fa: 'چهارطاقی گذر (جای آن حدسی است)', en: 'Vaulted crossing (its place is inferred)' }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code',
  size: { w: 5.2, d: 6.1, h: 5.4 }, sources: ['places/kazerun-bazaar/NOTES.md#crossing'], budget: { tris: 6000 },
};
const LOW = 2.3, TOP = 4.5, CROWN = 5.35, MID = [0.15, -0.2];   // where the folds start, top of the walls, crown of the web, the crown's place

export function crossing(B, old) {
  const S = XR.poly, n = S.length, G = XR.at, W = B.of('old'), web = B.of('webOld'), r = rng(61);
  const sides = S.map((a, i) => { const b = S[(i + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, b, len, rise: Math.min(2.15, len * 0.475) }; });
  const edge = (s, k) => ({ p: [s.a[0] + (s.b[0] - s.a[0]) * k, s.a[1] + (s.b[1] - s.a[1]) * k], y: LOW + s.rise * curve(k * 2 - 1) });
  const up = (yb, v) => yb + (CROWN - yb) * (0.4 * v + 0.6 * v * (2 - v));
  // height of the web over a place in the room
  const over = (p) => {
    const d = [p[0] - MID[0], p[1] - MID[1]]; let y = CROWN;
    for (const s of sides) { const e = [s.b[0] - s.a[0], s.b[1] - s.a[1]], q = [s.a[0] - MID[0], s.a[1] - MID[1]], D = d[0] * e[1] - d[1] * e[0]; if (Math.abs(D) < 1e-6) continue; const t = (q[0] * e[1] - q[1] * e[0]) / D, k = (q[0] * d[1] - q[1] * d[0]) / D; if (t > 0 && k >= 0 && k <= 1) y = up(edge(s, k).y, 1 - 1 / t); }
    return y;
  };
  // each opening lies wholly in one side's web, so that no fold runs through it: [side, along the side, from the edge to the crown]
  const inWeb = (i, u, v) => { const e = edge(sides[i], u).p; return [e[0] + (MID[0] - e[0]) * v, e[1] + (MID[1] - e[1]) * v]; }, OWN = { 1: 0, 3: 1 }, HOLE = [inWeb(1, 0.5, 0.42), inWeb(3, 0.5, 0.5)], RH = 0.4, light = (p) => Math.min(...HOLE.map((h) => Math.hypot(p[0] - h[0], p[1] - h[1])));
  // the web, side by side, each with the hole nearer to its middle, so that no cell ever spans both
  for (const [i, s] of sides.entries()) {
    const parts = Math.max(8, Math.round(s.len * 4));
    for (const outer of [false, true]) web.sheet(parts, 14, (u, t) => {
      const v = t * 0.98, e = edge(s, u), p = [e.p[0] + (MID[0] - e.p[0]) * v, e.p[1] + (MID[1] - e.p[1]) * v], y = up(e.y, v) + 0.02 * Math.sin(p[0] * 2.3 + i) * Math.sin(p[1] * 1.9), g = G(p), d = light(p), q = HOLE[OWN[i]] || [99, 99], D = Math.hypot(e.p[0] - MID[0], e.p[1] - MID[1]), smoke = 0.5 + 0.5 * Math.sin(p[0] * 1.9 + i * 2.1) * Math.sin(p[1] * 1.6 + 0.7), k = Math.min(1, Math.max(0, (d - 0.5) / 1.2)) * smoke;
      return { p: [g[0], outer ? Math.max(y + 0.24, TOP - 0.2 + 0.5 * v) : y, g[1]], uv: [(u - 0.5) * s.len * (1 - 0.8 * v) + 11 + i * 5.3, D * v + y - e.y], col: outer ? undefined : [1 - 0.2 * k, 0.99 - 0.3 * k, 0.97 - 0.42 * k], sky: outer ? 1 : 0.2 + 0.75 * Math.exp(-(((d - RH) / 0.75) ** 2)), lamp: outer ? 0 : 0.4, o: [(p[0] - q[0]) * 0.27 / RH, (p[1] - q[1]) * 0.27 / RH] };
    }, { col: outer ? [0.9, 0.87, 0.8] : [1, 0.99, 0.97], flip: outer });
  }
  { const g = G(MID); W.box(g[0], CROWN - 0.02, g[1], 0.3, 0.3, 0.3, { yaw: 0.4, col: [0.93, 0.91, 0.85], sky: 0.4, lamp: 0.3, skip: '' }); }
  for (const h of HOLE) for (const out of [0, 1]) W.sheet(18, 1, (u, v) => {   // their short tubes
    const a = u * 6.2832, R = RH + (out ? 0.02 + 0.13 * v : 0), p = [h[0] + Math.cos(a) * R, h[1] + Math.sin(a) * R], g = G(p), y = over(p), top = over(h) + 0.4;
    return { p: [g[0], out ? Math.max(top - v * 0.28, y + 0.12) : v ? top : y - 0.01, g[1]], uv: [u * 2.6, v * 0.5], sky: out || v ? 1 : 0.85, lamp: 0.05 };
  }, { col: out ? [0.88, 0.85, 0.78] : [0.93, 0.9, 0.84], flip: true });
  // the walls: [narrow arch, way on, cross wall, broad arch, way in]
  const w = 0.4, o = { sky: w, lamp: 0.4 }, xz = (k) => [G(sides[k].a), G(sides[k].b)];
  portal(B, ...xz(1), 'vaultOld', XR.w2, TOP, { ...o, th: 0.03 }); portal(B, ...xz(4), 'vaultOld', XR.w1, TOP, { ...o, th: 0.03 });
  portal(B, ...xz(0), 'vaultOld', 2.2, TOP, { ...o, th: 0.4, spring: 1.75, rise: 1.45 }); portal(B, ...xz(3), 'vaultOld', 4.2, TOP, { ...o, th: 0.5 });
  const wall = (k) => { const [a, b] = xz(k), len = sides[k].len, R = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], In = [R[1], -R[0]]; return { len, yaw: Math.atan2(-In[0], -In[1]), P: (u, y, d = 0) => [a[0] + R[0] * u + In[0] * d, y, a[1] + R[1] * u + In[1] * d] }; };
  const flat = (b, q, x0, y0, x1, y1, d, more) => b.quad(q.P(x0, y0, d), q.P(x1, y0, d), q.P(x1, y1, d), q.P(x0, y1, d), more);
  { const q = wall(2); flat(W, q, 0, 0, q.len, TOP, 0, { ...o, uv: [[3, 0], [3 + q.len, 0], [3 + q.len, TOP], [3, TOP]] }); }
  for (const [k, half, d, top] of [[0, 0.78, 0.4, 2.1], [3, 1.78, 0.5, 2.35]]) {   // the backs of the two blind arches, closed
    const q = wall(k), m = q.len / 2; flat(W, q, m - half - 0.1, 0, m + half + 0.1, 4.2, d, { ...o, sky: w * 0.8 });
    const wide = Math.min(half - 0.08, 1.25), wood = B.of('wood'), c = q.P(m, 0, d - 0.04);
    if (old) { wood.box(c[0], 0.22, c[2], wide * 2, top - 0.22, 0.06, { yaw: q.yaw, col: [0.8, 0.7, 0.6], sky: w, lamp: 0.4 }); for (const y of [0.6, top - 0.4]) wood.box(...[q.P(m, 0, d - 0.09)].flatMap((v) => [v[0], y, v[2]]), wide * 1.94, 0.09, 0.05, { yaw: q.yaw, col: [0.55, 0.46, 0.38], sky: w, lamp: 0.4 }); }
    else { flat(B.of('shutter'), q, m - wide, 0.22, m + wide, top, d - 0.05, { col: k ? [0.62, 0.64, 0.6] : [0.5, 0.52, 0.5], sky: w, lamp: 0.42 }); B.of('paint').box(c[0], 0.2, c[2], wide * 2.02, 0.07, 0.07, { yaw: q.yaw, col: [0.09, 0.08, 0.075], sky: w, lamp: 0.3 }); }
    const s = q.P(m, 0, d / 2 - 0.12); B.of('stone').box(s[0], 0, s[2], half * 1.96, 0.2, d + 0.24, { yaw: q.yaw, col: [0.93, 0.9, 0.86], sky: w, lamp: 0.42 });
  }
  { // the low stone step along the foot of the cross wall, its edge broken
    const q = wall(2); let u = 0.02; while (u < q.len - 0.12) { const l = Math.min(q.len - u, 0.3 + r() * 0.4), h = 0.24 + r() * 0.06, c = q.P(u + l / 2, 0, -0.12); B.of('stone').box(c[0], 0, c[2], l - 0.012, h, 0.3 + r() * 0.07, { yaw: q.yaw + (r() - 0.5) * 0.05, col: [0.9, 0.91, 0.93].map((v) => v * (0.85 + r() * 0.2)), sky: w, lamp: 0.42 }); u += l; }
  }
  if (!old) {   // scraps of posters without words, a conduit with its switch box, a slack wire
    const q = wall(2), p = B.of('paint'), INK = [[0.62, 0.6, 0.55], [0.7, 0.68, 0.62], [0.66, 0.65, 0.62], [0.3, 0.4, 0.52], [0.62, 0.42, 0.4], [0.3, 0.27, 0.25], [0.42, 0.55, 0.68], [0.76, 0.74, 0.7]];
    const scrap = (x, y, a, b, col, d) => { const m = 8, E = Array.from({ length: m }, (_, i) => { const t = i / m * 6.2832, k = r() < 0.07 ? 0.5 : 0.93 + r() * 0.08, c = Math.cos(t), s = Math.sin(t), z = Math.max(Math.abs(c), Math.abs(s)); return q.P(x + c / z * a * k, y + s / z * b * k, d); }), c = q.P(x, y, d); for (let i = 0; i < m; i++) { const e = E[i], f = E[(i + 1) % m]; p.quad(c, e, f, c, { col, sky: w, lamp: 0.42 }); } };
    for (let i = 0; i < 44; i++) { const row = i % 3, x = 0.62 + r() * (q.len - 0.8), y = 1.35 + row * 0.48 + r() * 0.22, k = 0.05 + r() * r() * 0.17; scrap(x, y, k, k * 1.3, INK[Math.floor(r() * INK.length)], -0.006 - i * 0.0006); if (r() < 0.5) scrap(x + 0.03, y - 0.03, k * 0.5, k * 0.6, INK[Math.floor(r() * INK.length)], -0.024 - i * 0.0004); }
    const G1 = { col: [0.3, 0.31, 0.29], sky: w, lamp: 0.4 }; p.bar(q.P(0.36, 0.3, -0.03), q.P(0.36, 2.55, -0.03), 0.03, G1); p.box(...[q.P(0.36, 0, -0.05)].flatMap((v) => [v[0], 2.45, v[2]]), 0.16, 0.3, 0.09, { ...G1, yaw: q.yaw, col: [0.42, 0.42, 0.38] }); for (const y of [0.9, 1.7]) p.box(...[q.P(0.36, 0, -0.02)].flatMap((v) => [v[0], y, v[2]]), 0.09, 0.03, 0.05, { ...G1, yaw: q.yaw });
    let a = q.P(0.4, 2.7, -0.04); for (let i = 1; i <= 8; i++) { const b = q.P(0.4 + i * (q.len - 0.45) / 8, 2.95 + 0.1 * Math.sin(i * 0.9), -0.04); p.bar(a, b, 0.014, { col: [0.02, 0.02, 0.022], sky: w }); a = b; }
  }
  // the floor, laid along the way in
  const F = B.of(old ? 'earth' : 'octa'), v = S.map((p) => { const g = G(p); return F.v(g[0], 0, g[1], 0, 1, 0, p[0] + 1.95, p[1], [1, 1, 1], 0.42, 0.5); }), c = G(MID), k = F.v(c[0], 0, c[1], 0, 1, 0, MID[0] + 1.95, MID[1], [1, 1, 1], 0.6, 0.5);
  for (let i = 0; i < n; i++) F.i.push(k, v[(i + 1) % n], v[i]);
  // from outside: the masonry behind the three closed sides and the flat rim round the web
  const H = B.of('house'), oh = { col: [0.93, 0.92, 0.86], sky: 0.8 };
  for (const j of [0, 2, 3]) { const q = wall(j), L = q.len, d = 0.75; H.quad(q.P(L + 0.3, 0, d), q.P(-0.3, 0, d), q.P(-0.3, TOP, d), q.P(L + 0.3, TOP, d), oh); H.quad(q.P(-0.3, TOP, 0), q.P(L + 0.3, TOP, 0), q.P(L + 0.3, TOP, d), q.P(-0.3, TOP, d), { ...oh, sky: 1 }); }
}
export function build(ctx) { const B = new Bufs(), g = new Group(), o = new Group(); crossing(B, false); B.meshes(mats(ctx), g); const c = XR.at([0, 0]); g.position.set(-c[0], 0, -c[1]); o.add(g); return o; }
