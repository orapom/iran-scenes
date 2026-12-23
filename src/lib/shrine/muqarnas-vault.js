// Muqarnas as one closed surface: the hood of an iwan (or any half-dome over a rectangular plan) laid out as a net of ribs, tier over tier,
// every tier half a cell to the side of the one below, as in the portal of the Shah Mosque in Isfahan and the iwans of Qom (SOURCES.md:
// muq-shah-below, muq-shah-dd64, tile-shah-entrance, muq-qom-gold). From each foot two ribs rise, steep at first, and bend over to
// meet their neighbours in a point; between them lies the niche, shallow at its foot and deepest under its own arch, whose rim stands forward
// and throws its shadow. Every rib is shared by the cells on both sides of it, so the tiers close by construction: there is no gap to see
// through and nothing overlaps. The first tier stands on the wall as a row of arches; the last ends in a scalloped edge round a small half-dome.
//
// Frame as in muqarnas.js: the opening's arch in the plane z = 0, the iwan running back into -z, x across, y up; the surface ends exactly on
// archAt(W / 2, zs, zt, y), so a front wall with that opening closes it.
//   const V = muqarnasVault({ W: 5, D: 2.8, zs: 3.4, zt: 6.6, start: 2.6, cells: 9, tiers: 7 });
//     V.hood, V.crown: geometries (uv: 0..1 over each cell, in one of 2 x 2 painted variants; over the crown's round), `color` = occlusion; V.cell: [w, h] m
//     cells: across the whole U; tiers: rows of nodes; depth: how deep a niche is (share of its width); crown: the half-dome's share of the width;
//     facets: true cuts each niche in few flat planes (gilded sheet, mirror glass)
//     light: true: a third of the triangles, for hoods seen from more than about 8 m
//   muqarnasNet({ lines, ys, cells, depth })                 the same net over plan lines: a straight or bent cornice, a balcony's ring
//   muqSheets(V, { cells: [...palettes], rib, k })          the painted tile for it: { cells, crown } as tilePainters
import { BufferGeometry, Float32BufferAttribute, Mesh, Group, DoubleSide, Shape, Path, ShapeGeometry } from 'three';
import { shrineShared } from './context.js';
import { archAt, archPts } from './arch.js';
import { tilePainter, tileMaterial } from './tiles.js';
import { haftRang, toranj, frame, PAL } from './haft-rang.js';
import { star5, lotus } from './tile-motifs.js';

export const meta = {
  id: 'shared/muqarnas-vault', name: { fa: 'مقرنس کاشی‌کاری ایوان', en: 'Tiled muqarnas vault of an iwan' },
  kind: 'building-part', place: 'shared', made: 'code',
  size: { w: 6.6, d: 2.8, h: 7.2 },
  sources: ['src/lib/shrine/SOURCES.md'],
  budget: { tris: 40000, textures: 3 },
};

// the rib: x 0 at the foot .. 1 where it meets its neighbour, height 0..1
const ribCurve = (x) => 0.7 * Math.sqrt(Math.max(0, 1 - (1 - x) * (1 - x))) + 0.3 * x;

