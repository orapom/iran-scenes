// How every plastered wall of the old mansion is made, outside and in: a sheet that follows the openings, sunk panels, niches and pointed heads in it, each at its own
// depth, with arrises rounded by age and no line quite true. Seen from the front of the sheet: t to the right, y up, depth away from the eye. The
// far form of the same wall has sharp edges and a tenth of the triangles.
import { BufferGeometry, Float32BufferAttribute, Int8BufferAttribute, Mesh, MeshLambertMaterial, Uint8BufferAttribute } from 'three';
import { rgb } from '../geom.js';

export const meta = {
  id: 'bagh-e-nazar/mansion-wall', name: { fa: 'دیوار گچی کوشک', en: 'Plastered wall of the mansion' }, kind: 'building-part', place: 'bagh-e-nazar', made: 'code',
  size: { w: 4, d: 0.9, h: 3.4 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansions-front-solved-23-dec-2026-kitlv-81838-at-3840-px'], budget: { tris: 6000 },
};
// pointed and round heads as half widths by height: [half, y] from the springing up; both take the half width, the springing and the apex
const POINT = [[1, 0], [0.984, 0.157], [0.945, 0.295], [0.89, 0.406], [0.808, 0.512], [0.698, 0.614], [0.56, 0.717], [0.407, 0.819], [0.231, 0.909], [0.099, 0.965], [0, 1]];
export const pointed = (w, y0, y1) => POINT.map(([h, k]) => [h * w, y0 + (y1 - y0) * k]);
export const round = (w, y0, y1, n = 9) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI / 2; return [Math.cos(a) * w, y0 + Math.sin(a) * (y1 - y0)]; });

