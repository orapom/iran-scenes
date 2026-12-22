// The rooms: every hall, anteroom and tower room of rooms-plan.js with its brick floor, its walls with the real openings,
// a brick barrel vault carried on transverse arches, and for the wide halls a row of pillars and two vaults. Their light
// is their own and baked into the vertices: warm lamps along the springing of the vaults, daylight at the windows.
import { Geo, flatPoly } from './geo.js';
import { S, G0 } from './plan.js';
import { ROOMS, OPEN } from './rooms-plan.js';
import { frame, panel, reveal, setF, quadF, archTop } from './panel.js';

import { show } from './part.js';

export const meta = {
  id: 'falak-ol-aflak/rooms', name: { fa: 'تالارها و اتاق‌ها', en: 'Halls and rooms' }, kind: 'building', place: 'falak-ol-aflak', made: 'code',
  size: { w: 83, d: 69, h: 4 }, sources: ['NOTES.md#the-plan', 'NOTES.md#the-rooms'], budget: { tris: 140000 },
};
// a frame along a -> b (drawing points) whose normal looks toward the drawing point q
export function frameTo(a, b, q) {
  const [ax, az] = S(...a), [bx, bz] = S(...b), [qx, qz] = S(...q), F = frame(ax, az, bx, bz, 1);
  return (qx - ax) * F.n[0] + (qz - az) * F.n[1] > 0 ? F : frame(ax, az, bx, bz, -1);
}
// the hole of an opening in a wall that runs along the other axis from drawing coordinate u0
export const holeIn = (o, u0, extra = 0) => ({ c: (o.c - u0) / 7, w: o.w + extra * 2, y: G0 + o.f + (o.s || 0), h: o.h + extra, rise: o.rise, k: o.k });
export const onPlane = (dir, p, lo, hi) => OPEN.filter((o) => o.dir === dir && (Math.abs(o.a - p) < 1.2 || Math.abs(o.b - p) < 1.2) && o.c > lo && o.c < hi);

