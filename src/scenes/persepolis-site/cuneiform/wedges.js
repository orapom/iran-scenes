// Cuneiform cut in stone: every wedge a groove of flat faces falling to a floor line, deepest just behind its head. The grooves lie as a skin a millimetre before the wall:
// what makes them look cut is the slope of every face (aTilt) and the dark of the depth (aDeep), which cut.js gives to the stone's own shader. So no wall needs holes,
// no texture is loaded, and the signs are as sharp at 30 cm as at 3 m.
// A text (text-*.js): { w, h (m), top, tall (share of a line the signs fill from the top), unit (steps a metre), rules: [[y at the left, y at the right]], x: [left, right of the rules],
// lines: [{ say, at, by, fine }] }: the signs' names, their left edges, their breadths, and per wedge the small shifts of the carver's hand (a-y, m = none, steps of 0.02).
import { BufferGeometry, Float32BufferAttribute } from 'three';
import { SIGNS } from './old-persian.js';

const STEP = 0.02;
// the outline and the floor line of one wedge from head (x0, y0) to tail, b half its head's breadth: [outline points, floor points, depth at each]
function wedge(x0, y0, x1, y1, b) {
  const n = Math.hypot(x1 - x0, y1 - y0) * 1.04, dx = (x1 - x0) / n, dy = (y1 - y0) / n, L = Math.min(n * 0.5, b * 2.1), P = (a, s) => [x0 + dx * a - dy * s, y0 + dy * a + dx * s], D = b * 0.6;
  const R = [[-b * 0.12, b], [L * 0.3, b * 0.68], [L * 0.62, b * 0.42], [L, b * 0.26], [n * 0.985, b * 0.05]], f = [[L * 0.34, D], [L * 0.62, D * 0.72], [L, D * 0.38], [n, 0]], Q = [];
  for (const s of [1, -1]) {
    const e = R.map(([a, c]) => P(a, c * s)), g = f.map(([a, d]) => [...P(a, 0), d]);
    Q.push([e[0], e[1], g[0]], [e[1], e[2], g[1]], [e[1], g[1], g[0]], [e[2], e[3], g[2]], [e[2], g[2], g[1]], [e[3], e[4], g[3]], [e[3], g[3], g[2]]);
    Q.push([P(L * 0.1, 0), e[0], g[0]]);       // the head's own face, a little hollow
  }
  return Q;
}
// the angle: two arms from the apex, thin at their ends
function angle(x, y0, y1, w, sx, ox) {
  const X = (u) => ox + (x + u) * sx, m = (y0 + y1) / 2, h = (y1 - y0) / 2, Q = [], t = w * 0.28, D = 0.095;
  for (const s of [1, -1]) {
    const tip = [X(w), m + h * s], out = [X(w * 0.42), m + h * 0.45 * s], ap = [X(0), m], inn = [X(t + 0.03), m], in2 = [X(w * 0.6), m + h * 0.47 * s], v = [X(t * 0.52), m, D], v2 = [X(w * 0.51), m + h * 0.46 * s, D * 0.62];
    Q.push([ap, out, v2], [ap, v2, v], [out, tip, v2], [inn, v, v2], [inn, v2, in2], [in2, v2, tip]);
  }
  return Q;
}
export function wedgesOf(name, sx, ox, fine) {   // in sign heights
  const G = SIGNS[name], Q = []; if (!G) throw new Error('no such sign: ' + name); let k = 0;
  const f = () => (fine ? (fine.charCodeAt(k++) - 109) * STEP : 0);
  for (const [t, v0] of G.cuts) { const v = v0.map((a) => a + f());
    if (t === 'v') Q.push(...wedge(ox + v[0] * sx, v[1], ox + v[0] * sx, v[2], 0.19)); else if (t === 'h') Q.push(...wedge(ox + v[1] * sx, v[0], ox + v[2] * sx, v[0], 0.155));
    else if (t === '<') Q.push(...angle(v[0], v[2], v[3], v[1], sx, ox)); else Q.push(...wedge(ox + v[0] * sx, v[1], ox + v[2] * sx, v[3], 0.17)); }
  return Q;
}
// place = { O, T, N }: the field's upper left corner as the reader sees it, along the line to the reader's right, out of the wall; opts.skip(line, i): a sign not cut (lost); deep: the cut's depth against its breadth
function* cutting(text, { O, T, N, out = 0.0015, deep = 1, skip = null, rules = true }) {
  const p = [], n = [], tl = [], dp = [], s = [], u = 1 / text.unit, X = text.x, R = text.rules, wide = X[1] - X[0], id = 0.42;
  const put = (x, y, t, d) => { p.push(O[0] + T[0] * x + N[0] * out, O[1] - y, O[2] + T[2] * x + N[2] * out); n.push(...N); tl.push(T[0] * t[0], -t[1], T[2] * t[0]); dp.push(d); s.push(id, 0); };
  // a face from three points [x, y, depth] (metres): its slope is the way its normal leans in the wall's plane
  const face = (a, b, c) => { const d = [a, b, c].map((q) => q[2] || 0), ux = b[0] - a[0], uy = b[1] - a[1], vx = c[0] - a[0], vy = c[1] - a[1], k = ux * vy - uy * vx; if (Math.abs(k) < 1e-10) return;
    const gx = ((d[1] - d[0]) * vy - (d[2] - d[0]) * uy) / k, gy = ((d[2] - d[0]) * ux - (d[1] - d[0]) * vx) / k, t = [gx * deep, gy * deep], q = k > 0 ? [a, c, b] : [a, b, c];   // the wall falls inward along (gx, gy): the normal leans the same way
    for (const v of q) put(v[0], v[1], t, Math.min(1, (v[2] || 0) / 0.0032)); };
  for (const [j, l] of text.lines.entries()) { if (j) yield;
    const a = R[j], b = R[j + 1], say = l.say.split(' '), at = l.at, by = l.by; let f = 0;
    say.forEach((name, i) => {
      const G = SIGNS[name]; if (!G) throw new Error(`no such sign: ${name}`); const nf = G.cuts.reduce((q, c) => q + c[1].length, 0), fine = l.fine ? l.fine.slice(f, f + nf) : null; f += nf; if (skip && skip(j, i)) return;
      const xm = (at[i] + by[i] / 2 - X[0]) / wide, ya = a[0] + (a[1] - a[0]) * xm, yb = b[0] + (b[1] - b[0]) * xm, H = (yb - ya) * text.tall, y0 = ya + (yb - ya) * text.top;
      for (const q of wedgesOf(name, by[i] / H / G.w, 0, fine)) face(...q.map(([x, y, d]) => [(at[i] + x * H) * u, (y0 + y * H) * u, (d || 0) * H * u]));
    });
  }
  if (rules) for (const [ya, yb] of R) { const x0 = X[0] * u, x1 = X[1] * u, y0 = ya * u, y1 = yb * u, r = 0.0016, d = 0.0016, m = 8;
    for (let i = 0; i < m; i++) { const k = i / m, e = (i + 1) / m, A = [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k], B = [x0 + (x1 - x0) * e, y0 + (y1 - y0) * e];
      for (const g of [-1, 1]) { face([A[0], A[1] + r * g], [B[0], B[1] + r * g], [B[0], B[1], d]); face([A[0], A[1] + r * g], [B[0], B[1], d], [A[0], A[1], d]); } } }
  // the upright lines beside the field, where the stone has them
  for (const x of text.up || []) { const r = 0.0014, a = R[0][0] * u, b = R[R.length - 1][0] * u; for (const g of [-1, 1]) for (let i = 0; i < 8; i++) { const y0 = a + (b - a) * i / 8, y1 = a + (b - a) * (i + 1) / 8, c = x * u; face([c + r * g, y0], [c + r * g, y1], [c, y1, 0.0013]); face([c + r * g, y0], [c, y1, 0.0013], [c, y0, 0.0013]); } }
  const g = new BufferGeometry(), A = (k, a, m) => g.setAttribute(k, new Float32BufferAttribute(a, m));
  A('position', p, 3); A('normal', n, 3); A('aTilt', tl, 3); A('aDeep', dp, 1); A('aS', s, 2); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}
