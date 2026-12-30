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
  const S = Math.round(768 * k), [c, g] = canvas(S, S), R = rng(161); g.fillStyle = '#4d4640'; g.fillRect(0, 0, S, S); rows(g, S, 44, R, 140, 215, [1, 0.97, 0.93]);
  const C = [0, 1, 2].flatMap((i) => [[0.23, (i + 0.25) / 3], [0.5, (i + 0.75) / 3], [0.77, (i + 0.25) / 3]]), r = S * 0.16;   // three staggered rows, star against star (int2015-2: small and close, not two rows of large ones)
  for (const [u, v] of C) { const T = Array.from({ length: 24 }, () => R()); wrap(S * 4, S, (ox, oy) => { const x = u * S + ox, y = v * S + oy, p = (a, q) => [x + Math.cos(a) * q, y + Math.sin(a) * q]; if (x < 0 || x > S || y < -r || y > S + r) return;
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, h = TAU / 24; poly(g, [p(a, r), p(a + h * 0.62, r * 0.55), p(a, r * 0.26), p(a - h * 0.62, r * 0.55)], grey(150 + T[i] * 70, WARM), '#2b2320', 1.3 * k); poly(g, [p(a + h, r * 0.86), p(a + h * 1.6, r * 0.55), p(a + h, r * 0.36), p(a + h * 0.4, r * 0.55)], grey(118 + T[12 + i] * 70, [1, 0.94, 0.89]), '#2b2320', 1.4 * k); }
    g.strokeStyle = '#fbf9f2'; g.lineWidth = 2.6 * k; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(...p(a, r * 0.26)); g.lineTo(...p(a, r)); g.stroke(); }
    poly(g, Array.from({ length: 12 }, (_, i) => p(i / 12 * TAU, r * 0.27)), '#e8e4da', '#2b2320', 1.5 * k); for (let i = 0; i < 6; i++) { const [X, Y] = p(i / 6 * TAU + 0.3, r * 0.125); g.fillStyle = '#1d2a30'; g.beginPath(); g.arc(X, Y, r * 0.075, 0, TAU); g.fill(); } g.fillStyle = '#6f9088'; g.beginPath(); g.arc(x, y, r * 0.06, 0, TAU); g.fill(); }); }
  // the border: small dark teeth, then a bright rod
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
  const S = Math.round(1024 * k), [c, g] = canvas(S, S), R = rng(167); g.fillStyle = '#3a3633'; g.fillRect(0, 0, S, S); rows(g, S, 64, R, 165, 245, [1, 0.99, 0.97]); const n = 4, q = S / n;
  // tinted glass among it in drifts, violet, blue and amber (dh-hall-up)
  for (let i = 0; i < 26; i++) { const x = R() * S, y = R() * S, r = S * (0.07 + R() * 0.12), t = ['rgba(120,96,190,', 'rgba(84,120,200,', 'rgba(214,160,84,', 'rgba(120,96,190,'][i % 4]; wrap(S, S, (ox, oy) => { const p = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); p.addColorStop(0, t + '0.5)'); p.addColorStop(1, t + '0)'); g.fillStyle = p; g.fillRect(x + ox - r, y + oy - r, 2 * r, 2 * r); }); }
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) wrap(S, S, (ox, oy) => { const x = (i + 0.5) * q + ox, y = (j + 0.5) * q + oy, p = (a, r) => [x + Math.cos(a) * r * q, y + Math.sin(a) * r * q]; if (x < -q || y < -q || x > S + q || y > S + q) return; g.strokeStyle = '#1c1816'; g.lineWidth = 7 * k; g.beginPath(); for (let e = 0; e <= 16; e++) g.lineTo(...p(e * TAU / 16, e % 2 ? 0.383 : 0.5)); g.stroke(); for (let e = 0; e < 8; e++) { g.beginPath(); g.moveTo(...p(e * TAU / 8 + TAU / 16, 0.383)); g.lineTo(...p(e * TAU / 8 + TAU / 16, 0.2)); g.stroke(); }
    if ((i + j) % 2) return; for (let e = 0; e < 10; e++) { const a = e * TAU / 10; poly(g, [p(a, 0.27), p(a + 0.24, 0.17), p(a, 0.08), p(a - 0.24, 0.17)], '#ffffff', '#0c0908', 5 * k); } g.fillStyle = i % 2 ? '#7a3a2c' : '#26404a'; g.beginPath(); g.arc(x, y, q * 0.06, 0, TAU); g.fill(); });
  return tex(c);
}
export const CAP = { a: 0.7, foot: 0.48 };
// the body, its two rims and its foot go into the bag; the clear glass columns come back as a shape of single panes for M.hPrism
export function capital(S, M, y0, y1) {
  const { a, foot } = CAP, yt = y1 - 0.075, slope = (y) => foot + 0.08 * (y - y0) / (yt - y0), T = [], H = 1 / 3, W = 0.082, rimOut = a - 0.015 - slope(yt);
  // one closed face of cells (int2015-2 enlarged): three hollow fans a side, folded, run from the rim in to the body; under each a band of upright slips and a second, broader fan; between them and round the corners stand
  // cut columns that end in a point; below them, on the body, a field of fine rows under a pointed arch of pale strips. u: -1..1 along the side, whatever its width at that height; d: depth under the rim; o: off the body
  const at = (u, d, o, turn) => { const y = yt - d * 1.14, r = slope(y) + o, x = u * r, co = Math.cos(turn), si = Math.sin(turn); return [x * co + r * si, y, -x * si + r * co]; };
  let id = 0; const four = (A, B, C, D) => { const q = [(++id * 0.618034) % 1, (id * 0.754878) % 1]; T.push([A, B, C, q], [A, C, D, q]); };
  const cells = (turn) => {
    const side = (d) => 0.085 - 0.05 * d, hollow = (d, t, k, fold) => side(d) * t * t + (1 - t * t) * 0.012 + (k % 2 ? fold : 0), n = 6;
    for (const c of [-2 * H, 0, 2 * H]) { const w = H - W, arc = (d, fold) => Array.from({ length: n + 1 }, (_, k) => { const t = k / n * 2 - 1; return at(c + t * w, d, k === 0 || k === n ? side(d) : hollow(d, t, k, fold), turn); }), top = at(c, 0, rimOut, turn), A = arc(0.2, 0.022), B = arc(0.255, 0.022), C = arc(0.41, 0.03);
      for (let k = 0; k < n; k++) { T.push([top, A[k], A[k + 1]]); four(A[k], A[k + 1], B[k + 1], B[k]); const m = at(c + ((k + 0.5) / n * 2 - 1) * w, 0.42, hollow(0.42, (k + 0.5) / n * 2 - 1, 0, 0) + 0.035, turn); T.push([B[k], B[k + 1], m], [B[k], m, C[k]], [B[k + 1], C[k + 1], m]); }
      for (const e of [-1, 1]) { const p = at(c + e * H, 0, rimOut, turn), q = at(c + e * w, 0.1, side(0.1), turn); T.push([top, p, q], [top, q, e < 0 ? A[0] : A[n]]); } }
    for (const p of [-1, -H, H, 1]) { const X = [[-W, 0], [-W * 0.45, 1], [W * 0.45, 1], [W, 0]].filter(([u]) => Math.abs(p + u) < 1), P = p === -1 ? [[0, 1], ...X] : p === 1 ? [...X, [0, 1]] : X, row = (d, k, f) => P.map(([u, z]) => at(p + u * k, d, z ? f : side(d), turn)), R = [row(0.1, 1, 0.125), row(0.27, 1, 0.12), row(0.36, 1.2, 0.125), row(0.53, 1, 0.1)], top = at(p, 0, rimOut, turn), tip = at(p, 0.7, 0.02, turn);
      for (let e = 0; e < P.length - 1; e++) { T.push([top, R[0][e], R[0][e + 1]]); for (let r = 0; r < 3; r++) four(R[r][e], R[r][e + 1], R[r + 1][e + 1], R[r + 1][e]); T.push([R[3][e], R[3][e + 1], tip]); } }
  };
  // the arch's pale strips on the body: two slips leaning against each other, so that one is bright when the other is dark
  const frame = (c, turn) => { const w = 0.026; for (const e of [-1, 1]) { const L = [[0.8, 0.86], [0.8, 0.63], [0.5, 0.52], [0, 0.43]].map(([t, d]) => [c + e * t * H, d]), q = (i, o, z) => { const [u, d] = L[i]; return at(u - e * (i === 3 ? 0 : o * 1.5), d + (i === 3 ? o * 1.4 : i === 2 ? o * 0.7 : 0), z, turn); }; for (let i = 0; i < 3; i++) { four(q(i, 0, 0.004), q(i + 1, 0, 0.004), q(i + 1, w / 2, 0.03), q(i, w / 2, 0.03)); four(q(i, w / 2, 0.03), q(i + 1, w / 2, 0.03), q(i + 1, w, 0.004), q(i, w, 0.004)); } } };
  for (let s = 0; s < 4; s++) { const turn = s * Math.PI / 2, F = new Bag(), r1 = slope(yt);
    F.add(M.hCap, quads([[[-foot, y0, foot], [foot, y0, foot], [r1, yt, r1], [-r1, yt, r1], [0, -0.17, 0.98], [[-foot, 0], [foot, 0], [r1, 0.92], [-r1, 0.92]]]]));
    F.add(M.hRim, strip(-a - 0.03, a + 0.03, yt, y1, a + 0.03)); F.add(M.hRim, strip(-foot - 0.03, foot + 0.03, y0 - 0.07, y0 + 0.01, foot + 0.03)); F.add(M.hCame, quads([[[-foot - 0.03, y0 - 0.07, foot + 0.03], [foot + 0.03, y0 - 0.07, foot + 0.03], [foot - 0.03, y0 - 0.055, foot - 0.03], [-foot + 0.03, y0 - 0.055, foot - 0.03], [0, -1, 0], [[0, 0], [0, 1], [0.05, 0.95], [0.05, 0.05]]]])); place(S, F, turn, 0, 0); cells(turn); for (const c of [-2 * H, 0, 2 * H]) frame(c, turn); }
  S.add(M.hPlain, box(-a, a, yt, yt + 0.012, -a, a)); S.add(M.black, box(-foot, foot, y0 + 0.08, y0 + 0.09, -foot, foot)); const f = foot - 0.03; S.add(M.rosette, quads([[[-f, y0 - 0.04, -f], [f, y0 - 0.04, -f], [f, y0 - 0.04, f], [-f, y0 - 0.04, f], [0, -1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]]]));
  return facetGeometry(T, (p, q, r) => { const x = (p[0] + q[0] + r[0]) / 3, z = (p[2] + q[2] + r[2]) / 3; return Math.abs(x) > Math.abs(z) ? [Math.sign(x), -0.3, 0] : [0, -0.3, Math.sign(z)]; }, 17);
}
export function build(ctx) { const { M } = inside(ctx), S = new Bag('hall-capital'), g = capital(S, M, 0.1, 1.1); S.add(M.hPrism, g); return S.group(); }
