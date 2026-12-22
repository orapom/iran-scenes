// Builders for the ruined masonry of Takht-e Soleyman. A Batch gathers vertices from many walls, drums, vaults and
// heaps into one geometry; every vertex carries its own coordinates along the face (aUV, metres) and the face's
// tangent (aTan), so the courses lie level and undistorted however the surface is broken.
//   wall():   a run of wall from a to b, its height a number or a function of the distance along it, top ragged or
//             capped with mud, faces bulged and with fallen facing, ends broken back, doors and arches cut through
//   drum():   a round pier or tower    vault(): a barrel vault    heap(): fallen masonry gone to earth    slab(): a floor
// Kinds (stone.js): 0 rubble, 1 the iwan's rubble with brick facing, 2 earth and mud, 3 fired brick, 4 dressed blocks,
// 5 brick paving, 6 the modern roof.
import { BufferGeometry, Float32BufferAttribute } from 'three';
import { simplex2, fbm2 } from './noise.js';
import { groundY } from './geo.js';

const nA = simplex2(501), nB = simplex2(502), nC = simplex2(503);
const smooth01 = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };

export class Batch {
  constructor() { this.p = []; this.k = []; this.c = []; this.uv = []; this.t = []; this.i = []; this.n = 0; }
  // x, y, z, kind, cavity 0..1 (2: a black hole), u, v, tangent x, z, 1 for a flat (top) face
  v(x, y, z, k, c, u, v, tx, tz, top) { this.p.push(x, y, z); this.k.push(k); this.c.push(c); this.uv.push(u, v); this.t.push(tx, tz, top); return this.n++; }
  q(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
  geometry() {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.p, 3)); g.setAttribute('aKind', new Float32BufferAttribute(this.k, 1));
    g.setAttribute('aCav', new Float32BufferAttribute(this.c, 1)); g.setAttribute('aUV', new Float32BufferAttribute(this.uv, 2));
    g.setAttribute('aTan', new Float32BufferAttribute(this.t, 3)); g.setIndex(this.i); g.computeVertexNormals(); g.computeBoundingSphere();
    return g;
  }
}
// a grid of vertex ids (rows j, columns i) into quads; flip turns it over
function grid(B, G, flip) {
  for (let j = 0; j < G.length - 1; j++) for (let i = 0; i < G[j].length - 1; i++)
    flip ? B.q(G[j][i], G[j + 1][i], G[j + 1][i + 1], G[j][i + 1]) : B.q(G[j][i], G[j][i + 1], G[j + 1][i + 1], G[j + 1][i]);
}

