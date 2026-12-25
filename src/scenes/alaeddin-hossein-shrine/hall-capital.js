// The hanging capitals of the great mirrored hall and the cut sheets of its ribs, webs and domes, read off int2015-2 enlarged (1920 px) beside dh-hall-up. A capital: a rim of small squares in gilt lines,
// each half dark; under it on every side clear glass columns, six-sided, hanging in clusters that step inward and down to four points, with pointed fields of fine rows showing between them; a second such rim
// round the foot; in the foot a round grille of mirror strips before the dark. Ribs: two staggered rows of small dark flowers, pale slips running from one to the next as twelve-rayed stars in taupe mosaic.
// Webs: a net of squares set on their points between raised pale strips, each square cut in its own way. Domes: fine rows under a wide net of dark hairlines, a ring of pale petals at some of its crossings.
import { rng } from '../../tex.js';
import { inside } from './inside.js';
import { facetGeometry } from './crisp-mirror.js';
import { place, strip } from './inner-kit.js';
import { Bag, box, quads } from './kit.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/hall-capital', name: { fa: 'سرستون آویختهٔ شبستان', en: "The hall's hanging capital" },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 1.46, d: 1.46, h: 1.1 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md (P27)', 'reference photos int2015-2, dh-hall-up (SOURCES.md)'], budget: { tris: 1500, textures: 3 },
};
const TAU = Math.PI * 2, grey = (v, t = [1, 1, 1]) => `rgb(${t.map((q) => Math.min(255, v * q) | 0)})`, WARM = [1, 0.97, 0.93];
const poly = (g, P, fill, line, w) => { g.beginPath(); for (const [x, y] of P) g.lineTo(x, y); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = w; g.stroke(); } };
const wrap = (W, H, f) => { for (const x of [-W, 0, W]) for (const y of [-H, 0, H]) f(x, y); };
// small slips of glass in rows, the ground of everything here
function rows(g, S, n, R, lo, hi, t) { const q = S / n; for (let j = 0; j < n; j++) { let x = 0; while (x < S - 1) { const w = Math.min(S - x, q * (0.8 + R() * 1.5)); g.fillStyle = grey(lo + R() * (hi - lo), t); g.fillRect(x + 0.6, j * q + 0.7, w - 1.2, q - 1.4); x += w; } } }

