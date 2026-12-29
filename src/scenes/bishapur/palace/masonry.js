// The palace's masonry: turns a part's plan (rectangles of wall and of opening, plan.js) into walls of one geometry for
// both states: a grid of cells at every wall line, each cell wall, opening or outside; walls rise to top(x, z), openings
// (doors, niches, vaulted rooms) keep a sill and an arched head with the masonry over it where it still stands. Gives
// the wall mesh (rubble with UVs in metres, or plaster when complete) and the list of its faces, which stones.js
// clothes stone by stone when a visitor comes near.
import { Mesh, BufferGeometry, BufferAttribute } from 'three';
import { RUBBLE_TILE } from '../city-tex.js';
import { fbm, groundY } from '../site.js';
import { FLOORS, PF, toWorld } from './plan.js';
import { hallLight } from './west-plan.js';
import { skyAt, roomAt } from './shade.js';

export const meshOf = ({ P, N, U, C }, mat, name) => {
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('normal', new BufferAttribute(N, 3)); g.setAttribute('uv', new BufferAttribute(U, 2)); g.setAttribute('color', new BufferAttribute(C, 3));
  const m = new Mesh(g, mat); m.name = name || ''; m.castShadow = m.receiveShadow = true; return m;
};
// buffer(): quads and boxes gathered, mesh() makes one of them; numbers(): the same, their bare numbers (for a worker)
export const buffer = () => numbers();
export function numbers() {
  const P = [], N = [], U = [], C = [];
  const v = (p, n, u, c) => { P.push(p[0], p[1], p[2]); N.push(n[0], n[1], n[2]); U.push(u[0], u[1]); C.push(c[0], c[1], c[2]); };
  // a quad a b c d, turned to face n; uv from the axis the face runs along
  function quad(a, b, c, d, n, col, ns) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = d[0] - a[0], wy = d[1] - a[1], wz = d[2] - a[2];
    let cx = uy * wz - uz * wy, cy = uz * wx - ux * wz, cz = ux * wy - uy * wx;
    // (a triangle: two corners in one point; when that is a and b, the edge c-b against d-a gives the normal)
    if (Math.abs(cx) + Math.abs(cy) + Math.abs(cz) < 1e-7) { const ex = c[0] - b[0], ey = c[1] - b[1], ez = c[2] - b[2], ab = Math.abs(ux) + Math.abs(uy) + Math.abs(uz) < 1e-6, px = ab ? ex : ux, py = ab ? ey : uy, pz = ab ? ez : uz, qx = ab ? wx : ex, qy = ab ? wy : ey, qz = ab ? wz : ez; cx = py * qz - pz * qy; cy = pz * qx - px * qz; cz = px * qy - py * qx; }
    if (n[1] > 0.9 && !ns) { const l = Math.hypot(cx, cy, cz) || 1, s = cy < 0 ? -1 : 1; if (Math.abs(cy) / l < 0.985) { n = [cx * s / l, cy * s / l, cz * s / l]; } }   // a sloping top
    const flip = cx * n[0] + cy * n[1] + cz * n[2] < 0, ax = Math.abs(n[0]), ay = Math.abs(n[1]), az = Math.abs(n[2]);
    const uv = (p) => (ay > 0.72 ? [p[0] / RUBBLE_TILE, p[2] / RUBBLE_TILE] : ax > az ? [p[2] / RUBBLE_TILE, p[1] / RUBBLE_TILE] : [p[0] / RUBBLE_TILE, p[1] / RUBBLE_TILE]);
    const q = flip ? [a, d, c, a, c, b] : [a, b, c, a, c, d], k = flip ? [0, 3, 2, 0, 2, 1] : [0, 1, 2, 0, 2, 3];
    const seen = [];   // (four corners, six points: a corner's colour is worked out once)
    q.forEach((p, i) => v(p, ns ? ns[k[i]] : n, uv(p), typeof col === 'function' ? (seen[k[i]] ??= col(p, n)) : col));
  }
  const box = (x0, y0, z0, x1, y1, z1, col, skip = '') => {
    if (!skip.includes('t')) quad([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [0, 1, 0], col);
    if (!skip.includes('b')) quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], col);
    quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [0, 0, -1], col); quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], col);
    quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], col); quad([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], [1, 0, 0], col);
  };
  const arrays = () => ({ P: new Float32Array(P), N: new Float32Array(N), U: new Float32Array(U), C: new Float32Array(C) }), mesh = (mat, name) => meshOf(arrays(), mat, name);
  return { quad, box, mesh, arrays, get tris() { return P.length / 9; } };
}

