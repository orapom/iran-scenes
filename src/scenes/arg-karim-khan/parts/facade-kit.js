// What the town's nearest buildings are put together from: walls with recessed openings, cornices, boxes and flat roofs, all in one bag of triangles.
import { BufferGeometry, Color, Float32BufferAttribute, ShapeUtils, Vector2 } from 'three';

export const RENDER = 0, STONE = 1, BRICK = 2, SHUTTER = 3, SHEET = 4, GLASS = 5, DARK = 6, WATER = 7, COBBLE = 8, GRASS = 9, SLABS = 10;
const cache = new Map(), colour = (c) => { if (!cache.has(c)) cache.set(c, new Color(c)); return cache.get(c); };
export function kit() {
  const P = [], N = [], C = [], W = [];
  const vert = (p, n, c, w) => { P.push(...p); N.push(...n); C.push(c.r, c.g, c.b); W.push(...w); };
  // corners in turn; uv: [[u, v] x 4]; the normal follows from the corners
  const quad = (a, b, c, d, col, kind = RENDER, uv = null, glow = 0) => {
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], L = Math.hypot(...n) || 1, k = n.map((v) => v / L), c0 = colour(col);
    const t = uv ?? [a, b, c, d].map((p) => (Math.abs(k[1]) > .7 ? [p[0], p[2]] : Math.abs(k[0]) > .7 ? [p[2], p[1]] : [p[0], p[1]]));
    for (const i of [0, 1, 2, 0, 2, 3]) vert([a, b, c, d][i], k, c0, [...t[i], kind, glow]);
  };
  const box = (x0, x1, y0, y1, z0, z1, col, kind = RENDER) => {
    quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], col, kind); quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], col, kind);
    quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], col, kind); quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], col, kind); quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], col, kind);
  };
  // A straight wall seen from outside, `p` at its left foot and `q` at its right. holes: [{ u0, u1, y0, y1, deep, col, kind, grid: [across, up], glow, arch }]
  const wall = (p, q, y0, y1, col, kind, holes = [], out = 0) => {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]), t = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], n = [-t[1], t[0]], at = (u, y, o = 0) => [p[0] + t[0] * u + n[0] * (o + out), y, p[1] + t[1] * u + n[1] * (o + out)];
    const face = (u0, u1, a, b, c = col, k = kind, o = 0, uv = null, glow = 0) => quad(at(u0, a, o), at(u1, a, o), at(u1, b, o), at(u0, b, o), c, k, uv ?? [[u0, a], [u1, a], [u1, b], [u0, b]], glow || (k < 3 ? api.lit : 0));
    const cuts = [...new Set([y0, y1, ...holes.flatMap((h) => [h.y0, h.y1])])].filter((y) => y >= y0 && y <= y1).sort((a, b) => a - b);
    for (let i = 0; i + 1 < cuts.length; i++) { const a = cuts[i], b = cuts[i + 1], m = (a + b) / 2; let u = 0; for (const h of holes.filter((h) => h.y0 < m && h.y1 > m).sort((x, y) => x.u0 - y.u0)) { if (h.u0 > u) face(u, h.u0, a, b); u = Math.max(u, h.u1); } if (u < L) face(u, L, a, b); }
    for (const h of holes) {
      const { u0, u1, deep: d = .22, col: c = 0x39423f, kind: k = GLASS, grid: [gx, gy] = [2, 2], glow = 0 } = h, js = h.jamb ?? col, jk = kind === BRICK ? RENDER : kind;
      quad(at(u0, h.y0, 0), at(u0, h.y0, -d), at(u0, h.y1, -d), at(u0, h.y1, 0), js, jk); quad(at(u1, h.y0, -d), at(u1, h.y0, 0), at(u1, h.y1, 0), at(u1, h.y1, -d), js, jk);
      quad(at(u0, h.y0, 0), at(u1, h.y0, 0), at(u1, h.y0, -d), at(u0, h.y0, -d), js, jk); quad(at(u0, h.y1, -d), at(u1, h.y1, -d), at(u1, h.y1, 0), at(u0, h.y1, 0), js, jk);
      face(u0, u1, h.y0, h.y1, c, k, -d, k === GLASS ? [[0, 0], [gx, 0], [gx, gy], [0, gy]] : null, glow);
      if (h.arch) for (const s of [0, 1]) for (let i = 0; i < 6; i++) {   // the corners over a round or pointed head, filled flush with the wall
        const w = (u1 - u0) / 2, X = (f) => (s ? u1 - w * f : u0 + w * f), Y = (f) => h.y1 - h.arch * (1 - Math.sqrt(Math.max(0, 1 - (1 - f) ** 2))), a = i / 6, b = (i + 1) / 6, q4 = [at(X(a), Y(a), -.02), at(X(b), Y(b), -.02), at(X(b), h.y1, -.02), at(X(a), h.y1, -.02)];
        quad(...(s ? [q4[1], q4[0], q4[3], q4[2]] : q4), js, kind, (s ? [[X(b), Y(b)], [X(a), Y(a)], [X(a), h.y1], [X(b), h.y1]] : [[X(a), Y(a)], [X(b), Y(b)], [X(b), h.y1], [X(a), h.y1]]));
      }
    }
    return { at, L, face, ledge: (a, b, o, c = col, k = RENDER, u0 = 0, u1 = L) => { face(u0, u1, a, b, c, k, o); quad(at(u0, b, o), at(u1, b, o), at(u1, b, 0), at(u0, b, 0), c, k); quad(at(u0, a, 0), at(u1, a, 0), at(u1, a, o), at(u0, a, o), c, k); quad(at(u0, a, 0), at(u0, a, o), at(u0, b, o), at(u0, b, 0), c, k); quad(at(u1, a, o), at(u1, a, 0), at(u1, b, 0), at(u1, b, o), c, k); } };
  };
  const roof = (poly, y, col) => { const pts = poly.map((p) => new Vector2(...p)), c = colour(col); for (const t of ShapeUtils.triangulateShape(pts, [])) { const [a, b, d] = t.map((i) => poly[i]), up = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) < 0; for (const [x, z] of up ? [a, b, d] : [a, d, b]) vert([x, y, z], [0, 1, 0], c, [x, z, RENDER, 0]); } };
  // outline as walls run: every edge from left to right seen from outside
  const edges = (poly) => { const l = ShapeUtils.area(poly.map((p) => new Vector2(...p))) > 0 ? [...poly].reverse() : poly; return l.map((p, i) => [p, l[(i + 1) % l.length]]); };
  const geometry = () => { const g = new BufferGeometry(); for (const [k, a, s] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['wall', W, 4]]) g.setAttribute(k, new Float32BufferAttribute(a, s)); return g; };
  const api = { quad, box, wall, roof, edges, geometry, lit: 0 }; return api;   // lit: how strongly walls are floodlit by night
}
// evenly spaced openings along a wall of length L
export const bays = (L, pitch, edge = .6) => { const n = Math.max(1, Math.round((L - 2 * edge) / pitch)), p = (L - 2 * edge) / n; return Array.from({ length: n }, (_, i) => edge + (i + .5) * p); };
