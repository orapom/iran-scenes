// The tiles of the minarets' shafts, cut mosaic, drawn after a film taken at arm's length (v-e73jxx9, 26.7 s) and measured on three pictures from afar (c2015-minaret, dh-west-above, dh-front-night2): thirteen columns of lozenges round
// the shaft, a yellow one and a navy one by turns, each row half a step on; under them a strip of white stars on navy, a yellow roll, a turquoise vine, the written band, the vine again. Metres; one repeat a sheet.
import { canvas, tex } from './sheets.js';
import { shared } from './context.js';
import { Bag } from './kit.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/minaret-tiles', name: { fa: 'کاشی معرق گلدسته‌ها', en: "The minarets' cut tiles" },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 0.6, d: 0, h: 0.537 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#minarets', 'reference films and photos v-e73jxx9, dh-west-above, dh-front-night2 (SOURCES.md)'], budget: { tris: 0, textures: 3 },
};
export const LOZ = { n: 13, w: 0.6, h: 0.537 };   // columns round the shaft; one repeat, on the shaft's upper half (NOTES.md P26-1)
const DRAW = { w: 0.691, h: 0.52 };              // the repeat's own units, in which all below is drawn: the sheet is laid over LOZ
const NAVY = '#221c5e', WHITE = '#f3eee2', TURQ = '#4da5ae', YEL = '#e3a631', RUST = '#7c3527', DARK = '#33251c', PALE = '#8fb8d2';
const TAU = Math.PI * 2;
// a brush in metres, y up, with the four quarters mirrored
function brush(g, k, W, H) {
  const at = (x, y, f) => { g.save(); g.translate(x * k, (H - y) * k); g.scale(k, -k); f(); g.restore(); }, four = (x, y, f) => { for (const a of [1, -1]) for (const b of [1, -1]) at(x, y, () => { g.scale(a, b); f(); }); };
  const path = (P, close) => { g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (const q of P.slice(1)) q.length === 2 ? g.lineTo(...q) : q.length === 4 ? g.quadraticCurveTo(...q) : g.bezierCurveTo(...q); if (close) g.closePath(); };
  return { at, four, path, fill: (P, c) => { path(P, true); g.fillStyle = c; g.fill(); }, line: (P, c, w) => { path(P); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); }, disc: (x, y, r, c) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); } };
}
// a quarter of the lozenge's edge, from the tip down to the side: a drawn-in point, full round shoulders, half of the side's lobe; 0.53 of the repeat broad and 0.73 high (c2015-minaret, the middle columns)
const QUARTER = [[0, 0.194], [0.012, 0.17, 0.044, 0.153], [0.086, 0.138, 0.102, 0.108], [0.13, 0.099, 0.142, 0.066], [0.168, 0.054, 0.174, 0.03], [0.184, 0.018, 0.183, 0]];
function lozenge(b, g, s) { const P = [], put = (sx, sy, rev) => { const Q = QUARTER.map((q) => q.map((v, i) => (i % 2 ? sy : sx) * v * s)); if (!rev) { P.push(...(P.length ? Q.slice(1) : Q)); return; } for (let i = Q.length - 1; i > 0; i--) { const c = Q[i], p = Q[i - 1]; P.push([c[0], c[1], p.at(-2), p.at(-1)]); } }; put(1, 1); put(1, -1, true); put(-1, -1); put(-1, 1, true); b.path(P, true); }
const star = (b, r, n, d, c) => { const P = []; for (let i = 0; i < n * 2; i++) { const a = (i + 0.5) * Math.PI / n, q = i % 2 ? r : r * d; P.push([Math.cos(a) * q, Math.sin(a) * q]); } b.fill(P, c); };
const leaf = (b, x, y, a, l, w, c) => { const u = Math.cos(a), v = Math.sin(a); b.fill([[x, y], [x + u * l * 0.5 - v * w, y + v * l * 0.5 + u * w, x + u * l, y + v * l], [x + u * l * 0.5 + v * w * 0.3, y + v * l * 0.5 - u * w * 0.3, x, y]], c); };
export function shaftTiles(px = 768) {
  const { w, h } = DRAW, k = px / w, H = Math.round(h * k), [c, g] = canvas(px, H), b = brush(g, k, w, h), Y = 1, N = 0.97; g.fillStyle = TURQ; g.fillRect(0, 0, px, H);
  // the vines in the turquoise field: round the middle between two lozenges four scrolls, hooked leaves, small rust flowers, a white bead
  for (const x of [w / 4, 3 * w / 4]) for (const y of [h / 4, 3 * h / 4]) { const m = (x < w / 2) === (y < h / 2) ? 1 : -1; b.at(x, y, () => { g.scale(m, 1);
    for (const e of [1, -1]) { g.save(); g.scale(e, e); b.line([[0, 0], [0.028, 0.024, 0.022, 0.058, 0.05, 0.075], [0.078, 0.09, 0.098, 0.066, 0.086, 0.046]], NAVY, 0.0082); b.line([[0.05, 0.075], [0.046, 0.108, 0.07, 0.13, 0.098, 0.124]], NAVY, 0.0082); b.line([[0.012, 0.012], [0.03, -0.012, 0.056, -0.012, 0.066, 0.01]], NAVY, 0.0082); b.line([[0.0, 0.0], [-0.02, 0.034, -0.012, 0.064, 0.012, 0.082]], NAVY, 0.0082);
      for (const [X, Y, A, L] of [[0.086, 0.046, 3.6, 0.03], [0.03, 0.05, 0.3, 0.032], [0.098, 0.124, -0.5, 0.034], [0.066, 0.01, 1.9, 0.03], [0.056, 0.108, 2.4, 0.03], [0.012, 0.082, 2.5, 0.032], [0.07, 0.084, 1.1, 0.026], [0.04, -0.01, -1.6, 0.026]]) leaf(b, X, Y, A, L, 0.0155, NAVY);
      for (const [X, Y] of [[0.05, 0.075], [0.106, 0.09]]) for (let i = 0; i < 3; i++) b.disc(X + Math.cos(i * TAU / 3) * 0.006, Y + Math.sin(i * TAU / 3) * 0.006, 0.0078, RUST); g.restore(); } b.disc(0, 0, 0.0095, NAVY); b.disc(0, 0, 0.0058, WHITE); }); }
  // sprigs that spread from the knots into the wide corners of the field
  for (const [x, y] of [[w / 2, 0], [w / 2, h], [0, h / 2], [w, h / 2]]) b.four(x, y, () => { b.line([[0.034, 0.002], [0.062, 0.006, 0.07, 0.036, 0.104, 0.03], [0.128, 0.026, 0.13, 0.004, 0.112, 0]], NAVY, 0.0082); b.line([[0.07, 0.02], [0.07, 0.05, 0.084, 0.066, 0.108, 0.064]], NAVY, 0.0082); for (const [X, Y, A, L] of [[0.112, 0.001, 2.7, 0.028], [0.108, 0.064, -0.5, 0.032], [0.056, 0.008, 1.4, 0.03], [0.09, 0.034, 1.0, 0.026], [0.084, 0.06, 2.3, 0.026]]) leaf(b, X, Y, A, L, 0.0155, NAVY); for (let i = 0; i < 3; i++) b.disc(0.07 + Math.cos(i * TAU / 3) * 0.006, 0.02 + Math.sin(i * TAU / 3) * 0.006, 0.0078, RUST); });
  // the rust knots over and under every lozenge
  for (const [x, y] of [[w / 2, 0], [w / 2, h], [0, h / 2], [w, h / 2]]) b.at(x, y, () => { b.line([[0, -0.07], [0, 0.07]], DARK, 0.006); b.fill([[0, 0.036], [0.008, 0.018, 0.034, 0], [0.008, -0.018, 0, -0.036], [-0.008, -0.018, -0.034, 0], [-0.008, 0.018, 0, 0.036]], RUST); });
  // yellow: a navy star, four scalloped flowers with a white drop, dark leaves between
  b.at(w / 2, h / 2, () => { lozenge(b, g, Y); g.fillStyle = YEL; g.fill(); g.strokeStyle = DARK; g.lineWidth = 0.013; g.lineJoin = 'round'; g.stroke(); lozenge(b, g, Y - 0.045); g.strokeStyle = '#8a5a2a'; g.lineWidth = 0.004; g.stroke(); });
  b.at(w / 2, h / 2, () => { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, u = Math.cos(a), v = Math.sin(a), d = i % 2 ? 0.108 : 0.116; b.line([[0, 0], [u * d * 0.5 - v * 0.05, v * d * 0.5 + u * 0.05, u * d, v * d]], '#a3a06a', 0.0045); b.line([[0, 0], [u * d * 0.5 + v * 0.05, v * d * 0.5 - u * 0.05, u * d, v * d]], '#a3a06a', 0.0045); g.save(); g.translate(u * d * 0.93, v * d); star(b, 0.034, 9, 0.78, NAVY); g.rotate(a - Math.PI / 2); b.fill([[0, 0.021], [0.016, 0.005, 0.013, -0.012], [0, -0.02, -0.013, -0.012], [-0.016, 0.005, 0, 0.021]], WHITE); g.restore(); } star(b, 0.036, 8, 0.72, NAVY); star(b, 0.016, 8, 0.7, '#4a3a6a'); });
  b.four(w / 2, h / 2, () => { b.fill([[0.034, 0.06], [0.05, 0.082, 0.076, 0.078], [0.064, 0.056, 0.034, 0.06]], NAVY); b.fill([[0.1, 0.066], [0.106, 0.086, 0.122, 0.08], [0.12, 0.064, 0.1, 0.066]], DARK); b.fill([[0.03, 0.146], [0.045, 0.156, 0.06, 0.14], [0.044, 0.138, 0.03, 0.146]], DARK); });
  // navy: two turquoise flowers, two white rosettes, white tulips on pale stems
  for (const x of [0, w]) for (const y of [0, h]) { b.at(x, y, () => { lozenge(b, g, N); g.strokeStyle = DARK; g.lineWidth = 0.021; g.lineJoin = 'round'; g.stroke(); g.fillStyle = NAVY; g.fill(); g.strokeStyle = WHITE; g.lineWidth = 0.0125; g.stroke();
      for (const e of [1, -1]) { b.line([[0, e * 0.03], [0.06, e * 0.02, 0.1, 0.02 * e, 0.12, 0]], '#5f80a8', 0.0034); b.line([[0, e * 0.03], [-0.06, e * 0.02, -0.1, 0.02 * e, -0.12, 0]], '#5f80a8', 0.0034); b.line([[-0.022, e * 0.11], [0, e * 0.19, 0.022, e * 0.11]], TURQ, 0.0055); b.line([[0.112, 0.012 * e], [0.1, e * 0.05, 0.086, e * 0.084]], '#5f80a8', 0.0034); b.line([[-0.112, 0.012 * e], [-0.1, e * 0.05, -0.086, e * 0.084]], '#5f80a8', 0.0034); } });
    for (const e of [1, -1]) { b.at(x, y + e * 0.068, () => { star(b, 0.041, 8, 0.82, TURQ); for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2 + Math.PI / 4); b.fill([[0, 0], [0.007, 0.014, 0, 0.028], [-0.007, 0.014, 0, 0]], NAVY); g.restore(); } b.fill([[0, 0.017], [0.015, 0], [0, -0.017], [-0.015, 0]], WHITE); b.disc(0, 0, 0.0055, RUST); }); b.at(x + e * 0.116, y, () => { for (let i = 0; i < 7; i++) b.disc(Math.cos(i * TAU / 7) * 0.014, Math.sin(i * TAU / 7) * 0.021, 0.0112, WHITE); b.disc(0, 0, 0.015, NAVY); b.disc(0, 0, 0.0095, WHITE); }); }
    b.four(x, y, () => { b.fill([[0.076, 0.062], [0.096, 0.07], [0.1, 0.092], [0.086, 0.09], [0.07, 0.102], [0.066, 0.08]], WHITE); b.line([[0.03, 0.128], [0.05, 0.122, 0.066, 0.126]], RUST, 0.005); }); }
  return tex(c, true);
}
// white four-pointed stars with a dark drop and rust squares by turns, pale arcs, between two white lines: one star a repeat, 52 round
export function starStrip(px = 160) {
  const w = 0.16, h = 0.165, k = px / w, H = Math.round(h * k), [c, g] = canvas(px, H), b = brush(g, k, w, h); g.fillStyle = NAVY; g.fillRect(0, 0, px, H); g.fillStyle = DARK; g.fillRect(0, H - 0.006 * k, px, 0.006 * k); g.fillStyle = WHITE; for (const y of [0.146, 0.004]) g.fillRect(0, H - (y + 0.012) * k, px, 0.012 * k);
  for (const x of [-w, 0, w, 2 * w]) b.at(x + w / 2, h / 2 - 0.002, () => { for (const e of [1, -1]) for (const f of [1, -1]) { b.line([[f * 0.076, e * 0.012], [f * 0.066, e * 0.048, f * 0.03, e * 0.052, f * 0.018, e * 0.034]], PALE, 0.007); b.line([[f * 0.03, e * 0.046], [f * 0.05, e * 0.03, f * 0.04, e * 0.012]], PALE, 0.004); } b.fill([[0, 0.046], [0.01, 0.014, 0.046, 0], [0.01, -0.014, 0, -0.046], [-0.01, -0.014, -0.046, 0], [-0.01, 0.014, 0, 0.046]], WHITE); b.fill([[0, 0.02], [0.012, 0.002, 0.008, -0.008], [0, -0.016, -0.008, -0.008], [-0.012, 0.002, 0, 0.02]], '#17131c'); });
  for (const x of [0, w]) b.at(x, h / 2 - 0.002, () => { b.fill([[0.02, 0.02], [0.013, 0, 0.02, -0.02], [0, -0.013, -0.02, -0.02], [-0.013, 0, -0.02, 0.02], [0, 0.013, 0.02, 0.02]], '#9c5a30'); b.disc(0, 0, 0.0075, WHITE); });
  return tex(c, true);
}
// the turquoise strip over and under the writing: a navy stem swinging up and down, in it long white blades that end in a white bud, rust twigs with rust flowers in the hollows; two swings a repeat, 20 round
export function budVine(px = 640) {
  const w = 0.415, h = 0.17, k = px / w, H = Math.round(h * k), [c, g] = canvas(px, H), b = brush(g, k, w, h), m = 0.082, wave = (u) => m + 0.034 * Math.sin(u / w * TAU); g.fillStyle = '#4faab2'; g.fillRect(0, 0, px, H); g.fillStyle = DARK; g.fillRect(0, 0, px, 0.011 * k); g.fillRect(0, H - 0.013 * k, px, 0.013 * k);
  const P = []; for (let i = -6; i <= 70; i++) P.push([i / 64 * w, wave(i / 64 * w)]);
  for (const s of [0, 1]) for (const e of [-1, 0, 1]) b.at(e * w + s * w / 2, 0, () => { g.translate(0, m); if (s) g.scale(1, -1); g.translate(0, -m);   // the rust twig and its flower
    b.line([[0.02, m - 0.012], [0.07, m - 0.052, 0.12, m - 0.05, 0.15, m - 0.034]], RUST, 0.0062); for (const [X, Y, A] of [[0.06, m - 0.036, -2.2], [0.1, m - 0.045, 1.4], [0.19, m - 0.05, -0.4]]) leaf(b, X, Y, A, 0.03, 0.009, RUST); g.save(); g.translate(0.158, m - 0.034); star(b, 0.025, 6, 0.62, RUST); b.disc(0, 0.006, 0.009, '#1c1416'); b.disc(-0.006, -0.006, 0.005, NAVY); b.disc(0.007, -0.005, 0.005, NAVY); g.restore(); });
  b.at(0, 0, () => b.line(P, NAVY, 0.0085));
  for (const s of [0, 1]) for (const e of [-1, 0, 1]) b.at(e * w + s * w / 2, 0, () => { g.translate(0, m); if (s) g.scale(1, -1); g.translate(0, -m);
    b.fill([[0.012, m + 0.004], [0.05, m + 0.048, 0.12, m + 0.052, 0.17, m + 0.016], [0.12, m + 0.026, 0.06, m + 0.03, 0.012, m + 0.004]], NAVY); b.fill([[0.03, m + 0.016], [0.06, m + 0.041, 0.115, m + 0.044, 0.158, m + 0.02], [0.115, m + 0.031, 0.07, m + 0.033, 0.03, m + 0.016]], WHITE);   // the blade
    g.save(); g.translate(0.19, m + 0.006); g.rotate(-0.45); star(b, 0.034, 7, 0.78, NAVY); b.fill([[-0.004, 0.022], [0.012, 0.026, 0.022, 0.012], [0.012, 0.006, 0.004, 0.006], [-0.002, 0.014, -0.004, 0.022]], WHITE); b.fill([[0.008, 0.0], [0.024, 0.0, 0.022, -0.014], [0.01, -0.02, 0.004, -0.01]], WHITE); b.fill([[-0.022, 0.008], [-0.012, 0.014, -0.004, 0.004], [-0.012, -0.002, -0.006, -0.012], [-0.014, -0.018, -0.022, -0.01]], WHITE); g.restore(); });
  return tex(c, true);
}
export function build(ctx) { shared(ctx); return new Bag('minaret-tiles').group(false); }
