// Haft-rang tile drawn as the masters lay it out, for any shape: two systems of scrolls over one another. Below, the khatai: thin stems
// winding into spirals that carry lotus palmettes, rosettes, buds and leaves. Above, the islimi: stouter stems set with split
// palmettes, winding the other way. Circles that touch and turn by turns left and right carry the stems, so every scroll grows out of the
// one before; then the gaps are looked for, the largest first, and a twig with the flower that fits is led there from the nearest stem.
// That gives the evenness of the real thing: no gap and no crowding, and no two places alike within the unit.
//
//   compose({ w, h, sym: 'x' | 'xy', pitch, inside, seed })      the drawing of a shape as a list, in metres
//   haftRang(P, rect, { pal: 'cobalt', sym, pts, avoid, pitch, islimi })   lays it on a tilePainter sheet (clipped to pts; avoid: outlines left free)
//   running(P, rect, { pal })                                   a border: a waving stem, a flower in every bay
//   frame(P, rect, { bands: [[width, kind, pal], ...] })         nested borders round a panel; returns the free rectangle
//   toranj(P, cx, cy, r, { n, pal, ring })                      a medallion with its ring of palmettes and its pendants
//   PAL                                                          palettes measured from photos (sRGB)
// `arab()` of ornament.js draws with this when it is given `real: true` (same call, same colours).
import { rng } from '../../tex.js';
import { tilePainter, tileMaterial } from './tiles.js';
import { shrineShared } from './context.js';
import { rosette, star5, lotus, bud, leaf, split, pair } from './tile-motifs.js';
import { tilePanel } from './tile-wall.js';

const base = { line: '#14131c', rim: '#efeadc', petal: '#8c2f3a', petal2: '#d99a2b', heart: '#2f9fae', leaf: '#2f8f86', leaf2: '#7cc7bd', isl: '#ece2bd', islIn: '#23603f', islIn2: '#97343a', gold: '#dba32f', stem: '#3fa7b4', ground: '#1f2f86' };
export const PAL = {
  cobalt: base,
  navy: { ...base, ground: '#17204f' },
  turquoise: { ...base, ground: '#1f98a4', stem: '#1c2b6e', leaf: '#1c2b6e', leaf2: '#4a62ad', isl: '#1d2a72', islIn: '#d79a2c', islIn2: '#efeadc', heart: '#dba32f' },
  white: { ...base, ground: '#e9e4d6', rim: '#26357f', petal: '#d99a2b', petal2: '#8c2f3a', stem: '#2d6a4c', leaf: '#2d6a4c', leaf2: '#7fae7c', isl: '#d99a2b', islIn: '#efe3b4', islIn2: '#8c2f3a' },
  ochre: { ...base, ground: '#c08a2c', stem: '#22306f', leaf: '#22306f', leaf2: '#5d78b5', isl: '#efe6cb', islIn: '#22306f', islIn2: '#2b8f97', petal: '#22306f', petal2: '#8c2f3a' },
};
const palOf = (p) => (typeof p === 'string' ? PAL[p] ?? base : { ...base, ...(p || {}) });