// the same a line at a time (for (const _ of ...), or by hand: cutSteps().next().done), or all at once
export const cutSteps = cutting;
export function cutText(text, place) { const it = cutting(text, place); let r = it.next(); while (!r.done) r = it.next(); return r.value; }
// the dark crust that sits in and close round the cuts (today): every wedge's outline a little larger, eaten by noise (cut.js skinStone); share of the signs that have it
export function crust(text, { O, T, N, out = 0.001, share = 0.7, grow = 0.0036 }) {
  const p = [], n = [], s = [], w = [], ix = [], u = 1 / text.unit, X = text.x, R = text.rules, h = (a) => { const q = Math.sin(a * 57.3 + 2.1) * 43758.5453; return q - Math.floor(q); };
  text.lines.forEach((l, j) => { let f = 0; l.say.split(' ').forEach((name, i) => { const G = SIGNS[name], nf = G.cuts.reduce((q, c) => q + c[1].length, 0), fine = l.fine ? l.fine.slice(f, f + nf) : null; f += nf; const r = h(j * 40 + i + 1); if (r > share) return;
    const xm = (l.at[i] + l.by[i] / 2 - X[0]) / (X[1] - X[0]), ya = R[j][0] + (R[j][1] - R[j][0]) * xm, yb = R[j + 1][0] + (R[j + 1][1] - R[j + 1][0]) * xm, H = (yb - ya) * text.tall, y0 = ya + (yb - ya) * text.top, sx = l.by[i] / H / G.w; let k = 0;
    for (const [t, v0] of G.cuts) { const v = v0.map((a) => a + (fine ? (fine.charCodeAt(k++) - 109) * STEP : 0)), L = t === 'v' ? [[v[0], v[1], v[0], v[2]]] : t === 'h' ? [[v[1], v[0], v[2], v[0]]] : t === '<' ? [[v[0], (v[2] + v[3]) / 2, v[0] + v[1], v[2]], [v[0], (v[2] + v[3]) / 2, v[0] + v[1], v[3]]] : [v];
      for (const [a0, b0, a1, b1] of L) { const x0 = (l.at[i] + a0 * sx * H) * u, Y0 = (y0 + b0 * H) * u, x1 = (l.at[i] + a1 * sx * H) * u, Y1 = (y0 + b1 * H) * u, d = Math.hypot(x1 - x0, Y1 - Y0), dx = (x1 - x0) / d, dy = (Y1 - Y0) / d, b = 0.15 * H * u + grow, c = 0.05 * H * u + grow, q = p.length / 3, z = r / share;
        for (const [m, e, g, o] of [[-grow, b, 0, 0], [-grow, -b, 0, 1], [d + grow, -c, 1, 1], [d + grow, c, 1, 0]]) { p.push(O[0] + T[0] * (x0 + dx * m - dy * e) + N[0] * out, O[1] - (Y0 + dy * m + dx * e), O[2] + T[2] * (x0 + dx * m - dy * e) + N[2] * out); n.push(...N); s.push(0.42, 0); w.push(o, g, z); }
        ix.push(q, q + 2, q + 1, q, q + 3, q + 2); } } }); });
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('normal', new Float32BufferAttribute(n, 3)); g.setAttribute('aS', new Float32BufferAttribute(s, 2)); g.setAttribute('aRest', new Float32BufferAttribute(w, 3)); g.setIndex(ix); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}
// one sheet over the whole field, for the weather's stains (cut.js skinStone)
export function fieldSkin(text, { O, T, N, out = 0.0004 }) {
  const g = new BufferGeometry(), p = [], n = [], P = [[0, 0], [1, 0], [1, 1], [0, 1]]; for (const [a, b] of P) { p.push(O[0] + T[0] * text.w * a + N[0] * out, O[1] - text.h * b, O[2] + T[2] * text.w * a + N[2] * out); n.push(...N); }
  g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('normal', new Float32BufferAttribute(n, 3)); g.setAttribute('aS', new Float32BufferAttribute([0.42, 0, 0.42, 0, 0.42, 0, 0.42, 0], 2)); g.setAttribute('aRest', new Float32BufferAttribute(P.flatMap(([a, b]) => [a, b, 0.7]), 3)); g.setIndex([0, 2, 1, 0, 3, 2]); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}
