// The carved surfaces of the halls, each drawn as a height in metres and turned into a relief map (relief.js): the faces of
// the three halls' arches, the scroll band under them, the capital's niches and lattice, and the ceilings. Nothing is loaded.
//   King Fahd halls: dense scrollwork, gilt roundels, coffers with a shell in a blue-grey octagon (halls-21, -23, -54, -81)
//   older halls:     bold leaves on a grey ground in dark lines, lit trays of cream and rose panels (halls-03, -75, -76)
//   third expansion: plain marble, pierced star panels, a ceiling of sunk star medallions (halls-64, -65, -70, -74)
import { canvas, reliefTexture, packCircles, scrolls, roundel } from './relief.js';
import { STYLE, HF, archDist, archCurve } from './arcade.js';

export const meta = {
  id: 'masjid-al-haram/halls-carving', name: { fa: 'گچ‌بری و سنگ‌تراشی شبستان‌ها', en: 'Carved plaster and stone of the halls' }, kind: 'relief', place: 'masjid-al-haram', made: 'code',
  size: { w: 7.2, d: 0.05, h: 5.9 }, sources: ['places/masjid-al-haram/notes/halls2.md#carving'], budget: { tris: 1 },
};
const G = '#808080', gray = (v) => { const k = Math.round(v * 255); return `rgb(${k},${k},${k})`; };
const rect = (g, x0, y0, x1, y1, f) => { g.fillStyle = f; g.fillRect(x0, y0, x1 - x0, y1 - y0); };
const frame = (g, x0, y0, x1, y1, w, f) => { g.strokeStyle = f; g.lineWidth = w; g.strokeRect(x0, y0, x1 - x0, y1 - y0); };
const poly = (g, n, x, y, r, a0 = 0) => { g.beginPath(); for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.28319; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); };
const star = (g, n, x, y, r, q, a0 = 0) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = a0 + i / n * 3.14159, k = i % 2 ? r * q : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * k, y + Math.sin(a) * k); } g.closePath(); };
// a pierced panel of eight-pointed stars and crosses: light bars on dark holes
export function lattice(g, m, x0, y0, x1, y1, c, w) {
  for (const [q, back, bar] of [[g, gray(0.12), gray(0.85)], [m, '#000', G]]) {
    if (!q) continue; q.save(); q.beginPath(); q.rect(x0, y0, x1 - x0, y1 - y0); q.clip(); rect(q, x0, y0, x1, y1, back); q.strokeStyle = bar; q.lineWidth = w;
    for (let x = x0 + c / 2; x < x1 + c / 2; x += c) for (let y = y0 + c / 2; y < y1 + c / 2; y += c) { star(q, 8, x, y, c * 0.46, 0.76); q.stroke(); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; q.beginPath(); q.moveTo(x + Math.cos(a) * c * 0.46, y + Math.sin(a) * c * 0.46); q.lineTo(x + Math.cos(a) * c * 0.54, y + Math.sin(a) * c * 0.54); q.stroke(); } poly(q, 4, x + c / 2, y + c / 2, c * 0.2); q.stroke(); }
    q.restore(); frame(q, x0, y0, x1, y1, w * 1.6, bar);
  }
}
const pointed = (g, x, y, w, h) => { g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y + h * 0.62); g.quadraticCurveTo(x - w * 0.42, y + h * 0.86, x, y + h); g.quadraticCurveTo(x + w * 0.42, y + h * 0.86, x + w / 2, y + h * 0.62); g.lineTo(x + w / 2, y); g.closePath(); };

