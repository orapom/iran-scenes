// The knot chart: a carpet as its designer draws it, one colour a knot. Shapes are given in millimetres (or in knots: `mm` 1) and land on the knots whose middle they cover, hard-edged, as knots are.
// Runs in the browser, in a worker and in node. Nothing here knows about three.js.
//   const c = new Chart(1050, 1400, { mm: [0.7, 0.7], colours: { ground: '#c8b48f', ink: '#2b2026' } });      // knots across, knots along; knots a millimetre each way
//   c.area([[0, 0], [30, 0], [30, 20]], 'ink'); c.line(pts, 3, 'ink'); c.disc(x, y, r, 'ink'); c.at({ x, y, turn, flip, size }, () => motif(c));

export const smooth = (p, closed = true, n = 6) => {   // a calm curve through the points
  const N = p.length, out = [], g = (i) => (closed ? p[(i + N) % N] : p[Math.max(0, Math.min(N - 1, i))]);
  for (let i = 0; i < (closed ? N : N - 1); i++) { const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    for (let k = 0; k < n; k++) { const t = k / n, q = t * t, r = q * t; out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * q + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * r))); } }
  if (!closed) out.push(p[N - 1]); return out;
};
export const mirrorX = (p) => p.map(([x, y]) => [-x, y]).reverse();
// scallops along a guide line: arcs of about `pitch` between points on it, swelling to its left side by `bulge` (share of the pitch)
export const scallops = (guide, pitch, bulge = 0.32, n = 8) => {
  const L = [0]; for (let i = 1; i < guide.length; i++) L.push(L[i - 1] + Math.hypot(guide[i][0] - guide[i - 1][0], guide[i][1] - guide[i - 1][1]));
  const T = L[L.length - 1], m = Math.max(1, Math.round(T / pitch)), at = (s) => { let i = 1; while (i < L.length - 1 && L[i] < s) i++; const f = (s - L[i - 1]) / (L[i] - L[i - 1] || 1); return [0, 1].map((j) => guide[i - 1][j] + (guide[i][j] - guide[i - 1][j]) * f); }, out = [];
  for (let k = 0; k < m; k++) { const a = at(T * k / m), b = at(T * (k + 1) / m), d = [b[0] - a[0], b[1] - a[1]];
    for (let j = 0; j < n; j++) { const t = j / n, h = Math.pow(Math.sin(Math.PI * t), 0.7) * bulge; out.push([a[0] + d[0] * t + d[1] * h, a[1] + d[1] * t - d[0] * h]); } }
  out.push(guide[guide.length - 1]); return out;
};