// the niches between the ribs, tier over tier, on any surface: at(u, y) a point of it, u 0..1 along the plan; out(u, y) the way into the wall;
// Y the heights of the rows of feet; n cells in a row; width(k) how wide a cell is there
const adder = (P, C, U) => (a, b, c) => { const e = (p, q) => Math.abs(p.p[0] - q.p[0]) + Math.abs(p.p[1] - q.p[1]) + Math.abs(p.p[2] - q.p[2]) < 1e-5; if (e(a, b) || e(b, c) || e(a, c)) return; for (const v of [a, b, c]) { P.push(...v.p); C.push(v.c, v.c, v.c); U.push(...v.t); } };
function niches(o) {
  const { at, out, Y, n, deep } = o, K = Y.length - 1, fc = !!o.facets, ribAt = fc ? (x) => 0.2 * ribCurve(x) + 0.8 * x : ribCurve, xs = fc ? [0, 0.5, 1] : o.light ? [0, 0.08, 0.25, 0.5, 0.75, 0.92, 1] : [0, 0.045, 0.13, 0.25, 0.375, 0.5, 0.625, 0.75, 0.87, 0.955, 1], half2 = [...xs.slice(1).reverse().map((x) => -x), ...xs];
  // rows of a niche: [share of the height between its lower and upper edge, depth]
  const rows = fc ? [[0, 0], [0.34, 0.5], [0.74, 1], [1, 0]] : o.light ? [[0, 0], [0.045, 0], [0.18, 0.5], [0.45, 0.85], [0.82, 1], [0.95, 0.9], [0.976, 0], [1, 0]] : [[0, 0], [0.045, 0], [0.1, 0.3], [0.2, 0.52], [0.34, 0.72], [0.5, 0.88], [0.66, 0.97], [0.8, 0.94], [0.9, 0.68], [0.95, 0.42], [0.968, 0.3], [0.976, 0], [1, 0]], P = [], C = [], U = [], tri = adder(P, C, U);
  for (let k = -1; k < K; k++) {
    const odd = ((k % 2) + 2) % 2, dp = deep * o.width(Math.max(0, k)), plain = k === K - 1, y0 = k < 0 ? Y[0] : Y[k], y1 = Y[k + 1], y2 = plain ? Y[K] : Y[k + 2], H0 = k < 0 ? Y[0] - (Y[1] - Y[0]) : Y[k], H2 = plain ? Y[K] + (Y[K] - Y[K - 1]) : Y[k + 2];
    for (let i = 0; i < n + (odd ? 0 : 1); i++) {
      const uc = (i + odd * 0.5) / n, X = half2.filter((x) => uc + x * 0.5 / n > -1e-6 && uc + x * 0.5 / n < 1 + 1e-6), G = [], vr = (i * 7 + (k + 2) * 5) % 4;
      for (const x of X) {
        const ax = Math.abs(x), u = uc + x * 0.5 / n, b = k < 0 ? y0 : y0 + (y1 - y0) * ribAt(ax), t = plain ? y2 : y1 + (y2 - y1) * ribAt(1 - ax), gap = Math.max(0, t - b), full = Math.max(1e-6, y2 - y0), open = Math.min(1, Math.pow(gap / full, 0.55) * 1.02), nn = out(u, (b + t) / 2);
        G.push(rows.map(([s, d]) => { const y = b + gap * s, p = at(u, y), room = o.front || nn[1] <= 1e-3 ? 9 : Math.max(0, (Y[K] - 0.015 - y) / nn[1]), e = plain ? 0 : Math.min(room, d * open * dp * (1 - 0.35 * ax * ax)); return { p: [p[0] + nn[0] * e, p[1] + nn[1] * e, o.front ? Math.min(0, p[2] + nn[2] * e) : p[2] + nn[2] * e], c: plain ? 0.9 : 1 - 0.74 * Math.pow(d, 1.4) * open * (s > 0.5 ? 1 : 0.55 + s * 0.9), t: [(x * 0.5 + 0.5 + (vr % 2)) / 2, ((y - H0) / (H2 - H0) + (vr >> 1)) / 2] }; }));
      }
      for (let a = 0; a < G.length - 1; a++) for (let r = 0; r < rows.length - 1; r++) { const p = G[a][r], q = G[a + 1][r], s = G[a + 1][r + 1], t = G[a][r + 1]; if ((a + r) % 2 && fc) { tri(p, q, t); tri(q, s, t); } else { tri(p, q, s); tri(p, s, t); } }
    }
  }
  const last = ((K - 1) % 2 + 2) % 2, us = [...new Set(Array.from({ length: n + 1 }, (_, i) => half2.map((x) => Math.round((i + last * 0.5 + x * 0.5) / n * 1e6) / 1e6)).flat())].filter((u) => u >= 0 && u <= 1).sort((a, b) => a - b);
  return { P, C, U, us, fc };
}
// normals: flat for sheet and glass; else smooth across each niche but broken at its rim (faces that turn more than 40 degrees keep their own)
function solid(p, c, t, fc) { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('color', new Float32BufferAttribute(c, 3)); g.setAttribute('uv', new Float32BufferAttribute(t, 2)); if (fc) sheets(g); else creased(g, 0.76); return g; }
// the same net over any plan lines, as scallops.js and cups.js take them (`net: true` there): lines[k](t) => [x, z] at height ys[k]; the higher line stands forward
export function muqarnasNet(o) {
  const { lines, ys } = o, n = o.cells ?? o.counts[0], N = lines.length - 1, seg = (y) => { let k = 0; while (k < N - 1 && y > ys[k + 1]) k++; return [k, Math.min(1, Math.max(0, (y - ys[k]) / (ys[k + 1] - ys[k])))]; };
  const at = (u, y) => { const [k, t] = seg(y), a = lines[k](u), b = lines[k + 1](u); return [a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t]; };
  const out = (u, y) => { const h = 0.004, p = at(Math.max(0, u - h), y), q = at(Math.min(1, u + h), y), a = lines[0](u), b = lines[N](u), t = [q[0] - p[0], 0, q[2] - p[2]], r = [b[0] - a[0], ys[N] - ys[0], b[1] - a[1]], c = [t[1] * r[2] - t[2] * r[1], t[2] * r[0] - t[0] * r[2], t[0] * r[1] - t[1] * r[0]], l = Math.hypot(...c) || 1, g = c[0] * r[0] + c[2] * r[2] - c[1] * 0.5 * Math.hypot(r[0], r[2]) > 0 ? -1 : 1; return c.map((v) => v / l * g); };
  const width = (k) => { let L = 0, p = at(0, ys[k]); for (let i = 1; i <= 24; i++) { const q = at(i / 24, ys[k]); L += Math.hypot(q[0] - p[0], q[2] - p[2]); p = q; } return L / n; };
  const { P, C, U, fc } = niches({ at, out, Y: ys, n, deep: o.depth ?? 0.42, width, facets: o.facets, light: o.light }); return solid(P, C, U, fc);
}

