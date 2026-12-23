// Fine tile ornament for the painter of tiles.js. Real haft-rang repeats a small mirrored unit of scrolls (0.3-0.6 m),
// so here one unit is drawn once, mirrored four ways into a seamless sheet and laid over a whole field as a pattern:
// dense, even, and quick to paint. Also the shaped things that stand on such fields: lobed medallions (shamsa),
// panels with a vase of flowers, bands between guard borders, banded-brick arch edges, girih stars.
//
//   arab(P, P.rect(0, 0, 5, 2), { ground: '#c39a3e', line: '#1f2b52', cols: [...], rep: 0.45 });
//   band(P, rect, { ground, line, guard, rep });       two-line scroll band where an unconfirmed inscription runs
//   shamsa(P, cx, cy, rx, ry, { ground, line, edge }); vase(P, rect, {...}); brickEdge(P, pts, width, cols)
// Metres throughout, as in tilePainter. Patterns are cached per painter.
import { rng } from '../../tex.js';
import { TILE, tilePainter, tileMaterial } from './tiles.js';
import { shrineShared } from './context.js';
import { haftRang, haftRangUnit, frame, toranj, PAL } from './haft-rang.js';
import { tilePanel } from './tile-wall.js';

export const meta = {
  id: 'shared/tile-ornament', name: { fa: 'نقش اسلیمی کاشی', en: 'Fine arabesque tile ornament' },
  kind: 'building-part', place: 'shared', made: 'code',
  size: { w: 3.04, d: 0.05, h: 2.2 },
  sources: ['src/lib/shrine/SOURCES.md', 'places/imam-ali-shrine/NOTES.md#materials'],
  budget: { tris: 100, textures: 1 },
};

const spiral = (g, cx, cy, r, turns, a0, dir) => { g.beginPath(); for (let t = 0; t <= 1.0001; t += 0.02) { const a = a0 + dir * t * turns * Math.PI * 2, q = r * (1 - t * 0.84); g.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } g.stroke(); };
const petals = (g, x, y, r, n, col, heart) => { g.fillStyle = col; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.58, y + Math.sin(a) * r * 0.58, r * 0.5, r * 0.3, a, 0, 7); g.fill(); } g.fillStyle = heart; g.beginPath(); g.arc(x, y, r * 0.32, 0, 7); g.fill(); };
const leaf = (g, x, y, a, l, col) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * 0.3, -l * 0.42, l * 0.75, -l * 0.3, l, -l * 0.05); g.bezierCurveTo(l * 0.7, l * 0.12, l * 0.3, l * 0.12, 0, 0); g.fill(); g.restore(); };