export function wall(B, a, b, o = {}) {
  const { t = 1.5, h = 2, kind = 0, s = 0.5, rag = 0.2, sag = 0.05, loss = 0.1, end = 0.25, cap = 'rag', open = [], seed = 0, sink = 0.5, bat = 0, holes = [] } = o;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, nx = -dz, nz = dx, q = seed * 13.7 + 3.1;
  const y0 = o.y ?? Math.min(groundY(...a), groundY(...b), groundY((a[0] + b[0]) / 2, (a[1] + b[1]) / 2));
  const H = typeof h === 'function' ? h : () => h;
  // the broken top: whole stones gone, a few courses at a time
  const fineTop = s < 0.33 ? 0.6 : 0.14;
  const top = (x) => { const c = Math.floor(x / 0.42 + q); return Math.max(0.15, H(x) + rag * (0.85 * nA(x * 0.36, q) + 0.28 * nC(x * 1.3, q + 7) + fineTop * nB(c * 0.9, q) - 0.2)); };
  // a thick wall breaks higher on one face than on the other
  const tilt = (x) => (cap === 'mud' || t < 2.5 || rag < 0.3 ? 0 : 0.26 * t * nA(x * 0.33 + 9, q));
  const pt = (x, y, w, T) => {
    const rel = Math.max(0, y) / Math.max(0.6, T);
    // the ends broken back a course at a time, more toward the top
    const brk = (k) => end * (0.5 + 0.7 * fbm2(nB, y * 0.75 + k, q + w * 0.4, 3) + 0.16 * nC(Math.floor(y / 0.31) * 0.7, q + k)) * (0.3 + 0.7 * rel);
    let xx = x + brk(0) * Math.max(0, 1 - x / 1.6) - brk(50) * Math.max(0, 1 - (L - x) / 1.6);
    if (y < 0.05) xx = x;
    const fs = w > 0 ? 0 : 31;
    // facing fallen in patches, a slow bulge, the top courses loosened
    const pc = nC(Math.floor(x / 0.55 + q) * 0.31 + fs, Math.floor(y / 0.42 + q) * 0.37 + q) > 0.32 ? 1 : 0;
    const inn = loss * pc + sag * fbm2(nA, x * 0.55 + fs + q, y * 0.55, 2) + 0.03 * nB(x * 2.1 + fs, y * 2.1 + q) + 0.16 * t * 0.5 * Math.pow(Math.max(0, rel - 0.72) / 0.28, 2) * (0.6 + 0.6 * nA(x * 0.8 + fs, q)) + bat * Math.max(0, y);
    const ww = w * (t / 2 - Math.max(-0.1, inn));
    return [a[0] + dx * xx + nx * ww, y0 + y, a[1] + dz * xx + nz * ww, pc * Math.min(1, loss * 3)];
  };
  // the panels between openings, each with the line of its foot
  const ops = [...open].sort((p, r) => p.at - r.at), panels = []; let x0 = 0;
  const arch = (op) => (x) => { const f = Math.min(1, Math.abs(x - op.at) / (op.w / 2)); return op.spring + (op.rise || 0) * (op.round ? Math.sqrt(1 - f * f) : Math.pow(1 - Math.pow(f, 1.8), 0.7)); };
  for (const op of ops) { panels.push([x0, op.at - op.w / 2, () => -sink, 0]); panels.push([op.at - op.w / 2, op.at + op.w / 2, arch(op), 1, op]); x0 = op.at + op.w / 2; }
  panels.push([x0, L, () => -sink, 0]);
  let hm = 0; for (let x = 0; x <= L; x += 0.5) hm = Math.max(hm, H(x));
  const NV = Math.max(2, Math.round((hm + sink) / s)), NW = Math.max(2, Math.round(t / Math.max(0.35, s)));
  for (const [xa, xb, foot, isOp, op] of panels) {
    if (xb - xa < 0.02 || (isOp && op.spring > top(op.at) - 0.1)) continue;     // an opening taller than the wall is a gap
    const nu = Math.max(isOp ? 8 : 1, Math.round((xb - xa) / s)), nv = isOp ? Math.max(2, Math.round(NV * 0.5)) : NV;
    const tops = [];
    for (const w of [1, -1]) {
      const G = [];
      for (let j = 0; j <= nv; j++) { const R = []; for (let i = 0; i <= nu; i++) {
        const x = xa + (xb - xa) * i / nu, T = Math.max(top(x) + w * tilt(x), foot(x) + 0.12), y = foot(x) + (T - foot(x)) * j / nv, P = pt(x, y, w, T);
        R.push(B.v(P[0], P[1], P[2], kind, P[3], x * w + q, y + q, dx * w, dz * w, 0));
      } G.push(R); }
      grid(B, G, w < 0); tops.push(G[nv]);
    }
    // the top, over from face to face
    const G = [];
    for (let k = 0; k <= NW; k++) { const R = []; let run = xa; for (let i = 0; i <= nu; i++) {
      if (i) run += Math.hypot((xb - xa) / nu, B.p[tops[0][i] * 3 + 1] - B.p[tops[0][i - 1] * 3 + 1]);
      const A = tops[0][i] * 3, C = tops[1][i] * 3, f = k / NW, w = 1 - 2 * f, x = xa + (xb - xa) * i / nu;
      const up = cap === 'mud' ? 0.2 * Math.sqrt(Math.max(0, 1 - w * w)) * Math.min(1, t) : (k > 0 && k < NW ? 0.14 * nC(x * 1.7 + q, f * 3 + q) : 0), edge = (x < 0.01 || x > L - 0.01) ? 0 : 1;
      R.push(B.v(B.p[A] + (B.p[C] - B.p[A]) * f, B.p[A + 1] + (B.p[C + 1] - B.p[A + 1]) * f + up * edge, B.p[A + 2] + (B.p[C + 2] - B.p[A + 2]) * f, cap === 'mud' ? 2 : kind, 0.15, run + q, f * t + q, dx, dz, 1));
    } G.push(R); }
    grid(B, G, false);
  }
  // the two ends
  for (const e of [0, L]) {
    const G = []; const T = top(e);
    for (let j = 0; j <= NV; j++) { const Ta = T + tilt(e), Tc = T - tilt(e), A = pt(e, -sink + (Ta + sink) * j / NV, 1, Ta), C = pt(e, -sink + (Tc + sink) * j / NV, -1, Tc), y = -sink + (T + sink) * j / NV, R = [];
      for (let k = 0; k <= NW; k++) { const f = k / NW, g = (k > 0 && k < NW && j < NV ? 0.09 * nC(f * 5 + q, y * 1.4 + e) * (end > 0.1 ? 1 : 0.2) : 0);
        R.push(B.v(A[0] + (C[0] - A[0]) * f + dx * g, A[1] + (C[1] - A[1]) * f, A[2] + (C[2] - A[2]) * f + dz * g, kind, end > 0.1 ? 0.35 : 0, f * t + q + 7, y + q, e ? -nx : nx, e ? -nz : nz, 0)); }
      G.push(R); }
    grid(B, G, e === 0);
  }
  // the reveals of the openings
  for (const op of ops) {
    if (op.spring > top(op.at) - 0.1) op.gap = Math.max(0.3, top(op.at));
    const path = [], f = op.gap ? () => op.gap : arch(op), xl = op.at - op.w / 2, xr = op.at + op.w / 2, M = 12, sp = op.gap || op.spring, st = Math.max(1, Math.round((sp + sink) / 0.6));
    for (let i = 0; i < st; i++) path.push([xl, -sink + (sp + sink) * i / st]);
    if (op.gap) path.push([xl, sp], null, [xr, sp]);
    else for (let i = 0; i <= M; i++) { const x = xl + op.w * (0.5 - 0.5 * Math.cos(Math.PI * i / M)); path.push([x, f(x)]); }
    for (let i = st - 1; i >= 0; i--) path.push([xr, -sink + (sp + sink) * i / st]);
    let G = [], l = 0, last = null;
    for (const c of path) {
      if (!c) { grid(B, G, true); G = []; last = null; continue; }
      const [x, y] = c; if (last) l += Math.hypot(x - last[0], y - last[1]); last = c;
      const T = top(x), A = pt(x, y, -1, T), C = pt(x, y, 1, T), R = [];
      for (let k = 0; k <= 2; k++) { const g = k / 2; R.push(B.v(A[0] + (C[0] - A[0]) * g, A[1], A[2] + (C[2] - A[2]) * g, op.kind ?? kind, 0.3, g * t, l, nx, nz, 0)); } G.push(R);
    }
    grid(B, G, true);
  }
  // putlog holes: small dark squares left by the builders' scaffold beams
  for (const [x, y, w, z = 0.13] of holes) {
    const T = top(x), P = [[-z, -z], [z, -z], [z, z], [-z, z]].map(([i, j]) => { const c = pt(x, y, w, T); return B.v(c[0] + dx * i * w + nx * w * 0.03, c[1] + j, c[2] + dz * i * w + nz * w * 0.03, kind, 2, 0, 0, dx * w, dz * w, 0); });
    B.q(...P);
  }
}