// the face of an arch bay: x across, y up from the springing, both in metres
export function archFace(key, S = 1024) {
  const { bay, W } = STYLE[key], g = canvas(S, S, gray(0.6)), m = canvas(S, S, G), X = bay / 2;
  for (const c of [g, m]) c.setTransform(S / bay, 0, 0, -S / HF, S / 2, S);
  const arc = (c, d, lw, f) => { c.strokeStyle = f; c.lineWidth = lw; c.beginPath(); archCurve(key, d, 24).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
  const fillArc = (c, d, f) => { c.fillStyle = f; c.beginPath(); archCurve(key, d, 24).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
  const both = (f) => { for (const c of [g, m]) { c.save(); f(c, c === m); c.scale(-1, 1); f(c, c === m); c.restore(); } };
  if (key === 'north') {   // plain slabs, two grooves round the arch, a pierced panel over each column, a fret under the cornice
    for (const [d, w, v] of [[0.10, 0.2, 0.75], [0.24, 0.035, 0.25], [0.32, 0.05, 0.8], [0.38, 0.03, 0.3]]) arc(g, d, w, gray(v));
    for (const s of [-1, 1]) { const a = s * X, b = s * (X - 0.33); lattice(g, m, Math.min(a, b), 2.0, Math.max(a, b), 4.55, 0.22, 0.034); }
    for (let x = -X; x < X; x += 0.2) { rect(g, x + 0.02, 5.02, x + 0.16, 5.2, gray(0.25)); rect(g, x + 0.06, 5.07, x + 0.12, 5.15, gray(0.75)); } rect(g, -X, 4.86, X, 4.92, gray(0.85)); rect(g, -X, 5.28, X, 5.34, gray(0.85));
    return reliefTexture(g, m, { k: 1.6, round: 1 });
  }
  const F = key === 'fahd' ? { x: 2.98, y0: 0.75, y1: 5.2, d: 0.27, rx: 2.18, ry: 4.55, r: 0.29 } : { x: 3.05, y0: 0.55, y1: 5.25, d: 0.3, rx: 2.3, ry: 4.6, r: 0.33 }, first = key === 'first';
  rect(g, -F.x, F.y0, F.x, F.y1, gray(0.22)); if (first) rect(m, -F.x, F.y0, F.x, F.y1, gray(0.12));
  fillArc(g, F.d, gray(0.62)); fillArc(m, F.d, G);
  const C = packCircles([0, F.y0, F.x, F.y1], (x, y) => Math.min(F.x - 0.05 - x, y - F.y0 - 0.04, F.y1 - 0.05 - y, archDist(key, x, y) - F.d - 0.05, Math.hypot(x - F.rx, y - F.ry) - F.r * 1.18, x + 0.02), first ? 0.36 : 0.26, first ? 0.075 : 0.05, 0.03);
  both((c, isM) => { if (!isM) scrolls(c, C, gray(0.95), gray(0.6)); else if (first) scrolls(c, C, G, G); });
  frame(g, -F.x, F.y0, F.x, F.y1, 0.07, gray(0.98)); arc(g, F.d, 0.07, gray(0.98)); arc(g, F.d - 0.075, 0.03, gray(0.25)); arc(g, 0.05, 0.1, gray(0.9));
  if (first) { frame(m, -F.x - 0.085, F.y0 - 0.085, F.x + 0.085, F.y1 + 0.085, 0.05, '#000'); arc(m, 0.17, 0.05, '#000'); frame(m, -F.x + 0.06, F.y0, F.x - 0.06, F.y1 - 0.06, 0.03, G); }
  for (const s of [-1, 1]) roundel(g, m, s * F.rx, F.ry, F.r);
  // the row of little niches under the ceiling
  for (let x = -X + 0.15; x < X; x += 0.3) { pointed(g, x, 5.42, 0.22, 0.4); g.fillStyle = gray(0.25); g.fill(); pointed(g, x, 5.45, 0.12, 0.26); g.fillStyle = gray(0.85); g.fill(); }
  return reliefTexture(g, m, { k: 3.4, ao: 2.0, round: 2 });
}
// a running scroll, 2.4 m to a tile along u, 0.6 m across: arch undersides, friezes, panels
export function scrollStrip() {
  const g = canvas(1024, 256, gray(0.25)); g.setTransform(1024 / 2.4, 0, 0, -256 / 0.6, 0, 128); const C = [];
  for (let k = -4; k < 14; k++) C.push([k * 0.3 + 0.15, k % 2 ? 0.07 : -0.07, 0.2]); for (let k = -4; k < 14; k++) C.push([k * 0.3 + 0.15, k % 2 ? -0.19 : 0.19, 0.09]);
  scrolls(g, C, gray(0.95), gray(0.6)); return reliefTexture(g, null, { k: 3, ao: 1.8, round: 2, wrap: true });
}
// one side of the capital: the lattice band below, the row of pierced niches above
export function capitalSide() {
  const S = 256, g = canvas(S, S, gray(0.7)), m = canvas(S, S, G); for (const c of [g, m]) c.setTransform(S / 1.44, 0, 0, -S / 1.05, S / 2, S);
  for (const y of [0.04, 0.24, 0.56, 1.0]) rect(g, -0.72, y - 0.02, 0.72, y + 0.03, gray(0.95));
  for (let i = -8; i < 8; i++) { const x = (i + 0.5) * 0.088, d = (c, f) => { c.fillStyle = f; poly(c, 4, x, 0.4, 0.05); c.fill(); }; d(g, gray(0.1)); d(m, '#000'); }
  for (let i = -2; i <= 2; i++) { const x = i * 0.27; pointed(g, x, 0.6, 0.23, 0.36); g.fillStyle = gray(0.95); g.fill(); for (const [c, f] of [[g, gray(0.1)], [m, '#000']]) { pointed(c, x, 0.63, 0.15, 0.28); c.fillStyle = f; c.fill(); } g.fillStyle = m.fillStyle = gray(0.7); rect(g, x - 0.012, 0.63, x + 0.012, 0.85, gray(0.7)); rect(m, x - 0.012, 0.63, x + 0.012, 0.85, G); }
  return reliefTexture(g, m, { k: 1.6, ao: 1.2, round: 1 });
}
// the King Fahd ceiling, one bay (6.67 m): four coffers round a star, each with a shell in an octagon
export function ceilingFahd(S = 1024) {
  const P = 20 / 3, g = canvas(S, S, gray(0.85)), m = canvas(S, S, G); for (const c of [g, m]) c.setTransform(S / P, 0, 0, -S / P, S / 2, S / 2);
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    const x = a * 1.42, y = b * 1.42, sq = (r, f, q = g) => rect(q, x - r, y - r, x + r, y + r, f), oct = (r, f, q = g) => { poly(q, 8, x, y, r, Math.PI / 8); q.fillStyle = f; q.fill(); };
    sq(1.0, gray(0.95)); sq(0.93, gray(0.55)); for (let i = -6; i <= 6; i++) for (const s of [-1, 1]) for (const v of [0, 1]) { const u = i * 0.14, w = s * 0.86; g.fillStyle = gray(0.85); g.beginPath(); g.arc(x + (v ? u : w), y + (v ? w : u), 0.055, 0, 7); g.fill(); }
    sq(0.79, gray(0.8)); sq(0.72, gray(0.35)); oct(0.76, gray(0.55)); oct(0.7, gray(0.25)); oct(0.7, gray(0.2), m); oct(0.5, gray(0.4)); oct(0.5, G, m);
    for (let k = 0; k < 16; k++) { const t = k / 16 * 6.283; g.fillStyle = gray(0.92); g.beginPath(); g.ellipse(x + Math.cos(t) * 0.3, y + Math.sin(t) * 0.3, 0.17, 0.055, t, 0, 7); g.fill(); } g.fillStyle = gray(0.3); g.beginPath(); g.arc(x, y, 0.13, 0, 7); g.fill(); m.fillStyle = gray(0.1); m.beginPath(); m.arc(x, y, 0.07, 0, 7); m.fill();
  }
  const s8 = (r, w, v) => { for (const a0 of [0, Math.PI / 4]) { poly(g, 4, 0, 0, r, a0); g.strokeStyle = gray(v); g.lineWidth = w; g.stroke(); } };
  s8(0.4, 0.1, 0.35); s8(0.4, 0.05, 1); g.fillStyle = gray(1); g.beginPath(); g.arc(0, 0, 0.12, 0, 7); g.fill();
  for (const s of [-1, 1]) for (const [w, h, x, y] of [[0.42, 1.5, 0, s * 1.4], [1.5, 0.42, s * 1.4, 0]]) { frame(g, x - w / 2, y - h / 2, x + w / 2, y + h / 2, 0.045, gray(0.45)); }
  return reliefTexture(g, m, { k: 2.4, ao: 1.4, round: 1, wrap: true });
}
// the older halls' tray, one bay (5.6 m): a carved frame, sixteen panels between bars and a rosette (the light is the shader's)
export function ceilingFirst(S = 512) {
  const P = 5.6, g = canvas(S, S, gray(0.5)), m = canvas(S, S, G); for (const c of [g, m]) c.setTransform(S / P, 0, 0, -S / P, S / 2, S / 2);
  frame(g, -2.05, -2.05, 2.05, 2.05, 0.1, gray(0.95)); frame(g, -1.72, -1.72, 1.72, 1.72, 0.06, gray(0.95)); for (let i = -9; i <= 9; i++) for (const s of [-1, 1]) for (const v of [0, 1]) { const u = i * 0.205, w = s * 1.88; g.fillStyle = gray(0.9); g.beginPath(); g.ellipse(v ? u : w, v ? w : u, 0.085, 0.06, v ? 0.6 : 2.1, 0, 7); g.fill(); }
  g.strokeStyle = gray(0.95); m.strokeStyle = G; g.lineWidth = 0.045; for (const u of [-0.72, 0, 0.72]) for (const v of [0, 1]) { g.beginPath(); g.moveTo(v ? u : -1.45, v ? -1.45 : u); g.lineTo(v ? u : 1.45, v ? 1.45 : u); g.stroke(); }
  rect(g, -0.72, -0.72, 0.72, 0.72, gray(0.5)); frame(g, -0.72, -0.72, 0.72, 0.72, 0.05, gray(0.95)); rect(m, -0.7, -0.7, 0.7, 0.7, gray(0.2));
  for (const r of [0.64, 0.56, 0.16]) for (const [c, f] of [[g, gray(0.95)], [m, G]]) { c.strokeStyle = f; c.lineWidth = 0.03; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); } for (let k = 0; k < 8; k++) for (const [c, f] of [[g, gray(0.95)], [m, G]]) { c.strokeStyle = f; c.lineWidth = 0.03; const t = k * 0.7854; c.beginPath(); c.ellipse(Math.cos(t) * 0.36, Math.sin(t) * 0.36, 0.2, 0.11, t, 0, 7); c.stroke(); }
  return reliefTexture(g, m, { k: 1.4, ao: 1, round: 1, wrap: true });
}
// the third expansion's ceiling, a 2.4 m tile: sunk octagons with twelve-petalled flowers, star lines, gilt bosses
export function ceilingNorth(S = 512) {
  const P = 2.4, g = canvas(S, S, gray(0.7)), m = canvas(S, S, G); for (const c of [g, m]) c.setTransform(S / P, 0, 0, -S / P, S / 2, S / 2);
  const at = []; for (const x of [-1.2, 1.2]) for (const y of [-1.2, 1.2]) at.push([x, y]); at.push([0, 0]);
  g.strokeStyle = gray(0.98); g.lineWidth = 0.045; for (const [x, y] of at) { star(g, 8, x, y, 1.0, 0.8, Math.PI / 8); g.stroke(); }
  for (const [x, y] of at) {
    for (const [r, v] of [[0.72, 1], [0.66, 0.35], [0.6, 0.6], [0.56, 0.2]]) { poly(g, 8, x, y, r, Math.PI / 8); g.fillStyle = gray(v); g.fill(); } poly(m, 8, x, y, 0.56, Math.PI / 8); m.fillStyle = gray(0.25); m.fill();
    for (let k = 0; k < 12; k++) { const t = k * 0.5236; for (const [c, f] of [[g, gray(0.85)], [m, G]]) { c.strokeStyle = f; c.lineWidth = 0.026; c.beginPath(); c.ellipse(x + Math.cos(t) * 0.33, y + Math.sin(t) * 0.33, 0.17, 0.075, t, 0, 7); c.stroke(); c.beginPath(); c.ellipse(x + Math.cos(t + 0.26) * 0.18, y + Math.sin(t + 0.26) * 0.18, 0.1, 0.04, t + 0.26, 0, 7); c.stroke(); } }
    g.fillStyle = gray(0.9); g.beginPath(); g.arc(x, y, 0.07, 0, 7); g.fill();
  }
  for (const [x, y] of [[-1.2, 0], [1.2, 0], [0, 1.2], [0, -1.2]]) { g.fillStyle = gray(0.3); g.beginPath(); g.arc(x, y, 0.2, 0, 7); g.fill(); g.fillStyle = gray(1); g.beginPath(); g.arc(x, y, 0.14, 0, 7); g.fill(); m.fillStyle = '#fff'; m.beginPath(); m.arc(x, y, 0.14, 0, 7); m.fill(); }
  return reliefTexture(g, m, { k: 1.8, ao: 1.3, round: 1, wrap: true });
}
// for the part viewer: one bay's carved face as a plain slab
export function build({ M } = {}) { return M?.plaster; }