// the rim, one square of 0.07 m
export function rimSheet() { const S = 64, [c, g] = canvas(S, S); g.fillStyle = '#e9e6dc'; g.fillRect(0, 0, S, S); poly(g, [[8, 56], [56, 56], [56, 8]], '#3a2620'); g.fillStyle = '#c79a45'; g.fillRect(0, 0, S, 7); g.fillRect(0, S - 7, S, 7); g.fillRect(0, 0, 5, S); g.fillRect(S - 5, 0, 5, S); return tex(c); }
// the ribs' underside: u over their 0.68 m, v 0.68 m a repeat
export function ribStars(k = 1) {
  const S = Math.round(768 * k), [c, g] = canvas(S, S), R = rng(161); g.fillStyle = '#4d4640'; g.fillRect(0, 0, S, S); rows(g, S, 44, R, 112, 178, [1, 0.94, 0.88]);
  const C = [[0.3, 0.25], [0.7, 0.75]], r = S * 0.25;
  for (const [u, v] of C) { const T = Array.from({ length: 24 }, () => R()); wrap(S * 4, S, (ox, oy) => { const x = u * S + ox, y = v * S + oy, p = (a, q) => [x + Math.cos(a) * q, y + Math.sin(a) * q]; if (x < 0 || x > S || y < -r || y > S + r) return;
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, h = TAU / 24; poly(g, [p(a, r), p(a + h * 0.62, r * 0.55), p(a, r * 0.26), p(a - h * 0.62, r * 0.55)], grey(150 + T[i] * 70, WARM), '#2b2320', 1.6 * k); poly(g, [p(a + h, r * 0.86), p(a + h * 1.6, r * 0.55), p(a + h, r * 0.36), p(a + h * 0.4, r * 0.55)], grey(96 + T[12 + i] * 54, [1, 0.9, 0.83]), '#2b2320', 1.4 * k); }
    g.strokeStyle = '#fbf9f2'; g.lineWidth = 4.2 * k; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(...p(a, r * 0.26)); g.lineTo(...p(a, r)); g.stroke(); }
    poly(g, Array.from({ length: 12 }, (_, i) => p(i / 12 * TAU, r * 0.27)), '#e8e4da', '#2b2320', 1.5 * k); for (let i = 0; i < 6; i++) { const [X, Y] = p(i / 6 * TAU + 0.3, r * 0.125); g.fillStyle = '#1d2a30'; g.beginPath(); g.arc(X, Y, r * 0.075, 0, TAU); g.fill(); } g.fillStyle = '#6f9088'; g.beginPath(); g.arc(x, y, r * 0.06, 0, TAU); g.fill(); }); }
  // the straps between the stars, zigzag from heart to heart, and the border: small dark teeth, then a bright rod
  g.strokeStyle = '#f2efe6'; g.lineWidth = 4 * k; for (const y0 of [-S, 0, S]) for (const [a, b] of [[[0.3, 0.25], [0.7, 0.75]], [[0.7, 0.75], [0.3, 1.25]], [[0.12, 0.5], [0.3, 0.75]], [[0.3, 0.75], [0.12, 1]], [[0.88, 0], [0.7, 0.25]], [[0.7, 0.25], [0.88, 0.5]]]) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), e = a[0] === 0.12 || a[0] === 0.88 || b[0] === 0.12 || b[0] === 0.88 ? 0 : 0.25 / l; g.beginPath(); g.moveTo((a[0] + (b[0] - a[0]) * e) * S, (a[1] + (b[1] - a[1]) * e) * S + y0); g.lineTo((b[0] - (b[0] - a[0]) * e) * S, (b[1] - (b[1] - a[1]) * e) * S + y0); g.stroke(); }
  for (const s of [0, 1]) { const X = (q) => (s ? S - q * S : q * S), bar = (a, b, col) => { g.fillStyle = col; g.fillRect(Math.min(X(a), X(b)), 0, (b - a) * S, S); }; bar(0, 0.1, '#5a5048'); bar(0, 0.028, '#ffffff'); bar(0.028, 0.034, '#1f1a18'); bar(0.09, 0.1, '#e9e6de'); for (let i = 0; i < 18; i++) poly(g, [[X(0.04), i * S / 18], [X(0.086), (i + 0.5) * S / 18], [X(0.04), (i + 1) * S / 18]], i % 2 ? '#d9d4c8' : '#a08a72', '#1f1a18', 1.2 * k); }
  return tex(c);
}
// the webs: four squares of the net by five, 1.6 x 2 m; the strips palest
export const WEB = { m: 5, w: 1.6, h: 2.0 };
export function webSheet(k = 1) {
  const S = Math.round(1024 * k), [c, g] = canvas(S, S), R = rng(163), a = S / 4, b = S / WEB.m; g.fillStyle = '#30363a'; g.fillRect(0, 0, S, S);
  for (let j = 0; j <= 2 * WEB.m; j++) for (let i = 0; i < 4; i++) { const kind = [0, 1, 2, 0, 1, 3, 1][Math.floor(R() * 7)], v = R(), T = Array.from({ length: 80 }, () => R()); wrap(S, 1e5, (ox, oy) => { if (oy) return; const x = (i + (j % 2) / 2) * a + ox, y = j * b / 2, D = (f) => [[x - a / 2 * f, y], [x, y - b / 2 * f], [x + a / 2 * f, y], [x, y + b / 2 * f]]; if (x < -a || x > S + a) return;
    g.save(); poly(g, D(1), grey(150 + v * 40, [0.97, 1, 1])); g.clip(); const n = 7;
    // a square's own cut: a mesh of three-sided pieces, light and dark by turns; clear frosted panes; amber-tinted slips; eight-rayed star
    if (kind === 0 || kind === 1) { const q = a / n / 1.6; for (let s = -n; s <= n; s++) for (let t = -n; t <= n; t++) { const X = x + (s + (t & 1) / 2) * q, Y = y + t * q * 0.86, w = T[((s * 7 + t * 13) % 80 + 80) % 80]; poly(g, [[X - q / 2, Y], [X + q / 2, Y], [X, Y + q * 0.86]], grey(kind ? 40 + w * 50 : 225 + w * 30, kind ? [0.85, 0.92, 1.1] : [0.95, 1, 1])); poly(g, [[X, Y + q * 0.86], [X + q, Y + q * 0.86], [X + q / 2, Y]], grey(kind ? 205 + w * 50 : 110 + w * 60, [0.96, 1, 1.02])); } }
    else if (kind === 2) for (let e = 0; e < 4; e++) { const P = D(1); poly(g, [[x, y], P[e], P[(e + 1) % 4]], grey(176 + 22 * e + T[e] * 14, [0.96, 1, 0.99])); }
    else for (let e = 0; e < 16; e++) { const A = e / 16 * TAU, B = (e + 1) / 16 * TAU, r = (z) => (z % 2 ? 0.5 : 1) * b; poly(g, [[x, y], [x + Math.cos(A) * r(e) * a / b * 0.6, y + Math.sin(A) * r(e) * 0.6], [x + Math.cos(B) * r(e + 1) * a / b * 0.6, y + Math.sin(B) * r(e + 1) * 0.6]], grey(130 + T[e] * 110, [1, 0.95, 0.82])); }
    g.restore(); }); }
  for (const [w, col] of [[44, '#14181a'], [30, '#ffffff'], [3, '#7f8688']]) { g.strokeStyle = col; g.lineWidth = w * k; for (let i = -6; i < 11; i++) for (const s of [-1, 1]) { g.beginPath(); g.moveTo((i + 0.5) * a, 0); g.lineTo((i + 0.5 + s * WEB.m) * a, S); g.stroke(); } }
  return tex(c);
}
// the domes from below: 1.7 m a repeat
export function domeSheet(k = 1) {
  const S = Math.round(1024 * k), [c, g] = canvas(S, S), R = rng(167); g.fillStyle = '#3a3633'; g.fillRect(0, 0, S, S); rows(g, S, 64, R, 140, 215, [1, 0.98, 0.95]); const n = 4, q = S / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) wrap(S, S, (ox, oy) => { const x = (i + 0.5) * q + ox, y = (j + 0.5) * q + oy, p = (a, r) => [x + Math.cos(a) * r * q, y + Math.sin(a) * r * q]; if (x < -q || y < -q || x > S + q || y > S + q) return; g.strokeStyle = '#080605'; g.lineWidth = 11 * k; g.beginPath(); for (let e = 0; e <= 16; e++) g.lineTo(...p(e * TAU / 16, e % 2 ? 0.383 : 0.5)); g.stroke(); for (let e = 0; e < 8; e++) { g.beginPath(); g.moveTo(...p(e * TAU / 8 + TAU / 16, 0.383)); g.lineTo(...p(e * TAU / 8 + TAU / 16, 0.2)); g.stroke(); }
    if ((i + j) % 2) return; for (let e = 0; e < 10; e++) { const a = e * TAU / 10; poly(g, [p(a, 0.27), p(a + 0.24, 0.17), p(a, 0.08), p(a - 0.24, 0.17)], '#ffffff', '#0c0908', 5 * k); } g.fillStyle = i % 2 ? '#7a3a2c' : '#26404a'; g.beginPath(); g.arc(x, y, q * 0.06, 0, TAU); g.fill(); });
  return tex(c);
}
export const CAP = { a: 0.7, foot: 0.48 };
// the body, its two rims and its foot go into the bag; the clear glass columns come back as a shape of single panes for M.hPrism
export function capital(S, M, y0, y1) {
  const { a, foot } = CAP, yt = y1 - 0.075, slope = (y) => foot + 0.16 * (y - y0) / (yt - y0), T = [], m = 15, L = 2 * a / m;
  const column = (x, w, zo, y, b, turn) => { const zi = zo - 0.06, q = (px, py, pz) => { const co = Math.cos(turn), si = Math.sin(turn); return [px * co + pz * si, py, -px * si + pz * co]; }, X = [[-w, zi], [-w * 0.45, zo], [w * 0.45, zo], [w, zi]], tip = q(x, b - w * 1.1, zi + 0.012); for (let e = 0; e < 3; e++) { const [u0, v0] = X[e], [u1, v1] = X[e + 1], A = q(x + u0, y, v0), B = q(x + u1, y, v1), C = q(x + u1, b, v1), D = q(x + u0, b, v0), same = e === 1 ? [((x * 37.7 + b * 91.3) % 1 + 1) % 1, ((x * 71.9 + turn * 5.31 + zo * 13) % 1 + 1) % 1] : undefined; T.push([A, B, C, same], [A, C, D, same], [D, C, tip]); } };
  for (let s = 0; s < 4; s++) { const turn = s * Math.PI / 2, F = new Bag(), r1 = slope(yt);
    F.add(M.hCap, quads([[[-foot, y0, foot], [foot, y0, foot], [r1, yt, r1], [-r1, yt, r1], [0, -0.17, 0.98], [[-foot, 0], [foot, 0], [r1, 0.92], [-r1, 0.92]]]]));
    F.add(M.hRim, strip(-a - 0.03, a + 0.03, yt, y1, a + 0.03)); F.add(M.hRim, strip(-foot - 0.03, foot + 0.03, y0 - 0.07, y0 + 0.01, foot + 0.03)); F.add(M.hCame, quads([[[-foot - 0.03, y0 - 0.07, foot + 0.03], [foot + 0.03, y0 - 0.07, foot + 0.03], [foot - 0.03, y0 - 0.055, foot - 0.03], [-foot + 0.03, y0 - 0.055, foot - 0.03], [0, -1, 0], [[0, 0], [0, 1], [0.05, 0.95], [0.05, 0.05]]]])); place(S, F, turn, 0, 0);
    for (let i = 0; i < m; i++) { const d = Math.abs(i % 5 - 2), x = -a + (i + 0.5) * L, e = d / 2, jig = ((i * 7 + s * 3) % 5) / 5 * 0.03;   // d: 2 at a cluster's point, 0 between two
      column(x * 0.96, L * 0.52, a - 0.015, yt, yt - 0.13 - 0.05 * e - jig, turn); if (d > 0) column(x * 0.88, L * 0.6, 0.655, yt, yt - 0.31 - 0.06 * e - jig, turn); if (d > 1) { column(x * 0.82, L * 0.72, 0.61, yt - 0.2, yt - 0.52 - jig, turn); column(x * 0.79, L * 0.6, 0.575, yt - 0.4, yt - 0.7 - jig, turn); } } }
  S.add(M.hPlain, box(-a, a, yt, yt + 0.012, -a, a)); S.add(M.black, box(-foot, foot, y0 + 0.08, y0 + 0.09, -foot, foot)); const f = foot - 0.03; S.add(M.rosette, quads([[[-f, y0 - 0.04, -f], [f, y0 - 0.04, -f], [f, y0 - 0.04, f], [-f, y0 - 0.04, f], [0, -1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]]]));
  return facetGeometry(T, (p, q, r) => { const x = (p[0] + q[0] + r[0]) / 3, z = (p[2] + q[2] + r[2]) / 3; return Math.abs(x) > Math.abs(z) ? [Math.sign(x), -0.3, 0] : [0, -0.3, Math.sign(z)]; }, 17);
}
export function build(ctx) { const { M } = inside(ctx), S = new Bag('hall-capital'), g = capital(S, M, 0.1, 1.1); S.add(M.hPrism, g); return S.group(); }