export function drum(B, x, z, r, h, o = {}) {
  const { kind = 3, s = 0.5, rag = 0.15, loss = 0.05, seed = 0, sink = 0.5, bat = 0, cap = 'rag', a0 = 0, a1 = Math.PI * 2 } = o, y0 = o.y ?? groundY(x, z), q = seed * 7.9 + 1.3;
  const N = Math.max(10, Math.round((a1 - a0) * r / s)), NV = Math.max(2, Math.round((h + sink) / s)), G = [];
  const T = (a) => h + rag * (0.9 * nA(Math.cos(a) * 1.6 + q, Math.sin(a) * 1.6) + 0.35 * nB(Math.cos(a) * 5 + q, Math.sin(a) * 5) - 0.3);
  for (let j = 0; j <= NV; j++) { const R = []; for (let i = 0; i <= N; i++) {
    const a = a0 + (a1 - a0) * i / N, ac = i === N && a1 - a0 > 6.28 ? a0 : a, y = -sink + (T(ac) + sink) * j / NV, c = Math.cos(a), n = Math.sin(a), u = a * r;
    const pc = nC(Math.floor(ac * r / 0.6) * 0.33 + q, Math.floor(y / 0.42) * 0.37 + q) > 0.3 ? 1 : 0;
    const rr = r - loss * pc - 0.05 * nA(c * 2 + q, n * 2 + y * 0.6) - bat * Math.max(0, y) - 0.08 * Math.pow(Math.max(0, y / h - 0.8) / 0.2, 2);
    R.push(B.v(x + c * rr, y0 + y, z + n * rr, kind, pc * Math.min(1, loss * 3), -u + q, y + q, n, -c, 0));
  } G.push(R); }
  grid(B, G, true);
  // the top: a slightly domed cap of mud (or broken core)
  const C = [], K = 4;
  for (let k = 0; k <= K; k++) { const R = [], f = 1 - k / K; for (let i = 0; i <= N; i++) { const V = G[NV][i] * 3, px = x + (B.p[V] - x) * f, pz = z + (B.p[V + 2] - z) * f, ym = y0 + h;
    R.push(B.v(px, B.p[V + 1] * f + ym * (1 - f) + (cap === 'mud' ? 0.12 : 0.05) * (1 - f * f) + 0.06 * nC(px * 1.5, pz * 1.5) * (k ? 1 : 0), pz, cap === 'mud' ? 2 : kind, 0.15, px, pz, 1, 0, 1)); } C.push(R); }
  grid(B, C, true);
}