export function muqarnasVault(o) {
  const hw = o.W / 2, D = o.D, { zs, zt } = o, st = o.start ?? zs, n = o.cells ?? 9, K = o.tiers ?? 7, cr = o.crown ?? 0.27, deep = o.depth ?? 0.3, half = (y) => archAt(hw, zs, zt, y);
  // where the crown begins: the arch has narrowed to cr of its width
  let lo = Math.max(st, zs), hi = zt; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (half(m) > hw * cr) lo = m; else hi = m; } const yT = lo, rc = hw * cr;
  const depthAt = (y) => { if (y >= yT) return half(y) * 1.05; const t = (y - st) / (yT - st); return rc * 1.05 + (D - rc * 1.05) * Math.pow(Math.max(0, 1 - Math.pow(t, 1.7)), 0.8); };
  // the plan at height y: a rounded U that turns from the room's rectangle into a half circle; points spaced evenly along it
  const PLAN = new Map(), plan = (y) => {
    const key = Math.round(y * 5e4); let P = PLAN.get(key); if (P) return P;
    const a = Math.max(1e-4, half(y)), d = Math.max(1e-4, depthAt(y)), t = Math.min(1, Math.max(0, (y - st) / (yT - st))), e = 2 / (2 + (o.square ?? 60) * Math.pow(1 - t, 5) + 5 * (1 - t) * (1 - t)), N = 160, pts = [], len = [0];
    for (let i = 0; i <= N; i++) { const b = Math.PI * i / N, c = Math.cos(b), s = Math.sin(b); pts.push([-Math.sign(c) * a * Math.pow(Math.abs(c), e), -d * Math.pow(Math.abs(s), e)]); if (i) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); }
    pts[0][1] = pts[N][1] = 0; if (t < 1e-6) { pts.length = 0; pts.push([-a, 0], [-a, -d], [a, -d], [a, 0]); len.length = 1; for (let i = 1; i < 4; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); }   // on the wall itself: its true corners
    P = { pts, len, L: len[len.length - 1] }; PLAN.set(key, P); return P;
  };
  const at = (u, y) => { const P = plan(y), s = Math.min(1, Math.max(0, u)) * P.L; let a = 0, b = P.len.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (P.len[m] <= s) a = m; else b = m; } const t = (s - P.len[a]) / (P.len[b] - P.len[a] || 1); return [P.pts[a][0] + (P.pts[b][0] - P.pts[a][0]) * t, y, P.pts[a][1] + (P.pts[b][1] - P.pts[a][1]) * t]; };
  // away from the room, square to the surface
  const out = (u, y) => { const h = 0.02, p = at(Math.max(0, u - h), y), q = at(Math.min(1, u + h), y), y0 = Math.max(st, y - 0.03), y1 = Math.min(zt - 1e-3, y + 0.03), r = at(u, y0), s = at(u, y1), a = [q[0] - p[0], 0, q[2] - p[2]], b = [s[0] - r[0], s[1] - r[1], s[2] - r[2]]; const c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(...c) || 1; const f = u < 0.012 || u > 0.988 ? 0 : 1; const k = c.map((v) => v / l); if (!f) { k[2] = 0; } const g = k[0] * (at(0.5, y)[0] - at(u, y)[0]) + k[2] * (-0.2 - at(u, y)[2]) - k[1] * 0.5 > 0 ? -1 : 1; return k.map((v) => v * g); };
  // tiers as high as their cells are wide, so that they shrink together toward the crown
  const steps = (q) => { const Y = [st]; for (let k = 0; k < K; k++) Y.push(Y[k] + q * plan(Math.min(Y[k], yT)).L / n); return Y; };
  let q0 = 0.05, q1 = 4; for (let i = 0; i < 40; i++) { const m = (q0 + q1) / 2; if (steps(m)[K] < yT) q0 = m; else q1 = m; } const Y = steps(q0); Y[K] = yT; const wide = plan(st).L / n;

  const { P, C, U, us, fc } = niches({ at, out, Y, n, deep, width: (k) => plan(Y[k]).L / n, facets: o.facets, light: o.light, front: true }), CP = [], CU = [], CC = [];
  // the crown: the same surface carried on to the arch's point, from the very points of the edge under it
  { const m = us.length - 1, R = fc ? 4 : 9, G = []; for (let j = 0; j <= R; j++) { const y = yT + (zt - yT) * Math.sin(j / R * Math.PI / 2), r = []; for (let i = 0; i <= m; i++) { const p = at(us[i], y), e = 1 - (y - yT) / (zt - yT), l = Math.hypot(p[0], p[2]) || 1; r.push({ p, c: 0.72 + 0.2 * e, t: [0.5 + p[0] / l * Math.sqrt(e) * 0.5, 0.5 - p[2] / l * Math.sqrt(e) * 0.5] }); } G.push(r); }
    const t3 = adder(CP, CC, CU); for (let j = 0; j < R; j++) for (let i = 0; i < m; i++) { t3(G[j][i], G[j][i + 1], G[j + 1][i + 1]); t3(G[j][i], G[j + 1][i + 1], G[j + 1][i]); } }
  return { hood: solid(P, C, U, fc), crown: solid(CP, CC, CU, fc), cell: [wide, wide * q0 * 2], n, yT, rc };
}
// plane sheets: every piece its own tone, its normals bent a little toward its neighbours', so that a reflection runs across it instead of filling it
function sheets(g) { creased(g, -1); const s = g.attributes.normal.array.slice(); g.computeVertexNormals(); const f = g.attributes.normal.array, c = g.attributes.color.array; for (let i = 0; i < f.length; i += 3) { const t = Math.sin(((i / 9) | 0) * 127.1) * 43758.55, k = 0.8 + 0.3 * (t - Math.floor(t)); const v = [0, 1, 2].map((j) => f[i + j] * 0.9 + s[i + j] * 0.1), l = Math.hypot(...v) || 1; for (let j = 0; j < 3; j++) { f[i + j] = v[j] / l; c[i + j] = Math.min(1, c[i + j] * k); } } }
function creased(g, cos) {
  const p = g.attributes.position, m = p.count / 3, F = new Float32Array(m * 3), A = new Float32Array(m), at = new Map(), key = (i) => `${Math.round(p.getX(i) * 2e3)},${Math.round(p.getY(i) * 2e3)},${Math.round(p.getZ(i) * 2e3)}`, K = [];
  for (let f = 0; f < m; f++) { const a = f * 3, ux = p.getX(a + 1) - p.getX(a), uy = p.getY(a + 1) - p.getY(a), uz = p.getZ(a + 1) - p.getZ(a), vx = p.getX(a + 2) - p.getX(a), vy = p.getY(a + 2) - p.getY(a), vz = p.getZ(a + 2) - p.getZ(a), x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z); A[f] = l; F.set(l > 1e-12 ? [x / l, y / l, z / l] : [0, 0, 0], f * 3); for (let j = 0; j < 3; j++) { const k = K[a + j] = key(a + j); let L = at.get(k); if (!L) at.set(k, L = []); L.push(f); } }
  const N = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const f = (i / 3 | 0) * 3; let x = 0, y = 0, z = 0; for (const o of at.get(K[i])) if (F[f] * F[o * 3] + F[f + 1] * F[o * 3 + 1] + F[f + 2] * F[o * 3 + 2] > cos) { x += F[o * 3] * A[o]; y += F[o * 3 + 1] * A[o]; z += F[o * 3 + 2] * A[o]; } const l = Math.hypot(x, y, z) || 1; N.set([x / l, y / l, z / l], i * 3); }
  g.setAttribute('normal', new Float32BufferAttribute(N, 3));
}
// the cell's outline in its painted sheet (0..1 both ways), drawn in by `k`
export function cellPts(k = 0, n = 14) { const L = []; for (let i = -n; i <= n; i++) { const x = i / n; L.push([x, 0.5 * ribCurve(Math.abs(x))]); } for (let i = n; i >= -n; i--) { const x = i / n; L.push([x, 0.5 + 0.5 * ribCurve(1 - Math.abs(x))]); } return L.map(([x, y]) => [0.5 + x * 0.5 * (1 - k), 0.53 + (y - 0.53) * (1 - k)]); }

