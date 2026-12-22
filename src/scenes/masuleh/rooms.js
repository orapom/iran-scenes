// Pieces for the insides of buildings, in a house's own frame (x along the front, y up, z out of it): walls cut round
// their doors, windows and niches, planked ceilings on round poles, floors, doors, carpets, shelves, benches, pots.
import { Geo } from './geo.js';
import { CELL } from './textures.js';
import { cellUV } from './context.js';

const UV = [[0, 0], [1, 0], [1, 1], [0, 1]], UW = [[0.1, 0.4], [0.2, 0.4], [0.2, 0.5], [0.1, 0.5]];   // UW: a piece of clean plaster
export const TONE = { white: [0.8, 0.77, 0.69], wood: [0.3, 0.2, 0.12], pale: [0.52, 0.37, 0.22], dark: [0.16, 0.11, 0.07], earth: [0.36, 0.3, 0.23], stone: [0.34, 0.32, 0.29], clay: [0.4, 0.2, 0.11], leaf: [0.12, 0.22, 0.06], red: [0.55, 0.05, 0.05] };
const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

export function rooms(kit, O, Rv, Uv, Fv, wins, r) {
  const wall = new Geo({ aW: 4 }), wood = new Geo(), all = [wall, wood, wins]; const frame = () => { for (const g of [...all, ...floors]) g.setFrame(O, Rv, Uv, Fv); }, floors = [];
  const buv = kit.ruvB, box = (G, x0, x1, y0, y1, z0, z1, c, f = 'fblrtd') => G.box(x0, x1, y0, y1, z0, z1, f, buv, (k) => k === 't' ? c : k === 'd' ? mul(c, 0.55) : mul(c, k === 'f' || k === 'b' ? 0.92 : 0.8));
  const api = {
    wall, wood, floors, frame, box, mul,
    floor() { const g = new Geo(); floors.push(g); g.setFrame(O, Rv, Uv, Fv); return g; },
    // a wall's inner face: axis 'x' runs along x at z = at (facing n = +1 / -1 in z), 'z' runs along z at x = at.
    // cuts: { a, b, y0, y1, d } an opening right through (d its thickness, lined), niche: closed at its back, win: a window cell
    face(axis, at, a0, a1, y0, y1, n, cuts = [], tone = TONE.white) {
      const p = (a, y, d = 0) => axis === 'x' ? [a, y, at - n * d] : [at - n * d, y, a], N = axis === 'x' ? [0, 0, n] : [n, 0, 0], as = [a0, a1], ys = [y0, y1];
      for (const c of cuts) as.push(c.a, c.b), ys.push(c.y0, c.y1);
      const u = (v) => v.sort((s, t) => s - t).filter((q, i, w) => !i || q - w[i - 1] > 0.005), A = u(as), Y = u(ys), ex = (y) => ({ aW: [Math.max(0.6, y1 - y), Math.max(1.2, y - y0 + 1.2), 0.1, 0.96] });
      for (let i = 0; i < A.length - 1; i++) for (let j = 0; j < Y.length - 1; j++) { const ca = (A[i] + A[i + 1]) / 2, cy = (Y[j] + Y[j + 1]) / 2; if (cuts.some((c) => ca > c.a && ca < c.b && cy > c.y0 && cy < c.y1)) continue; kit.quadN(wall, p(A[i], Y[j]), p(A[i + 1], Y[j]), p(A[i + 1], Y[j + 1]), p(A[i], Y[j + 1]), N, [[A[i], Y[j]], [A[i + 1], Y[j]], [A[i + 1], Y[j + 1]], [A[i], Y[j + 1]]].map(([q, y]) => [q / 6, (y - y0 + 2) / 12]), tone, ex(cy)); }
      for (const c of cuts) {
        const d = c.d ?? 0.3, E = axis === 'x' ? [1, 0, 0] : [0, 0, 1], neg = E.map((v) => -v), t2 = mul(tone, 0.82);
        kit.quadN(wall, p(c.a, c.y0), p(c.a, c.y0, d), p(c.a, c.y1, d), p(c.a, c.y1), E, UW, t2, ex(1)); kit.quadN(wall, p(c.b, c.y0), p(c.b, c.y0, d), p(c.b, c.y1, d), p(c.b, c.y1), neg, UW, t2, ex(1));
        kit.quadN(wall, p(c.a, c.y1), p(c.b, c.y1), p(c.b, c.y1, d), p(c.a, c.y1, d), [0, -1, 0], UW, mul(tone, 0.7), ex(1)); if (c.y0 > y0 + 0.02) kit.quadN(wall, p(c.a, c.y0), p(c.b, c.y0), p(c.b, c.y0, d), p(c.a, c.y0, d), [0, 1, 0], UW, tone, ex(1));
        if (c.niche) kit.quadN(wall, p(c.a, c.y0, d), p(c.b, c.y0, d), p(c.b, c.y1, d), p(c.a, c.y1, d), N, UW, mul(tone, 0.85), ex(1));
        if (c.win != null) kit.quadN(wins, p(c.a, c.y0, d * 0.8), p(c.b, c.y0, d * 0.8), p(c.b, c.y1, d * 0.8), p(c.a, c.y1, d * 0.8), N, cellUV(c.win, 0, 0, 1, 1), [1.5, 1.5, 1.4], { aLit: 0, aSeed: 0 });
      }
    },
    // a room: its four walls (cuts per side: s south/front, n north/back, w, e), its ceiling
    room({ x0, x1, z0, z1, y0, y1, s = [], n = [], w = [], e = [], open = '', ceil = 'z' }) {
      if (!open.includes('s')) api.face('x', z1, x0, x1, y0, y1, -1, s); if (!open.includes('n')) api.face('x', z0, x0, x1, y0, y1, 1, n);
      if (!open.includes('w')) api.face('z', x0, z0, z1, y0, y1, 1, w); if (!open.includes('e')) api.face('z', x1, z0, z1, y0, y1, -1, e);
      if (ceil) api.ceiling(x0, x1, z0, z1, y1, ceil);
    },
    // planks on round poles, one thick round beam across the middle (the ceilings of the old houses)
    ceiling(x0, x1, z0, z1, y, along = 'z') {
      kit.quadN(wood, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [0, -1, 0], [[x0 / 2, z0 / 2], [x1 / 2, z0 / 2], [x1 / 2, z1 / 2], [x0 / 2, z1 / 2]], mul(TONE.pale, 0.75));
      if (along === 'z') { for (let x = x0 + 0.25; x < x1 - 0.1; x += 0.42) api.pole([x, y - 0.06, z0], [x, y - 0.06, z1], 0.055, TONE.pale); if (z1 - z0 > 3) api.pole([x0, y - 0.24, (z0 + z1) / 2], [x1, y - 0.24, (z0 + z1) / 2], 0.13, TONE.wood); }
      else { for (let z = z0 + 0.25; z < z1 - 0.1; z += 0.42) api.pole([x0, y - 0.06, z], [x1, y - 0.06, z], 0.055, TONE.pale); if (x1 - x0 > 3) api.pole([(x0 + x1) / 2, y - 0.24, z0], [(x0 + x1) / 2, y - 0.24, z1], 0.13, TONE.wood); }
    },
    pole(a, b, rad, c, G = wood, n = 7) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), w = d.map((v) => v / l), h = Math.abs(w[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], u = [w[1] * h[2] - w[2] * h[1], w[2] * h[0] - w[0] * h[2], w[0] * h[1] - w[1] * h[0]], ul = Math.hypot(...u), U = u.map((v) => v / ul), V = [w[1] * U[2] - w[2] * U[1], w[2] * U[0] - w[0] * U[2], w[0] * U[1] - w[1] * U[0]];
      const at = (P, t) => [0, 1, 2].map((k) => P[k] + (U[k] * Math.cos(t) + V[k] * Math.sin(t)) * rad), nn = (t) => [0, 1, 2].map((k) => U[k] * Math.cos(t) + V[k] * Math.sin(t));
      for (let i = 0; i < n; i++) { const t0 = i / n * 6.2832, t1 = (i + 1) / n * 6.2832, m = nn((t0 + t1) / 2), k = 0.75 + 0.35 * Math.max(0, m[1] * 0.5 + 0.5); kit.quadN(G, at(a, t0), at(b, t0), at(b, t1), at(a, t1), m, [[0, 0], [l / 2, 0], [l / 2, 0.2], [0, 0.2]], mul(c, k)); }
    },
    // a round thing standing up: a pot, a jar, a basket, a stool; profile [[r, y], ...]
    turned(x, y, z, prof, c, G = wood, n = 9) { for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < n; i++) { const [r0, y0] = prof[j], [r1, y1] = prof[j + 1], t0 = i / n * 6.2832, t1 = (i + 1) / n * 6.2832, tm = (t0 + t1) / 2, dy = y1 - y0, dr = r1 - r0, l = Math.hypot(dy, dr) || 1; const q = (rr, yy, t) => [x + Math.cos(t) * rr, y + yy, z + Math.sin(t) * rr]; kit.quadN(G, q(r0, y0, t0), q(r0, y0, t1), q(r1, y1, t1), q(r1, y1, t0), [Math.cos(tm) * dy / l, -dr / l, Math.sin(tm) * dy / l], UV, mul(c, 0.85 + 0.15 * Math.cos(tm))); } },
    geranium(x, y, z, s = 1) { api.turned(x, y, z, [[0.09 * s, 0], [0.13 * s, 0.2 * s], [0.14 * s, 0.22 * s], [0.02, 0.2 * s]], TONE.clay); for (let k = 0; k < 20; k++) { const a = r() * 6.28, d = r() * 0.17 * s, h = (0.2 + r() * 0.24) * s, w = 0.045 * s, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d, c = k % 4 ? TONE.leaf : TONE.red; for (const ang of [a, a + 1.57]) { const cx = Math.cos(ang) * w, cz = Math.sin(ang) * w; for (const g of [1, -1]) kit.quadN(wood, [X - cx, y + h, Z - cz], [X + cx, y + h, Z + cz], [X + cx, y + h + w * 1.6, Z + cz], [X - cx, y + h + w * 1.6, Z - cz], [-Math.sin(ang) * g, 0.3, Math.cos(ang) * g], UV, mul(c, 0.8 + r() * 0.5)); } } },
    // a woven carpet or kilim: borders within borders, plain (no pattern is copied)
    carpet(G, x0, x1, z0, z1, y, cs) { cs.forEach((c, i) => { const m = i * 0.13; box(G, x0 + m, x1 - m, y, y + 0.012 + i * 0.004, z0 + m, z1 - m, c, 't'); }); },
    // a wooden door leaf standing open, hinged at (x, z), swung to the angle a
    leaf(x, z, y0, w, h, a) { const dx = Math.cos(a) * w, dz = Math.sin(a) * w; for (const g of [1, -1]) kit.quadN(wins, [x + g * 0.02 * Math.sin(a), y0, z - g * 0.02 * Math.cos(a)], [x + dx + g * 0.02 * Math.sin(a), y0, z + dz - g * 0.02 * Math.cos(a)], [x + dx, y0 + h, z + dz], [x, y0 + h, z], [g * Math.sin(a), 0, -g * Math.cos(a)], cellUV(CELL.door, 0, 0, 1, 1), [1, 1, 1], { aLit: 0, aSeed: 0 }); },
    // the hearth in the wall: an arched mouth in a stepped plaster frame (facing +n along the axis)
    hearth(axis, at, c, y0, n) { const P = (a, y, d) => axis === 'x' ? [a, y, at + n * d] : [at + n * d, y, a], N = axis === 'x' ? [0, 0, n] : [n, 0, 0], ex = { aW: [2, 3, 0.1, 0.96] }, q = (a0, a1, y1, y2, d, col, G = wall) => kit.quadN(G, P(a0, y1, d), P(a1, y1, d), P(a1, y2, d), P(a0, y2, d), N, UW, col, ex);
      q(c - 0.62, c - 0.36, y0, y0 + 1.45, 0.07, TONE.white); q(c + 0.36, c + 0.62, y0, y0 + 1.45, 0.07, TONE.white); q(c - 0.62, c + 0.62, y0 + 1.0, y0 + 1.45, 0.075, TONE.white); q(c - 0.7, c + 0.7, y0 + 1.42, y0 + 1.52, 0.12, mul(TONE.white, 1.05)); q(c - 0.36, c + 0.36, y0, y0 + 1.0, 0.012, [0.035, 0.03, 0.028], wood);
      for (let i = 0; i < 8; i++) { const a = -0.36 + i * 0.09, m = a + 0.045, y = y0 + 0.68 + 0.32 * Math.sqrt(Math.max(0, 1 - (m / 0.36) ** 2)); q(c + a, c + a + 0.09, y, y0 + 1.01, 0.07, TONE.white); } },
  };
  return api;
}