// ---- laying out: how far every spot is from what is drawn already
function field(w, h, q) {
  const nx = Math.ceil(w / q) + 1, ny = Math.ceil(h / q) + 1, D = new Float32Array(nx * ny).fill(9), S = new Float32Array(nx * ny).fill(9), R = 0.16;
  const put = (A, x, y, r) => { const m = r + R, i0 = Math.max(0, Math.ceil((x - m) / q)), i1 = Math.min(nx - 1, Math.floor((x + m) / q)), j0 = Math.max(0, Math.ceil((y - m) / q)), j1 = Math.min(ny - 1, Math.floor((y + m) / q)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = Math.hypot(i * q - x, j * q - y) - r, k = j * nx + i; if (d < A[k]) A[k] = d; } };
  const get = (A, x, y) => { const i = Math.round(x / q), j = Math.round(y / q); return i < 0 || j < 0 || i >= nx || j >= ny ? -1 : A[j * nx + i]; };
  return { nx, ny, q, D, S, disc: (x, y, r) => put(D, x, y, r), thread: (x, y, r) => put(S, x, y, r), at: (x, y) => get(D, x, y), near: (x, y) => get(S, x, y) };
}
const LIB = new Map();
// The drawing of a w x h shape. It is laid out in the left half (sym 'x') or the lower left quarter ('xy') and mirrored, so that a
// field drawn 'xy' also runs on seamlessly beside itself. inside(x, y): distance to the shape's edge, positive within (metres).
export function compose(o) {
  const { w, h } = o, sym = o.sym ?? 'xy', W = w / 2, H = sym === 'xy' ? h / 2 : h, seed = o.seed ?? 7, pitch = o.pitch ?? 0.36, isl = o.islimi !== false, key = o.key && `${o.key}|${w}|${h}|${sym}|${seed}|${pitch}|${isl}|${o.big ?? 1}`;
  if (key && LIB.has(key)) return LIB.get(key);
  const r = rng(seed), q = Math.max(0.003, pitch / 100), F = field(W, H, q), inside = o.inside ?? (() => 9), edge = o.edge ?? 0.012, ops = [], stems = [], big = o.big ?? 1;
  for (let j = 0; j < F.ny; j++) for (let i = 0; i < F.nx; i++) { const d = inside(i * q, j * q) - edge, k = j * F.nx + i; if (d < F.D[k]) F.D[k] = d; }
  const ok = (x, y) => x > -q && y > -q && x < W + q && y < H + q && inside(x, y) > edge;
  // the scrolls of one system: touching circles that turn by turns, each stem leaving the one before where they touch
  const scrolls = (p, ox, oy, turn, kind) => {
    const nx = Math.max(1, Math.round((W - ox) / p)), ny = Math.max(1, Math.round((H - oy) / p)), dx = (W - ox) / nx, dy = (H - oy) / ny, R = Math.min(dx, dy) / 2, out = [];
    for (let j = 0; j < ny + (oy ? 1 : 0); j++) for (let i = 0; i < nx + (ox ? 1 : 0); i++) {
      const cx = W - (i + 0.5) * dx, cy = oy + (j + 0.5) * dy, dir = (i + j) % 2 ? turn : -turn, a0 = j ? -Math.PI / 2 : i ? 0 : -Math.PI / 2;
      // full round as far as the place where the next scroll leaves, from there winding in
      const hold = j === 0 && i < nx - 1 && (i === 0 ? dir > 0 : true) ? 0.72 : 0.5, turns = hold + (kind ? 0.8 : 1), pts = [], N = 84;
      for (let k = 0; k <= N; k++) { const t = k / N, u = Math.max(0, (t * turns - hold) / (turns - hold)), a = a0 + dir * t * turns * Math.PI * 2, e = R * (1 - (kind ? 0.66 : 0.8) * Math.pow(u, 0.9)); const sx = dx / 2 / R, sy = dy / 2 / R, m = 1 - u; pts.push([cx + Math.cos(a) * e * (1 + (sx - 1) * m), cy + Math.sin(a) * e * (1 + (sy - 1) * m)]); }
      out.push({ pts, cx, cy, R, dir, i, j });
    }
    return out;
  };
  const lay = (pts, wd, hard) => { for (let k = 0; k < pts.length; k++) { const [x, y] = pts[k]; if (hard) F.disc(x, y, wd / 2); F.thread(x, y, wd / 2); } };
  const cut = (pts) => { const runs = []; let c = []; for (const p of pts) { if (ok(p[0], p[1])) c.push(p); else { if (c.length > 3) runs.push(c); c = []; } } if (c.length > 3) runs.push(c); return runs; };
  const ang = (pts, k) => { const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  const motif = (f, x, y, a, s, x2) => ops.push({ f, x, y, a, r: s, x2 });
  // flowers on the mirror's axes, which the two halves share
  const axis = [];
  if (o.axis !== false) for (let y = pitch * 0.5, n = 0; y < H + 0.001; y += pitch, n++) { const s = pitch * (n % 2 ? 0.15 : 0.2) * big; if (inside(W, y) > s + edge && F.at(W, y) > s * 0.9) { axis.push({ y, s, f: n % 2 ? 'lotus' : isl ? 'pair' : 'rosette8' }); F.disc(W, y, s * 1.15); } }
  // the islimi first, for it has the right of way
  if (isl) {
    const wd = pitch * 0.021;
    for (const s of scrolls(pitch, 0, 0, 1, 1)) for (const pts of cut(s.pts)) {
      let end = pts.length; while (end > 6 && F.at(pts[end - 1][0], pts[end - 1][1]) < 0.002) end--;
      const L = pts.slice(0, end); if (L.length < 24) continue; stems.push({ pts: L, w: wd, isl: true, loose: pts[0] !== s.pts[0] }); lay(L, wd * 1.5, true);
    }
    const all = stems.slice();
    all.forEach((s, n) => { const m = s.pts.length; if (m < 14) return; for (const [f, sz, side] of [...(s.loose ? [[0, 0.17, 1]] : []), [0.995, 0.22, 1], [0.7, 0.16, -1], [0.45, 0.19, 1], [0.2, 0.15, -1]]) {
      const k = Math.min(m - 1, Math.round(f * m)), [x, y] = s.pts[k], a = ang(s.pts, k) + (f ? 0 : Math.PI), z = pitch * sz * (0.92 + r() * 0.16), t = side * (n % 2 ? 1 : -1);
      const tx = x + Math.cos(a + t * 0.45) * z * 1.1, ty = y + Math.sin(a + t * 0.45) * z * 1.1; if (!ok(tx, ty) || tx > W - z * 0.35 || tx < z * 0.35 || ty < z * 0.35 || (sym === 'xy' && ty > H - z * 0.35) || F.at(tx, ty) < z * 0.36) {
        if ((f === 0 || f > 0.99) && ok(x, y)) { motif('knop', x, y, a, pitch * 0.055); F.disc(x, y, pitch * 0.05); } continue; }   // no room for a palmette: the end closes in a bud
      motif('split', x, y, a + t * 0.05, z, t); for (const [u, v, d] of [[0.3, 0.2, 0.32], [0.85, 0.33, 0.24], [1.35, 0.42, 0.2], [1.75, 0.8, 0.12], [0.55, -0.55, 0.2]]) { const c = Math.cos(a), q2 = Math.sin(a), vv = v * t; F.disc(x + (u * c - vv * q2) * z, y + (u * q2 + vv * c) * z, d * z); }
    } });
  }
  // the khatai: finer scrolls that turn the other way, their middles where the islimi leaves room
  const kw = pitch * 0.0125, kp = pitch * (isl ? 0.82 : 0.94);
  for (const s of scrolls(kp, 0, 0, -1, 0)) for (const pts of cut(s.pts)) {
    stems.push({ pts, w: kw, isl: false }); lay(pts, kw, false);
    const e = pts[pts.length - 1], z = pitch * 0.15 * big; let best = null;   // the flower at the scroll's heart, moved to where there is room
    for (let k = pts.length - 1; k > pts.length * 0.55; k--) { const d = F.at(pts[k][0], pts[k][1]); if (!best || d > best.d) best = { d, k }; if (d > z) break; }
    if (best && best.d > z * 0.55 && e) { const [x, y] = pts[best.k], s2 = Math.min(z, best.d * 0.98); motif(best.d > z * 0.8 ? 'lotus' : 'rosette', x, y, ang(pts, best.k), s2); F.disc(x, y, s2); }
  }
  // then the gaps, largest first
  const fits = (lo) => { let b = lo, k = -1; for (let i = 0; i < F.D.length; i++) if (F.D[i] > b) { b = F.D[i]; k = i; } return k < 0 ? null : { x: (k % F.nx) * q, y: Math.floor(k / F.nx) * q, d: b }; };
  const nearest = (x, y) => { let b = 9, S = null, K = 0; for (const s of stems) if (!s.isl) for (let k = 0; k < s.pts.length; k += 2) { const d = Math.hypot(s.pts[k][0] - x, s.pts[k][1] - y); if (d < b) { b = d; S = s; K = k; } } return { d: b, s: S, k: K }; };
  const min = pitch * 0.042; let n = 0;
  for (let k = 0; k < 900; k++) {
    const p = fits(min); if (!p) break;
    const cap = pitch * (n < 5 || n % 6 === 0 ? 0.15 : n % 3 === 0 ? 0.1 : 0.068) * big, s = Math.min(cap, p.d * 0.9); let { x, y } = p;
    // where a stem runs through the gap already the flower sits on it, else a twig is led there
    const t = nearest(x, y); let a = r() * 6.28;
    if (t.s) {
      const [sx, sy] = t.s.pts[t.k], sa = ang(t.s.pts, t.k);
      if (t.d < s * 0.8) a = sa; else if (t.d < pitch * 0.9) {
        const f = Math.cos(Math.atan2(y - sy, x - sx) - sa) < 0 ? Math.PI : 0, L = t.d, c = [sx + Math.cos(sa + f) * L * 0.55, sy + Math.sin(sa + f) * L * 0.55], tw = []; for (let i = 0; i <= 14; i++) { const u = i / 14, v = 1 - u; tw.push([v * v * sx + 2 * u * v * c[0] + u * u * x, v * v * sy + 2 * u * v * c[1] + u * u * y]); }
        a = Math.atan2(y - c[1], x - c[0]); stems.push({ pts: tw, w: kw * 0.85, isl: false }); lay(tw, kw, false);
      }
    }
    const z = s / pitch, f = z > 0.1 ? (n % 2 ? 'lotus' : 'rosette8') : z > 0.074 ? ['rosette', 'lotus', 'rosette8'][n % 3] : z > 0.05 ? ['star5', 'bud', 'rosette', 'saw'][n % 4] : ['bud', 'leaf', 'star5', 'leaf'][n % 4];
    motif(f, x, y, a, s); F.disc(x, y, s); n++;
  }
  // small leaves in pairs along the stems where there is still room
  for (const s of stems.slice()) { if (s.isl) continue; for (let k = 5; k < s.pts.length - 3; k += 6) { const [x, y] = s.pts[k], a = ang(s.pts, k), sd = k % 12 < 6 ? 1 : -1, l = pitch * 0.034, lx = x + Math.cos(a + sd * 0.75) * l * 1.2, ly = y + Math.sin(a + sd * 0.75) * l * 1.2; if (ok(lx, ly) && F.at(lx, ly) > l * 0.55 && F.at(x, y) > 0.001) { motif('leaf1', x, y, a + sd * 0.6, l, sd); F.disc(lx, ly, l * 0.5); } } }
  const out = { w, h, W, H, sym, ops, stems, axis, pitch }; if (key) LIB.set(key, out); return out;
}

// ---- drawing a layout in glaze
function paint(g, C, c, lw) {
  const M = { knop: () => {}, lotus, rosette, star5, bud, split, rosette8: (g2, x, y, a, r, c2, l) => rosette(g2, x, y, a, r, c2, l, 8), leaf: (g2, x, y, a, r, c2, l, s) => leaf(g2, x - Math.cos(a) * r, y - Math.sin(a) * r, a, r, c2, l, s), saw: (g2, x, y, a, r, c2, l) => leaf(g2, x - Math.cos(a) * r, y - Math.sin(a) * r, a, r * 1.05, c2, l, 1, true), leaf1: leaf };
  const line = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  // a stem swells toward its root: four strokes of falling width
  const stem = (s, col, dark) => { const n = s.pts.length, q = [[1, 0.7], [0.8, 0.9], [0.6, 1.1], [0.38, 1.3]]; if (dark) for (const [f, m] of q) line(s.pts.slice(0, Math.ceil(n * f)), s.w * m + lw * 1.6, dark); for (const [f, m] of q) line(s.pts.slice(0, Math.ceil(n * f)), s.w * m, col); };
  const petals = [[c.petal, c.petal2], [c.petal2, c.petal], [c.heart, c.petal], [c.petal, c.heart]];
  const half = () => {
    g.lineCap = g.lineJoin = 'round';
    for (const s of C.stems) if (!s.isl) stem(s, c.stem);
    C.ops.forEach((o, i) => { if (o.f === 'split' || o.f === 'knop') return; const [p, q] = petals[(i * 5 + (o.r > C.pitch * 0.09 ? 0 : 1)) % 4]; M[o.f](g, o.x, o.y, o.a, o.r, { ...c, petal: p, petal2: q, heart: p === c.heart ? c.gold : c.heart }, lw, o.x2); });
    for (const s of C.stems) if (s.isl) stem(s, c.isl, c.line);
    // the small knops along the islimi's stem
    for (const s of C.stems) if (s.isl) for (let k = 9; k < s.pts.length - 4; k += 11) { const [x, y] = s.pts[k]; g.beginPath(); g.arc(x, y, s.w * 1.15, 0, 7); g.fillStyle = c.isl; g.fill(); }
    for (const o of C.ops) if (o.f === 'knop') bud(g, o.x + Math.cos(o.a) * o.r * 0.5, o.y + Math.sin(o.a) * o.r * 0.5, o.a, o.r, { ...c, rim: c.isl, leaf: c.isl, petal: c.islIn2 }, lw); else if (o.f === 'split') split(g, o.x, o.y, o.a, o.r, c, lw, o.x2);
  };
  for (const my of C.sym === 'xy' ? [0, 1] : [0]) for (const mx of [0, 1]) { g.save(); if (mx) { g.translate(C.w, 0); g.scale(-1, 1); } if (my) { g.translate(0, C.h); g.scale(1, -1); } g.beginPath(); g.rect(-0.001, -1, C.W + 0.002, C.sym === 'xy' ? C.H + 1.001 : C.H + 2); g.clip(); half(); g.restore(); }
  for (const my of C.sym === 'xy' ? [0, 1] : [0]) for (const a of C.axis) { const y = my ? C.h - a.y : a.y; if (my && Math.abs(a.y - C.H) < 0.01) continue; const up = my ? -Math.PI / 2 : Math.PI / 2; if (a.f === 'pair') pair(g, C.W, y, up, a.s, c, lw); else if (a.f === 'lotus') lotus(g, C.W, y, up, a.s, c, lw, 9); else rosette(g, C.W, y, up, a.s, c, lw, 8); }
}
// metres on a painter's canvas, y up, the origin at (x0, y0)
const metres = (P, x0, y0) => { const { g, X, Y } = P, k = X(1) - X(0), v = Y(0) - Y(1); g.setTransform(k, 0, 0, -v, X(x0), Y(y0)); return Math.max(0.0021, 1.15 / k); };
const distTo = (pts) => (x, y) => { let d = 9, ins = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [ax, ay] = pts[j], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); d = Math.min(d, Math.hypot(x - ax - dx * t, y - ay - dy * t)); if ((ay > y) !== (by > y) && x < ax + (y - ay) / (by - ay) * (bx - ax)) ins = !ins; } return ins ? d : -d; };

