// Our wedges (text-*.js, old-persian.js) as a packed text for the shared inscription() (src/lib/script/README.md, "Light"): the outline of every wedge, straight from corner to corner, written
// with the same coder as src/lib/script/bake/pack.py, so light/core.js opens it. Made in the browser when somebody comes near: what is loaded stays the short list of signs, a third of the packed file,
// and one list serves both states. In node: node tools/pack-check.mjs reads every text back.
//   packText(text, { skip(line, i), rules }) -> a promise of { text: packed }; it works a few milliseconds at a time, so that no frame waits for it
import { SIGNS as OLD_PERSIAN } from './old-persian.js';
import { ELAMITE } from './elamite.js';

const LISTS = { elamite: ELAMITE };   // text.script; without it Old Persian

const STEPS = 8000;   // steps a metre: an eighth of a millimetre
class Coder {         // a binary range coder with learning odds, the mirror of `reader` in core.js
  constructor() { this.low = 0; this.rng = 0xffffffff; this.cache = 0; this.size = 1; this.out = []; this.P = new Uint16Array(4096).fill(1024); }
  shift() { if (this.low < 0xff000000 || this.low > 0xffffffff) { const c = this.low > 0xffffffff ? 1 : 0; while (this.size) { this.out.push((this.cache + c) & 255); this.cache = 255; this.size--; } this.cache = Math.floor(this.low / 16777216) & 255; } this.size++; this.low = (this.low % 16777216) * 256; }
  bit(k, b) { const p = this.P[k], r = (this.rng >>> 11) * p, n = p > 200 && p < 1848 ? 4 : 5; if (b) { this.low += r; this.rng -= r; this.P[k] = p - (p >> n); } else { this.rng = r; this.P[k] = p + ((2048 - p) >> n); } while (this.rng < 16777216) { this.rng *= 256; this.shift(); } }
  uint(c, v) { v++; const n = 31 - Math.clz32(v); for (let i = 0; i < n; i++) this.bit(c + i, 1); this.bit(c + n, 0); for (let i = n - 1; i >= 0; i--) this.bit(c + 20 + n * 4 + (i === n - 2 ? (v >> (i + 1)) & 1 : i === n - 1 ? 2 : 3), (v >> i) & 1); }
  int(c, v, s = 0) { this.bit(c + 199, v !== 0); if (v) { this.bit(c + 190 + s, v < 0); this.uint(c, Math.abs(v) - 1); } }
  done() { for (let i = 0; i < 5; i++) this.shift(); let s = ''; for (let i = 1; i < this.out.length; i++) s += String.fromCharCode(this.out[i]); return btoa(s); }
}
// the outline of one wedge, head (x0, y0), tail (x1, y1), b half the head's breadth
function wedge(x0, y0, x1, y1, b) {
  const n = Math.hypot(x1 - x0, y1 - y0) * 1.04, dx = (x1 - x0) / n, dy = (y1 - y0) / n, L = Math.min(n * 0.5, b * 2.3), P = (a, s) => [x0 + dx * a - dy * s, y0 + dy * a + dx * s];
  const R = [[-b * 0.12, b], [L * 0.28, b * 0.66], [L * 0.6, b * 0.42], [L, b * 0.3], [n * 0.985, b * 0.09]];
  return [P(L * 0.1, 0), ...R.map(([a, c]) => P(a, c)), ...R.map(([a, c]) => P(a, -c)).reverse()];
}
function angle(x, y0, y1, w, sx) {
  const X = (u) => (x + u) * sx, m = (y0 + y1) / 2, h = (y1 - y0) / 2, side = (s) => [[X(w * 0.42), m + h * 0.45 * s], [X(w), m + h * s], [X(w * 0.6), m + h * 0.47 * s]], a = side(-1), c = side(1);
  return [[X(0), m], ...a, [X(w * 0.28 + 0.03), m], c[2], c[1], c[0]];
}
export function outlines(text, { skip = null, rules = true } = {}) {   // closed outlines in metres, x to the right, y down
  const SIGNS = LISTS[text.script] ?? OLD_PERSIAN, out = [], u = 1 / text.unit, X = text.x, R = text.rules, wide = X[1] - X[0];
  text.lines.forEach((l, j) => { let f = 0; l.say.split(' ').forEach((name, i) => {
    const G = SIGNS[name]; if (!G) throw new Error('no such sign: ' + name); const nf = G.cuts.reduce((q, c) => q + c[1].length, 0), fine = l.fine ? l.fine.slice(f, f + nf) : null; f += nf; if (skip && skip(j, i)) return;
    const xm = (l.at[i] + l.by[i] / 2 - X[0]) / wide, ya = R[j][0] + (R[j][1] - R[j][0]) * xm, yb = R[j + 1][0] + (R[j + 1][1] - R[j + 1][0]) * xm, H = (yb - ya) * text.tall, y0 = ya + (yb - ya) * text.top, sx = l.by[i] / H / G.w; let k = 0;
    for (const [t, v0] of G.cuts) { const v = v0.map((a) => a + (fine ? (fine.charCodeAt(k++) - 109) * 0.02 : 0)), p = t === 'v' ? wedge(v[0] * sx, v[1], v[0] * sx, v[2], 0.175 * (v[3] ?? 1)) : t === 'h' ? wedge(v[1] * sx, v[0], v[2] * sx, v[0], 0.15 * (v[3] ?? 1)) : t === '<' ? angle(v[0], v[2], v[3], v[1], sx) : wedge(v[0] * sx, v[1], v[2] * sx, v[3], 0.17);
      out.push(p.map(([x, y]) => [(l.at[i] + x * H) * u, (y0 + y * H) * u])); }
  }); });
  if (rules) { const r = 0.0016; for (const [a, b] of R) out.push([[X[0] * u, a * u - r], [X[1] * u, b * u - r], [X[1] * u, b * u + r], [X[0] * u, a * u + r]]); for (const x of text.up || []) { const q = 0.0014, a = R[0][0] * u, b = R[R.length - 1][0] * u; out.push([[x * u - q, a], [x * u + q, a], [x * u + q, b], [x * u - q, b]]); } }
  return out;
}
// lines cut by hand (Kufic): text.words = [[word, [[x, y, x, y, ...], ...]], ...]; each a groove that swells and tapers, `broad` metres at its broadest
export function lineOutlines(text, broad = 0.0031) {
  const out = [], u = 1 / text.unit;
  const unit = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l, l]; };
  for (const [, cuts] of text.words) for (const c of cuts) {
    const P = []; for (let i = 0; i < c.length; i += 2) P.push([c[i] * u, c[i + 1] * u]);
    const bend = (i) => { const a = unit(P[i - 1], P[i]), b = unit(P[i], P[i + 1]); return a[0] * b[0] + a[1] * b[1]; }, L = P.length - 1, Q = [];   // Q: [x, y, corner?]
    for (let i = 0; i < L; i++) { const a = P[i], b = P[i + 1], sa = i > 0 && bend(i) > 0.25, sb = i + 1 < L && bend(i + 1) > 0.25, m = sa || sb ? 7 : 1, a0 = sa ? P[i - 1] : a, b1 = sb ? P[i + 2] : b;
      for (let k = 0; k < m; k++) { const t = k / m, t2 = t * t, t3 = t2 * t, f = (j) => 0.5 * (2 * a[j] + (b[j] - a0[j]) * t + (2 * a0[j] - 5 * a[j] + 4 * b[j] - b1[j]) * t2 + (3 * a[j] - a0[j] - 3 * b[j] + b1[j]) * t3); Q.push(m === 1 ? [...a, 1] : [f(0), f(1), k ? 0 : 1]); } }
    Q.push([...P[L], 1]);
    const shut = L > 2 && Math.hypot(P[0][0] - P[L][0], P[0][1] - P[L][1]) < 1e-6, at = [0]; for (let i = 1; i < Q.length; i++) at.push(at[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const all = at[at.length - 1] || 1;
    const tall = !shut && all > 0.014 && Math.abs(P[L][0] - P[0][0]) < all * 0.35 && P[0][1] < P[L][1];
    if (tall) { Q.splice(1, 0, [Q[0][0] + (Q[1][0] - Q[0][0]) * Math.min(1, 0.0035 / (at[1] || 1)), Q[0][1] + (Q[1][1] - Q[0][1]) * Math.min(1, 0.0035 / (at[1] || 1)), 0]); at.splice(1, 0, Math.min(at[1], 0.0035)); }
    const wide = (i) => { const t = at[i] / all; return broad / 2 * (shut ? 0.9 : tall ? (i === 0 ? (P[0][1] < text.h * 0.27 ? 1.5 : 0.9) : i === 1 ? 1 : 0.8 + 0.25 * t) : 0.72 + 0.4 * Math.sin(Math.PI * Math.min(1, t * 1.1 + 0.05))); };
    const V = Q.map((q, i) => { const e = i ? unit(Q[i - 1], q) : unit(q, Q[1]), f = i + 1 < Q.length ? unit(q, Q[i + 1]) : e, a = i ? e : f, b = f, x = -(a[1] + b[1]), y = a[0] + b[0], l = Math.hypot(x, y) || 1, co = Math.max(0.55, (x * -a[1] + y * a[0]) / l), w = wide(i) / co; return { c: [q[0], q[1], 1], l: [q[0] + x / l * w, q[1] + y / l * w, 0], r: [q[0] - x / l * w, q[1] - y / l * w, 0] }; });
    // piece by piece, each a little over the next, so that a line that crosses itself stays whole
    for (let i = 0; i + 1 < V.length; i++) { const a = V[i], b = V[i + 1], e = unit(a.c, b.c), o = Math.min(0.0002, e[2] * 0.3), f = (p, k) => [p[0] + e[0] * o * k, p[1] + e[1] * o * k]; out.push([f(a.l, i ? -1 : 0), f(b.l, 1), f(b.r, 1), f(a.r, i ? -1 : 0)]); }
    if (!shut) for (const [v, q, g] of [[V[0], Q[1], tall ? 0.12 : 0.55], [V[V.length - 1], Q[Q.length - 2], 0.6]]) { const e = unit(q, v.c), w = broad / 2 * g, o = 0.0002; out.push([[v.l[0] - e[0] * o, v.l[1] - e[1] * o], [v.c[0] + e[0] * w, v.c[1] + e[1] * w], [v.r[0] - e[0] * o, v.r[1] - e[1] * o]]); }
  }
  return out;
}
export async function packText(text, o = {}) {
  const C = new Coder(), recs = text.words ? lineOutlines(text) : outlines(text, o); let since = performance.now(); let px = 0, py = 0, n = 0; const sg = (v) => (v === 0 ? 0 : v > 0 ? 1 : 2);
  for (const p of recs) {
    if (performance.now() - since > 4) { await new Promise((ok) => setTimeout(ok)); since = performance.now(); }
    const Q = p.map(([x, y]) => [Math.round(x * STEPS), Math.round(y * STEPS)]).filter((v, i, a) => { const w = a[(i + a.length - 1) % a.length]; return v[0] !== w[0] || v[1] !== w[1]; }), m = Q.length; if (m < 3) continue; n++;
    C.bit(50, 0); C.int(1000, Q[0][0] - px); C.int(1200, Q[0][1] - py); [px, py] = Q[0]; C.uint(900, 0); C.uint(100, m - 2); for (let i = 0, f = 2; i < m; i++) { C.bit(700 + f, 1); f = 1; }
    let sx = 0, sy = 0; for (let i = 0; i < m; i++) { if (i < m - 1) { const dx = Q[i + 1][0] - Q[i][0], dy = Q[i + 1][1] - Q[i][1]; C.int(2000, dx, 1 + sx); C.int(2200, dy, 1 + sy); sx = sg(dx); sy = sg(dy); } C.bit(710, 1); }
  }
  return { text: { w: text.w, h: text.h, u: [Math.round(text.w * STEPS), Math.round(text.h * STEPS)], pens: ['ink'], n, s: 1, d: C.done() } };
}