export function make() {
  const wall = new Geo(), floor = new Geo(), pane = new Geo(), paneOut = new Geo();   // brick; floor tiles; the window panes seen from inside and from the court
  const T = 4, base = [0.95, 0.9, 0.82];
  for (const [id, x0, y0, x1, y1, ax, f, o] of ROOMS) {
    const yF = G0 + f, L = ax === 'x' ? (x1 - x0) / 7 : (y1 - y0) / 7;
    // ---- the light: lamps on the springing every 3 m or so on both sides, and the windows
    const lamps = [], along = ax === 'x' ? [x0, x1] : [y0, y1], across = ax === 'x' ? [y0, y1] : [x0, x1], nl = Math.max(1, Math.round(L / 3.4));
    for (let i = 0; i < nl; i++) for (const sd of [0, 1]) { const a = along[0] + (along[1] - along[0]) * (i + 0.5) / nl, b = across[sd] + (sd ? -3 : 3); const p = ax === 'x' ? S(a, b) : S(b, a); lamps.push([p[0], yF + o.spring - 0.1, p[1], 1.0, 0.77, 0.52, 1.45]); }
    for (const op of OPEN) if (op.k === 'win') {
      const pl = op.dir === 'x' ? [op.a, op.b].find((p) => Math.abs(p - x0) < 1.2 || Math.abs(p - x1) < 1.2) : [op.a, op.b].find((p) => Math.abs(p - y0) < 1.2 || Math.abs(p - y1) < 1.2);
      if (pl == null || (op.dir === 'x' ? op.c < y0 || op.c > y1 : op.c < x0 || op.c > x1)) continue;
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, p = op.dir === 'x' ? S(pl + Math.sign(mx - pl) * 6, op.c) : S(op.c, pl + Math.sign(my - pl) * 6); lamps.push([p[0], yF + 1.6, p[1], 0.75, 0.82, 0.95, 1.1]);
    }
    const lit = (x, y, z, nx, ny, nz, k = 1) => {
      let r = 0.16, g = 0.125, b = 0.09;
      for (const l of lamps) { const dx = l[0] - x, dy = l[1] - y, dz = l[2] - z, d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2) + 0.05, nd = (nx * dx + ny * dy + nz * dz) / d, a = l[6] * (0.3 + 0.7 * Math.max(0, nd)) / (1 + d2 / 2.2); r += a * l[3]; g += a * l[4]; b += a * l[5]; }
      const ao = 0.62 + 0.38 * Math.min(1, (y - yF) / 0.7);
      return [r, g, b].map((v, i) => Math.min(1.5, v) * base[i] * (ny > 0.5 ? 1 : ao) * k);
    };
    // ---- the floor
    { const nu = Math.ceil((x1 - x0) / 7), nv = Math.ceil((y1 - y0) / 7); floor.grid(nu, nv, (u, v) => { const [x, z] = S(x0 + (x1 - x0) * u, y1 + (y0 - y1) * v); return { p: [x, yF, z], n: [0, 1, 0], uv: [(x0 + (x1 - x0) * u) / 7 / 2, (y0 + (y1 - y0) * v) / 7 / 2], c: lit(x, yF, z, 0, 1, 0, 0.9) }; }); }
    // ---- the four walls, up to the springing on the long sides, to the crown at the ends
    const mid = [(x0 + x1) / 2, (y0 + y1) / 2], top = yF + o.spring + o.rise + 0.05;
    const side = (a, b, dir, plane, lo, hi, high) => {
      const F = frameTo(a, b, mid), len = F.len, hs = onPlane(dir, plane, lo, hi).map((q) => holeIn(q, lo));
      panel(wall, F, 0, len, yF, high ? top : yF + o.spring + 0.02, hs, (u, y) => lit(F.o[0] + F.r[0] * u, y, F.o[1] + F.r[1] * u, F.n[0], 0, F.n[1]), T, 0, 0.9);
    };
    side([x0, y0], [x0, y1], 'x', x0, y0, y1, ax === 'x'); side([x1, y0], [x1, y1], 'x', x1, y0, y1, ax === 'x');
    side([x0, y0], [x1, y0], 'y', y0, x0, x1, ax === 'y'); side([x0, y1], [x1, y1], 'y', y1, x0, x1, ax === 'y');
    // ---- the vaults: one, or two on a line of pillars; transverse arches under them
    const vault = (c0, c1, ribs) => {
      const N = 14, nL = Math.max(1, Math.ceil(L / 1.0)), w = (c1 - c0) / 7;
      const at = (t, s, lower = 0) => { const a = Math.PI * (1 - t), cc = c0 + (c1 - c0) * (0.5 + 0.5 * Math.cos(a) * (1 - lower * 2 / w)), al = along[0] + (along[1] - along[0]) * s, [x, z] = ax === 'x' ? S(al, cc) : S(cc, al); return [x, yF + o.spring + Math.sin(a) * (o.rise - lower), z, a]; };
      const [ux, uz] = ax === 'x' ? [S(0, 1)[0] - S(0, 0)[0], S(0, 1)[1] - S(0, 0)[1]] : [S(1, 0)[0] - S(0, 0)[0], S(1, 0)[1] - S(0, 0)[1]], ul = Math.hypot(ux, uz);
      const nrm = (a) => { const cx = -Math.cos(a) * o.rise, sy = -Math.sin(a) * w / 2, l = Math.hypot(cx, sy) || 1; return [ux / ul * cx / l, sy / l, uz / ul * cx / l]; };
      const flip = ax === 'x' ? 0 : 1;
      const strip = (s0, s1, n, lower, k) => wall.grid(N, n, (u, v) => { const t = flip ? u : 1 - u, q = at(t, s0 + (s1 - s0) * v, lower), nn = nrm(q[3]); return { p: q.slice(0, 3), n: nn, uv: [t * w * 1.3 / T, (s0 + (s1 - s0) * v) * L / T], c: lit(q[0], q[1], q[2], ...nn, k) }; });
      strip(0, 1, nL, 0, 1);
      if (ribs) { const nR = Math.max(1, Math.round(L / 3)), wr = 0.5 / L; for (let i = 0; i <= nR; i++) { let s = i / nR; s = Math.min(1 - wr / 2, Math.max(wr / 2, s)); strip(s - wr / 2, s + wr / 2, 1, 0.13, 1.08);
        for (const e of [-1, 1]) wall.grid(N, 1, (u, v) => { const t = (e > 0) === !!flip ? 1 - u : u, q = at(t, s + e * wr / 2, v * 0.13 * 1), al = ax === 'x' ? [S(1, 0)[0] - S(0, 0)[0], S(1, 0)[1] - S(0, 0)[1]] : [S(0, 1)[0] - S(0, 0)[0], S(0, 1)[1] - S(0, 0)[1]], l = Math.hypot(...al), nn = [al[0] / l * e, 0, al[1] / l * e]; return { p: q.slice(0, 3), n: nn, uv: [t * w / T, v * 0.03], c: lit(q[0], q[1], q[2], ...nn, 0.85) }; }); } }
    };
    if (o.arc) {
      vault(across[0], o.arc.at - 1.5, true); vault(o.arc.at + 1.5, across[1], true);
      // the arcade: a wall 0.45 m thick with an arch from pillar to pillar
      const pts = [along[0], ...o.arc.posts, along[1]], pw = o.arc.w;
      const holes = pts.slice(0, -1).map((p, i) => { const a = p + (i ? pw / 2 : 1.4), b = pts[i + 1] - (i < pts.length - 2 ? pw / 2 : 1.4); return { c: ((a + b) / 2 - along[0]) / 7, w: (b - a) / 7, y: yF, h: o.spring + o.rise * 0.72, rise: Math.min(o.rise * 0.95, (b - a) / 14) }; });
      for (const sd of [-1, 1]) {
        const c = o.arc.at + sd * 2.2, a = ax === 'x' ? [along[0], c] : [c, along[0]], b = ax === 'x' ? [along[1], c] : [c, along[1]], F = frameTo(a, b, ax === 'x' ? [mid[0], c + sd * 20] : [c + sd * 20, mid[1]]);
        const col = (u, y) => lit(F.o[0] + F.r[0] * u, y, F.o[1] + F.r[1] * u, F.n[0], 0, F.n[1]);
        panel(wall, F, 0, L, yF, yF + o.spring + o.rise, holes, col, T, 0, 0.9);
        if (sd > 0) for (const h of holes) reveal(wall, F, h, 4.4 / 7, [0.62, 0.44, 0.27], T, 0, false);
      }
    } else vault(across[0], across[1], o.ribs);
  }
  // ---------------------------------------------------------------- the openings' insides
  for (const o of OPEN) {
    const a = o.dir === 'x' ? [o.a, 0] : [0, o.a], b = o.dir === 'x' ? [o.a, 700] : [700, o.a], F = frameTo(a, b, o.dir === 'x' ? [o.a - 50, 300] : [300, o.a - 50]), h = holeIn(o, 0), d = (o.b - o.a) / 7;
    if (o.k === 'win') {
      reveal(wall, F, h, d, [0.62, 0.5, 0.36], T, 0, true);
      // the pane with its timber lattice, in the middle of the reveal: bright from inside, seen from both sides
      const outA = [311, 387, 386, 586.5].includes(o.a);
      for (const sd of [1, -1]) {
        const glow = (sd > 0) === outA ? paneOut : pane, n = 8, w = h.w / 2, Fz = { ...F, n: F.n.map((v) => v * sd) }, off = sd > 0 ? -d * 0.5 + 0.01 : d * 0.5 + 0.01; setF(glow, Fz, off);
        const uv = (u, y) => [(u - h.c) / h.w + 0.5, (y - h.y) / h.h];
        for (let i = 0; i < n; i++) { const t0 = -Math.cos(i / n * Math.PI), t1 = -Math.cos((i + 1) / n * Math.PI), q = [[h.c + t0 * w, h.y, 0], [h.c + t1 * w, h.y, 0], [h.c + t1 * w, archTop(h, t1), 0], [h.c + t0 * w, archTop(h, t0), 0]]; quadF(glow, Fz, ...q, [0, 0, 1], q.map((p) => uv(p[0], p[1])), [1, 1, 1]); }
      }
    } else {
      reveal(wall, F, h, d, o.k === 'arch' ? [0.6, 0.43, 0.27] : [0.5, 0.37, 0.24], T, 0, false);
      const [p, q, r, s] = [[o.a - 0.4, o.c - o.w * 3.5], [o.b + 0.4, o.c - o.w * 3.5], [o.b + 0.4, o.c + o.w * 3.5], [o.a - 0.4, o.c + o.w * 3.5]].map(([m, n]) => (o.dir === 'x' ? S(m, n) : S(n, m)));
      flatPoly(floor, [p, q, r, s], G0 + o.f, { tile: 2, col: [0.5, 0.38, 0.26] });
    }
  }
  return { wall, floor, pane, paneOut };
}
// alone, for the part viewer
export function build() { return show(make()); }
