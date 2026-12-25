// The cut tile of the front porch, the lower arches' jambs and the upper galleries, each field after its own near picture: dh-porch-tile, dh-porch-night,
// dh-permission-frame, dh-front-low, dh-girih-vault. Scale by the brick courses beside them, 0.052 m each.
//  'grand'  the jambs and undersides of the lower front arches and of the great iwan's (dh-permission-frame, right): navy and turquoise twelve-rayed stars by turns on a square net of 0.14 m,
//           green and wine bells between; a border of the same net three times smaller, yellow and turquoise lines; u across 0.75 m, v along
//  'mixed'  the fields over the cross arches and the piers' faces (porch-tile, right): navy, wine and grey-green rosettes 0.14 m apart in staggered rows, yellow bits between
//  'beads'  the narrow panels beside the arches (dh-porch-night, middle): plain turquoise ten-sided fields in rings of dark beads, green ones between, a barber's line round it; 0.28 m wide
//  'under'  the undersides of the cross arches and the dark end walls (dh-porch-night, right): turquoise rings round yellow and a white star, green fields in navy beads; a finer strip at both edges
//  'dark', 'olive'  the upper galleries (dh-front-low): navy and bottle-green ten-rayed stars 0.15 m apart on a close net of small white stars and ochre
//  vaultNet() the star vault (dh-girih-vault, dh-porch-night): kites of small mosaic between ribs of white, black and ochre lines, opening from a star at the crown; once over a whole vault
import { rng } from '../../tex.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/porch-girih', name: { fa: 'گره‌چینی معرق پیش‌ایوان و غرفه‌ها', en: 'Star mosaics of the porch and the galleries' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 0.75, d: 0, h: 0.56 },
  sources: ['reference photos dh-porch-tile, dh-porch-night, dh-permission-frame, dh-front-low, dh-girih-vault (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#the-porch-pass-16'], budget: { tris: 0, textures: 7 },
};
export const T = Math.PI * 2, H3 = Math.sqrt(3) / 2, C = { navy: '#241d66', turq: '#3f8fb4', aqua: '#55b0c4', wine: '#a82f45', red: '#bb3a44', green: '#467f38', yellow: '#d5aa2e', white: '#e8e8ea', black: '#1c1a24', grey: '#86a398' };
export const poly = (g, P, col) => { g.beginPath(); for (const [x, y] of P) g.lineTo(x, y); g.closePath(); g.fillStyle = col; g.fill(); };
export const star = (g, x, y, r, q, n, col, a = 0) => poly(g, Array.from({ length: n * 2 }, (_, i) => { const t = a + i / n * Math.PI, z = i % 2 ? r * q : r; return [x + Math.sin(t) * z, y - Math.cos(t) * z]; }), col);
// a rosette of radius R: n rounded petals, their tips toward the middle, so that a white star runs out between them; the star's heart
export function rosette(g, x, y, R, n, petal, points, heart, eye, a0 = 0) {
  star(g, x, y, R, 0.96, n, points, a0); const e = Math.PI / n;
  for (let i = 0; i < n; i++) { const a = a0 + (i + 0.5) / n * T, at = (r, d) => [x + Math.sin(a + d) * r, y - Math.cos(a + d) * r]; poly(g, [at(R * 0.43, 0), at(R * 0.62, e * 0.74), at(R * 0.82, e * 0.93), at(R * 0.95, e * 0.74), at(R * 0.99, 0), at(R * 0.95, -e * 0.74), at(R * 0.82, -e * 0.93), at(R * 0.62, -e * 0.74)], petal); }
  star(g, x, y, R * 0.37, 0.84, n, heart, a0); if (eye) star(g, x, y, R * 0.17, 0.8, Math.max(6, n / 2), eye, a0);
}
export const bead = (g, x, y, r, a, col, e = 1.15, rim = false) => { g.save(); g.translate(x, y); g.rotate(a); if (rim) { const q = r * 1.42; poly(g, [[-q * 0.55, -q * e], [q * 0.55, -q * e], [q, 0], [q * 0.55, q * e], [-q * 0.55, q * e], [-q, 0]], C.white); } poly(g, [[-r * 0.55, -r * e], [r * 0.55, -r * e], [r, 0], [r * 0.55, r * e], [-r * 0.55, r * e], [-r, 0]], col); g.restore(); };
const kite = (g, x, y, a, l, w, col) => { g.save(); g.translate(x, y); g.rotate(a); poly(g, [[0, 0], [w, -l * 0.62], [w * 0.55, -l * 0.95], [0, -l], [-w * 0.55, -l * 0.95], [-w, -l * 0.62]], col); g.restore(); };