export function muqSheets(V, o = {}) {
  const k = o.k ?? 1, [w, h] = V.cell, px = Math.round(1024 * k), P = tilePainter({ W: px, H: px, w: 2 * w, h: 2 * h, seed: 5 }), pals = o.cells ?? ['cobalt', 'navy', 'cobalt', 'turquoise'], rib = o.rib ?? '#2f9aa4';
  P.fill(P.rect(0, 0, 2 * w, 2 * h), rib);
  pals.forEach((pal, i) => {
    const x0 = (i % 2) * w, y0 = (i >> 1) * h, r = P.rect(x0, y0, x0 + w, y0 + h), L = (q) => cellPts(q).map(([x, y]) => [x0 + x * w, y0 + y * h]), c = typeof pal === 'string' ? PAL[pal] : pal;
    P.fill(r, '#15141c', L(0.075)); P.fill(r, '#e9e2cc', L(0.09)); P.fill(r, '#15141c', L(0.125)); haftRang(P, r, { pal, sym: 'x', pts: L(0.14), pitch: w * 0.46, seed: 11 + i * 3, big: 1.25 });
    // the kite at the foot, between the two ribs
    const K = [[0.5, 0.1], [0.62, 0.36], [0.5, 0.5], [0.38, 0.36]].map(([x, y]) => [x0 + x * w, y0 + y * h]), k2 = PAL[c.ground === PAL.turquoise.ground ? 'cobalt' : 'turquoise']; P.fill(r, k2.ground, K); P.outline(K, '#15141c', w * 0.02); P.outline(K, '#e9e2cc', w * 0.01);
    P.g.save(); P.g.setTransform(px / (2 * w), 0, 0, -px / (2 * h), P.X(x0 + w / 2), P.Y(y0 + h * 0.34)); lotus(P.g, 0, 0, Math.PI / 2, w * 0.062, k2, 0.0025); star5(P.g, 0, -h * 0.11, 0, w * 0.026, k2, 0.002); P.g.restore();
  });
  const Q = tilePainter({ W: px / 2, H: px / 2, w: V.rc * 2, h: V.rc * 2, seed: 6 }); Q.fill(Q.rect(0, 0, V.rc * 2, V.rc * 2), PAL.navy.ground); toranj(Q, V.rc, V.rc, V.rc * 1.02, { n: V.n * 2, pal: o.crown ?? 'ochre', inner: 'cobalt', pendants: false });
  return { cells: P, crown: Q };
}

