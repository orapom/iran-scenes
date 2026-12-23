// The hotels and offices round the courts and Al-Baqi, at the OSM footprints, in the types today-commons-2008 shows side by side
// south of Al-Baqi (also today-commons-2021, day02, air01, air02), without their signs:
//   A  pale or yellow stone with dark courses, narrow windows in pairs, groups of tall arches round a wooden bay, a tall portal
//   B  a stone frame round a deep glass grid, arched windows over it, a tall arched strip at either side
//   C  warm stone with groups of very tall arched windows and a brown wooden cornice
//   D  a grey tower of dark window strips, its top floors standing out
//   S  plain stone with single windows and shallow bays; L  the low buildings
// All stand on an arcade, set back under the front; cornice, parapet, a set-back top floor, stair heads, tanks and plant on the roof.
// Depth is modelled where it casts a shadow (bays, recesses, portal, cornice); the window patterns are drawn by surface.js, one cell
// of the uv to a window bay and storey (uv.x also carries 64 x the building's number, which picks its stone).
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three';
import { K } from '../prophets-mosque/surface.js';
import { NEAR } from './city-plan.js';
import { rng } from '../../tex.js';
export const meta = {
  id: 'medina/hotels', name: { fa: 'هتل‌های پیرامون', en: 'The hotels around' }, kind: 'building', place: 'prophets-mosque', made: 'code',
  size: { w: 1100, d: 900, h: 60 }, sources: ['places/baqi/NOTES.md#the-hotels', 'places/prophets-mosque/SOURCES.md#other-sources'], budget: { tris: 45000 },
};
const STONE = { grey: 0, yellow: 1, cream: 2, rose: 3, concrete: 4, sand: 5 };
// the row south of Al-Baqi, east to west, in the order the photograph of 2008 shows (which footprint is which: read by eye)
const KNOWN = [[571, 290, 'D', 'concrete'], [533, 297, 'D', 'concrete'], [523, 240, 'S', 'rose'], [492, 222, 'B', 'sand'], [472, 226, 'B', 'sand'], [417, 223, 'C', 'cream'], [367, 223, 'S', 'cream'], [312, 225, 'A', 'grey'],
  // day02, over the parapet from the south court: flat pale roofs, arched windows under them
  [-159, -458, 'A', 'cream'], [-72, -463, 'A', 'cream'], [76, -442, 'S', 'sand'], [104, -484, 'A', 'cream']];
const MIX = [['A', 'yellow'], ['B', 'sand'], ['C', 'cream'], ['S', 'cream'], ['A', 'grey'], ['S', 'rose'], ['C', 'rose'], ['S', 'sand'], ['B', 'cream']];

