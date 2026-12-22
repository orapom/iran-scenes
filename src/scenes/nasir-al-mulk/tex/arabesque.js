// The drawing kit of the Nasir al-Mulk tile panels: crisp scrollwork (islimi), rounded roses and small blossoms, cusped
// medallions, vases of flowers, borders and glazed-brick edges, as the Qajar painters of Shiraz laid them out (r13, r14,
// r19, r23, r30, r35, r37, r38). Everything is measured in metres (g is scaled first), so each drawing keeps its true size.
// (A helper, not a part: no meta, no build.)
export const TAU = Math.PI * 2;
export const INK = { cobalt: '#2c4688', blue: '#5570ad', sky: '#8fa9cf', lav: '#a9a8c6', cream: '#ece0c4', white: '#f4eede', rose: '#c25a7c', pink: '#e09bab', deep: '#7d2f4f',
  gold: '#d8a83c', ochre: '#b98a3c', turq: '#2f98a0', aqua: '#7cc0bd', green: '#4f7d52', black: '#1c1c2c', brick: '#d9c79c', brown: '#6b4a34' };

// a rose as the painters of Shiraz drew it: rings of overlapping petals, each light at its lip and darker behind, a tight heart
export function rose(g, x, y, r, c = [INK.rose, INK.pink, INK.deep], rot = 0) {
  if (r < 0.012) { g.fillStyle = c[1]; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = c[0]; g.beginPath(); g.arc(x, y, r * 0.62, 0, TAU); g.fill(); g.fillStyle = c[2]; g.beginPath(); g.arc(x, y, r * 0.25, 0, TAU); g.fill(); return; }
  for (const [n, q, s] of [[7, 0.60, 0.46], [6, 0.40, 0.38], [5, 0.22, 0.28], [3, 0.09, 0.18]]) for (let i = 0; i < n; i++) {
    const a = rot + (i + n * 0.37) / n * TAU, X = x + Math.cos(a) * r * q, Y = y + Math.sin(a) * r * q;
    for (const [k, f, d] of [[1, 2, 0], [0.9, 1, 0], [0.74, 0, 0.14]]) { g.fillStyle = c[f]; g.beginPath(); g.ellipse(X - Math.cos(a) * r * s * d, Y - Math.sin(a) * r * s * d, r * s * 0.78 * k, r * s * k, a, 0, TAU); g.fill(); }
  }
  g.fillStyle = c[2]; g.beginPath(); g.arc(x, y, r * 0.08, 0, TAU); g.fill();
}
// a small open blossom of n round petals
export function blossom(g, x, y, r, c1, c2, n = 5, rot = 0) {
  g.fillStyle = c1; for (let i = 0; i < n; i++) { const a = rot + i / n * TAU; g.beginPath(); g.arc(x + Math.cos(a) * r * 0.58, y + Math.sin(a) * r * 0.58, r * 0.42, 0, TAU); g.fill(); }
  g.fillStyle = c2; g.beginPath(); g.arc(x, y, r * 0.32, 0, TAU); g.fill();
}
export function leaf(g, x, y, l, a, c) {
  const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l, nx = -Math.sin(a) * l * 0.32, ny = Math.cos(a) * l * 0.32;
  g.fillStyle = c; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + X) / 2 + nx, (y + Y) / 2 + ny, X, Y); g.quadraticCurveTo((x + X) / 2 - nx, (y + Y) / 2 - ny, x, y); g.fill();
}
// one spiral stem from radius r inward, leaves on its outside, a flower at its eye
export function scroll(g, x, y, r, a0, dir, pal, k = 0) {
  g.strokeStyle = pal.stem[k % pal.stem.length]; g.lineWidth = Math.max(r * 0.07, 0.0035); g.lineCap = 'round'; g.beginPath();
  const N = 30, turn = 1.45 * TAU, at = (t) => { const q = r * (1 - 0.68 * t), a = a0 + dir * t * turn; return [x + Math.cos(a) * q, y + Math.sin(a) * q, a]; };
  for (let i = 0; i <= N; i++) { const [X, Y] = at(i / N); i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke();
  for (let i = 1; i < 12; i++) { const [X, Y, a] = at(i / 13), l = r * (0.46 - 0.016 * i); leaf(g, X, Y, l, a + dir * (Math.PI / 2 + (i % 2 ? -0.75 : 0.95)), pal.leaf[(i + k) % pal.leaf.length]); }
  for (const t of [0.22, 0.52, 0.8]) { const [X, Y, a] = at(t); blossom(g, X + Math.cos(a) * r * 0.16, Y + Math.sin(a) * r * 0.16, r * 0.13, pal.small[(k + (t * 10 | 0)) % pal.small.length], pal.eye, 5, a); }
  const f = pal.flower[k % pal.flower.length]; rose(g, x, y, r * 0.36, f, a0);
}
// a ground filled with scrolls set in rows, neighbours turning against each other so that their stems run on
export function scrolls(g, x0, y0, x1, y1, r, pal, seed = 0) {
  const nx = Math.ceil((x1 - x0) / (2 * r)) + 1, ny = Math.ceil((y1 - y0) / (1.74 * r)) + 1;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = x0 + (i + (j % 2) / 2) * 2 * r, y = y0 + j * 1.74 * r, k = i * 3 + j * 5 + seed, s = (i + j) % 2 ? 1 : -1;
    scroll(g, x, y, r * 0.97, (j % 2 ? 0.5 : 0) + (i % 3) * 2.1, s, pal, k);
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {     // blossoms in the gaps
    const x = x0 + (i + 0.5 + (j % 2) / 2) * 2 * r, y = y0 + (j + 0.36) * 1.74 * r; blossom(g, x, y, r * 0.2, pal.small[(i + j) % pal.small.length], pal.eye, 6, i);
  }
}
// palettes: the grounds that alternate on the building
export const PAL = {
  lav: { ground: '#a7a9c4', stem: [INK.cobalt, INK.white], leaf: [INK.turq, INK.cobalt, INK.white, INK.green], flower: [[INK.rose, INK.pink, INK.deep], [INK.white, INK.pink, INK.rose], [INK.gold, INK.cream, INK.ochre]], small: [INK.white, INK.pink, INK.cobalt, INK.gold], eye: INK.gold },
  gold: { ground: '#d9c48e', stem: [INK.cobalt, INK.turq], leaf: [INK.turq, INK.blue, INK.green, INK.rose], flower: [[INK.rose, INK.pink, INK.deep], [INK.blue, INK.sky, INK.cobalt], [INK.white, INK.pink, INK.rose]], small: [INK.rose, INK.cobalt, INK.white, INK.turq], eye: INK.gold },
  cobalt: { ground: '#34508f', stem: [INK.cream, INK.gold], leaf: [INK.aqua, INK.cream, INK.sky, INK.turq], flower: [[INK.rose, INK.pink, INK.deep], [INK.cream, INK.pink, INK.rose], [INK.gold, INK.cream, INK.rose]], small: [INK.cream, INK.pink, INK.gold, INK.aqua], eye: INK.gold },
  rose: { ground: '#b9687c', stem: [INK.cream, INK.cobalt], leaf: [INK.turq, INK.cream, INK.cobalt, INK.aqua], flower: [[INK.cream, INK.pink, INK.deep], [INK.blue, INK.sky, INK.cobalt], [INK.gold, INK.cream, INK.deep]], small: [INK.cream, INK.gold, INK.cobalt, INK.pink], eye: INK.gold },
  cream: { ground: '#e6d9bb', stem: [INK.cobalt, INK.green], leaf: [INK.turq, INK.green, INK.blue, INK.rose], flower: [[INK.rose, INK.pink, INK.deep], [INK.blue, INK.sky, INK.cobalt], [INK.gold, INK.cream, INK.rose]], small: [INK.rose, INK.cobalt, INK.gold, INK.turq], eye: INK.gold },
};
// a pointed, cusped medallion (toranj): its outline, half width w, half height h
export function medallion(g, x, y, w, h, fill, line, inner) {
  g.beginPath(); const N = 96; for (let i = 0; i <= N; i++) { const a = i / N * TAU, c = Math.cos(a), s = Math.sin(a), cusp = 0.86 + 0.09 * Math.abs(Math.cos(4 * a)), tip = 0.16 * Math.pow(Math.abs(s), 14); g.lineTo(x + w * c * cusp, y + h * s * (cusp + tip)); } g.closePath();
  g.fillStyle = fill; g.fill(); if (inner) { g.save(); g.clip(); inner(); g.restore(); g.beginPath(); for (let i = 0; i <= N; i++) { const a = i / N * TAU, c = Math.cos(a), s = Math.sin(a), cusp = 0.86 + 0.09 * Math.abs(Math.cos(4 * a)), tip = 0.16 * Math.pow(Math.abs(s), 14); g.lineTo(x + w * c * cusp, y + h * s * (cusp + tip)); } g.closePath(); }
  g.strokeStyle = line; g.lineWidth = Math.min(0.022, Math.min(w, h) * 0.065); g.stroke();
}
// a bouquet of roses, irises and small flowers in a footed vase; its foot at (x, y), h high
export function vase(g, x, y, h, c = {}) {
  const b = c.body || INK.cobalt, s = h; g.lineCap = 'round';
  for (let i = 0; i < 17; i++) { const a = -Math.PI / 2 + (i / 16 - 0.5) * 2.3, L = s * (0.34 + 0.3 * ((i * 7) % 5) / 4), X = x + Math.cos(a) * L * 0.8, Y = y - s * 0.33 + Math.sin(a) * L; g.strokeStyle = INK.green; g.lineWidth = s * 0.012; g.beginPath(); g.moveTo(x, y - s * 0.3); g.quadraticCurveTo(x + (X - x) * 0.25, Y + s * 0.08, X, Y); g.stroke(); leaf(g, x + (X - x) * 0.6, y - s * 0.33 + (Y - y + s * 0.33) * 0.6, s * 0.09, a + (i % 2 ? 0.9 : -0.9), i % 3 ? INK.green : INK.turq); }
  for (let i = 0; i < 17; i++) { const a = -Math.PI / 2 + (i / 16 - 0.5) * 2.3, L = s * (0.34 + 0.3 * ((i * 7) % 5) / 4), X = x + Math.cos(a) * L * 0.8, Y = y - s * 0.33 + Math.sin(a) * L; i % 3 === 1 ? blossom(g, X, Y, s * 0.045, INK.blue, INK.gold, 5, i) : rose(g, X, Y, s * (i % 3 ? 0.05 : 0.066), i % 4 === 2 ? [INK.gold, INK.cream, INK.ochre] : [INK.rose, INK.pink, INK.deep], i); }
  g.fillStyle = b; g.beginPath(); g.moveTo(x - s * 0.05, y - s * 0.32); g.bezierCurveTo(x - s * 0.07, y - s * 0.26, x - s * 0.16, y - s * 0.22, x - s * 0.13, y - s * 0.12); g.quadraticCurveTo(x - s * 0.09, y - s * 0.05, x - s * 0.03, y - s * 0.04); g.lineTo(x - s * 0.07, y); g.lineTo(x + s * 0.07, y); g.lineTo(x + s * 0.03, y - s * 0.04); g.quadraticCurveTo(x + s * 0.09, y - s * 0.05, x + s * 0.13, y - s * 0.12); g.bezierCurveTo(x + s * 0.16, y - s * 0.22, x + s * 0.07, y - s * 0.26, x + s * 0.05, y - s * 0.32); g.closePath(); g.fill();
  g.strokeStyle = INK.gold; g.lineWidth = s * 0.014; g.stroke(); blossom(g, x, y - s * 0.16, s * 0.05, INK.cream, INK.rose, 6);
}
// a narrow border along a path (points in metres): a coloured band with a chain of small blossoms between two fine lines
export function chain(g, pts, w, ground, c1, c2, line = INK.cream) {
  const path = () => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); };
  g.lineJoin = 'miter'; g.lineCap = 'butt'; path(); g.strokeStyle = line; g.lineWidth = w; g.stroke(); path(); g.strokeStyle = ground; g.lineWidth = w * 0.76; g.stroke();
  let d = w * 0.6, n = 0; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], L = Math.hypot(x1 - x0, y1 - y0); while (d < L) { blossom(g, x0 + (x1 - x0) * d / L, y0 + (y1 - y0) * d / L, w * 0.27, n++ % 2 ? c1 : c2, INK.gold, 5); d += w * 0.95; } d -= L; }
}
// the rope of glazed bricks that edges the arches: cream bricks set on end, a turquoise one now and then (r14, r35)
export function brickRope(g, pts, w) {
  let d = 0, n = 0; const step = w * 0.55; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0); while (d < L) { g.save(); g.translate(x0 + (x1 - x0) * d / L, y0 + (y1 - y0) * d / L); g.rotate(a); g.fillStyle = '#54685a'; g.fillRect(-step / 2, -w / 2, step, w); g.fillStyle = n++ % 5 === 4 ? '#5f9c98' : ['#e0d0a4', '#d6c394', '#e6d8b0'][n % 3]; g.fillRect(-step * 0.4, -w * 0.47, step * 0.8, w * 0.94); g.restore(); d += step; } d -= L; }
}
// the joints of the 20 cm tiles and the glaze's unevenness over a drawing w x h
export function glaze(g, w, h, R, t = 0.2) {
  g.strokeStyle = 'rgba(46,40,44,0.34)'; g.lineWidth = 0.0035; for (let x = t; x < w; x += t) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = t; y < h; y += t) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  for (let y = 0; y < h; y += t) for (let x = 0; x < w; x += t) { const k = R(); g.fillStyle = k < 0.5 ? `rgba(30,24,40,${0.07 * (0.5 - k) * 2})` : `rgba(255,250,235,${0.08 * (k - 0.5) * 2})`; g.fillRect(x, y, t, t); }
}