// one mirrored unit of scrolls, `px` pixels square, seamless
export function islimi(px, o = {}) {
  const S = 2, q = Math.max(12, Math.round(px / 2)) * S, c = document.createElement('canvas'); c.width = c.height = q; const g = c.getContext('2d'), R = rng(o.seed ?? 5);
  const cols = o.cols ?? [TILE.white, TILE.yellow, TILE.turq], line = o.line ?? TILE.white, w = q * 0.034 * (o.weight ?? 1);
  g.fillStyle = o.ground ?? TILE.cobalt; g.fillRect(0, 0, q, q); g.lineCap = 'round'; g.strokeStyle = line;
  if (o.line2) { g.strokeStyle = o.line2; g.lineWidth = w * 0.8; spiral(g, q * 0.62, q * 0.7, q * 0.34, 1.2, 2.6, -1); spiral(g, q * 0.3, q * 0.16, q * 0.3, 1.1, 0.4, 1); }
  g.strokeStyle = line; g.lineWidth = w;
  const E = [[0.31, 0.64, 0.3, 1.75, -1.2, 1], [0.7, 0.29, 0.28, 1.7, 1.9, -1], [0.86, 0.84, 0.15, 1.3, 3.6, 1], [0.14, 0.17, 0.14, 1.2, 0.5, -1]];
  for (const [x, y, r, t, a, d] of E) spiral(g, x * q, y * q, r * q, t, a, d);
  E.forEach(([x, y, r, t, a, d], k) => { for (let i = 0; i < (k < 2 ? 9 : 5); i++) { const f = (i + 0.4) / (k < 2 ? 9 : 5) * 0.8, an = a + d * f * t * Math.PI * 2, rr = r * q * (1 - f * 0.84); leaf(g, x * q + Math.cos(an) * rr, y * q + Math.sin(an) * rr, an + d * Math.PI * (i % 2 ? 0.28 : 0.72), q * (k < 2 ? 0.135 : 0.09), i % 3 === 2 ? cols[(i + k) % cols.length] : line); } });
  E.forEach(([x, y, r], k) => petals(g, x * q, y * q, q * (k < 2 ? 0.1 : 0.06), k < 2 ? 7 : 5, cols[k % cols.length], o.heart ?? TILE.red));
  petals(g, 0, 0, q * 0.13, 10, cols[0], cols[1 % cols.length]); petals(g, q, q, q * 0.15, 12, cols[1 % cols.length], o.heart ?? TILE.red); petals(g, q, 0, q * 0.07, 6, cols[2 % cols.length], line); petals(g, 0, q, q * 0.07, 6, cols[2 % cols.length], line); void R;
  const t = document.createElement('canvas'), h = q / S; t.width = t.height = h * 2; const u = t.getContext('2d'); u.imageSmoothingQuality = 'high';
  for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { u.setTransform(sx, 0, 0, sy, h, h); u.drawImage(c, 0, 0, q, q, 0, 0, h, h); }
  return t;
}