// a ribbon along a line of places [x, y, half breadth] in the text's units: a crack's mortar, a flaked place; its ragged edge is the skin's noise (cut.js skinStone with edge)
export function ribbon(text, path, { O, T, N, out = 0.002, seed = 1 }) {
  const p = [], n = [], s = [], w = [], ix = [], u = 1 / text.unit, L = [], h = (a) => { const q = Math.sin(a * 127.1 + seed * 74.7) * 43758.5453; return q - Math.floor(q); }, vn = (a) => { const i = Math.floor(a), f = a - i; return h(i) + (h(i + 1) - h(i)) * f * f * (3 - 2 * f); };
  for (let i = 0; i + 1 < path.length; i++) { const a = path[i], b = path[i + 1], k = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 12)); for (let j = 0; j < k; j++) L.push(a.map((v, c) => v + (b[c] - v) * j / k)); } L.push(path[path.length - 1]);
  L.forEach(([x, y, b], i) => { const a = L[Math.max(0, i - 1)], c = L[Math.min(L.length - 1, i + 1)], d = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, nx = (c[1] - a[1]) / d, ny = -(c[0] - a[0]) / d, m = (vn(i / 5) - 0.5) * b * 0.5;
    for (const k of [-1, 0, 1]) { const X = (x + nx * (b * 1.35 * k + m)) * u, Y = (y + ny * (b * 1.35 * k + m)) * u; p.push(O[0] + T[0] * X + N[0] * out, O[1] - Y, O[2] + T[2] * X + N[2] * out); n.push(...N); s.push(0.42, 0); w.push((k + 1) / 2, i / L.length, h(i)); } });
  for (let i = 0; i + 1 < L.length; i++) for (const j of [0, 1]) { const a = i * 3 + j, b = a + 3; ix.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('normal', new Float32BufferAttribute(n, 3)); g.setAttribute('aS', new Float32BufferAttribute(s, 2)); g.setAttribute('aRest', new Float32BufferAttribute(w, 3)); g.setIndex(ix); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}