export function haftRang(P, r, o = {}) {
  const { g } = P, c = palOf(o.pal), w = r.x1 - r.x0, h = r.y1 - r.y0, edges = [...(o.pts ? [[o.pts, 1]] : []), ...(o.avoid ?? []).map((p) => [p, -1])].map(([p, s]) => [distTo(p.map(([x, y]) => [x - r.x0, y - r.y0])), s]);
  const box = o.pts || o.closed !== false, inside = (x, y) => { let d = box ? Math.min(x, y, o.sym === 'x' ? h - y : 9) : 9; for (const [f, s] of edges) d = Math.min(d, s * f(x, y)); return d; };
  const C = compose({ w, h, sym: o.sym ?? 'xy', pitch: o.pitch, seed: o.seed, islimi: o.islimi, big: o.big, inside, axis: o.axis });
  g.save(); g.beginPath(); (o.pts ?? [[r.x0, r.y0], [r.x1, r.y0], [r.x1, r.y1], [r.x0, r.y1]]).forEach(([x, y], i) => (i ? g.lineTo(P.X(x), P.Y(y)) : g.moveTo(P.X(x), P.Y(y)))); g.closePath(); g.clip(); g.fillStyle = c.ground; g.fill();
  const lw = metres(P, r.x0, r.y0); paint(g, C, c, lw); g.restore(); return C;
}
// one seamless unit of the field as a canvas (for patterns): `m` metres square, px wide
export function haftRangUnit(px, m, o = {}) {
  const c = palOf(o.pal), cv = document.createElement('canvas'); cv.width = cv.height = px; const g = cv.getContext('2d'); g.fillStyle = c.ground; g.fillRect(0, 0, px, px);
  g.setTransform(px / m, 0, 0, -px / m, 0, px); paint(g, compose({ w: m, h: m, sym: 'xy', pitch: o.pitch ?? m / 2, seed: o.seed, islimi: o.islimi, big: o.big, axis: false, key: 'unit' }), c, Math.max(m * 0.0018, 1.1 * m / px)); return cv;
}