const PAT = new WeakMap();
function pattern(P, o) {
  let m = PAT.get(P); if (!m) PAT.set(P, m = new Map());
  const rep = o.rep ?? 0.45, sx = P.X(1) - P.X(0), key = JSON.stringify([o.ground, o.line, o.line2, o.cols, o.weight, rep, o.heart, ...(o.real ? [o.real, o.seed, o.islimi] : [])]);
  if (!m.has(key)) { const px = Math.min(o.real ? 1024 : 512, Math.max(24, rep * sx)), t = o.real ? haftRangUnit(px, rep, { ...o, pal: realPal(o) }) : islimi(px, o), p = P.g.createPattern(t, 'repeat'); m.set(key, { p, k: rep * sx / t.width }); }
  return m.get(key);
}
// the colours of an `arab` call as a palette of haft-rang.js
const realPal = (o) => (o.pal ? (typeof o.pal === 'string' ? PAL[o.pal] : o.pal) : { ground: o.ground ?? TILE.cobalt, isl: o.line ?? TILE.white, stem: o.line2 ?? o.cols?.[2] ?? TILE.turq, rim: o.cols?.[0] ?? TILE.white, petal2: o.cols?.[1] ?? TILE.yellow, leaf: o.line2 ?? o.cols?.[2] ?? TILE.turq, petal: o.heart ?? TILE.red, islIn: o.cols?.[2] ?? TILE.green, islIn2: o.heart ?? TILE.red });
// `real: true` (same call otherwise): khatai under islimi, drawn by haft-rang.js as one seamless unit; give it a larger `rep` (0.7-1.2 m: four scrolls)
// a field of arabesque over a rectangle (or the outline o.pts), centred so that it is symmetric about the field's middle
export function arab(P, r, o = {}) {
  const { g, X, Y } = P, q = pattern(P, o), cx = o.cx ?? (r.x0 + r.x1) / 2, cy = o.cy ?? (r.y0 + r.y1) / 2;
  q.p.setTransform(new DOMMatrix([q.k, 0, 0, q.k, X(cx), Y(cy)]));
  g.save(); g.fillStyle = q.p; g.beginPath(); if (o.pts) o.pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); else g.rect(X(r.x0), Y(r.y1), X(r.x1) - X(r.x0), Y(r.y0) - Y(r.y1)); g.fill(); g.restore();
  if (o.grid !== false) P.tileGrid(r, o.tile ?? 0.2, o.pts);
}
// the two corners over an arch, one drawing mirrored (c08): great scrolls that wind out of the outer corner, each smaller than the one
// before, with split leaves and blossoms. cx: the arch's axis; hw: from it to the field's edge; y1: the field's top; o.at: [in from the
// edge, down from the top, radius, first angle, way round]
export function spandrels(P, cx, hw, y1, o = {}) {
  const { g, X, Y } = P, u = X(1) - X(0), cols = o.cols ?? [TILE.white, TILE.yellow, TILE.turq], line = o.line ?? TILE.white, w = (o.w ?? 0.034) * u; g.save(); g.lineCap = 'round';
  for (const s of [-1, 1]) { g.save(); g.translate(X(cx + s * hw), Y(y1)); g.scale(-s, 1);
    const at = o.at ?? [[0.44, 0.44, 0.38, 3.9, 1], [1.14, 0.3, 0.25, 3.0, -1], [0.29, 1.16, 0.23, 4.6, -1], [1.66, 0.19, 0.15, 3.2, 1], [0.19, 1.66, 0.14, 4.7, 1]];
    for (const pass of [0, 1]) for (const [a, b, r, t, d] of at) { g.strokeStyle = pass ? line : o.edge ?? 'rgba(20,24,40,0.55)'; g.lineWidth = w * (pass ? 1 : 1.9) * Math.min(1, 0.55 + r); spiral(g, a * u, b * u, r * u, 1.6, t, d); }
    at.forEach(([a, b, r, t, d], k) => { const n = r > 0.2 ? 11 : 7; for (let i = 0; i < n; i++) { const f = (i + 0.3) / n * 0.75, an = t + d * f * 1.6 * Math.PI * 2, q = r * (1 - f * 0.84); leaf(g, (a + Math.cos(an) * q) * u, (b + Math.sin(an) * q) * u, an + d * Math.PI * (i % 2 ? 0.25 : 0.75), r * (0.52 - f * 0.25) * u, cols[(i + k) % cols.length]); } petals(g, a * u, b * u, r * 0.34 * u, r > 0.2 ? 8 : 6, cols[k % cols.length], o.heart ?? TILE.red); });
    g.restore(); }
  g.restore();
}
// a band between two guard borders: long lobed cartouches of two-line scrolls (no letters)
export function band(P, r, o = {}) {
  const { X, Y, g } = P, G = o.guard ?? 0.1, horiz = r.x1 - r.x0 >= r.y1 - r.y0;
  arab(P, r, { ground: o.ground ?? '#24307a', line: o.line ?? TILE.white, line2: o.line2 ?? '#6f8ed0', cols: o.cols ?? [TILE.white, TILE.turqL, TILE.white], rep: o.rep ?? 0.3, weight: o.weight ?? 1.25, grid: o.grid });
  const strip = (a) => { P.fill(a, o.gcol ?? TILE.ochre); const L = horiz ? a.x1 - a.x0 : a.y1 - a.y0, n = Math.max(1, Math.round(L / G / 0.9)); g.fillStyle = o.gdot ?? TILE.navy; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = horiz ? a.x0 + t * L : (a.x0 + a.x1) / 2, y = horiz ? (a.y0 + a.y1) / 2 : a.y0 + t * L, s = X(G * 0.3) - X(0); g.beginPath(); g.moveTo(X(x) - s, Y(y)); g.lineTo(X(x), Y(y) - s); g.lineTo(X(x) + s, Y(y)); g.lineTo(X(x), Y(y) + s); g.fill(); } };
  if (horiz) { strip(P.rect(r.x0, r.y0, r.x1, r.y0 + G)); strip(P.rect(r.x0, r.y1 - G, r.x1, r.y1)); } else { strip(P.rect(r.x0, r.y0, r.x0 + G, r.y1)); strip(P.rect(r.x1 - G, r.y0, r.x1, r.y1)); }
}
// outline of a lobed, pointed medallion
export const shamsaPts = (cx, cy, rx, ry, n = 8, k = 0.13) => Array.from({ length: n * 10 }, (_, i) => { const a = i / (n * 10) * Math.PI * 2, tip = Math.pow(Math.abs(Math.sin(a)), 14) * 0.22, m = 1 - k + k * Math.abs(Math.cos(a * n / 2)) * 1.6 + tip; return [cx + Math.cos(a) * rx * m, cy + Math.sin(a) * ry * m]; });
export function shamsa(P, cx, cy, rx, ry, o = {}) {
  const pts = shamsaPts(cx, cy, rx, ry, o.n ?? 8), r = P.rect(cx - rx * 1.4, cy - ry * 1.4, cx + rx * 1.4, cy + ry * 1.4);
  arab(P, r, { ground: o.ground ?? TILE.navy, line: o.line ?? TILE.white, cols: o.cols, rep: o.rep ?? Math.max(rx, ry) * 0.9, pts, grid: false }); P.outline(pts, o.edge ?? TILE.white, o.w ?? Math.max(0.018, rx * 0.06));
  if (o.core) { const c = shamsaPts(cx, cy, rx * 0.45, ry * 0.45, 6); P.fill(r, o.core, c); P.outline(c, o.edge ?? TILE.white, 0.015); }
}
// a vase of flowers in the rectangle's middle: a footed urn, stems, blossoms rising in a pointed bush (c10, e27)
export function vase(P, x, y0, h, o = {}) {
  const { g, X, Y } = P, s = h, col = o.col ?? TILE.turq, B = o.cols ?? [TILE.pink, TILE.white, TILE.yellow], u = (m) => X(m) - X(0); g.save();
  g.strokeStyle = o.stem ?? TILE.green; g.lineWidth = Math.max(1, u(0.012 * s)); const F = [];
  for (let i = -3; i <= 3; i++) for (let j = 0; j < 4 - Math.abs(i) * 0.7; j++) F.push([x + i * s * 0.082 * (1 - j * 0.1), y0 + s * (0.44 + j * 0.15 + (3 - Math.abs(i)) * 0.035)]);
  for (const [a, b] of F) { g.beginPath(); g.moveTo(X(x), Y(y0 + s * 0.3)); g.quadraticCurveTo(X(x + (a - x) * 1.25), Y(y0 + s * 0.4), X(a), Y(b)); g.stroke(); }
  F.forEach(([a, b], i) => petals(g, X(a), Y(b), u(s * 0.05), 7, B[i % B.length], i % 2 ? TILE.red : TILE.yellow));
  g.fillStyle = col; g.beginPath(); for (const [rx, ry] of [[0.09, 0], [0.035, 0.05], [0.12, 0.13], [0.135, 0.2], [0.07, 0.27], [0.1, 0.32]]) g.lineTo(X(x + rx * s), Y(y0 + ry * s)); for (const [rx, ry] of [[0.1, 0.32], [0.07, 0.27], [0.135, 0.2], [0.12, 0.13], [0.035, 0.05], [0.09, 0]]) g.lineTo(X(x - rx * s), Y(y0 + ry * s)); g.closePath(); g.fill(); g.strokeStyle = TILE.white; g.lineWidth = Math.max(1, u(0.01 * s)); g.stroke();
  g.fillStyle = TILE.yellow; g.beginPath(); g.ellipse(X(x), Y(y0 + s * 0.17), u(s * 0.05), u(s * 0.04), 0, 0, 7); g.fill(); g.restore();
}
// the edge of an arch in bands of glazed brick: short pieces across the line, two colours by turns (a11, e05)
export function brickEdge(P, pts, w, cols = ['#d9bd84', '#2b3560']) {
  const { g, X, Y } = P, u = X(1) - X(0); g.save(); g.lineJoin = 'round'; const path = () => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); };
  g.strokeStyle = cols[0]; g.lineWidth = Math.max(1, w * u); path(); g.stroke(); g.strokeStyle = cols[1]; g.setLineDash([w * u * 0.42, w * u * 0.62]); path(); g.stroke(); g.setLineDash([]); g.restore();
}
// eight-point stars and crosses in outline over a field: a girih net of `rep` metres
export function girih(P, r, o = {}) {
  const { g, X, Y } = P, s = o.rep ?? 0.25, u = X(1) - X(0), n0 = Math.ceil((r.x1 - r.x0) / s / 2) + 1, m0 = Math.ceil((r.y1 - r.y0) / s / 2) + 1, cx = (r.x0 + r.x1) / 2, cy = (r.y0 + r.y1) / 2;
  P.fill(r, o.ground ?? TILE.navy); g.save(); g.beginPath(); g.rect(X(r.x0), Y(r.y1), X(r.x1) - X(r.x0), Y(r.y0) - Y(r.y1)); g.clip(); g.strokeStyle = o.line ?? TILE.yellow; g.lineWidth = Math.max(1, (o.w ?? 0.02) * u); g.fillStyle = o.star ?? TILE.turq;
  for (let i = -n0; i <= n0; i++) for (let j = -m0; j <= m0; j++) { g.beginPath(); for (let k = 0; k <= 16; k++) { const a = k * Math.PI / 8, q = (k % 2 ? 0.383 : 0.5) * s * u; g.lineTo(X(cx + i * s) + Math.cos(a) * q, Y(cy + j * s) + Math.sin(a) * q); } if ((i + j) % 2 && o.star !== null) g.fill(); g.stroke(); }
  g.restore();
}