// alone in the part viewer: the head of a tiled iwan, 5 m wide
export function build(ctx) {
  const S = shrineShared(ctx), G = new Group(), dim = { W: 5, D: 2.7, zs: 3.3, zt: 6.3, start: 2.7 }, V = muqarnasVault({ ...dim, cells: 9, tiers: 8 }), T = muqSheets(V), tile = (P, o) => { const m = tileMaterial(S, P.texture(), null, { rough: 0.24, env: 0.6, ...o }); m.vertexColors = true; m.side = DoubleSide; return m; };
  for (const [g, P] of [[V.hood, T.cells], [V.crown, T.crown]]) { const m = new Mesh(g, tile(P)); m.receiveShadow = m.castShadow = true; G.add(m); }
  // the front: a border round the arch, scrolls in the spandrels; and the walls under the hood
  const w = 6.6, h = 7.2, P = tilePainter({ W: 1650, H: 1800, w, h }), arch = archPts(-2.5, 2.5, 0, dim.zs, dim.zt, 24).map(([x, y]) => [x + w / 2, y]), q = frame(P, P.rect(0, 0, w, h), [[0.05, 'line', ['#c9a878']], [0.09, 'rope', ['#1f98a4', '#e9e4d6']], [0.02, 'line', ['#14131c']], [0.3, 'run', 'turquoise'], [0.02, 'line', ['#e9e4d6']]]);
  haftRang(P, q, { pal: 'cobalt', sym: 'x', avoid: [arch], pitch: 0.62 }); P.outline(arch, '#14131c', 0.16); P.outline(arch, '#2c9aa6', 0.12); P.outline(arch, '#e9e4d6', 0.03);
  const s = new Shape([[0, 0], [w, 0], [w, h], [0, h]].map(([x, y]) => ({ x: x - w / 2, y }))), H = new Path(arch.map(([x, y]) => ({ x: x - w / 2, y }))); s.holes.push(H); const fg = new ShapeGeometry(s), uv = fg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / w + 0.5, uv.getY(i) / h);
  const fm = tileMaterial(S, P.texture(), null, { rough: 0.22, env: 0.6, glaze: { w, h, tile: 0.2 } }); fm.side = DoubleSide; const front = new Mesh(fg, fm); front.castShadow = true; G.add(front);
  const wall = tilePainter({ W: 1024, H: 512, w: 5.4, h: 2.7 }), wq = frame(wall, wall.rect(0, 0, 5.4, 2.7), [[0.04, 'line', ['#14131c']], [0.2, 'run', 'white']]); haftRang(wall, wq, { pal: 'cobalt', pitch: 0.7 }); const wm = tileMaterial(S, wall.texture(), null, { rough: 0.22, env: 0.5, glaze: { w: 5.4, h: 2.7, tile: 0.2 } }); wm.side = DoubleSide;
  const quad = (a, b, u0 = 0, u1 = 1) => { const g = new BufferGeometry(), y = dim.start; g.setAttribute('position', new Float32BufferAttribute([a[0], 0, a[1], b[0], 0, b[1], b[0], y, b[1], a[0], y, a[1]], 3)); g.setAttribute('uv', new Float32BufferAttribute([u0, 0, u1, 0, u1, 1, u0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); const m = new Mesh(g, wm); m.receiveShadow = true; G.add(m); };
  quad([-2.5, 0], [-2.5, -2.7], 0, 0.5); quad([-2.5, -2.7], [2.5, -2.7]); quad([2.5, -2.7], [2.5, 0], 0.5, 1);
  return G;
}