// a border strip: a stem that waves from side to side, in each bay a flower, by turns a lotus and a rosette, with its leaves; whole bays only
export function running(P, r, o = {}) {
  const { g } = P, c = palOf(o.pal ?? 'navy'), hz = r.x1 - r.x0 >= r.y1 - r.y0, L = hz ? r.x1 - r.x0 : r.y1 - r.y0, B = hz ? r.y1 - r.y0 : r.x1 - r.x0, n = Math.max(1, Math.round(L / B / 0.86 / 2)) * 2, d = L / n;
  g.save(); const lw = Math.min(metres(P, r.x0, r.y0), B * 0.03); if (!hz) g.transform(0, 1, -1, 0, B, 0); g.beginPath(); g.rect(0, 0, L, B); g.clip(); g.fillStyle = c.ground; g.fillRect(0, 0, L, B); g.lineCap = 'round';
  const y = (t) => B / 2 + Math.sin(t / d * Math.PI) * B * 0.31, sl = (t) => Math.atan(Math.cos(t / d * Math.PI) * Math.PI / d * B * 0.31);
  g.strokeStyle = c.stem; g.lineWidth = B * 0.042; g.beginPath(); for (let i = 0; i <= n * 16; i++) { const t = i / 16 * d; i ? g.lineTo(t, y(t)) : g.moveTo(t, y(t)); } g.stroke();
  // in every bay the flower stands in the hollow of the wave, on a stalk that leaves the stem a little before
  for (let i = 0; i < n; i++) { const t = (i + 0.5) * d, up = i % 2 ? 1 : -1, fy = B / 2 + up * B * 0.16, q = t - d * 0.42;
    g.strokeStyle = c.stem; g.lineWidth = B * 0.032; g.beginPath(); g.moveTo(q, y(q)); g.quadraticCurveTo(q + d * 0.06, fy + up * B * 0.02, t, fy); g.stroke();
    for (const [o2, sd] of [[0.24, up], [0.72, -up], [-0.06, -up]]) { const u = q + d * o2; leaf(g, u, y(u), sl(u) + sd * 0.7, B * 0.085, c, lw, sd); }
    if (i % 4 === 1 || i % 4 === 2) lotus(g, t, fy, up * Math.PI / 2, B * 0.23, c, lw); else rosette(g, t, fy, up * Math.PI / 2, B * 0.23, { ...c, petal: c.petal2, petal2: c.petal }, lw, i % 4 ? 6 : 8); }
  g.restore();
}
// a plain fillet, or a twisted rope: short slanting pieces by turns in two glazes
function fillet(P, r, col, col2) { P.fill(r, col); if (!col2) return; const { g } = P, hz = r.x1 - r.x0 >= r.y1 - r.y0, L = hz ? r.x1 - r.x0 : r.y1 - r.y0, B = hz ? r.y1 - r.y0 : r.x1 - r.x0, n = Math.round(L / B / 0.85), d = L / n; g.save(); metres(P, r.x0, r.y0); if (!hz) g.transform(0, 1, -1, 0, B, 0); g.beginPath(); g.rect(0, 0, L, B); g.clip(); g.fillStyle = col2; for (let i = -1; i <= n; i++) { g.beginPath(); g.moveTo(i * d, 0); g.bezierCurveTo((i + 0.1) * d, B * 0.5, (i + 0.7) * d, B * 0.5, (i + 0.8) * d, B); g.lineTo((i + 1.3) * d, B); g.bezierCurveTo((i + 1.2) * d, B * 0.5, (i + 0.6) * d, B * 0.5, (i + 0.5) * d, 0); g.fill(); } g.restore(); }
// nested borders round a rectangle; each band [width, kind, palette or colours], kind: 'line' [colour] | 'rope' [a, b] | 'run'
export function frame(P, r, bands) {
  let q = r;
  for (const [w, kind, p] of bands) {
    const i = P.rect(q.x0 + w, q.y0 + w, q.x1 - w, q.y1 - w), S = [P.rect(q.x0, i.y0, i.x0, i.y1), P.rect(i.x1, i.y0, q.x1, i.y1), P.rect(q.x0, q.y0, q.x1, i.y0), P.rect(q.x0, i.y1, q.x1, q.y1)];
    if (kind === 'run') { const c = palOf(p); running(P, S[0], { pal: p }); running(P, S[1], { pal: p }); running(P, P.rect(i.x0, q.y0, i.x1, i.y0), { pal: p }); running(P, P.rect(i.x0, i.y1, i.x1, q.y1), { pal: p });
      for (const [x, y] of [[q.x0, q.y0], [i.x1, q.y0], [q.x0, i.y1], [i.x1, i.y1]]) { P.fill(P.rect(x, y, x + w, y + w), c.ground); P.g.save(); const lw = metres(P, 0, 0); rosette(P.g, x + w / 2, y + w / 2, Math.PI / 8, w * 0.36, c, lw, 8); P.g.restore(); } } else for (const s of S) fillet(P, s, p[0], kind === 'rope' ? p[1] : null);
    q = i;
  }
  return q;
}
// a medallion: an even star of lobes, a ring of split palmettes in pairs round it, inside it scrolls and flowers turned n times about the middle
export const toranjPts = (cx, cy, r, n = 8, k = 0.1) => Array.from({ length: n * 14 }, (_, i) => { const a = Math.PI / 2 + i / (n * 14) * Math.PI * 2, t = Math.abs((((i + 7) / 14) % 1) - 0.5) * 2, m = 1 - k * 1.6 * Math.pow(t, 2.2) + k * 0.75 * Math.pow(1 - t, 3); return [cx + Math.cos(a) * r * m, cy + Math.sin(a) * r * m]; });
export function toranj(P, cx, cy, r, o = {}) {
  const { g } = P, c = palOf(o.pal ?? 'turquoise'), i2 = palOf(o.inner ?? 'white'), n = o.n ?? 8, pts = toranjPts(cx, cy, r, n), T = Math.PI * 2 / n;
  P.fill(P.rect(cx - r * 1.1, cy - r * 1.1, cx + r * 1.1, cy + r * 1.1), c.ground, pts);
  g.save(); const lw = metres(P, cx, cy); g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x - cx, y - cy) : g.moveTo(x - cx, y - cy))); g.closePath(); g.strokeStyle = c.line; g.lineWidth = r * 0.05; g.stroke(); g.strokeStyle = c.rim; g.lineWidth = r * 0.032; g.stroke();
  for (let i = 0; i < n; i++) for (const s of [1, -1]) { g.save(); g.rotate(Math.PI / 2 + i * T); g.scale(1, s); g.strokeStyle = c.stem; g.lineWidth = r * 0.012; g.beginPath(); g.moveTo(r * 0.5, 0); g.bezierCurveTo(r * 0.6, r * 0.2, r * 0.8, r * 0.16, r * 0.76, r * 0.04); g.stroke(); split(g, r * 0.58, r * 0.045, 0.75, r * 0.135, c, lw, -1); g.restore(); }
  for (let i = 0; i < n; i++) { const a = Math.PI / 2 + i * T, b = a + T / 2; lotus(g, Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8, a, r * 0.1, c, lw); star5(g, Math.cos(b) * r * 0.79, Math.sin(b) * r * 0.79, b, r * 0.048, c, lw); }
  const inn = toranjPts(0, 0, r * 0.52, n, 0.16); g.beginPath(); inn.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = i2.ground; g.fill(); g.strokeStyle = c.line; g.lineWidth = r * 0.022; g.stroke(); g.strokeStyle = c.gold; g.lineWidth = r * 0.012; g.stroke();
  for (let i = 0; i < n; i++) { const a = Math.PI / 2 + i * T, b = a + T / 2; g.strokeStyle = i2.stem; g.lineWidth = r * 0.01; for (const s of [1, -1]) { g.beginPath(); g.moveTo(Math.cos(b) * r * 0.12, Math.sin(b) * r * 0.12); g.quadraticCurveTo(Math.cos(b + s * T * 0.15) * r * 0.3, Math.sin(b + s * T * 0.15) * r * 0.3, Math.cos(b + s * T / 2) * r * 0.33, Math.sin(b + s * T / 2) * r * 0.33); g.stroke(); } rosette(g, Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36, a, r * 0.062, i2, lw, 6); bud(g, Math.cos(b) * r * 0.3, Math.sin(b) * r * 0.3, b, r * 0.04, i2, lw); }
  rosette(g, 0, 0, Math.PI / 2, r * 0.17, { ...i2, petal2: i2.petal }, lw, n > 8 ? n : n * 2); g.restore();
  // the pendants above and below
  if (o.pendants !== false) for (const s of [1, -1]) { g.save(); const l2 = metres(P, 0, 0); pair(g, cx, cy + s * r * 1.28, s * Math.PI / 2, r * 0.24, palOf(o.pendant ?? { isl: '#dba32f', islIn: '#efe3b4' }), l2); g.restore(); }
  return pts;
}