export class Chart {
  constructor(w, h, { mm = [1, 1], colours = {}, ground } = {}) {
    this.w = w; this.h = h; this.sx = mm[0]; this.sy = mm[1]; this.px = new Uint8Array(w * h); this.names = []; this.hex = []; this.M = [1, 0, 0, 1, 0, 0]; this.mask = null; this.want = 0;
    for (const k in colours) this.colour(k, colours[k]); if (ground) this.px.fill(this.id(ground));
  }
  colour(name, hex) { const i = this.names.indexOf(name); if (i >= 0) { this.hex[i] = hex; return i; } this.names.push(name); this.hex.push(hex); return this.names.length - 1; }
  id(c) { if (typeof c === 'number') return c; const i = this.names.indexOf(c); if (i < 0) throw new Error('carpets: no colour ' + c); return i; }
  at({ x = 0, y = 0, turn = 0, flip = false, size = 1, sx = 1, sy = 1 }, fn) {
    const o = this.M, a = turn * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), X = size * sx * (flip ? -1 : 1), Y = size * sy, m = [c * X, s * X, -s * Y, c * Y, x, y];
    this.M = [o[0] * m[0] + o[2] * m[1], o[1] * m[0] + o[3] * m[1], o[0] * m[2] + o[2] * m[3], o[1] * m[2] + o[3] * m[3], o[0] * m[4] + o[2] * m[5] + o[4], o[1] * m[4] + o[3] * m[5] + o[5]]; fn(this); this.M = o; return this;
  }
  within(mask, want, fn) { const a = this.mask, b = this.want; this.mask = mask; this.want = want; fn(this); this.mask = a; this.want = b; return this; }   // paint only where mask (a zone map) has this number
  P(p) { const m = this.M; return [(m[0] * p[0] + m[2] * p[1] + m[4]) * this.sx, (m[1] * p[0] + m[3] * p[1] + m[5]) * this.sy]; }
  set(i, c) { if (!this.mask || this.mask[i] === this.want) this.px[i] = c; }
  area(pts, col) { return this.poly(pts.map((p) => this.P(p)), this.id(col)); }
  poly(q, c) {   // q in knots; a knot is in when its middle is (non-zero winding)
    let y0 = 1e9, y1 = -1e9; for (const p of q) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const n = q.length, w = this.w; for (let y = Math.max(0, Math.ceil(y0 - 0.5)); y <= Math.min(this.h - 1, Math.floor(y1 - 0.5)); y++) { const Y = y + 0.5, X = [];
      for (let i = 0; i < n; i++) { const a = q[i], b = q[(i + 1) % n]; if ((a[1] <= Y) !== (b[1] <= Y)) X.push([a[0] + (Y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]), a[1] <= Y ? 1 : -1]); }
      X.sort((a, b) => a[0] - b[0]); let k = 0; for (let i = 0; i < X.length - 1; i++) { k += X[i][1]; if (k) for (let x = Math.max(0, Math.ceil(X[i][0] - 0.5)); x <= Math.min(w - 1, Math.floor(X[i + 1][0] - 0.5)); x++) this.set(y * w + x, c); } } return this;
  }
  // a line of a breadth in mm (one number, or one for each point); at least one knot broad, so that a hairline never breaks
  line(pts, br, col, closed = false) {
    const c = this.id(col), m = this.M, z = Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])), Q = pts.map((p) => this.P(p)), B = (i) => Math.max(0.52, (Array.isArray(br) ? br[Math.min(i, br.length - 1)] : br) * z * Math.min(this.sx, this.sy) / 2), w = this.w; if (closed) Q.push(Q[0]);
    for (let i = 0; i < Q.length - 1; i++) { const a = Q[i], b = Q[i + 1], ra = B(i), rb = B(closed && i === Q.length - 2 ? 0 : i + 1), r = Math.max(ra, rb), dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1e-9;
      for (let y = Math.max(0, Math.floor(Math.min(a[1], b[1]) - r)); y <= Math.min(this.h - 1, Math.ceil(Math.max(a[1], b[1]) + r)); y++) for (let x = Math.max(0, Math.floor(Math.min(a[0], b[0]) - r)); x <= Math.min(w - 1, Math.ceil(Math.max(a[0], b[0]) + r)); x++) {
        const px = x + 0.5 - a[0], py = y + 0.5 - a[1], t = Math.max(0, Math.min(1, (px * dx + py * dy) / L)), ex = px - t * dx, ey = py - t * dy, q = ra + (rb - ra) * t; if (ex * ex + ey * ey < q * q) this.set(y * w + x, c); } } return this;
  }
  // short stitches across a line, on its left or right (`side` 1, -1), as weavers of Tabriz set a contour off: colours by turns
  hairs(pts, side, len, step, cols, br = 1.5) { let k = 0, left = 0; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-6) continue; const t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; for (; left < L; left += step) { const h = Math.abs(Math.sin(++k * 12.9898) * 43758.5453) % 1, l = len * (0.45 + 0.75 * h), x = a[0] + t[0] * left, y = a[1] + t[1] * left; this.line([[x, y], [x - t[1] * side * l + t[0] * l * 0.5, y + t[0] * side * l + t[1] * l * 0.5]], br, cols[k % cols.length]); } left -= L; } return this; }
  disc(x, y, r, col, ry = r, n = 20) { return this.area(Array.from({ length: n }, (_, i) => [x + r * Math.cos(i / n * 2 * Math.PI), y + ry * Math.sin(i / n * 2 * Math.PI)]), col); }
  rect(x0, y0, x1, y1, col) { return this.area([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], col); }
  // a leaf or petal from a to b, `w` broad, its fullest place at `f` of the way
  leaf(a, b, w, col, f = 0.5, bend = 0) { const d = [b[0] - a[0], b[1] - a[1]], P = (t, s) => { const h = Math.sin(Math.PI * t) * bend; return [a[0] + d[0] * t - d[1] * h - d[1] / Math.hypot(...d) * s, a[1] + d[1] * t + d[0] * h + d[0] / Math.hypot(...d) * s]; }, W = (t) => w / 2 * Math.pow(Math.sin(Math.PI * Math.pow(t, Math.log(0.5) / Math.log(f))), 0.8), T = [0, 0.12, 0.25, 0.4, 0.55, 0.7, 0.85, 1];
    return this.area([...T.map((t) => P(t, W(t))), ...T.slice(1, -1).reverse().map((t) => P(t, -W(t)))], col); }
  petals(x, y, n, r0, r1, w, col, from = 0, f = 0.6) { for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI + from * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); this.leaf([x + c * r0, y + s * r0], [x + c * r1, y + s * r1], w, col, f); } return this; }
  // a motif written knot by knot: rows of letters, `key` { r: 'red', ... }; '.' and ' ' leave what is there. x, y: its upper left knot (or its middle: centre true). In knots, whatever `mm` is
  knots(rows, key, x, y, { centre = false, flipX = false, flipY = false, mirror = false } = {}) {
    if (typeof rows === 'string') rows = rows.replace(/^\n|\n\s*$/g, '').split('\n').map((r) => r.trim()); if (mirror) rows = rows.map((r) => r + [...r].reverse().slice(1).join('')); const h = rows.length, w = Math.max(...rows.map((r) => r.length)); if (centre) { x = Math.round(x - w / 2); y = Math.round(y - h / 2); }
    for (let j = 0; j < h; j++) for (let i = 0; i < rows[j].length; i++) { const ch = rows[j][i]; if (ch === '.' || ch === ' ') continue; const X = x + (flipX ? w - 1 - i : i), Y = y + (flipY ? h - 1 - j : j); if (X >= 0 && Y >= 0 && X < this.w && Y < this.h) this.set(Y * this.w + X, this.id(key[ch] ?? ch)); } return this;
  }
  // fill the zones of `mask` (a zone map) with repeats: { zone: [tile (a Chart), { its colour: ours }] }, the repeats' origin at ox, oy (knots). A generator: it rests between rows, so that no frame waits (run() does it at one go)
  *tiles(mask, zones, ox = 0, oy = 0) {
    const Z = []; for (const k in zones) { const [t, as = {}] = zones[k]; Z[k] = { t, L: t.names.map((n) => this.id(as[n] ?? n)) }; } const { w, h, px } = this;
    for (let y = 0; y < h; y++) { for (let x = 0, i = y * w; x < w; x++, i++) { const z = Z[mask[i]]; if (z) { const t = z.t; px[i] = z.L[t.px[(((y - oy) % t.h + t.h) % t.h) * t.w + ((x - ox) % t.w + t.w) % t.w]]; } } if ((y & 31) === 31) yield; }
  }
  zones() { return new Chart(this.w, this.h, { mm: [this.sx, this.sy], colours: Object.fromEntries(Array.from({ length: 24 }, (_, i) => ['z' + i, '#' + (i * 1118481 & 16777215).toString(16).padStart(6, '0')])) }); }
  rgba() { const L = this.hex.map((h) => { const v = parseInt(h.slice(1), 16); return [v >> 16, v >> 8 & 255, v & 255]; }), o = new Uint8Array(this.px.length * 4); for (let i = 0; i < this.px.length; i++) { const c = L[this.px[i]]; o[i * 4] = c[0]; o[i * 4 + 1] = c[1]; o[i * 4 + 2] = c[2]; o[i * 4 + 3] = 255; } return o; }
}
export const run = (steps) => { let r; do r = steps.next(); while (!r.done); return r.value; };