// a growing sheet of triangles: place, facing, colour, texture place in metres, and how much sky (x) and lamp (y) reaches the spot
export class Sheet {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.l = []; this.i = []; }
  vert(p, n, u, c, l = [1, 0]) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.u.push(u[0], u[1]); this.c.push(c[0], c[1], c[2]); this.l.push(l[0], l[1]); return this.p.length / 3 - 1; }
  // a grid of points P[i][j] = { p, u, c }, joined and smoothed; keep(i, j) says which of its cells stand; light(p, n) is asked for each point
  grid(P, keep, light, flat = false) {
    const I = P.length, J = P[0].length, N = new Float32Array(I * J * 3), cell = [];
    for (let i = 0; i + 1 < I; i++) for (let j = 0; j + 1 < J; j++) {
      if (!keep(i, j)) continue; const a = P[i][j].p, b = P[i + 1][j].p, c = P[i + 1][j + 1].p, d = P[i][j + 1].p, x = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], y = [d[0] - b[0], d[1] - b[1], d[2] - b[2]], n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], q = Math.hypot(...n); if (q < 1e-7) continue;
      cell.push([i, j, n, q]); for (const [e, f] of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]) { const k = (e * J + f) * 3; N[k] += n[0]; N[k + 1] += n[1]; N[k + 2] += n[2]; }
    }
    const at = new Int32Array(I * J).fill(-1), put = (i, j) => { const k = i * J + j; if (at[k] >= 0) return at[k]; const q = P[i][j], l = Math.hypot(N[k * 3], N[k * 3 + 1], N[k * 3 + 2]) || 1, n = [N[k * 3] / l, N[k * 3 + 1] / l, N[k * 3 + 2] / l]; return (at[k] = this.vert(q.p, n, q.u, q.c, light ? light(q.p, n, q) : [1, 0])); };
    for (const [i, j, n, q] of cell) {
      if (flat) { const m = [n[0] / q, n[1] / q, n[2] / q], v = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([e, f]) => { const g = P[e][f]; return this.vert(g.p, m, g.u, g.c, light ? light(g.p, m, g) : [1, 0]); }); this.i.push(v[0], v[1], v[2], v[0], v[2], v[3]); } else { const a = put(i, j), b = put(i + 1, j), c = put(i + 1, j + 1), d = put(i, j + 1); this.i.push(a, b, c, a, c, d); }
    } return this;
  }
  // a box with the light asked for at its corners; long sides are cut every `step` metres; T turns local places into the house's
  box(x0, x1, y0, y1, z0, z1, col, { light = null, T = (p) => p, step = 9 } = {}) {
    const k = rgb(col), side = (o, a, b) => { const na = Math.max(1, Math.ceil(Math.hypot(...a) / step)), nb = Math.max(1, Math.ceil(Math.hypot(...b) / step)), P = Array.from({ length: na + 1 }, (_, i) => Array.from({ length: nb + 1 }, (_, j) => { const q = [0, 1, 2].map((e) => o[e] + a[e] * i / na + b[e] * j / nb), f = Math.abs(a[1] * b[2] - a[2] * b[1]) > 1e-9 ? [q[2], q[1]] : Math.abs(a[0] * b[2] - a[2] * b[0]) > 1e-9 ? [q[0], q[2]] : [q[0], q[1]]; return { p: T(q), u: f, c: k }; })); this.grid(P, () => true, light, true); }, X = x1 - x0, Y = y1 - y0, Z = z1 - z0;
    side([x0, y0, z1], [X, 0, 0], [0, Y, 0]); side([x1, y0, z0], [-X, 0, 0], [0, Y, 0]); side([x1, y0, z1], [0, 0, -Z], [0, Y, 0]); side([x0, y0, z0], [0, 0, Z], [0, Y, 0]); side([x0, y1, z1], [X, 0, 0], [0, 0, -Z]); side([x0, y0, z0], [X, 0, 0], [0, 0, Z]); return this;
  }
  // a turned form round (x, z), as in geom.js
  lathe(x, z, prof, col, n = 14, { y = 0, light = null } = {}) { const k = rgb(col), P = Array.from({ length: n + 1 }, (_, i) => prof.map(([r, h]) => { const a = i / n * 6.28319; return { p: [x + Math.sin(a) * r, y + h, z + Math.cos(a) * r], u: [a * Math.max(r, 0.05), h], c: k }; })); return this.grid(P, () => true, light); }
  geometry() {
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new Int8BufferAttribute(new Int8Array(this.n.map((v) => Math.round(v * 127))), 3, true)); g.setAttribute('uv', new Float32BufferAttribute(this.u, 2));
    g.setAttribute('color', new Uint8BufferAttribute(new Uint8Array(this.c.map((v) => Math.round(Math.min(1, v) * 255))), 3, true)); g.setAttribute('aL', new Uint8BufferAttribute(new Uint8Array(this.l.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255))), 2, true)); g.setIndex(this.i); return g;
  }
  mesh(mat, { cast = true, receive = true, name = '' } = {}) { const m = new Mesh(this.geometry(), mat); m.castShadow = cast; m.receiveShadow = receive; m.name = name; return m; }
}
const uniq = (L) => { const S = [...L].sort((a, b) => a.v - b.v || a.k - b.k), o = []; for (const q of S) { const e = o[o.length - 1]; if (e && q.v - e.v < 0.0035 && !(q.e === e.e && q.k !== e.k)) continue; o.push(q); } return o; };
// spec: { L, y0, y1, place(t, y, depth) -> point, col, rects: [{ t0, t1, y0, y1, d, hole, c }], arches: [{ c, half, y0, d, hole, col }], u0 (the texture's place), step, light, r (radius of the
// arrises, 0: sharp), rows: heights that must have a line (where a neighbour begins) }. Later things lie over earlier ones.
export function wall(F, spec) {
  const { L, y0, y1, place, col = '#ffffff', rects = [], arches = [], u0 = 0, step = 0.42, light = null, r = 0.014, rows = [] } = spec;
  const A = arches.map((a) => ({ ...a, w: a.half[0][0], s: a.half[0][1], top: a.half[a.half.length - 1][1] })), things = [...rects, ...A.map((a) => ({ t0: a.c - a.w, t1: a.c + a.w, y0: a.y0, y1: a.top, d: a.d, hole: a.hole, c: a.col, z: a.z || 0, arch: a }))].sort((a, b) => (a.z || 0) - (b.z || 0));
  // the lines of the sheet: at every edge a bundle of six (k: before, at, after), or two where edges are sharp; between them one at every step
  const K = r ? [[-3, -4 * r], [-2, -r], [-1, -0.3 * r], [0, 0], [1, 0], [2, 0.3 * r], [3, r], [4, 4 * r]] : [[0, 0], [1, 0]];
  const lines = (lo, hi, E, more) => { const e = [...new Set(E.map((v) => +v.toFixed(4)))].filter((v) => v > lo + 0.001 && v < hi - 0.001), q = uniq([{ v: lo, k: 9 }, { v: hi, k: 9 }, ...more.filter((v) => v > lo && v < hi && !e.some((w) => Math.abs(w - v) < 0.02)).map((v) => ({ v, k: 9 })), ...e.flatMap((v) => K.map(([k, o]) => ({ v: v + o, k, e: v }))).filter((g) => g.v > lo && g.v < hi && !(Math.abs(g.k - 0.5) > 1 && e.some((w) => w !== g.e && Math.abs(w - g.v) < Math.abs(g.v - g.e))))]), o = []; q.forEach((g, i) => { o.push(g); const n = q[i + 1]; if (n) { const m = Math.floor((n.v - g.v) / step + 0.4); for (let j = 1; j < m; j++) o.push({ v: g.v + (n.v - g.v) * j / m, k: 9 }); } }); return o; };
  const T = lines(0, L, things.flatMap((q) => [q.t0, q.t1]), []), Y = lines(y0, y1, things.flatMap((q) => [q.y0, q.y1]), [...A.flatMap((a) => a.half.slice(0, -1).map((h) => h[1])), ...rows]);
  const D = (t, y) => { let o = null; for (const q of things) if (t > q.t0 && t < q.t1 && y > q.y0 && y < q.y1) o = q; return o; };
  // the profile of an arris: the shallow side turns over, the deep side stays crisp
  const turn = (a, b, k) => { if (a === b) return a; const j = Math.min(r, Math.abs(b - a) * 0.8); if (a < b) return k >= 1 ? b : a + (k === 0 ? j : k === -1 ? j * 0.3 : 0); return k <= 0 ? a : b + (k === 1 ? j : k === 2 ? j * 0.3 : 0); };
  const near = (g, s) => (g.e === undefined ? g.v : g.e + s * 1e-4), dep = (t, y) => D(t, y)?.d ?? 0;
  const depth = (g, h) => { if (h.k >= 1 && h.k < 9 && A.some((a) => Math.abs(a.top - h.e) < 0.001 && Math.abs(g.v - a.c) < a.w + 0.1)) return dep(g.v, h.e + 0.0001);   // over a point there is no arris
    const at = (sy) => { const y = near(h, sy); return g.e === undefined ? dep(g.v, y) : turn(dep(near(g, -1), y), dep(near(g, 1), y), g.k); }; return h.e === undefined ? at(0) : turn(at(-1), at(1), h.k); };
  const half = (a, y) => { const H = a.half; if (y <= H[0][1]) return a.w; for (let i = 0; i + 1 < H.length; i++) if (y <= H[i + 1][1]) return H[i][0] + (H[i + 1][0] - H[i][0]) * (y - H[i][1]) / (H[i + 1][1] - H[i][1]); return 0; };
  // under a pointed head the lines beside it follow its curve
  const warp = (t, y) => { for (const a of A) { if (y <= a.s || y > a.top + 0.0005) continue; const x = t - a.c, m = Math.abs(x), W = a.w + (a.margin ?? 0.1); if (m >= W) continue; const e = Math.min(3 * r, a.w * 0.2), h = half(a, y), n = m > a.w + e ? h + e + (m - a.w - e) / (W - a.w - e) * (W - h - e) : m >= a.w - e ? Math.max(0, h + m - a.w) : m * Math.max(0, h - e) / (a.w - e); return a.c + Math.sign(x) * n; } return t; };
  const C = new Map(), tint = (q) => { const c = q?.c || col; if (!C.has(c)) C.set(c, rgb(c)); return C.get(c); };
  const P = T.map((g) => Y.map((h) => { const t = warp(g.v, h.v), d = depth(g, h), q = D(near(g, g.k > 0 ? 1 : -1), near(h, h.k > 0 ? 1 : -1)); const m = q?.arch ? half(q.arch, h.v) - Math.abs(t - q.arch.c) : q ? Math.min(g.v - q.t0, q.t1 - g.v) : 9; return { p: place(t, h.v, d), u: [u0 + t + Math.max(0, d), h.v + Math.max(0, d)], c: tint(q), d, up: q ? (q.arch ? Math.max(0, Math.min(m, q.y1 - h.v)) : Math.max(0, q.y1 - h.v)) : 9, edge: Math.max(0, m) }; }));
  F.grid(P, (i, j) => { const a = T[i], b = T[i + 1], c = Y[j], d = Y[j + 1], sheer = (a.e !== undefined && a.e === b.e && a.k === 0) || (c.e !== undefined && c.e === d.e && c.k === 0); if (sheer) return true; return !D((a.v + b.v) / 2, (c.v + d.v) / 2)?.hole; }, light, !r); return F;
}
export const lineOf = (A, B, wander = null) => { const l = Math.hypot(B[0] - A[0], B[1] - A[1]), r = [(B[0] - A[0]) / l, (B[1] - A[1]) / l]; return { L: l, place: (t, y, d) => { const w = wander ? wander(A[0] + r[0] * t, A[1] + r[1] * t, y) : [0, 0, 0], a = t + w[0], e = d + w[2]; return [-(A[0] + r[0] * a - r[1] * e), y + w[1], A[1] + r[1] * a + r[0] * e]; } }; };
// a piece of wall with a niche, for the parts viewer
export function build(ctx) { const F = new Sheet(), q = lineOf([-2, 0], [2, 0]); wall(F, { ...q, y0: 0, y1: 3.4, rects: [{ t0: 0.5, t1: 1.5, y0: 0.9, y1: 2.6, d: 0.14 }], arches: [{ c: 2.9, half: pointed(0.45, 1.6, 2.1), y0: 0.9, d: 0.4 }] }); return F.mesh(new MeshLambertMaterial({ vertexColors: true })); }