export function geometry(list = NEAR) {
  const P = [], N = [], T = [], A = [];
  // the corners in either order: the face is turned to its normal
  const quad = (a, b, c, d, n, k, u0, u1, v0, v1) => { if (n[1] < 0 && (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0) [b, d] = [d, b]; P.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], a[0], a[1], a[2], c[0], c[1], c[2], d[0], d[1], d[2]); T.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1); for (let i = 0; i < 6; i++) { N.push(n[0], n[1], n[2]); A.push(k); } };
  list.forEach(([x, z, w, d, h], no) => {
    const r = rng(77 + no * 13), known = KNOWN.find(([a, b]) => Math.hypot(a - x, b - z) < 14), low = h < 27, [type, stone] = known ? known.slice(2) : low ? ['L', ['cream', 'rose', 'sand'][no % 3]] : MIX[Math.floor(r() * MIX.length)];
    const id = (no * 6 + STONE[stone]) * 64, top = h - (low ? 0 : 4), base = low ? 5.2 : 8, n = Math.max(1, Math.round((top - base - 1.6) / 3.5)), sy = (top - base - 1.6) / n, yT = base + n * sy;
    const solid = (cx, cz, sw, sd, y0, y1, k, flat = K.HSTONE, cell = 0) => {   // a box of one kind on its sides (cell: a window bay's width), plain on top
      for (const [nx, nz, L, o] of [[0, 1, sw, sd / 2], [0, -1, sw, sd / 2], [1, 0, sd, sw / 2], [-1, 0, sd, sw / 2]]) {
        const q = (s, y) => [cx + nx * o + nz * s, y, cz + nz * o - nx * s], u = cell ? Math.max(1, Math.round(L / cell)) : 1; quad(q(-L / 2, y0), q(L / 2, y0), q(L / 2, y1), q(-L / 2, y1), [nx, 0, nz], k, id, id + u, 0, cell ? Math.max(1, Math.round((y1 - y0) / 3.5)) : 1); }
      const a = sw / 2, b = sd / 2; if (y0 > 0.1) quad([cx - a, y0, cz - b], [cx + a, y0, cz - b], [cx + a, y0, cz + b], [cx - a, y0, cz + b], [0, -1, 0], flat, id, id + 1, 0, 1); quad([cx - a, y1, cz + b], [cx + a, y1, cz + b], [cx + a, y1, cz - b], [cx - a, y1, cz - b], [0, 1, 0], flat, id, id + 1, 0, 1); };
    const front = d > w * 1.15 ? 1 : 0;   // the portal is on the longer sides
    [[0, 1, w, d / 2], [0, -1, w, d / 2], [1, 0, d, w / 2], [-1, 0, d, w / 2]].forEach(([nx, nz, L, o], side) => {
      const at = (s, y, out = 0) => [x + nx * (o + out) + nz * s, y, z + nz * (o + out) - nx * s], nn = [nx, 0, nz];
      const face = (s0, s1, y0, y1, k, nu, nv, out = 0) => quad(at(s0, y0, out), at(s1, y0, out), at(s1, y1, out), at(s0, y1, out), nn, k, id, id + nu, 0, nv);
      const cells = (len, c) => Math.max(1, Math.round(len / c));
      // a box standing out of the wall from o0 to o1
      const bay = (c, bw, y0, y1, o0, o1, k, nu = 1, nv = 1, edge = k) => { face(c - bw / 2, c + bw / 2, y0, y1, k, nu, nv, o1);
        for (const e of [-1, 1]) { const s = c + e * bw / 2, a = at(s, y0, o0), b = at(s, y0, o1), t = at(s, y1, o1), u = at(s, y1, o0), m = [nz * e, 0, -nx * e]; if (e > 0) quad(b, a, u, t, m, edge, id, id + 1, 0, nv); else quad(a, b, t, u, m, edge, id, id + 1, 0, nv); }
        quad(at(c - bw / 2, y1, o1), at(c + bw / 2, y1, o1), at(c + bw / 2, y1, o0), at(c - bw / 2, y1, o0), [0, 1, 0], K.HSTONE, id, id + 1, 0, 1); quad(at(c - bw / 2, y0, o0), at(c + bw / 2, y0, o0), at(c + bw / 2, y0, o1), at(c - bw / 2, y0, o1), [0, -1, 0], K.HSTONE, id, id + 1, 0, 1); };
      // the arcade, a metre behind the front, and the soffit over it
      face(-L / 2, L / 2, 0, base, K.HARC, cells(L, low ? 4.6 : 5.6), 1, -1); quad(at(-L / 2, base, -1), at(L / 2, base, -1), at(L / 2, base, 0), at(-L / 2, base, 0), [0, -1, 0], K.HSTONE, id, id + 1, 0, 1);
      const main = side < 2 ? front === 0 : front === 1;
      if (type === 'B' && L > 22) {   // the frame, the deep glass, arched windows over it, a tall arched strip either side
        const g = L * 0.29, y1 = yT - 2 * sy, D = -1.5; face(-L / 2, -g, base, yT, K.HONE, cells(L / 2 - g, 3.6), n); face(g, L / 2, base, yT, K.HONE, cells(L / 2 - g, 3.6), n); face(-g, g, y1, yT, K.HTALL, cells(2 * g, 3.2), 1);
        face(-g, g, base, y1, K.HGLASS, cells(2 * g, 3.4), n - 2, D);
        for (const e of [-1, 1]) { const a = at(e * g, base, 0), b = at(e * g, base, D), c = at(e * g, y1, D), f = at(e * g, y1, 0), m = [-nz * e, 0, nx * e]; if (e > 0) quad(b, a, f, c, m, K.HSTONE, id, id + 1, 0, 1); else quad(a, b, c, f, m, K.HSTONE, id, id + 1, 0, 1); bay(e * (g + (L / 2 - g) * 0.45), 2.6, yT - 6 * sy, yT - 0.6 * sy, 0, 0.35, K.HTALL, 1, 1, K.HSTONE); }
        quad(at(-g, y1, 0), at(g, y1, 0), at(g, y1, D), at(-g, y1, D), [0, -1, 0], K.HSTONE, id, id + 1, 0, 1); quad(at(-g, base, D), at(-g, base, 0), at(g, base, 0), at(g, base, D), [0, 1, 0], K.HSTONE, id, id + 1, 0, 1);
      } else face(-L / 2, L / 2, base, yT, { A: K.HPAIR, D: K.HSTRIP }[type] ?? K.HONE, cells(L, type === 'D' ? 5.2 : type === 'A' ? 4.4 : 3.7), n);
      if (type === 'A' && n > 7 && L > 20) {   // groups of three tall arches with a wooden bay hung in the middle one
        const m = L > 46 ? 3 : L > 32 ? 2 : 1, step = L / m; for (let i = 0; i < m; i++) { const c = (i - (m - 1) / 2) * step * 0.86; bay(c, 9.6, yT - 6 * sy, yT - 0.9 * sy, 0, 0.3, K.HTALL, 3, 1, K.HSTONE); bay(c, 2.7, yT - 4.4 * sy, yT - 1.6 * sy, 0.3, 1.7, K.HWOOD, 2, 3); bay(c, 1.9, yT - 6.4 * sy, yT - 4.4 * sy, 0.3, 1.1, K.HWOOD, 1, 2); }
        if (main) bay(0, 11, 0, base + 2.2 * sy, -1, 0.7, K.HGATE, 1, 1, K.HSTONE);
      }
      if (type === 'C' && n > 7) { const m = Math.max(1, Math.round(L / 15)); for (let i = 0; i < m; i++) { const c = (i - (m - 1) / 2) * L / m; bay(c, Math.min(9, L / m - 4), base + 3 * sy, yT - 0.8 * sy, 0, 0.4, K.HTALL, 3, 1, K.HSTONE); bay(c, Math.min(9, L / m - 4), base + 0.3, base + 2.5 * sy, 0, 0.4, K.HTALL, 3, 1, K.HSTONE); } }
      if (type === 'S' && n > 5) { const m = Math.max(1, Math.round(L / 13)); for (let i = 0; i < m; i++) bay((i - (m - 1) / 2) * L / m, 4.2, base + sy, yT - sy, 0, 1.0, no % 2 ? K.HPAIR : K.HGLASS, no % 2 ? 1 : 2, n - 2, K.HSTONE); }
    });
    // the top floors of the tower stand out; cornice, parapet, the set-back floor, and what stands on the roof
    if (type === 'D') solid(x, z, w + 3, d + 3, yT - 3 * sy, yT + 0.3, K.HSTRIP, K.HSTONE, 5.2);
    const o = type === 'D' ? 3 : 0; if (type === 'C') solid(x, z, w + 2.2, d + 2.2, yT, yT + 1.9, K.HWOOD, K.HSTONE, 3); else solid(x, z, w + 1.4 + o, d + 1.4 + o, yT, yT + 0.7, K.HSTONE);
    solid(x, z, w + 0.3 + o, d + 0.3 + o, yT + 0.7, top + (type === 'C' ? 0.9 : 0), K.HSTONE); if (!low) solid(x, z, Math.max(6, w - 9), Math.max(6, d - 9), top, h - 0.4, K.HONE, K.HSTONE, 3.7);
    const roof = low ? top : h - 0.4, a = low ? w - 3 : w - 11, b = low ? d - 3 : d - 11; if (a > 3 && b > 3) for (let i = 0, m = Math.min(low ? 7 : 6, 2 + Math.floor(w * d / 500)); i < m; i++) { const white = r() < 0.4, s = white ? 1.8 : 2.5 + r() * 4; solid(x + (r() - 0.5) * (a - s), z + (r() - 0.5) * (b - s), s, white ? 1.8 : 2 + r() * 2.5, roof, roof + (white ? 1.7 : 1.4 + r() * 1.9), white ? K.WHITE : K.HSTONE, white ? K.WHITE : K.HSTONE); }
  });
  const g = new BufferGeometry(); for (const [n, a, s] of [['position', P, 3], ['normal', N, 3], ['uv', T, 2], ['aK', A, 1]]) g.setAttribute(n, new Float32BufferAttribute(a, s)); return g;
}
export function hotels(mat) { const m = new Mesh(geometry(), mat); m.receiveShadow = true; m.userData.noReflect = true; return m; }

// alone: one of each type
import { partU, partRoot } from '../prophets-mosque/surface.js';
import { Group } from 'three';
export function build() { const U = partU(), g = new Group(), at = KNOWN.filter((k, i, l) => l.findIndex((q) => q[2] === k[2]) === i); const m = new Mesh(geometry(NEAR.filter((b) => at.some(([x, z]) => Math.hypot(b[0] - x, b[1] - z) < 14))), U.mat); m.geometry.center(); g.add(m); return partRoot(U, g); }