// alone in the part viewer: fields and borders of the four grounds side by side, as on the piers of a courtyard
export function build(ctx) {
  const w = 3, h = 2.2, P = tilePainter({ W: Math.round(w * 680), H: Math.round(h * 680), w, h }); P.fill(P.rect(0, 0, w, h), '#b08a5c');
  const pane = (x0, x1, pal, edge, seed, ground) => { const q = frame(P, P.rect(x0, 0.04, x1, 1.62), [[0.012, 'line', ['#14131c']], [0.09, 'run', edge], [0.01, 'line', ['#e9e4d6']], [0.01, 'line', ['#14131c']]]); ground === 'unit' ? arab(P, q, { real: true, pal, rep: q.x1 - q.x0, grid: false }) : haftRang(P, q, { pal, sym: 'xy', pitch: ground ?? 0.33, seed }); };
  pane(0.04, 0.72, 'turquoise', 'navy', 3); pane(0.76, 1.44, 'cobalt', 'white', 5); pane(1.48, 2.16, 'white', 'cobalt', 9, 0.4); pane(2.2, 2.96, 'ochre', 'turquoise', 12, 'unit');
  { const q = frame(P, P.rect(0.04, 1.66, 2.96, 2.16), [[0.012, 'line', ['#14131c']], [0.03, 'rope', ['#1f98a4', '#e9e4d6']], [0.012, 'line', ['#14131c']]]); haftRang(P, q, { pal: 'navy', sym: 'xy', pitch: 0.4, seed: 21, avoid: [shamsaPts(1.5, 1.91, 0.2, 0.2, 8, 0.05)] }); toranj(P, 1.5, 1.91, 0.18, { n: 8, pal: 'turquoise', pendants: false }); }
  return tilePanel(P, tileMaterial(shrineShared(ctx), P.texture(), null, { rough: 0.13, env: 1, glaze: { w, h, tile: 0.2 } }));
}