// the part shared/tile-panel (tiles.js): a wall panel of 2.4 x 3.4 m as on a shrine's courtyard: borders, a medallion on a field of scrolls
export function panelSheet(k = 1, o = {}) {
  const w = 2.4, h = 3.4, P = tilePainter({ W: Math.round(w * 680 * k), H: Math.round(h * 680 * k), w, h });
  const q = frame(P, P.rect(0, 0, w, h), [[0.05, 'line', ['#c9a878']], [0.012, 'line', ['#14131c']], [0.035, 'rope', ['#1f98a4', '#e9e4d6']], [0.012, 'line', ['#14131c']], [0.17, 'run', o.border ?? 'turquoise'], [0.01, 'line', ['#e9e4d6']], [0.012, 'line', ['#14131c']]]);
  const cx = w / 2, cy = h / 2, R = 0.47, S = toranjPts(cx, cy, R * 1.05, 12), pend = (s) => Array.from({ length: 20 }, (_, i) => { const a = i / 20 * Math.PI * 2; return [cx + Math.cos(a) * 0.11, cy + s * R * 1.3 + Math.sin(a) * 0.15]; });
  haftRang(P, q, { pal: o.pal ?? 'cobalt', sym: 'xy', avoid: [S, pend(1), pend(-1)], pitch: 0.43 }); toranj(P, cx, cy, R, { n: 12 });
  return P;
}
export function panel(ctx) { const P = panelSheet(); return tilePanel(P, tileMaterial(shrineShared(ctx), P.texture(), null, { rough: 0.13, env: 1, glaze: { w: P.w, h: P.h, tile: 0.2 } })); }
