// The scrollwork of the kiswa's gold and silver thread, after the close photos (kiswa-01, -03, -10): the running vine of
// the borders, the leaf spandrels between two belt pieces, the corner scrolls of the squares, the small paired scrolls
// between two fields, the lamp outline of the pendants and the lobed frames. Strokes are drawn as thick as real couching.
const T = Math.PI * 2;
export function leafAt(g, x, y, a, l, w, bend = 0) {   // a pointed leaf from its stalk at (x, y), leaning by `bend`
  const c = Math.cos(a), s = Math.sin(a), p = (u, v) => [x + c * u - s * v, y + s * u + c * v];
  g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(...p(l * 0.3, -w + bend * l * 0.3), ...p(l * 0.75, -w * 0.7 + bend * l), ...p(l, bend * l)); g.bezierCurveTo(...p(l * 0.7, w * 0.9 + bend * l * 0.7), ...p(l * 0.25, w), x, y); g.fill();
}
const curl = (g, x, y, r, a, dir, turns = 0.8) => { g.beginPath(); for (let i = 0; i <= 14; i++) { const t = i / 14, q = a + dir * t * turns * T, k = r * (1 - 0.72 * t); i ? g.lineTo(x + Math.cos(q) * k, y + Math.sin(q) * k) : g.moveTo(x + Math.cos(q) * k, y + Math.sin(q) * k); } g.stroke(); const q = a + dir * turns * T; g.beginPath(); g.arc(x + Math.cos(q) * r * 0.28, y + Math.sin(q) * r * 0.28, g.lineWidth * 0.95, 0, T); g.fill(); };

