// The drawing of each tiled field on the front, one function per kind of field, after photo c2017-1 at 4160 px laid flat to
// metres: the pier strips with their rosettes and paired scrolls, the corners over the arches (ribbons, sprigs or small round
// flowers), the long panels between the storeys, the squares and the star lattice of the column beside the minaret.
import { tilePainter, tileMaterial } from '../../lib/shrine/tiles.js';
import { arab } from '../../lib/shrine/ornament.js';
import { rng } from '../../tex.js';
import { shared } from './context.js';

import { khatai, lotus } from './khatai.js';
export const meta = {
  id: 'alaeddin-hossein-shrine/tile-fields', name: { fa: 'نقش کاشی‌های نما', en: 'The tile designs of the front' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code',
  sources: ['reference photo c2017-1 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#front'],
};
export const NAME_Y = [8.92, 7.89, 6.86, 5.83, 4.80, 3.75, 2.69];   // the middles of the seven names in every pier strip
const unit = (P) => P.X(1) - P.X(0);
export function flower(P, x, y, r, n, col, heart, turn = 0) { const { g, X, Y } = P, u = unit(P) * r; g.save(); g.translate(X(x), Y(y)); g.rotate(turn); g.fillStyle = col; for (let i = 0; i < n; i++) { g.rotate(Math.PI * 2 / n); g.beginPath(); g.ellipse(u * 0.6, 0, u * 0.45, u * (n < 5 ? 0.42 : 0.3), 0, 0, 7); g.fill(); } g.fillStyle = heart; g.beginPath(); g.arc(0, 0, u * 0.32, 0, 7); g.fill(); g.restore(); }
// a curl: a stem that winds into a small spiral, a split leaf at its head
function curl(P, x, y, r, a0, d, col, w, tip) {
  const { g, X, Y } = P, u = unit(P); g.strokeStyle = col; g.lineWidth = Math.max(0.8, w * u); g.lineCap = 'round'; g.beginPath(); let ex = 0, ey = 0;
  for (let t = 0; t <= 1.001; t += 0.05) { const a = a0 + d * t * 5.2, q = r * (1 - 0.72 * t); ex = x + Math.cos(a) * q; ey = y + Math.sin(a) * q; g[t ? 'lineTo' : 'moveTo'](X(ex), Y(ey)); } g.stroke();
  if (tip) { g.fillStyle = tip; g.beginPath(); g.arc(X(ex), Y(ey), Math.max(0.8, r * 0.26 * u), 0, 7); g.fill(); }
}
// a leaf with a round back and a hooked point, drawn once and mirrored by the caller
function sprig(P, x, y, l, a, col) { const { g, X, Y } = P, u = l * unit(P); g.save(); g.translate(X(x), Y(y)); g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(-u * 0.5, 0); g.bezierCurveTo(-u * 0.3, -u * 0.5, u * 0.2, -u * 0.45, u * 0.5, u * 0.12); g.bezierCurveTo(u * 0.15, -u * 0.08, -u * 0.1, u * 0.1, -u * 0.5, 0); g.fill(); g.restore(); }

// a quiet wreath where a round text of the original is not read: small plain leaves in two even rings round a flower, nothing that could be taken for a letter; r its radius
export function wreath(P, x, y, r, col, dim, heart) {
  const { g, X, Y } = P, u = unit(P) * r; for (const [n, q, l, c, o] of [[16, 0.8, 0.13, col, 0], [10, 0.48, 0.11, dim, 0.5]]) for (let i = 0; i < n; i++) { const a = (i + o) / n * Math.PI * 2; g.save(); g.translate(X(x) + Math.cos(a) * q * u, Y(y) + Math.sin(a) * q * u); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(-l * u, 0); g.quadraticCurveTo(0, -l * 0.75 * u, l * u, 0); g.quadraticCurveTo(0, l * 0.75 * u, -l * u, 0); g.fill(); g.restore(); }
  flower(P, x, y, r * 0.26, 6, col, heart);
}

// a pier strip: a guard of small marks, scrolls in pairs either side of the axis, a rosette between every two names, a pale
// scalloped crest at the head and the foot
export function vineStrip(P, x0, x1, y0, y1, o) {
  const { g, X, Y } = P, u = unit(P), R = P.rect, cx = (x0 + x1) / 2, G = o.guard ?? 0.075, hw = (x1 - x0) / 2 - G;
  P.fill(R(x0, y0, x1, y1), o.guardCol); for (const s of [-1, 1]) { const x = cx + s * (hw + G / 2); for (let y = y0 + 0.05, i = 0; y < y1; y += o.gap ?? 0.09, i++) { g.fillStyle = o.marks[i % o.marks.length]; const h = (o.mark ?? 0.026) * u; g.beginPath(); if (o.slant) { g.moveTo(X(x) - h, Y(y) + h * 0.9); g.lineTo(X(x) + h, Y(y) - h * 0.2); g.lineTo(X(x) + h, Y(y) - h * 0.9); g.lineTo(X(x) - h, Y(y) + h * 0.2); } else g.arc(X(x), Y(y), h * 0.7, 0, 7); g.fill(); } }
  const f = R(cx - hw, y0 + 0.05, cx + hw, y1 - 0.05); P.fill(f, o.ground); g.save(); g.beginPath(); g.rect(X(f.x0), Y(f.y1), 2 * hw * u, Y(f.y0) - Y(f.y1)); g.clip();
  // the guard's thin lines
  for (const s of [-1, 1]) { g.fillStyle = o.line; g.fillRect(X(cx + s * hw) - u * 0.008, Y(f.y1), u * 0.016, Y(f.y0) - Y(f.y1)); }
  // a quiet ground of hair-thin stems and dots behind the great curls, so that no place between them is bare (bl20)
  { const hh = Math.min(2.06, f.y1 - f.y0), q = R(f.x0, f.y1 - hh, f.x1, f.y1); khatai(P, q, { ground: o.ground, stem: o.leaf, stem2: o.vine, leaves: [o.leaf, o.vine], flowers: [[o.leaf, o.rose, o.heart], [o.vine2, o.rose, o.heart]], rad: [0.05, 0.12], f: 0.021, w: 0.0085, gap: 0.075, seed: 7, sym: 'xy', grid: false, line: o.vine }); const X0 = Math.round(X(f.x0)), W0 = Math.round(2 * hw * u), H0 = Y(q.y0) - Y(q.y1); for (let y = 1; y * hh < f.y1 - f.y0; y++) g.drawImage(P.cv, X0, Y(q.y1), W0, H0, X0, Y(q.y1) + y * H0, W0, H0); }
  const mids = []; for (let i = 0; i <= NAME_Y.length; i++) mids.push(i === 0 ? NAME_Y[0] + 0.55 : i === NAME_Y.length ? NAME_Y[i - 1] - 0.55 : (NAME_Y[i - 1] + NAME_Y[i]) / 2);
  for (const y of mids) {
    for (const s of [-1, 1]) for (const v of [-1, 1]) { const Q = (dx, dy, r, a, d, c, w, t) => curl(P, cx + s * dx * hw, y + v * dy, r * hw, s > 0 ? a : Math.PI - a, s * d * v, c, w, t);
      Q(0.54, 0.12, 0.4, v > 0 ? 3.4 : 2.9, -1, o.vine2, o.w * 1.3, o.dots[0]); Q(0.62, 0.36, 0.36, v > 0 ? 4.2 : 2.1, -1, o.vine, o.w * 1.1, o.dots[1]); Q(0.24, 0.3, 0.2, v > 0 ? 0.2 : -0.2, 1, o.vine2, o.w, o.dots[0]); Q(0.86, 0.23, 0.17, v > 0 ? 1.4 : -1.4, 1, o.vine, o.w * 0.9, null); Q(0.84, 0.5, 0.16, v > 0 ? 3.4 : -3.4, -1, o.vine2, o.w * 0.9, o.dots[0]);
      for (const [dx, dy, l, a, c] of [[0.56, 0.06, 0.2, 0.5, o.vine], [0.24, 0.2, 0.17, 1.2, o.leaf], [0.83, 0.27, 0.16, 1.5, o.leaf], [0.45, 0.45, 0.17, -0.5, o.vine], [0.5, 0.52, 0.17, 0.4, o.leaf], [0.13, 0.4, 0.14, 1.3, o.vine2], [0.86, 0.06, 0.15, 1.1, o.vine], [0.6, 0.24, 0.17, 0.2, o.leaf], [0.93, 0.36, 0.13, 1.6, o.vine]]) sprig(P, cx + s * dx * hw, y + v * dy, l * hw * 1.5, s * v * -a + (s < 0 ? Math.PI : 0), c); }
    // buds above and below, the rosette
    for (const v of [-1, 1]) { g.fillStyle = o.bud; g.beginPath(); g.moveTo(X(cx), Y(y + v * 0.235)); g.quadraticCurveTo(X(cx) + u * 0.075, Y(y + v * 0.11), X(cx), Y(y + v * 0.115)); g.quadraticCurveTo(X(cx) - u * 0.075, Y(y + v * 0.11), X(cx), Y(y + v * 0.235)); g.fill(); g.fillStyle = o.ground; g.beginPath(); g.arc(X(cx), Y(y + v * 0.15), u * 0.014, 0, 7); g.fill(); }
    flower(P, cx, y, o.ros ?? 0.1, 4, o.rose, o.heart, Math.PI / 4); flower(P, cx, y, 0.055, 4, o.line, o.heart); }
  for (const [y, v] of [[f.y1, -1], [f.y0, 1]]) for (let i = -3; i <= 3; i++) { const r = hw * (0.2 - Math.abs(i) * 0.012), dy = (3 - Math.abs(i)) * 0.028; g.fillStyle = o.crest; g.beginPath(); g.arc(X(cx + i * hw * 0.25), Y(y + v * (0.03 + dy)), r * u, 0, 7); g.fill(); g.fillStyle = o.rose; g.beginPath(); g.arc(X(cx + i * hw * 0.25), Y(y + v * (0.035 + dy)), r * u * 0.42, 0, 7); g.fill(); }
  g.restore(); P.tileGrid(f, 0.2);
}
export const STRIP = {
  violet: { ground: '#4040a6', guardCol: '#4d90a6', marks: ['#e2ece6', '#e2ece6'], guard: 0.06, line: '#c9cfe4', vine: '#dde0f2', vine2: '#a4aade', leaf: '#6c74c4', bud: '#c9c7d2', rose: '#c0803c', heart: '#3a2c50', crest: '#e6dcc6', dots: ['#e4e4f0', '#8fb0b4'], w: 0.009 },
  turq: { ground: '#429fb8', guardCol: '#5d4a55', marks: ['#e6dfcc', '#8d4a38', '#e6dfcc', '#3a3f6a'], slant: true, guard: 0.1, gap: 0.075, mark: 0.03, line: '#a9dcd6', vine: '#1f3f7c', vine2: '#c4e2e8', leaf: '#b6dbe2', bud: '#c4a59a', rose: '#a8655a', heart: '#d8d2c0', crest: '#eee2c0', dots: ['#9adcd4', '#6a4a5e'], w: 0.011, ros: 0.1 },
  outer: { ground: '#4a9fae', guardCol: '#8fa6ae', marks: ['#dfe6da', '#5a7f94'], guard: 0.09, line: '#b9ded8', vine: '#28508c', vine2: '#c8e2ea', leaf: '#bcdce6', bud: '#c9d8d0', rose: '#b8945c', heart: '#e4dcc4', crest: '#efe6cc', dots: ['#b4e4dc', '#4f6f94'], w: 0.01 },
};
// the corners over an arch: one half is laid out by chance once, kept clear of the arch and of its neighbours, and mirrored
export function corners(P, x0, x1, y0, y1, A, o) {
  const { g, X, Y } = P, u = unit(P), R = rng(o.seed ?? 5), hw = x1 - A.x, clip = P.rect(x0, y0, x1, y1), arc = (dx) => A.apex - (A.apex - A.spring) * Math.pow(Math.min(1, dx / (A.w / 2)), 1.75);
  P.fill(clip, o.edge ?? '#e6dfcc'); const e = o.rim ?? 0.05; P.fill(P.rect(x0 + e, y0, x1 - e, y1 - e), o.ground); g.save(); g.beginPath(); g.rect(X(Math.max(x0 + e, o.half ? A.x - 0.1 : x0 + e)), Y(y1 - e), X(x1 - e) - X(Math.max(x0 + e, o.half ? A.x - 0.1 : x0 + e)), Y(y0) - Y(y1 - e)); g.clip();
  const [fx, fy, fr] = o.flower, spots = [[hw - fx, y1 - fy, fr * 1.05]], S = o.half ? [1] : [-1, 1]; let tries = 0;
  while (spots.length < o.n && tries++ < 6000) { const r = o.r[0] + R() * (o.r[1] - o.r[0]), dx = R() * (hw - e), y = y0 + R() * (y1 - y0 - e * 0.6); if (y < arc(dx) + r * 0.2) continue; if (spots.every(([a, b, q]) => Math.hypot(a - dx, b - y) > (q + r) * (o.pack ?? 0.86))) spots.push([dx, y, r]); }
  const kinds = spots.map(() => [R(), R(), R()]);
  for (const s of S) spots.forEach(([dx, y, r], i) => { if (!i) return; const [p, q, t] = kinds[i], x = A.x + s * dx, a = s > 0 ? q * 6.28 : Math.PI - q * 6.28;
    if (o.kind === 'ribbon') { const d = p < 0.5 ? 1 : -1; curl(P, x, y, r, a, s * d, o.shade, 0.03, null); curl(P, x, y, r, a, s * d, o.line, 0.0165, o.cols[i % o.cols.length]); for (const k of [0.9, 2.4, 3.9]) sprig(P, x + Math.cos(a + s * d * k) * r * 0.78, y + Math.sin(a + s * d * k) * r * 0.78, r * 0.8, -(a + s * d * k) + s * 1.1, o.line); if (i % 2 === 0) flower(P, x, y, r * 0.55, 5, o.cols[1], o.cols[0], a); }
    else if (o.kind === 'round') { if (p < 0.62) { g.fillStyle = o.cols[i % o.cols.length]; g.beginPath(); g.arc(X(x), Y(y), r * 0.62 * u, 0, 7); g.fill(); flower(P, x, y, r * 0.55, 6, o.line, o.heart, a); } else { sprig(P, x, y, r * 2.1, a, o.line); sprig(P, x, y - r * 0.4, r * 1.4, a + 0.9, o.leaf); } }
    else { curl(P, x, y, r * 0.95, a, p < 0.5 ? 1 : -1, o.stem, 0.012, null); if (p < 0.5) { sprig(P, x, y, r * 1.5, a, o.line); sprig(P, x + r * 0.3 * s, y - r * 0.3, r * 1.1, a + 1.3, o.line); } else flower(P, x, y, r * 0.62, 5, o.cols[i % o.cols.length], o.heart, t * 6); } });
  // the great flower of the corner: four pointed petals set as a lozenge, a second one in it
  for (const s of S) { const x = A.x + s * (hw - fx), y = y1 - fy, pet = (r, col, w) => { g.save(); g.translate(X(x), Y(y)); g.fillStyle = col; for (let i = 0; i < 8; i++) { const q = r * (i % 2 ? 0.8 : 1), z = w * 0.62; g.rotate(Math.PI / 4); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(q * u * z, -q * u * 0.2, q * u * z, -q * u * 0.72, 0, -q * u); g.bezierCurveTo(-q * u * z, -q * u * 0.72, -q * u * z, -q * u * 0.2, 0, 0); g.fill(); } g.restore(); };
    if (o.kind === 'ribbon') { lotus(g, X(x), Y(y), fr * 1.15 * u, s * Math.PI / 4, [o.fEdge, o.fCol, o.fIn], '#7a3420'); lotus(g, X(x - s * fr * 0.08), Y(y - fr * 0.08), fr * 0.82 * u, s * Math.PI / 4, [o.fIn, o.fCol, o.fEdge], o.fEdge); continue; } pet(fr * 1.18, o.fEdge, 0.72); pet(fr, o.fCol, 0.62); flower(P, x, y, fr * 0.62, 4, o.fIn, o.heart, Math.PI / 4); }
  g.restore(); P.tileGrid(clip, 0.2); P.outline([[A.x - A.w / 2 - 0.03, A.spring - 0.4], ...Array.from({ length: 33 }, (_, i) => { const t = i / 16 - 1; return [A.x + t * (A.w / 2 + 0.03), arc(Math.abs(t) * A.w / 2) + 0.03]; }), [A.x + A.w / 2 + 0.03, A.spring - 0.4]], o.lip ?? '#3a2c50', 0.04);
}
// the long panel between the storeys: one long cartouche with a lobed head at both ends on turquoise corners; in it small ring
// flowers, two lozenges, a round flower in each head and a dark medallion in the middle (its name: medallions.js)
export function cartouche(P, x0, x1, y0, y1, o) {
  const { g, X, Y } = P, u = unit(P), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = (x1 - x0) / 2, h = (y1 - y0) / 2, R = rng(o.seed ?? 9), b = 0.055;
  P.fill(P.rect(x0, y0, x1, y1), o.rim[0]); for (let x = x0 + 0.03, i = 0; x < x1; x += 0.06, i++) for (const y of [y0 + b / 2, y1 - b / 2]) { g.fillStyle = o.rim[1 + i % (o.rim.length - 1)]; g.fillRect(X(x) - 0.016 * u, Y(y) - 0.014 * u, 0.032 * u, 0.028 * u); }
  arab(P, P.rect(x0 + b, y0 + b, x1 - b, y1 - b), { ground: '#2f86a4', line: '#8fd0cc', cols: ['#1d5f94', '#c9e4d8', '#1d5f94'], rep: 0.3, weight: 0.9, grid: false });
  const H = h - b - 0.012, L = []; for (const [t, v] of [[0, 1], [0.6, 1], [0.68, 0.9], [0.72, 0.62], [0.745, 0.5], [0.77, 0.62], [0.82, 0.72], [0.88, 0.66], [0.93, 0.36], [0.975, 0]]) L.push([t * w, v * H]);
  const pts = [...L.map(([a, c]) => [cx + a, cy + c]), ...[...L].reverse().slice(1).map(([a, c]) => [cx + a, cy - c]), ...L.slice(1).map(([a, c]) => [cx - a, cy - c]), ...[...L].reverse().slice(1, -1).map(([a, c]) => [cx - a, cy + c])];
  P.fill(P.rect(x0, y0, x1, y1), o.ground, pts); g.save(); g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](X(x), Y(y))); g.clip();
  const spots = []; for (let i = 0; i < 2600 && spots.length < 74; i++) { const a = (0.2 + R() * 0.5) * w, c = (R() * 2 - 1) * H * 0.84, r = 0.021 + R() * 0.009; if (Math.abs(a - 0.45 * w) + Math.abs(c) * 1.1 > 0.14 && spots.every(([p, q]) => Math.hypot(p - a, q - c) > 0.062)) spots.push([a, c, r]); }
  spots.forEach(([a, c, r], i) => { for (const s of [-1, 1]) { const x = cx + s * a, y = cy + c; g.strokeStyle = '#d8cdb8'; g.lineWidth = Math.max(0.7, 0.0045 * u); g.beginPath(); g.arc(X(x), Y(y), r * 1.5 * u, i, i + 3.4); g.stroke(); flower(P, x, y, r, 6, '#e2d6bc', i % 3 ? '#a4553c' : '#2f7f94', i); } });
  for (const s of [-1, 1]) { const x = cx + s * 0.45 * w, q = 0.085; g.fillStyle = '#d8dcd0'; g.beginPath(); g.moveTo(X(x - q), Y(cy)); g.lineTo(X(x), Y(cy + q * 1.5)); g.lineTo(X(x + q), Y(cy)); g.lineTo(X(x), Y(cy - q * 1.5)); g.fill(); g.fillStyle = '#4d6c94'; g.beginPath(); g.moveTo(X(x - q * 0.7), Y(cy)); g.lineTo(X(x), Y(cy + q)); g.lineTo(X(x + q * 0.7), Y(cy)); g.lineTo(X(x), Y(cy - q)); g.fill(); flower(P, cx + s * 0.84 * w, cy, 0.085, 8, '#d9b9a2', '#8d4a38'); flower(P, cx + s * 0.84 * w, cy, 0.05, 6, '#efe4cc', '#8d4a38'); }
  if (o.core) { g.fillStyle = o.core; g.beginPath(); for (let i = 0; i <= 80; i++) { const a = i / 80 * Math.PI * 2, r = 1 + 0.07 * Math.abs(Math.cos(a * 5)); g.lineTo(X(cx + Math.cos(a) * 0.29 * r), Y(cy + Math.sin(a) * H * 0.86 * r)); } g.fill(); }
  if (o.sprays) for (const s of [-1, 1]) { curl(P, cx + s * 0.1, cy, 0.075, s > 0 ? 0.4 : Math.PI - 0.4, s, '#dfe6d6', 0.012, '#dfe6d6'); sprig(P, cx + s * 0.2, cy, 0.09, s * 0.7, '#dfe6d6'); }
  g.restore(); P.outline(pts, '#e9e2cf', 0.016);
}
// the squares of the column beside the minaret. 'suns': a pale disc and four blue hooked leaves on cream; 'petals': four great
// turquoise petals set crosswise round a rust disc, in a pale frame
export function square(P, x0, x1, y0, y1, kind) {
  const { g, X, Y } = P, u = unit(P), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = (x1 - x0) / 2, disc = (r, col) => { g.fillStyle = col; g.beginPath(); g.arc(X(cx), Y(cy), r * u, 0, 7); g.fill(); };
  if (kind === 'suns') {
    P.fill(P.rect(x0, y0, x1, y1), '#8fa6a8'); arab(P, P.rect(x0 + 0.05, y0 + 0.05, x1 - 0.05, y1 - 0.05), { ground: '#a99f7c', line: '#d9cfb0', cols: ['#7fb0a8', '#b8805c', '#e6dcc0'], rep: 0.24, weight: 0.9, grid: false });
    for (const a of [0.25, 0.75, 1.25, 1.75]) { const A = a * Math.PI, x = cx + Math.cos(A) * w * 0.68, y = cy + Math.sin(A) * w * 0.68; g.fillStyle = '#34549c'; g.save(); g.translate(X(x), Y(y)); g.rotate(-A + Math.PI / 2); g.beginPath(); g.ellipse(0, 0, 0.15 * u, 0.095 * u, 0, 0, 7); g.fill(); g.restore(); wreath(P, x, y, 0.082, '#8fa8d8', '#6f8ac4', '#34549c'); }   // each bears a white word on the original, not read
    disc(0.175, '#7fb8ae'); wreath(P, cx, cy, 0.155, '#d6e8dc', '#a9d0c6', '#5f9c92'); P.outline(Array.from({ length: 40 }, (_, i) => [cx + Math.cos(i / 40 * 6.283) * 0.175, cy + Math.sin(i / 40 * 6.283) * 0.175]), '#dfe6d6', 0.012);
  } else {
    P.fill(P.rect(x0, y0, x1, y1), '#6fb4b4'); for (let i = 0; i < 9; i++) for (const [x, y] of [[x0 + (i + 0.5) / 9 * 2 * w, y0 + 0.045], [x0 + (i + 0.5) / 9 * 2 * w, y1 - 0.045], [x0 + 0.045, y0 + (i + 0.5) / 9 * (y1 - y0)], [x1 - 0.045, y0 + (i + 0.5) / 9 * (y1 - y0)]]) flower(P, x, y, 0.022, 4, '#dfe6d6', '#2f74a4');
    const r = P.rect(x0 + 0.09, y0 + 0.09, x1 - 0.09, y1 - 0.09); arab(P, r, { ground: '#a89a86', line: '#dccfb4', cols: ['#8d6a50', '#7fb0a8', '#dccfb4'], rep: 0.2, weight: 0.9, grid: false }); g.save(); g.beginPath(); g.rect(X(r.x0), Y(r.y1), X(r.x1) - X(r.x0), Y(r.y0) - Y(r.y1)); g.clip();
    for (const a of [0.25, 0.75, 1.25, 1.75]) { const A = a * Math.PI, x = cx + Math.cos(A) * w * 0.6, y = cy + Math.sin(A) * w * 0.6; for (const [k, c] of [[1, '#dfe6d6'], [0.93, '#3b93b8']]) for (const d of [-0.42, 0, 0.42]) { g.fillStyle = c; g.beginPath(); g.arc(X(x + Math.cos(A + 1.57) * d * 0.23 + (d ? 0 : Math.cos(A) * 0.035)), Y(y + Math.sin(A + 1.57) * d * 0.23 + (d ? 0 : Math.sin(A) * 0.035)), 0.112 * k * u, 0, 7); g.fill(); } flower(P, x, y, 0.07, 5, '#8fd0d8', '#8d4a5c', A); for (const d of [-1, 1]) sprig(P, x + Math.cos(A + 1.57) * d * 0.09, y + Math.sin(A + 1.57) * d * 0.09, 0.1, -A + d, '#bfe2e0'); }
    g.restore(); disc(0.155, '#a9745a'); flower(P, cx, cy, 0.13, 8, '#c9a07c', '#6d4a48'); flower(P, cx, cy, 0.07, 6, '#e0cfae', '#8d4a38'); }
}
// the low panel with its ogee medallion: blue-rimmed, a small lobe either side, a green disc whose words are not read
export function ogee(P, x0, x1, y0, y1) {
  const { g, X, Y } = P, u = unit(P), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; arab(P, P.rect(x0, y0, x1, y1), { ground: '#4a9fa8', line: '#a9d8cc', cols: ['#2f74a4', '#dfe0c4', '#2f74a4'], rep: 0.25, weight: 0.8, grid: false });
  g.fillStyle = '#2c4f94'; for (const s of [-1, 1]) { g.beginPath(); g.arc(X(cx + s * 0.27), Y(cy), 0.115 * u, 0, 7); g.fill(); } g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 2, r = 0.2 + 0.05 * Math.pow(Math.abs(Math.sin(a)), 9); g.lineTo(X(cx + Math.cos(a) * r), Y(cy + Math.sin(a) * r)); } g.fill();
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) flower(P, cx + s * (0.27 + Math.cos(i) * 0.065), cy + Math.sin(i * 1.0) * 0.065, 0.022, 5, i % 2 ? '#efe6d2' : '#d9a08a', '#8d4a38'); g.fillStyle = '#4d9a86'; g.beginPath(); g.arc(X(cx), Y(cy), 0.135 * u, 0, 7); g.fill(); wreath(P, cx, cy, 0.12, '#c9e0d0', '#93c4b2', '#2f7a68');
}
// the star lattice of the tall panel: pale turquoise ten-petalled rosettes on a three-way net, small cream hexagons and rust kites
// between them; `pale` for the washed-out one below
export function rosettes(P, r, o) {
  const { g, X, Y } = P, u = unit(P), s = o.rep ?? 0.29, dy = s * 0.866; P.fill(r, o.ground); g.save(); g.beginPath(); g.rect(X(r.x0), Y(r.y1), X(r.x1) - X(r.x0), Y(r.y0) - Y(r.y1)); g.clip(); const cx = (r.x0 + r.x1) / 2, m = Math.ceil((r.y1 - r.y0) / dy) + 1;
  for (let j = -1; j < m; j++) for (let i = -4; i <= 4; i++) { const x = cx + (i + (j % 2 ? 0.5 : 0)) * s, y = r.y0 + (j + 0.5) * dy; g.strokeStyle = o.net; g.lineWidth = Math.max(0.8, 0.012 * u); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.beginPath(); g.moveTo(X(x), Y(y)); g.lineTo(X(x + Math.cos(a) * s / 2), Y(y + Math.sin(a) * s / 2)); g.stroke(); const hx = x + Math.cos(a + 0.5236) * s * 0.577, hy = y + Math.sin(a + 0.5236) * s * 0.577; g.fillStyle = o.hex; g.beginPath(); for (let q = 0; q < 6; q++) g.lineTo(X(hx + Math.cos(q * 1.047) * s * 0.13), Y(hy + Math.sin(q * 1.047) * s * 0.13)); g.fill(); g.fillStyle = o.kite; g.beginPath(); g.arc(X(x + Math.cos(a) * s / 2), Y(y + Math.sin(a) * s / 2), s * 0.075 * u, 0, 7); g.fill(); } }
  for (let j = -1; j < m; j++) for (let i = -4; i <= 4; i++) { const x = cx + (i + (j % 2 ? 0.5 : 0)) * s, y = r.y0 + (j + 0.5) * dy; g.fillStyle = o.star; g.strokeStyle = o.net; g.lineWidth = Math.max(0.8, 0.014 * u); g.beginPath(); for (let k = 0; k < 20; k++) { const a = k * Math.PI / 10, q = s * (k % 2 ? 0.2 : 0.29); g.lineTo(X(x + Math.cos(a) * q), Y(y + Math.sin(a) * q)); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = o.eye; g.beginPath(); g.arc(X(x), Y(y), s * 0.07 * u, 0, 7); g.fill(); }
  g.restore();
}
// alone in the part viewer: one of each kind on a plate
export function build(ctx) {
  const C = shared(ctx), P = tilePainter({ W: 1024, H: 1024, w: 9, h: 9, seed: 3 }); P.brick(P.rect(0, 0, 9, 9), '#c8ae7c'); vineStrip(P, 0.2, 0.84, 1.7, 9, STRIP.violet); vineStrip(P, 1.1, 2.06, 1.7, 9, STRIP.turq); vineStrip(P, 2.3, 3.06, 1.7, 9, STRIP.outer);
  cartouche(P, 3.4, 6.04, 8, 8.56, { ground: '#7a5a5c', rim: ['#e6dfcc', '#4a3a40', '#e6dfcc'], core: '#2b5f50', sprays: true }); square(P, 3.4, 4.3, 6.8, 7.7, 'suns'); square(P, 4.6, 5.5, 6.7, 7.7, 'petals'); ogee(P, 5.8, 6.7, 7, 7.5); rosettes(P, P.rect(3.4, 4, 4.3, 6.5), { ground: '#a07a60', net: '#d9cdb0', hex: '#d8c6a2', kite: '#b0563c', star: '#8fb6ac', eye: '#dfe4d2' }); return tileMaterial(C.S, P.texture(), null);
}