// a barrel vault from a to b (its axis), inner width w, springing at y = spring over the ground, shell th thick
export function vault(B, a, b, o = {}) {
  const { w = 4, spring = 2, rise = w / 2, th = 0.45, kind = 2, inner = 3, seed = 0 } = o, y0 = o.y ?? groundY(...a), L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, nx = -dz, nz = dx, NU = Math.max(4, Math.round(L / 0.8)), NA = 20, q = seed * 5.1;
  const shell = (e, k, out) => { const G = []; let l = 0;
    for (let i = 0; i <= NA; i++) { const an = Math.PI * i / NA, ww = -Math.cos(an) * (w / 2 + e), hh = Math.sin(an) * (rise + e), R = []; if (i) l += Math.PI * (w / 2 + e) / NA;
      for (let j = 0; j <= NU; j++) { const x = L * j / NU, bump = out ? 0.07 * fbm2(nA, x * 0.7 + q, l * 0.7, 2) : 0;
        R.push(B.v(a[0] + dx * x + nx * ww * (1 + bump * 0.3), y0 + spring + hh + bump, a[1] + dz * x + nz * ww * (1 + bump * 0.3), k, 0.1, out ? x : l, out ? l : x, dx, dz, out && i > 6 && i < NA - 6 ? 1 : 0)); }
      G.push(R); } grid(B, G, out); return G; };
  const O = shell(th, kind, true), I = shell(0, inner, false);
  for (const j of [0, NU]) { const R0 = [], R1 = []; for (let i = 0; i <= NA; i++) { const V = O[i][j] * 3, W = I[i][j] * 3;
    R0.push(B.v(B.p[V], B.p[V + 1], B.p[V + 2], inner, 0.1, th, i * 0.35, nx, nz, 0)); R1.push(B.v(B.p[W], B.p[W + 1], B.p[W + 2], inner, 0.1, 0, i * 0.35, nx, nz, 0)); }
    grid(B, [R0, R1], j === 0); }
}