// a running vine from (0, 0), w long and h high, in whole waves: each bend sends a curl one way and a three-pointed leaf the other
export function running(g, x, y, w, h, ink, { wave = 1.9, lw = 0.085, up = false } = {}) {
  g.save(); g.translate(x, y); if (up) { g.translate(h, 0); g.rotate(Math.PI / 2); }
  g.fillStyle = g.strokeStyle = ink; g.lineCap = g.lineJoin = 'round'; g.lineWidth = h * lw;
  const n = Math.max(1, Math.round(w / (h * wave))), P = w / n, m = h / 2, A = h * 0.25;
  g.beginPath(); for (let i = 0; i <= n * 12; i++) { const q = i / 12, py = m - Math.sin(q * T) * A; i ? g.lineTo(q * P, py) : g.moveTo(0, m); } g.stroke();
  for (let k = 0; k < n * 2; k++) {
    const s = k % 2 ? 1 : -1, cx = (k / 2 + 0.25) * P, r = h * 0.2;
    curl(g, cx + P * 0.02, m - s * h * 0.12, r, s > 0 ? -2.7 : 2.7, s > 0 ? 1 : -1);
    const lx = cx + P * 0.2, ly = m + s * h * 0.16; for (const q of [-0.75, 0, 0.75]) leafAt(g, lx, ly, -s * -0.55 + q, h * (q ? 0.23 : 0.32), h * 0.055, 0.1 * s);
    leafAt(g, cx - P * 0.06, m + s * A, s * 1.9, h * 0.2, h * 0.05, 0.15);
  }
  g.restore();
}
// a broad scroll filling a panel round what stands in it: two running stems, mirrored, with large leaves
export function broad(g, x, y, w, h, ink, n) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = g.strokeStyle = ink; g.lineCap = 'round'; const P = w / n, lw = Math.max(1.4, h * 0.014);
  const big = (px, py, a, s) => { leafAt(g, px, py, a, h * 0.13, h * 0.026, 0.25 * s); leafAt(g, px, py, a + 0.55 * s, h * 0.095, h * 0.02, 0.2 * s); leafAt(g, px, py, a - 0.5 * s, h * 0.075, h * 0.017); };
  for (let i = 0; i <= n; i++) for (const s of [-1, 1]) for (const v of [-1, 1]) {   // i: the gap left of lamp i; s: its side; v: up or down
    const cx = x + i * P, cy = y + h / 2, Y = (q) => cy + v * h * q, X = (q) => cx + s * P * q; g.lineWidth = lw;
    g.beginPath(); g.moveTo(cx, cy); g.bezierCurveTo(X(0.13), Y(0.1), X(-0.06), Y(0.17), X(0.06), Y(0.27)); g.stroke();                      // the stem between two lamps
    curl(g, X(0.16), Y(0.3), h * 0.075, s > 0 ? Math.PI : 0, s * v, 0.85); g.beginPath(); g.moveTo(X(0.02), Y(0.2)); g.bezierCurveTo(X(-0.02), Y(0.4), X(0.1), Y(0.46), X(0.24), Y(0.45)); g.quadraticCurveTo(X(0.36), Y(0.44), X(0.5), Y(0.47)); g.stroke();
    curl(g, X(0.37), Y(0.4), h * 0.045, v * 1.57, -s * v, 0.8); big(X(0.05), Y(0.38), v > 0 ? 1.57 - s * 1.0 : -1.57 + s * 1.0, s * v); big(X(0.25), Y(0.45), s > 0 ? -v * 0.25 : Math.PI + v * 0.25, -s * v);
    leafAt(g, X(0.03), Y(0.1), v * 1.57 - s * v * 0.5, h * 0.11, h * 0.024, -0.2 * s * v); leafAt(g, X(0.1), Y(0.16), v * 1.57 - s * v * 1.0, h * 0.08, h * 0.018); leafAt(g, X(0.02), Y(0.02), s > 0 ? v * 0.6 : Math.PI - v * 0.6, h * 0.06, h * 0.015); leafAt(g, X(0.46), Y(0.46), v * 1.57 + s * v * 0.6, h * 0.06, h * 0.015);
  }
  g.restore();
}
// the silver leaves that fill the corner between a belt piece's round end and its seam; dx, dy: which way they point
export function spandrel(g, x, y, s, dx, dy, ink) {
  g.save(); g.translate(x, y); g.scale(dx, dy); g.fillStyle = ink;
  leafAt(g, 0, s * 0.16, 0.1, s * 0.95, s * 0.17, -0.12); leafAt(g, 0, s * 0.25, 0.62, s * 0.55, s * 0.09, 0.3); leafAt(g, 0, s * 0.3, 1.05, s * 0.6, s * 0.085, 0.15); g.fillRect(0, s * 0.1, s * 0.07, s * 0.95);
  g.beginPath(); g.arc(s * 0.93, s * 0.13, s * 0.075, 0, T); g.fill(); g.restore();
}
// a corner scroll: two arms along the sides from a knot in the corner
export function cornerScroll(g, x, y, s, dx, dy, ink) {
  g.save(); g.translate(x, y); g.scale(dx, dy); g.fillStyle = g.strokeStyle = ink; g.lineCap = 'round'; g.lineWidth = s * 0.05;
  curl(g, s * 0.24, s * 0.24, s * 0.16, 0.8, 1, 0.9); curl(g, s * 0.24, s * 0.24, s * 0.16, 0.8, -1, 0.9);
  for (const m of [0, 1]) { g.save(); if (m) g.transform(0, 1, 1, 0, 0, 0);
    g.beginPath(); g.moveTo(s * 0.12, s * 0.12); g.bezierCurveTo(s * 0.4, -s * 0.02, s * 0.55, s * 0.24, s * 0.8, s * 0.1); g.quadraticCurveTo(s * 0.9, s * 0.05, s, s * 0.07); g.stroke();
    leafAt(g, s * 0.42, s * 0.12, 0.9, s * 0.3, s * 0.06, 0.2); leafAt(g, s * 0.6, s * 0.13, 0.55, s * 0.28, s * 0.055, 0.15); leafAt(g, s * 0.3, s * 0.07, -0.3, s * 0.2, s * 0.045); leafAt(g, s * 0.8, s * 0.1, 0.5, s * 0.2, s * 0.045); g.restore(); }
  leafAt(g, s * 0.34, s * 0.34, 0.785, s * 0.22, s * 0.055); leafAt(g, s * 0.02, s * 0.02, 0.785, s * 0.16, s * 0.05); g.restore();
}
// the small paired scrolls standing between two fields of a row (up: between two fields one above the other)
export function pair(g, x, y, w, h, ink, up = false) {
  g.save(); g.translate(x + w / 2, y + h / 2); if (up) { g.rotate(Math.PI / 2); [w, h] = [h, w]; } g.fillStyle = g.strokeStyle = ink; g.lineCap = 'round'; g.lineWidth = Math.max(1.2, h * 0.028);
  const r = Math.min(w * 0.24, h * 0.12);
  for (const v of [-1, 1]) for (const s of [-1, 1]) {
    g.beginPath(); g.moveTo(0, v * h * 0.05); g.quadraticCurveTo(0, v * h * 0.2, s * r * 0.35, v * h * 0.26); g.stroke(); curl(g, s * r * 1.25, v * h * 0.3, r, s > 0 ? Math.PI : 0, s * v, 0.75);
    leafAt(g, s * r * 1.3, v * (h * 0.3 + r), v > 0 ? (s > 0 ? 0.75 : 2.39) : (s > 0 ? -0.75 : -2.39), r * 1.1, r * 0.26); leafAt(g, s * r * 0.4, v * (h * 0.3 + r * 0.4), v * 1.57, r * 1.3, r * 0.22);
  }
  for (const s of [-1, 1]) leafAt(g, 0, 0, s > 0 ? 0 : Math.PI, r * 0.9, r * 0.25); g.restore();
}
// the lamp: a pointed cap on a short neck, a round belly, a pointed foot
export function lampPath(g, cx, cy, w, h) {
  const X = (u) => cx + u * w / 2, Y = (v) => cy + v * h / 2; g.beginPath(); g.moveTo(X(0), Y(-1));
  for (const s of [1, -1]) { const q = s > 0 ? [[[0.1, -0.86], [0.3, -0.86], [0.42, -0.7]], [[0.56, -0.6], [0.5, -0.5], [0.42, -0.44]], [[0.72, -0.36], [1.02, -0.02], [0.98, 0.2]], [[1.0, 0.45], [0.7, 0.62], [0.5, 0.7]], [[0.36, 0.76], [0.12, 0.84], [0, 1]]]
    : [[[-0.12, 0.84], [-0.36, 0.76], [-0.5, 0.7]], [[-0.7, 0.62], [-1.0, 0.45], [-0.98, 0.2]], [[-1.02, -0.02], [-0.72, -0.36], [-0.42, -0.44]], [[-0.5, -0.5], [-0.56, -0.6], [-0.42, -0.7]], [[-0.3, -0.86], [-0.1, -0.86], [0, -1]]];
    for (const c of q) g.bezierCurveTo(...c.flatMap(([u, v]) => [X(u), Y(v)])); }
  g.closePath();
}
// points along that outline with the direction there, n a side, for the leaves of the pendants' border
export function lampPoints(cx, cy, w, h, n) {
  const C = [[[0, -1], [0.1, -0.86], [0.3, -0.86], [0.42, -0.7]], [[0.42, -0.7], [0.56, -0.6], [0.5, -0.5], [0.42, -0.44]], [[0.42, -0.44], [0.72, -0.36], [1.02, -0.02], [0.98, 0.2]], [[0.98, 0.2], [1.0, 0.45], [0.7, 0.62], [0.5, 0.7]], [[0.5, 0.7], [0.36, 0.76], [0.12, 0.84], [0, 1]]], P = [];
  for (const c of C) for (let i = P.length ? 1 : 0; i <= 12; i++) { const t = i / 12, k = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3]; P.push([0, 1].map((q) => k.reduce((s, v, j) => s + v * c[j][q], 0))); }
  const Q = P.map(([u, v]) => [u * w / 2, v * h / 2]), L = [0]; for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const out = [];
  for (let j = 0; j < n / 2; j++) { const d = (j + 0.4) / (n / 2) * L[L.length - 1]; let i = 1; while (L[i] < d) i++; const t = (d - L[i - 1]) / (L[i] - L[i - 1]), [a, b] = [Q[i - 1], Q[i]], x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, q = Math.atan2(b[1] - a[1], b[0] - a[0]); out.push([cx + x, cy + y, q], [cx - x, cy + y, Math.PI - q]); }
  return out;
}
// a field whose ends step in lobes to a point (the curtain's long fields); q: how far the ends reach in
export function lobedPath(g, x, y, w, h, q) {
  const e = (s) => { const X = (u) => (s > 0 ? x + w - q * (1 - u) : x + q * (1 - u)), Y = (v) => y + h * (s > 0 ? v : 1 - v);
    g.quadraticCurveTo(X(0.06), Y(0.13), X(0.4), Y(0.18)); g.quadraticCurveTo(X(0.42), Y(0.33), X(0.72), Y(0.36)); g.quadraticCurveTo(X(0.76), Y(0.47), X(1), Y(0.5)); g.quadraticCurveTo(X(0.76), Y(0.53), X(0.72), Y(0.64)); g.quadraticCurveTo(X(0.42), Y(0.67), X(0.4), Y(0.82)); g.quadraticCurveTo(X(0.06), Y(0.87), X(0), Y(1)); };
  g.beginPath(); g.moveTo(x + q, y); g.lineTo(x + w - q, y); e(1); g.lineTo(x + q, y + h); e(-1); g.closePath();
}