// the arch's underside at distance t (-1..1) from its axis
export const archY = (a, t) => a.sp + a.rise * Math.sqrt(Math.max(0, 1 - t * t));

const uniq = (list) => { const s = [...list].sort((a, b) => a - b), o = []; for (const v of s) if (!o.length || v - o[o.length - 1] > 0.02) o.push(v); return o; };
const stops = (list, step) => { const u = uniq(list), o = []; for (let i = 0; i < u.length - 1; i++) { const n = Math.max(1, Math.ceil((u[i + 1] - u[i]) / step - 0.15)); for (let k = 0; k < n; k++) o.push(u[i] + (u[i + 1] - u[i]) * k / n); } o.push(u[u.length - 1]); return o; };

// ops: the part's plan; top(x, z); o: { step, base, complete, colour(p, n, dark), walls, plaster (buffers), faces }
export function lay(ops, top, o) {
  const step = o.step ?? 0.65, base = o.base ?? -0.6, B = o.walls, PL = o.plaster || B, faces = o.faces;
  const xs = stops(ops.flatMap((p) => [p.r[0], p.r[2]]), step), zs = stops(ops.flatMap((p) => [p.r[1], p.r[3]]), step), nx = xs.length - 1, nz = zs.length - 1;
  const cell = new Int16Array(nx * nz).fill(-1);
  ops.forEach((p, k) => { const [x0, z0, x1, z1] = p.r; for (let j = 0; j < nz; j++) { const z = (zs[j] + zs[j + 1]) / 2; if (z < z0 || z > z1) continue; for (let i = 0; i < nx; i++) { const x = (xs[i] + xs[i + 1]) / 2; if (x > x0 && x < x1) cell[j * nx + i] = k; } } });
  const H = new Float32Array((nx + 1) * (nz + 1)); for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) H[j * (nx + 1) + i] = top(xs[i], zs[j]);
  const h = (i, j) => H[j * (nx + 1) + i], op = (i, j) => (i < 0 || j < 0 || i >= nx || j >= nz || cell[j * nx + i] < 0 ? null : ops[cell[j * nx + i]]);
  const under = (p, x, z) => { const a = p.arch, [x0, z0, x1, z1] = p.r, c = a.u === 'x' ? (x0 + x1) / 2 : (z0 + z1) / 2, w = a.u === 'x' ? (x1 - x0) / 2 : (z1 - z0) / 2; return archY(a, Math.max(-1, Math.min(1, ((a.u === 'x' ? x : z) - c) / w))); };
  // does this opening's head stand over the cell? (kept in the ruin only where the wall over it still rises above it)
  const head = (p, i, j) => p && !p.s && p.arch && (o.complete || (p.arch.keep && Math.min(h(i, j), h(i + 1, j), h(i, j + 1), h(i + 1, j + 1)) > p.arch.sp + p.arch.rise + 0.18));
  const dark = (p) => (o.complete && p && !p.s && p.dark ? p.dark : 1);
  const col = (d, kind) => (p, n) => o.colour(p, n, d, kind);
  // a face between two plan points from lo to hi (functions of the end 0 or 1), subdivided up its height
  const face = (buf, ax, az, bx, bz, lo0, lo1, hi0, hi1, n, d, kind, lumpy) => {
    if (kind === 'back' && !o.complete) {   // the niches' coat: finer, for its stains
      for (let k = 0; k < 4; k++) { const a = k / 4, b = (k + 1) / 4, L = (p, q, t) => p + (q - p) * t; face(buf, L(ax, bx, a), L(az, bz, a), L(ax, bx, b), L(az, bz, b), L(lo0, lo1, a), L(lo0, lo1, b), L(hi0, hi1, a), L(hi0, hi1, b), n, d, 'coat', true); }
      return;
    }
    if (hi0 - lo0 < 0.02 && hi1 - lo1 < 0.02) return;
    const m = Math.max(1, Math.round(Math.max(hi0 - lo0, hi1 - lo1) / (kind === 'coat' ? 0.22 : o.row ?? 0.7))), c = col(d, kind);
    if (lumpy) {   // the back's old coat bellies out and is broken away in hollows (f003, f110): only ever forward, so no gap opens at its edges
      const c2 = col(d, 'back'), Y = (t, s) => { const l = lo0 + (lo1 - lo0) * t, h = hi0 + (hi1 - hi0) * t; return l + (h - l) * s; }, pt = (t, s) => { const x = ax + (bx - ax) * t, z = az + (bz - az) * t, y = Y(t, s), q = lump(x + z, y); return [x + n[0] * q, y, z + n[2] * q]; };
      const nn = (p) => { const u = n[0] ? p[2] + ax : p[0] + az, e = 0.05, gu = (lump(u + e, p[1]) - lump(u - e, p[1])) / (2 * e), gy = (lump(u, p[1] + e) - lump(u, p[1] - e)) / (2 * e), l = Math.hypot(1, gu, gy); return n[0] ? [n[0] / l, -gy / l, -gu / l] : [-gu / l, -gy / l, n[2] / l]; };
      for (let k = 0; k < m; k++) { const q = [pt(0, k / m), pt(1, k / m), pt(1, (k + 1) / m), pt(0, (k + 1) / m)]; buf.quad(...q, n, c2, q.map(nn)); }
      return;
    }
    for (let k = 0; k < m; k++) {
      const a = k / m, b = (k + 1) / m;
      buf.quad([ax, lo0 + (hi0 - lo0) * a, az], [bx, lo1 + (hi1 - lo1) * a, bz], [bx, lo1 + (hi1 - lo1) * b, bz], [ax, lo0 + (hi0 - lo0) * b, az], n, c);
    }
  };
  const rec = (n, c, u0, u1, lo0, lo1, hi0, hi1, kind, neat) => { if (faces && Math.max(hi0 - lo0, hi1 - lo1) > 0.12) faces.push({ n, c, u0, u1, lo0, lo1, hi0, hi1, kind, neat }); };
  // where a face's stones begin: at the floor, or lower where the ground outside falls away from the wall
  const foot = (n, a, b, lo) => { if (lo > 0 || o.complete || !faces) return Math.max(0, lo); const x = (a[0] + b[0]) / 2 + n[0] * 0.5, z = (a[1] + b[1]) / 2 + n[1] * 0.5; return FLOORS.some((f) => x > f[0] && x < f[2] && z > f[1] && z < f[3]) || groundY(...toWorld(x, z)) > PF - 0.15 ? 0 : base; };
  // a rounded roof (o.round): its own slope at every corner, so that a vault's back does not break into facets; at a step of the roof the face's
  const slope = (x, z) => { const e = 0.12, a = (top(x + e, z) - top(x - e, z)) / (2 * e), b = (top(x, z + e) - top(x, z - e)) / (2 * e), l = Math.hypot(a, 1, b); return [-a / l, 1 / l, -b / l]; }, roof = (x0, x1, z0, z1) => { const q = [slope(x0, z0), slope(x1, z0), slope(x1, z1), slope(x0, z1)]; return o.round && q.every((n) => n[1] > 0.3) ? q : undefined; };
  const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const p = op(i, j); if (!p) continue;
    const x0 = xs[i], x1 = xs[i + 1], z0 = zs[j], z1 = zs[j + 1];
    if (p.s) {
      B.quad([x0, h(i, j), z0], [x1, h(i + 1, j), z0], [x1, h(i + 1, j + 1), z1], [x0, h(i, j + 1), z1], [0, 1, 0], col(1, 'top'), roof(x0, x1, z0, z1));
      for (const [dx, dz] of SIDES) {
        const q = op(i + dx, j + dz); if (q && q.s) continue;
        const a = dx > 0 ? [x1, z0, h(i + 1, j)] : dx < 0 ? [x0, z0, h(i, j)] : dz > 0 ? [x0, z1, h(i, j + 1)] : [x0, z0, h(i, j)];
        const b = dx > 0 ? [x1, z1, h(i + 1, j + 1)] : dx < 0 ? [x0, z1, h(i, j + 1)] : dz > 0 ? [x1, z1, h(i + 1, j + 1)] : [x1, z0, h(i + 1, j)];
        const lo = q && q.sill !== undefined ? q.sill : base, hd = head(q, i + dx, j + dz);
        // (over a standing head the wall's face runs on behind it, unseen; its stones stop at the springing)
        const hs = hd ? q.arch.sp : 99;
        const back = q && q.niche && (q.arch.u === 'z' ? dx !== 0 : dz !== 0);
        // (the standing door's reveals keep their coat: f029, f003)
        const reveal = !o.complete && q && !q.niche && q.arch && q.arch.keep && (q.arch.u === 'z' ? dz !== 0 : dx !== 0);
        const jamb = !o.complete && q && q.niche && !back, coat = back || reveal || jamb || (p.pale && !o.complete);   // (the niches' sides are plastered too: f029, f003)
        face(coat ? PL : B, a[0], a[1], b[0], b[1], lo, lo, Math.max(lo, a[2]), Math.max(lo, b[2]), [dx, 0, dz], dark(q), back ? 'back' : reveal ? 'coat' : p.pale && !o.complete ? 'pale' : q && q.niche ? 'jamb' : 'wall');
        if (!coat || back) rec([dx, dz], dx ? a[0] : a[1], dx ? a[1] : a[0], dx ? b[1] : b[0], foot([dx, dz], a, b, lo), foot([dx, dz], a, b, lo), Math.min(hs, a[2]), Math.min(hs, b[2]), back ? 'back' : 'wall', p.neat);
      }
      continue;
    }
    if (p.sill !== undefined) {   // the sill and the wall under it
      B.quad([x0, p.sill, z0], [x1, p.sill, z0], [x1, p.sill, z1], [x0, p.sill, z1], [0, 1, 0], col(dark(p), 'sill'));
      for (const [dx, dz] of SIDES) {
        const q = op(i + dx, j + dz); if (q && (q.s || q.sill !== undefined)) continue;
        const a = dx > 0 ? [x1, z0] : dx < 0 ? [x0, z0] : dz > 0 ? [x0, z1] : [x0, z0], b = dx > 0 ? [x1, z1] : dx < 0 ? [x0, z1] : dz > 0 ? [x1, z1] : [x1, z0];
        face(B, a[0], a[1], b[0], b[1], base, base, p.sill, p.sill, [dx, 0, dz], dark(q), 'wall');
        rec([dx, dz], dx ? a[0] : a[1], dx ? a[1] : a[0], dx ? b[1] : b[0], 0, 0, p.sill, p.sill, 'wall');
      }
    }
    if (!head(p, i, j)) continue;
    // the masonry over the opening: its lid, the arch's underside, and its faces where it ends
    const wide = p.arch.u === 'x' ? x1 - x0 : z1 - z0, K = Math.max(1, Math.min(o.round ? 12 : 6, Math.ceil(wide / (o.round ? (p.r[2] - p.r[0] > 6 ? 0.25 : 0.05) : p.niche ? 0.14 : p.r[2] - p.r[0] > 6 || p.r[3] - p.r[1] > 6 ? 0.4 : 0.22)))), dk = dark(p);
    B.quad([x0, h(i, j), z0], [x1, h(i + 1, j), z0], [x1, h(i + 1, j + 1), z1], [x0, h(i, j + 1), z1], [0, 1, 0], col(1, 'top'), roof(x0, x1, z0, z1));
    // (an opening's head is cut on equal angles, across all the cells it spans, so it reads round)
    const ux = p.arch.u === 'x', oc = ux ? (p.r[0] + p.r[2]) / 2 : (p.r[1] + p.r[3]) / 2, ow = ux ? (p.r[2] - p.r[0]) / 2 : (p.r[3] - p.r[1]) / 2, e0 = ux ? x0 : z0, ang = (u) => Math.acos(Math.max(-1, Math.min(1, (oc - u) / ow))), g0 = ang(e0), g1 = ang(e0 + wide), full = wide > 2 * ow - 0.02, KK = full ? Math.max(K, o.complete ? 24 : 10) : Math.max(K, Math.ceil((g1 - g0) / (Math.PI / (o.complete ? 26 : 14)))), cut = (k) => (k === 0 ? 0 : k === KK ? 1 : (oc - ow * Math.cos(g0 + (g1 - g0) * k / KK) - e0) / wide);
    for (let k = 0; k < KK; k++) {
      const s = cut(k), t = cut(k + 1);
      const X = p.arch.u === 'x', ua = X ? x0 + (x1 - x0) * s : z0 + (z1 - z0) * s, ub = X ? x0 + (x1 - x0) * t : z0 + (z1 - z0) * t;
      const ya = X ? under(p, ua, 0) : under(p, 0, ua), yb = X ? under(p, ub, 0) : under(p, 0, ub);
      const nn = [X ? yb - ya : 0, -(ub - ua), X ? 0 : yb - ya], l = Math.hypot(...nn); nn[0] /= l; nn[1] /= l; nn[2] /= l;
      const uc = X ? (p.r[0] + p.r[2]) / 2 : (p.r[1] + p.r[3]) / 2, wn = X ? (p.r[2] - p.r[0]) / 2 : (p.r[3] - p.r[1]) / 2;
      const smooth = (u) => { const q = Math.max(-0.995, Math.min(0.995, (u - uc) / wn)), gx = -q / Math.sqrt(1 - q * q) * p.arch.rise / wn, m = Math.hypot(gx, 1); return X ? [gx / m, -1 / m, 0] : [0, -1 / m, gx / m]; };
      const na = smooth(ua), nb = smooth(ub);
      const SB = !o.complete && p.arch.keep ? PL : B;
      if (X) SB.quad([ua, ya, z0], [ub, yb, z0], [ub, yb, z1], [ua, ya, z1], nn, col(dk * 0.9, 'soffit'), [na, nb, nb, na]);
      else SB.quad([x0, ya, ua], [x0, yb, ub], [x1, yb, ub], [x1, ya, ua], nn, col(dk * 0.9, 'soffit'), [na, nb, nb, na]);
      for (const sg of [-1, 1]) {
        const [di, dj] = X ? [0, sg] : [sg, 0], q = op(i + di, j + dj);
        if (q && (q.s || (q === p && head(q, i + di, j + dj)))) continue;
        const e = X ? (sg > 0 ? z1 : z0) : (sg > 0 ? x1 : x0), ho = (u) => { const f = X ? (u - x0) / (x1 - x0) : (u - z0) / (z1 - z0); const a = X ? h(i, sg > 0 ? j + 1 : j) : h(sg > 0 ? i + 1 : i, j), b = X ? h(i + 1, sg > 0 ? j + 1 : j) : h(sg > 0 ? i + 1 : i, j + 1); return a + (b - a) * f; };
        const d2 = !q && p.over && o.complete ? 0.45 : dark(q);   // (a passage's vault seen through the hall's higher door)
        if (X) face(B, ua, e, ub, e, ya, yb, ho(ua), ho(ub), [0, 0, sg], d2, 'wall'); else face(B, e, ua, e, ub, ya, yb, ho(ua), ho(ub), [sg, 0, 0], d2, 'wall');
        rec(X ? [0, sg] : [sg, 0], e, ua, ub, ya, yb, ho(ua), ho(ub), 'head');
      }
    }
    // the ends across the opening's axis where the head breaks off or stops in the open
    for (const sg of [-1, 1]) {
      const X = p.arch.u === 'x', q = op(X ? i + sg : i, X ? j : j + sg), qi = X ? i + sg : i, qj = X ? j : j + sg;
      if (q && (q.s || head(q, qi, qj))) continue;
      const dq = !q && p.over && o.complete ? 0.45 : dark(q);
      if (X) { const e = sg > 0 ? x1 : x0, y = under(p, e, 0); face(B, e, z0, e, z1, y, y, h(sg > 0 ? i + 1 : i, j), h(sg > 0 ? i + 1 : i, j + 1), [sg, 0, 0], dq, 'wall'); }
      else { const e = sg > 0 ? z1 : z0, y = under(p, 0, e); face(B, x0, e, x1, e, y, y, h(i, sg > 0 ? j + 1 : j), h(i + 1, sg > 0 ? j + 1 : j), [0, 0, sg], dq, 'wall'); }
    }
  }
  // the wall tops for stones.js: a list of cells with their corner heights
  if (o.tops) for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const p = op(i, j); if (p && (p.s || head(p, i, j))) o.tops.push([xs[i], zs[j], xs[i + 1], zs[j + 1], h(i, j), h(i + 1, j), h(i + 1, j + 1), h(i, j + 1)]); }
}