// fallen masonry gone to earth, stones showing: an oval heap turned by rot
export function heap(B, x, z, rx, rz, h, rot = 0, seed = 0, o = {}) {
  const NR = Math.max(5, Math.round(Math.max(rx, rz) / 0.55)), NA = Math.max(16, Math.round(Math.PI * (rx + rz) / 0.7)), G = [], c = Math.cos(rot), s = Math.sin(rot), q = seed * 9.1;
  for (let j = 0; j <= NR; j++) { const R = [], f = j / NR; for (let i = 0; i <= NA; i++) {
    const an = i / NA * Math.PI * 2, lob = 1 + 0.22 * nA(Math.cos(an) * 1.3 + q, Math.sin(an) * 1.3), lx = Math.cos(an) * rx * f * lob, lz = Math.sin(an) * rz * f * lob, X = x + lx * c + lz * s, Z = z - lx * s + lz * c;
    const g = o.y ?? groundY(X, Z), k = 1 - Math.pow(f, 2.3);
    const y = h * k * (1 + 0.22 * fbm2(nB, X * 0.3 + q, Z * 0.3, 2)) + 0.22 * k * fbm2(nC, X * 1.3, Z * 1.3 + q, 2) - (f === 1 ? 0.3 : 0);
    R.push(B.v(X, g + y, Z, 2, 0, an * (rx + rz) / 2, f * (Math.max(rx, rz) + h * f), -Math.sin(an), Math.cos(an), 0)); } G.push(R); }
  grid(B, G, false);
}

// a level floor over a quadrilateral of site points (counter-clockwise from above or not, it is laid face up)
export function slab(B, pts, y, kind = 5, thick = 0.25) {
  let ar = 0; for (let i = 0; i < pts.length; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % pts.length]; ar += x0 * z1 - x1 * z0; }
  const Q = ar > 0 ? [...pts].reverse() : pts, dx = Q[1][0] - Q[0][0], dz = Q[1][1] - Q[0][1], l = Math.hypot(dx, dz) || 1, tx = dx / l, tz = dz / l;
  const T = Q.map(([x, z]) => B.v(x, y, z, kind, 0, x * tx + z * tz, -x * tz + z * tx, tx, tz, 1));
  B.i.push(T[0], T[1], T[2]); for (let i = 3; i < T.length; i++) B.i.push(T[0], T[i - 1], T[i]);
  for (let i = 0; i < Q.length; i++) { const A = Q[i], C = Q[(i + 1) % Q.length], m = Math.hypot(C[0] - A[0], C[1] - A[1]) || 1, ex = (C[0] - A[0]) / m, ez = (C[1] - A[1]) / m;
    B.q(B.v(A[0], y - thick, A[1], kind === 5 ? 3 : kind, 0, 0, -thick, ex, ez, 0), B.v(C[0], y - thick, C[1], kind === 5 ? 3 : kind, 0, m, -thick, ex, ez, 0), B.v(C[0], y, C[1], kind === 5 ? 3 : kind, 0, m, 0, ex, ez, 0), B.v(A[0], y, A[1], kind === 5 ? 3 : kind, 0, 0, 0, ex, ez, 0)); }
}
export { smooth01 };