// a text cut in lines, not wedges (Kufic): { w, h, unit, words: [[word, [[x, y, x, y ...] ...]] ...] }; broad, deep: the groove, metres. Gentle bends are drawn as one curve, sharp corners stay; a cut swells in its
// middle and runs out at its ends, and the tall uprights of the first two lines begin with a wedge-shaped head, as on the stone
export function cutLines(text, { O, T, N, out = 0.0008, broad = 0.0031, deep = 0.0017 }) {
  const p = [], n = [], tl = [], dp = [], s = [], u = 1 / text.unit;
  const put = (P, dir, k) => { for (const [x, y, d] of P) { p.push(O[0] + T[0] * x + N[0] * out, O[1] - y, O[2] + T[2] * x + N[2] * out); n.push(...N); tl.push(T[0] * dir[0] * k, -dir[1] * k, T[2] * dir[0] * k); dp.push(d); s.push(0.42, 0); } };
  const tri = (a, b, c, dir, k) => { const v = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(v) > 1e-11) put(v > 0 ? [a, c, b] : [a, b, c], dir, k); };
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
    for (let i = 0; i + 1 < V.length; i++) { const a = V[i], b = V[i + 1], e = unit(a.c, b.c), nr = [-e[1], e[0]], k = deep / (broad / 2); tri(a.l, b.l, b.c, [-nr[0], -nr[1]], k); tri(a.l, b.c, a.c, [-nr[0], -nr[1]], k); tri(a.r, b.r, b.c, nr, k); tri(a.r, b.c, a.c, nr, k); }
    if (!shut) for (const [v, q, g] of [[V[0], Q[1], tall ? 0.12 : 0.55], [V[V.length - 1], Q[Q.length - 2], 0.6]]) { const e = unit(q, v.c), w = broad / 2 * g, t = [v.c[0] + e[0] * w, v.c[1] + e[1] * w, 0]; tri(v.l, t, v.c, [-e[0], -e[1]], 0.25); tri(v.r, t, v.c, [-e[0], -e[1]], 0.25); }
  }
  const g = new BufferGeometry(), A = (k, a, m) => g.setAttribute(k, new Float32BufferAttribute(a, m));
  A('position', p, 3); A('normal', n, 3); A('aTilt', tl, 3); A('aDeep', dp, 1); A('aS', s, 2); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}