// square net of step s: navy and turquoise rosettes by turns, four bells round every corner of the net
function square(g, x0, x1, y0, y1, s, o = {}) {
  const R = s * 0.485, n = o.n ?? 12, m0 = Math.floor(x0 / s) - 1, m1 = Math.ceil(x1 / s) + 1, q0 = Math.floor(y0 / s) - 1, q1 = Math.ceil(y1 / s) + 1; g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); g.fillStyle = C.white; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let j = q0; j <= q1; j++) for (let i = m0; i <= m1; i++) { const X = (i + 0.5) * s, Y = (j + 0.5) * s, u = s * 0.022; for (let k = 0; k < 4; k++) { const a = k * T / 4, up = k % 2 === 0; kite(g, X + Math.sin(a) * u, Y - Math.cos(a) * u, a, s * 0.25, s * 0.105, up ? ((i + j) % 2 ? C.green : C.wine) : ((i + j) % 2 ? C.wine : C.green)); } for (let k = 0; k < 4; k++) { const a = (k + 0.5) * T / 4; star(g, X + Math.sin(a) * s * 0.1, Y - Math.cos(a) * s * 0.1, s * 0.042, 0.7, 4, C.yellow, a); } }
  for (let j = q0; j <= q1; j++) for (let i = m0; i <= m1; i++) { const odd = ((i + j) % 2 + 2) % 2; odd ? rosette(g, i * s, j * s, R, n, C.turq, C.yellow, C.green, null) : rosette(g, i * s, j * s, R, n, C.navy, C.white, C.red, null); }
  g.restore();
}
// staggered rows, step a: rosettes of the given kinds, small pieces where three meet and between two
export function stagger(g, w, h, a, kinds, pick, o = {}) {
  const ry = o.ry ?? a * H3, nx = Math.round(w / a), ny = Math.round(h / ry), R = a * (o.R ?? 0.47);
  for (let pass = 0; pass < 2; pass++) for (let j = -1; j <= ny; j++) for (let i = -1; i <= nx; i++) { const jj = ((j % ny) + ny) % ny, ii = ((i % nx) + nx) % nx, x = (i + (jj % 2 ? 0.75 : 0.25)) * a, y = (j + 0.5) * ry;
    if (!pass) { for (const s of [-1, 1]) { const X = x, Y = y + s * ry * 0.667; star(g, X, Y, a * 0.15, 0.55, 3, o.gap ?? C.yellow, s > 0 ? Math.PI : 0); star(g, X, Y, a * 0.05, 0.8, 6, o.gap2 ?? C.red); if (o.dots) for (let q = 0; q < 6; q++) { const t = (q + 0.5) / 6 * T; bead(g, X + Math.sin(t) * a * 0.105, Y - Math.cos(t) * a * 0.105, a * 0.042, t, C.navy, 1.15, true); } for (let q = 0; q < 3; q++) { const t = (q + (s > 0 ? 0 : 0.5)) / 3 * T; star(g, X + Math.sin(t) * a * 0.12, Y - Math.cos(t) * a * 0.12, a * 0.045, 0.7, 4, o.gap3 ?? C.wine, t); } } continue; }
    const K = kinds[pick(ii, jj)]; o.beads ? o.beads(g, x, y, a, K) : rosette(g, x, y, R, K[4] ?? 12, K[0], K[1], K[2], K[3]); }
}
// each tile a tone of its own, hair joints, an uneven glaze; then the picture as a texture in metres
export function done(c, g, w, h, seed, step = 0.2) {
  const R = rng(seed), n = Math.max(1, Math.round(w / step)), m = Math.max(1, Math.round(h / step)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const v = R() - 0.5; g.fillStyle = v < 0 ? `rgba(12,14,24,${-v * 0.26})` : `rgba(255,250,236,${v * 0.13})`; g.fillRect(i * w / n, j * h / m, w / n, h / m); }
  g.fillStyle = 'rgba(30,26,30,0.3)'; for (let i = 0; i < n; i++) g.fillRect(i * w / n, 0, 0.0014, h); for (let j = 0; j < m; j++) g.fillRect(0, j * h / m, w, 0.0014);
  const W = c.width, H = c.height; g.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < W * H / 160; i++) { g.fillStyle = R() < 0.55 ? 'rgba(14,14,20,0.13)' : 'rgba(255,250,240,0.09)'; g.fillRect(R() * W, R() * H, 2, 2); } const t = tex(c); t.repeat.set(1 / w, 1 / h); return t;
}
export const sheet = (w, h, px) => { const [c, g] = canvas(Math.round(w * px), Math.round(h * px)); g.setTransform(c.width / w, 0, 0, c.height / h, 0, 0); return [c, g]; };
export const SIZE = { grand: [0.75, 0.56], mixed: [0.56, 0.14 * H3 * 4], beads: [0.28, 0.4], under: [0.3, 0.3 * H3 * 2], dark: [0.45, 0.15 * H3 * 4], olive: [0.45, 0.15 * H3 * 4] };
export function porchGirih(kind, k = 1) {
  const [w, h] = SIZE[kind], [c, g] = sheet(w, h, 1250 * k); g.fillStyle = C.white; g.fillRect(0, 0, w, h);
  if (kind === 'grand') {
    const b = 0.118, L = [[0, 0.012, C.yellow], [0.012, 0.017, C.turq], [b, b + 0.012, C.yellow], [b + 0.012, b + 0.019, C.turq]]; g.save(); g.translate(w / 2, 0); square(g, -w / 2 + b, w / 2 - b, 0, h, 0.14); g.restore();
    for (const s of [0, 1]) { g.save(); if (s) { g.translate(w, 0); g.scale(-1, 1); } g.translate(b / 2 + 0.008, 0); square(g, -b / 2, b / 2, 0, h, 0.14 / 3, { n: 10 }); g.restore(); for (const [p, q, col] of L) { g.fillStyle = col; g.fillRect(s ? w - q : p, 0, q - p, h); } }
  } else if (kind === 'mixed') {
    g.fillStyle = '#d9d2b0'; g.fillRect(0, 0, w, h);
    stagger(g, w, h, 0.14, [[C.navy, C.white, C.wine, null], [C.wine, C.white, C.navy, null], [C.grey, C.yellow, '#9ab3a6', C.navy, 14]], (i, j) => (j % 2 ? 0 : (i + (j >> 1)) % 2 ? 1 : 2), { gap: C.yellow, gap2: C.white, gap3: C.navy });
  } else if (kind === 'beads') {
    const e = 0.022, x0 = 0.036, iw = w - 2 * x0, step = h / 4;   // rows: two great fields, one in the middle, two, one
    const ring = (x, y, r, n, col, fill, br) => { for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * T; bead(g, x + Math.sin(a) * r, y - Math.cos(a) * r, br, a, col); } star(g, x, y, r - br * 1.35, 0.95, n, fill); };
    g.save(); g.beginPath(); g.rect(x0, 0, iw, h); g.clip(); for (let j = -1; j <= 4; j++) { const y = (j + 0.5) * step, two = (((j % 2) + 2) % 2) === 0, dark = two; const X = two ? [w / 2 - iw / 4, w / 2 + iw / 4] : [w / 2, x0, w - x0], Q = two ? [w / 2, x0, w - x0] : [w / 2 - iw / 4, w / 2 + iw / 4]; for (const x of Q) ring(x, y, 0.0235, 8, C.navy, C.green, 0.0062); for (const x of X) ring(x, y, 0.038, 12, dark ? C.black : C.yellow, C.aqua, 0.0082); for (const x of [...X, ...Q]) for (const s of [-1, 1]) { bead(g, x + s * iw / 8, y + step / 2, 0.0068, 0.6 * s, C.red); star(g, x, y + step / 2 + s * 0.002, 0.005, 0.7, 4, C.yellow); } } g.restore();
    for (const s of [0, 1]) { g.save(); if (s) { g.translate(w, 0); g.scale(-1, 1); } g.fillStyle = C.white; g.fillRect(0, 0, e, h); for (let i = -1; i < 10; i++) poly(g, [[0, i * 0.04 + 0.02], [e, i * 0.04], [e, i * 0.04 + 0.02], [0, i * 0.04 + 0.04]], C.navy); g.fillStyle = C.yellow; g.fillRect(e, 0, 0.011, h); g.fillStyle = '#3a8f96'; g.fillRect(0, 0, 0.002, h); g.restore(); }
  } else if (kind === 'under') {
    g.fillStyle = '#2f2b74'; g.fillRect(0, 0, w, h);
    stagger(g, w, h, 0.15, [[C.turq, C.navy, C.yellow, C.white]], () => 0, { gap: 'rgba(0,0,0,0)', gap2: C.green, dots: true, beads: (G, x, y, a) => { for (let i = 0; i < 12; i++) { const t = (i + 0.5) / 12 * T; bead(G, x + Math.sin(t) * a * 0.43, y - Math.cos(t) * a * 0.43, a * 0.058, t, i % 3 ? '#1f8a9a' : C.wine, 1.15, true); } star(G, x, y, a * 0.37, 0.94, 12, C.white); star(G, x, y, a * 0.345, 0.93, 12, C.turq); star(G, x, y, a * 0.25, 0.75, 12, C.yellow); star(G, x, y, a * 0.165, 0.9, 10, C.turq); star(G, x, y, a * 0.115, 0.5, 6, C.white); } });
  } else {
    const D = kind === 'dark'; g.fillStyle = D ? '#4d6a62' : '#7c7a4a'; g.fillRect(0, 0, w, h); const a = 0.15, s = w / 24;
    for (let j = 0; j < Math.round(h / s / H3); j++) for (let i = -1; i <= 24; i++) { const x = (i + (j % 2) / 2) * s, y = (j + 0.5) * h / Math.round(h / s / H3); star(g, x, y, s * 0.4, 0.5, 6, ((i * 2 + j * 3) % 7 + 7) % 7 < 2 ? '#a07a34' : '#cfccb6'); star(g, x, y, s * 0.17, 0.8, 6, '#2a3340'); }
    for (let j = -1; j < 5; j++) for (let i = -1; i < 4; i++) for (let q = 0; q < 10; q++) { const x = (i + (((j % 2) + 2) % 2 ? 0.75 : 0.25)) * a, y = (j + 0.5) * a * H3, t = q / 10 * T; star(g, x + Math.sin(t) * a * 0.455, y - Math.cos(t) * a * 0.455, a * 0.062, 0.5, 5, '#d8d6c6', t); }
    stagger(g, w, h, a, D ? [['#1e2440', '#d8d6c6', '#37505e', '#d8d6c6', 10], ['#244a3e', '#8fa77c', '#2c5a55', '#d8d6c6', 10], ['#1e2440', '#d8d6c6', '#7c3527', '#d8d6c6', 10]] : [['#1f2430', '#ddd6ba', '#7c3527', '#d8d6c6', 10], ['#2c4a33', '#a9a566', '#3d6a58', '#ddd6ba', 10], ['#6b3a24', '#c79a4a', '#2a2a28', null, 10]], (i, j) => (i + j * 2) % 3, { R: 0.4, gap: 'rgba(0,0,0,0)', gap2: 'rgba(0,0,0,0)', gap3: 'rgba(0,0,0,0)' });
  }
  return done(c, g, w, h, kind.length * 13 + 5);
}
// two small mosaics that fill the vault's kites
// ochre round the crown, blue grey and white further down, both in stars about a hand apart (dh-porch-tile)
function filling(kind) {
  const s = 0.118, w = s * 2, h = s * H3 * 2, [c, g] = sheet(w, h, 900); g.fillStyle = kind ? '#c9a03a' : '#7f97a6'; g.fillRect(0, 0, w, h);
  stagger(g, w, h, s, kind ? [[C.black, '#d8b04a', C.green, null], ['#2a2a58', C.white, '#d8b04a', null]] : [['#2b3566', C.white, C.wine, C.white], ['#3f7a86', C.white, '#2b3566', C.white]], (i, j) => (i + j) % 2, { gap: kind ? '#ece6d4' : '#e9ebea', gap2: kind ? C.black : C.white, gap3: kind ? '#4c7f78' : '#5c8a74' }); return [c, w, h];
}
export function vaultNet(w, h, k = 1) {   // w across (along the arc), h along the vault, metres
  const [c, g] = sheet(w, h, 420 * k), F = [filling(0), filling(1)], px = c.width / w, pat = F.map(([s, a]) => { const p = g.createPattern(s, 'repeat'); p.setTransform(new DOMMatrix().scale(a / s.width)); return p; }); void px; g.fillStyle = '#31554a'; g.fillRect(0, 0, w, h);
  const n = 12, x0 = w / 2, y0 = h / 2, r = [0, 0.36, 0.74, 1.2, 1.78, 2.5, 3.4, 4.6], P = (q, i) => { const a = (i + (q % 2) / 2) / n * T; return [x0 + Math.sin(a) * r[q], y0 - Math.cos(a) * r[q]]; }, K = [];
  // kites from ring to ring: (q, i), the two of the next ring beside it, and the one over it
  for (let q = 1; q < r.length - 2; q++) for (let i = 0; i < n; i++) { const o = q % 2 ? 1 : 0; K.push([q, [P(q, i), P(q + 1, i + o), P(q + 2, i + 0), P(q + 1, i + o - 1)]]); }
  g.lineJoin = 'miter'; for (const [q, L] of K) { g.beginPath(); for (const p of L) g.lineTo(...p); g.closePath(); g.fillStyle = pat[q < 3 ? 1 : 0]; g.fill(); const m = [(L[0][0] + L[2][0] + L[1][0] + L[3][0]) / 4, (L[0][1] + L[2][1] + L[1][1] + L[3][1]) / 4], R = Math.hypot(L[1][0] - L[3][0], L[1][1] - L[3][1]) * 0.23; rosette(g, m[0], m[1], Math.min(R, 0.13), 12, q % 2 ? C.black : '#33707a', C.white, q % 2 ? C.wine : C.green, null); }
  for (const [lw, col] of [[0.046, '#b98f34'], [0.032, C.black], [0.02, C.white], [0.006, C.black]]) { g.strokeStyle = col; g.lineWidth = lw; for (const [, L] of K) { g.beginPath(); for (const p of L) g.lineTo(...p); g.closePath(); g.stroke(); } }
  // where the ochre ends hangs a hem of scallops, a white line full of black teeth under each (dh-porch-tile)
  for (let i = 0; i < n; i++) { const A = P(4, i), B2 = P(4, i + 1), m = [(A[0] + B2[0]) / 2, (A[1] + B2[1]) / 2], ux = m[0] - x0, uy = m[1] - y0, l = Math.hypot(ux, uy), Q = [m[0] + ux / l * 0.42, m[1] + uy / l * 0.42]; for (const [lw, col, dash] of [[0.07, C.black, []], [0.055, C.white, []], [0.045, C.black, [0.022, 0.024]]]) { g.strokeStyle = col; g.lineWidth = lw; g.setLineDash(dash); g.beginPath(); g.moveTo(...A); g.quadraticCurveTo(...Q, ...B2); g.stroke(); } g.setLineDash([]); }
  star(g, x0, y0, 0.4, 0.8, n, C.white); rosette(g, x0, y0, 0.36, n, C.turq, C.white, C.yellow, C.red); return done(c, g, w, h, 77);
}
// the buff brick of piers and arches: long stretchers in courses of 5.2 cm with a dark shadow and a thread of turquoise glaze in every bed joint, hardly any upright joints (dh-porch-tile)
export function buffCourse() {
  const W = 512, H = 640, n = 16, q = H / n, [c, g] = canvas(W, H), R = rng(91);
  for (let i = 0; i < n; i++) { const o = i % 2 ? 0.5 : 0; for (let b = -1; b < 3; b++) { const v = 0.9 + R() * 0.17, y = i * q, x = (b + o) * W / 2; g.fillStyle = `rgb(${204 * v | 0},${184 * v | 0},${140 * v | 0})`; g.fillRect(x, y, W / 2 + 1, q); g.fillStyle = 'rgba(120,96,58,0.35)'; g.fillRect(x, y, 1.5, q); } for (let j = 0; j < 60; j++) { g.fillStyle = `rgba(${R() < 0.6 ? '120,92,52' : '246,232,200'},${0.06 + R() * 0.12})`; g.fillRect(R() * W, i * q + 7 + R() * (q - 10), 4 + R() * 26, 1 + R() * 2); }
    const s = g.createLinearGradient(0, i * q, 0, i * q + 11); s.addColorStop(0, 'rgba(62,46,30,0.75)'); s.addColorStop(1, 'rgba(62,46,30,0)'); g.fillStyle = s; g.fillRect(0, i * q, W, 11); g.fillStyle = '#4e9aa4'; g.fillRect(0, i * q, W, 4.6); }
  const t = tex(c); t.repeat.set(1 / 0.6, 1 / (n * 0.052)); return t;
}
export function build() { return porchGirih('grand'); }