// the wall core's colours today: warm buff rubble (f110, b014), greyer where rain runs from the top, browner at the
// foot, dusty earth on the tops; when complete an even cream gypsum plaster, the roofs earth and straw
// (coatEdge: the height over the floor where a niche's coat ends and bare rubble begins)
export const coatEdge = (x, z) => 2.3 + (fbm(x * 1.3 + 4, z * 1.3, 2) - 0.5) * 3;
const lump = (u, y) => 0.015 + 0.17 * Math.max(0, fbm(u * 1.9 + 3, y * 1.5, 3) - 0.34);
export function ruinColour(p, n, dark, kind) {
  const f = fbm(p[0] * 0.5 + p[2] * 0.37, p[1] * 0.6 + p[2] * 0.21, 3), g = fbm(p[0] * 2.3 + 9, p[2] * 2.3 + p[1] * 1.7, 2);
  let c = 0.86 + f * 0.3 + (g - 0.5) * 0.2; if (Math.abs(n[1]) < 0.5) c *= skyAt(p[0], p[1], p[2], n[0], n[2]); const foot = Math.max(0, 1 - p[1] / 0.7) * 0.16;
  if (kind === 'top') { const e = Math.max(0, Math.min(1, (f - 0.42) * 4)); return [c * (0.86 - e * 0.2), c * (0.82 - e * 0.17), c * (0.75 - e * 0.22)]; }
  // old gypsum coat: pale, stained in runs from the head; where it has fallen off, the rubble's darker mortar (f029, f003, f190)
  if (kind === 'pale') { const w = Math.max(0, Math.min(1, (fbm(p[0] * 1.7 + p[2] * 1.7, p[1] * 1.1, 3) - 0.42) * 3)), k = c * (0.6 + 0.34 * g) * (1 - 0.3 * w); return [k, k * (0.945 - 0.03 * w), k * (0.86 - 0.05 * w)]; }
  if (kind === 'jamb') { const k = c * (0.46 + g * 0.28); return [k, k * 0.9, k * 0.79]; }
  if (kind === 'back' || kind === 'coat') {
    const run = Math.max(0, Math.min(1, (fbm((p[0] + p[2]) * 4.1, p[1] * 0.9, 3) - 0.45) * 1.6 + 0.5)), ah = kind === 'back' ? 1 - 0.38 * Math.max(0, Math.min(1, (p[1] - 2.2) / 1.1)) : 1, k = (0.58 + run * 0.2) * (0.78 + g * 0.44) * (1 - foot * 0.9) * ah * (kind === 'back' ? 0.56 : 1) * Math.min(1, c * 1.05), edge = kind === 'back' ? coatEdge(p[0], p[2]) : 9;
    const off = Math.max(0, Math.min(1, Math.max((p[1] - edge) * 3.5, kind === 'coat' ? (0.25 + (fbm((p[0] + p[2]) * 1.1, 2.2, 2) - 0.4) * 2.4 - p[1]) * 4 : -1) + 0.5)), m = k * (1 - 0.3 * off); return [m, m * (0.9 - 0.02 * off), m * (0.785 - 0.03 * off)];
  }
  if (kind === 'soffit') c *= 0.5; if (kind === 'sill') c *= 1.8;   // (no stones lie on the sills: not the dark of the heaps' gaps)
  c *= 1 - foot; return [c, c * 0.955, c * 0.885];
}
export function wholeColour(p, n, dark, kind) {
  const f = fbm(p[0] * 0.31 + p[2] * 0.23, p[1] * 0.4 + p[2] * 0.17, 3), ao = 1 - Math.max(0, 1 - p[1] / 0.9) * 0.14;
  const c = (0.93 + (f - 0.5) * 0.12) * hallLight(p[0], p[1], p[2], n) * dark * ao * (kind === 'back' ? 0.85 : 1) * (dark < 1 && Math.abs(n[1]) < 0.5 ? 0.62 + 0.72 * roomAt(p[0], p[2], n[0], n[2]) : 1);
  if (kind === 'soffit' && dark > 0.65) return [c * 0.56, c * 0.52, c * 0.46];   // (a small arch in an open wall: its underside lies in the wall's own shade, which the sun's map does not reach here)
  return kind === 'top' ? [c * 0.74, c * 0.63, c * 0.48] : dark < 1 ? [c * 1.16, c * 1.08, c * 0.95] : [c, c * 0.97, c * 0.915];
}
