// Fish geometry, built once per species and level of detail from the numbers in species.js. Local frame: +z forward
// (the snout), +y up, +x the fish's right; lengths in metres. Everything is lofted or flat, so a fish is a few hundred
// triangles near and under a hundred far.
//
// Per-vertex attributes besides position/normal/uv:
//   aBody  = (s: 0 snout .. 1 tail tip, part, side -1|0|1, weight)   part codes: see PART below
//   aPivot = the point a paired fin, flipper or head turns about
// uv is the skin texture (paint.js): body (u along, v round the girth) in the top half, median fins in side view, paired
// fins in a band at the bottom.
import { BufferGeometry, Float32BufferAttribute, Uint16BufferAttribute, Uint32BufferAttribute, Vector2, Vector3, ShapeUtils, Sphere } from 'three';

export const PART = { body: 0, fin: 1, pect: 2, pelv: 3, caudal: 4, flipperF: 5, flipperR: 6, head: 7, bell: 8, tentacle: 9, arm: 10 };

// ---- monotone cubic through [x, y] points (Fritsch-Carlson): smooth outlines with no overshoot
export function curve(pts) {
  const n = pts.length, xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  if (n === 1) return () => ys[0];
  const d = [], m = new Array(n);
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i] || 1e-6));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
    if (s > 9) { const t = 3 / Math.sqrt(s); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
  }
  return (x) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0; while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}

// ---- the body outline: top(u), bot(u), half-width w(u), all in body lengths; u 0 = snout .. uP = caudal base
export function outline(B) {
  if (B.top) {
    const top = curve(B.top), bot = curve(B.bot), w = curve(B.w);
    return { top, bot, w, uP: B.uP, mid: (u) => (top(u) + bot(u)) / 2, depth: (u) => top(u) - bot(u) };
  }
  const { hd, at = 0.38, sn: sn0 = 0.4, pd = 0.08, uP = 0.82, ts = 0.5, mouth = 0.5, wr = 0.5, p1 = 1.8, p2 = 1.25, nose, wTail = 0.5, hump, sag = 0 } = B;
  const sn = nose ? sn0 : sn0 * 0.74;   // (a painted snout was blunt as a sausage; only the parrotfish is)
  const rNose = nose ?? sn * hd * 0.8;
  const depth = (u) => {
    let d;
    if (u < at) { const t = u / at; d = hd * (sn + (1 - sn) * (1 - Math.pow(1 - t, p1))); }
    else { const t = Math.min(1, (u - at) / (uP - at)); d = pd + (hd - pd) * Math.pow(Math.cos(t * Math.PI / 2), p2); }
    if (u < rNose) { const t = u / rNose; d *= Math.sqrt(Math.max(0, 1 - (1 - t) * (1 - t))); }   // a rounded snout
    return d;
  };
  const share = (u) => (u < at ? mouth + (ts - mouth) * Math.sin((u / at) * Math.PI / 2) : ts + (0.5 - ts) * Math.min(1, (u - at) / (uP - at)));
  const bump = (u) => (hump ? hump.h * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (u - hump.u[0]) / (hump.u[1] - hump.u[0]))))), 1.5) : 0);
  const midOff = (u) => -sag * Math.sin(Math.PI * Math.min(1, u / uP)) * hd;
  const top = (u) => midOff(u) + depth(u) * (share(u) - 0.5) + depth(u) / 2 + bump(u);
  const bot = (u) => midOff(u) + depth(u) * (share(u) - 0.5) - depth(u) / 2;
  const w = (u) => { const d = depth(u); const k = u < at ? 1 : 1 + (wTail - 1) * Math.min(1, (u - at) / (uP - at)); return d * wr * k / 2; };
  return { top, bot, w, uP, mid: (u) => (top(u) + bot(u)) / 2, depth: (u) => top(u) - bot(u) };
}

// a growing buffer of vertices
class Buf {
  constructor() { this.p = []; this.n = []; this.uv = []; this.b = []; this.pv = []; this.i = []; }
  get count() { return this.p.length / 3; }
  v(x, y, z, u, v, s, part, side = 0, wgt = 1, pv = [0, 0, 0]) { this.p.push(x, y, z); this.n.push(0, 0, 0); this.uv.push(u, v); this.b.push(s, part, side, wgt); this.pv.push(...pv); return this.count - 1; }
  tri(a, b, c) { this.i.push(a, b, c); }
}

// texture rows (see paint.js): body 0..0.5, median fins 0.5..0.875 (side view y from +Y_FIN to -Y_FIN body lengths), paired fins 0.875..1
export const Y_FIN = 0.6;
const finV = (y) => 0.5 + (0.5 - y / (2 * Y_FIN)) * 0.375;
const bodyV = (v) => v * 0.5;
const pairV = (b) => 0.875 + b * 0.125;

// ---- a lofted closed body. o: outline; stations along u; ring points round the girth; part code; z offset and scale
function loftBody(buf, o, { L, nS, nR, part = PART.body, zOff = 0, xs = 1, ex = 2.2, u1 = o.uP, s0 = 0, s1 = o.uP, pivot = [0, 0, 0], vMap = bodyV }) {
  const z = (u) => L * (0.5 - u) + zOff;
  const sAt = (u) => s0 + (s1 - s0) * (u / o.uP);
  // stations: denser at the snout and tail
  const us = [];
  for (let k = 1; k <= nS; k++) { const t = k / nS; us.push(u1 * (nS > 30 ? Math.pow(t, 1.45) * 0.6 + t * 0.4 : t - Math.sin(t * Math.PI * 2) * 0.08)); }
  const tip = buf.v(0, o.mid(0) * L, z(0), 0, vMap(0.5), sAt(0), part, 0, 1, pivot);
  const rows = [];
  for (const u of us) {
    const t = o.top(u) * L, bt = o.bot(u) * L, c = (t + bt) / 2, a = (t - bt) / 2, w = o.w(u) * L * xs;
    const row = [];
    for (let j = 0; j < nR; j++) {
      const th = (j / nR) * Math.PI * 2, ct = Math.cos(th), st = Math.sin(th);
      // a superellipse: fuller than an ellipse (fish are boxier than eggs in section)
      const sx = Math.sign(st) * Math.pow(Math.abs(st), 2 / ex), sy = Math.sign(ct) * Math.pow(Math.abs(ct), 2 / ex);
      const vv = th <= Math.PI ? th / Math.PI : (2 * Math.PI - th) / Math.PI;
      row.push(buf.v(w * sx, c + a * sy, z(u), u, vMap(vv), sAt(u), part, 0, 1, pivot));
    }
    rows.push(row);
  }
  for (let j = 0; j < nR; j++) buf.tri(tip, rows[0][(j + 1) % nR], rows[0][j]);
  for (let k = 0; k < rows.length - 1; k++) for (let j = 0; j < nR; j++) {
    const a = rows[k][j], b = rows[k][(j + 1) % nR], c = rows[k + 1][j], d = rows[k + 1][(j + 1) % nR];
    buf.tri(a, b, d); buf.tri(a, d, c);
  }
  const last = rows[rows.length - 1], ue = us[us.length - 1];
  const end = buf.v(0, o.mid(ue) * L, z(ue) - 0.002 * L, ue, vMap(0.5), sAt(ue), part, 0, 1, pivot);
  for (let j = 0; j < nR; j++) buf.tri(end, last[j], last[(j + 1) % nR]);
}

// ---- a flat polygon in side view (u, y) at x = 0: a median fin. h: lies flat (a fluke) with the polygon's y as x.
function flatFin(buf, poly, { L, part = PART.fin, h = false, yAt = 0, sub = 0 }) {
  const pts = poly.map(([u, y]) => new Vector2(u, y));
  if (ShapeUtils.isClockWise(pts)) pts.reverse();
  // subdivide long edges so the body wave bends the fin smoothly
  const P = [];
  for (let k = 0; k < pts.length; k++) {
    const a = pts[k], b = pts[(k + 1) % pts.length], n = Math.max(1, Math.ceil(a.distanceTo(b) / (sub || 0.04)));
    for (let t = 0; t < n; t++) P.push(new Vector2().lerpVectors(a, b, t / n));
  }
  const tris = ShapeUtils.triangulateShape(P, []);
  const base = buf.count;
  for (const p of P) {
    if (h) buf.v(p.y * L, yAt * L, L * (0.5 - p.x), p.x, pairV(0.5 + p.y * 2), p.x, part, 0, 1);
    else buf.v(0, p.y * L, L * (0.5 - p.x), p.x, finV(p.y), p.x, part, 0, 1);
  }
  for (const [a, b, c] of tris) buf.tri(base + a, base + b, base + c);
  // interior points for large fins (the caudal bends inside, not only at its edge): a fan from the centroid would do,
  // but triangulateShape already gives a fine enough mesh once edges are subdivided
}

// ---- a paired fin (pectoral, pelvic, flipper): a flat shape from its base, out and back from the body, both sides
function pairedFin(buf, o, f, { L, part, nA = 4 }) {
  const u = f.u, top = o.top(u), bot = o.bot(u), yb = (bot + (top - bot) * (f.y ?? 0.25)) * L;
  const t = (yb / L - (top + bot) / 2) / ((top - bot) / 2 || 1e-6);
  const xb = o.w(u) * L * Math.sqrt(Math.max(0, 1 - t * t)) * 0.92;
  const len = f.len * L, wid = (f.w ?? f.len * 0.55) * L;
  const out = f.out ?? 0.5, droop = f.droop ?? 0.25, sweep = f.sweep ?? 0;
  for (const side of [1, -1]) {
    // A: along the fin from base to tip; C: across it
    const A = new Vector3(Math.sin(out) * side, -Math.sin(droop), -Math.cos(out) * Math.cos(droop)).normalize();
    if (f.plane === 'h') A.set(Math.cos(sweep) * side, -Math.sin(droop), -Math.sin(sweep)).normalize();
    const C = f.plane === 'h' ? new Vector3(0, 0, 1).sub(A.clone().multiplyScalar(A.z)).normalize() : new Vector3(0, 1, 0).sub(A.clone().multiplyScalar(A.y)).normalize();
    const base = new Vector3(xb * side, yb, L * (0.5 - u));
    // the outline in (a along 0..1, b across -0.5..0.5)
    const shape = f.shape === 'pointed' ? [[0, -0.5], [0.55, -0.35], [1, -0.05], [0.8, 0.2], [0.35, 0.45], [0, 0.5]]
      : f.shape === 'flipper' ? [[0, -0.5], [0.3, -0.55], [0.7, -0.4], [1, -0.1], [0.95, 0.12], [0.6, 0.28], [0.25, 0.42], [0, 0.5]]
        : [[0, -0.5], [0.5, -0.5], [0.85, -0.3], [1, 0], [0.85, 0.3], [0.5, 0.45], [0, 0.5]];
    const P = (nA > 4 ? rounded(shape, 3) : shape).map(([a, b]) => new Vector2(a, b));
    if (ShapeUtils.isClockWise(P)) P.reverse();
    // fill with a grid of rows so flippers bend smoothly
    const b0 = buf.count;
    const tris = ShapeUtils.triangulateShape(P, []);
    for (const p of P) {
      const pos = base.clone().addScaledVector(A, p.x * len).addScaledVector(C, p.y * wid);
      buf.v(pos.x, pos.y, pos.z, p.x, pairV(p.y + 0.5), u, part, side, p.x, [base.x, base.y, base.z]);
    }
    for (const [a, b, c] of tris) buf.tri(b0 + a, b0 + b, b0 + c);
  }
}

// barbels: thin strips under the snout
function barbels(buf, o, bb, { L }) {
  for (let k = 0; k < bb.n; k++) {
    const side = k % 2 ? -1 : 1, u = bb.u + Math.floor(k / 2) * 0.025;
    const y = o.bot(u) * L + 0.002 * L, z = L * (0.5 - u), x = o.w(u) * L * 0.35 * side;
    const len = bb.len * L, wd = 0.006 * L;
    const tip = new Vector3(x + side * len * 0.3, y - len * 0.75, z - len * 0.5);
    const i0 = buf.v(x - wd, y, z, u, finV(-0.3), u, PART.fin, 0), i1 = buf.v(x + wd, y, z, u, finV(-0.3), u, PART.fin, 0);
    const i2 = buf.v(tip.x, tip.y, tip.z, u, finV(-0.3), u, PART.fin, 0);
    buf.tri(i0, i1, i2);
  }
}

function toGeometry(buf) {
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(buf.p, 3));
  g.setAttribute('normal', new Float32BufferAttribute(buf.n, 3));
  g.setAttribute('uv', new Float32BufferAttribute(buf.uv, 2));
  g.setAttribute('aBody', new Float32BufferAttribute(buf.b, 4));
  g.setAttribute('aPivot', new Float32BufferAttribute(buf.pv, 3));
  g.setIndex(buf.count > 65535 ? new Uint32BufferAttribute(buf.i, 1) : new Uint16BufferAttribute(buf.i, 1));
  g.computeVertexNormals();
  // flat parts (fins) keep a normal across their plane, which computeVertexNormals gives already
  g.computeBoundingSphere();
  g.boundingSphere = new Sphere(new Vector3(), g.boundingSphere.radius + g.boundingSphere.center.length());
  g.userData.tris = buf.i.length / 3;
  return g;
}

// ---- jellyfish: a bell of revolution, fringe tentacles at its rim, oral arms from its centre
function jellyGeometry(S, lod) {
  const buf = new Buf(), D = S.L, R = D / 2, J = S.jelly;
  const nA = lod !== 'far' ? 28 : 12, nT = lod !== 'far' ? 9 : 4;
  const H = R * J.h;   // bell height
  const prof = (t) => ({ r: R * Math.sin(t * Math.PI / 2) * (1 + J.flare * t * t), y: H * Math.cos(t * Math.PI / 2) - H * J.lip * t * t });
  const rows = [];
  for (let k = 0; k <= nT; k++) {
    const t = k / nT, { r, y } = prof(Math.max(t, 0.001)), row = [];
    for (let j = 0; j <= nA; j++) { const a = (j / nA) * Math.PI * 2; row.push(buf.v(Math.cos(a) * r, y, Math.sin(a) * r, t, bodyV(j / nA), t, PART.bell, 0, t)); }
    rows.push(row);
  }
  for (let k = 0; k < nT; k++) for (let j = 0; j < nA; j++) { const a = rows[k][j], b = rows[k][j + 1], c = rows[k + 1][j], d = rows[k + 1][j + 1]; buf.tri(a, d, b); buf.tri(a, c, d); }
  // fringe tentacles: short thin strips from the rim
  const rim = prof(1), nF = lod !== 'far' ? J.fringe : Math.min(8, J.fringe), segs = lod !== 'far' ? 4 : 2;
  for (let j = 0; j < nF; j++) {
    const a = (j / nF) * Math.PI * 2, cx = Math.cos(a), cz = Math.sin(a), len = D * J.tent * (0.7 + 0.6 * ((j * 7919) % 13) / 13), wd = D * 0.0018;
    let prev = null;
    for (let s = 0; s <= segs; s++) {
      const t = s / segs, r = rim.r * (1 - 0.1 * t), y = rim.y - len * t;
      const l = buf.v(cx * r - cz * wd, y, cz * r + cx * wd, 1, finV(0.3), t, PART.tentacle, 0, t), rr = buf.v(cx * r + cz * wd, y, cz * r - cx * wd, 1, finV(0.3), t, PART.tentacle, 0, t);
      if (prev) { buf.tri(prev[0], prev[1], rr); buf.tri(prev[0], rr, l); }
      prev = [l, rr];
    }
  }
  // oral arms: four frilled ribbons
  const nO = J.arms, segO = lod !== 'far' ? 8 : 3;
  for (let j = 0; j < nO; j++) {
    const a = (j / nO) * Math.PI * 2 + 0.4, cx = Math.cos(a), cz = Math.sin(a), len = D * J.armLen, wd = D * J.armW;
    let prev = null;
    for (let s = 0; s <= segO; s++) {
      const t = s / segO, r = R * 0.12 + D * 0.05 * t, y = H * 0.15 - len * t, ww = wd * (1 - 0.6 * t) * (0.7 + 0.3 * Math.sin(t * 17));
      const l = buf.v(cx * r - cz * ww, y, cz * r + cx * ww, t, finV(-0.3), t, PART.arm, 0, t), rr = buf.v(cx * r + cz * ww, y, cz * r - cx * ww, t, finV(-0.3), t, PART.arm, 0, t);
      if (prev) { buf.tri(prev[0], prev[1], rr); buf.tri(prev[0], rr, l); }
      prev = [l, rr];
    }
  }
  const g = toGeometry(buf); g.userData.hb = H * 0.5; return g;
}

// where the eye is painted ([u, v, r, colours]): found by letting the species' painter run with nothing to paint on
export function eyeOf(S) {
  if (S.eye) return S.eye;
  let e = null; const none = () => {}, ctx = new Proxy({}, { get: () => none, set: () => true });
  const P = new Proxy({}, { get: (_, k) => (k === 'eye' ? (u, v, r, o = {}) => { e ||= [u, v, r, o]; } : k === 'ctx' ? ctx : k === 'rnd' ? () => 0.5 : k === 'soft' ? (px, f) => f() : k === 'U' || k === 'V' || k === 'FY' ? (x) => x : none) });
  try { S.paint(P); } catch { /* a painter that draws by hand: what was found before counts */ }
  return e;
}
// the eyeball: a low dome on the skin. Its uv is (3 + x, 3 + y) on the disc, which tells the shader to colour it (material.js)
function eyes(buf, o, [u, v, r], { L, nR, ex, zOff = 0, part = PART.body, pivot = [0, 0, 0] }) {
  const at = (u1, v1, side) => {
    const t = o.top(u1) * L, b = o.bot(u1) * L, w = o.w(u1) * L, th = v1 * Math.PI, st = Math.sin(th), ct = Math.cos(th);
    return new Vector3(side * w * Math.pow(Math.abs(st), 2 / ex), (t + b) / 2 + (t - b) / 2 * Math.sign(ct) * Math.pow(Math.abs(ct), 2 / ex), L * (0.5 - u1) + zOff);
  };
  const R = r * L * 1.25, du = r * 1.1, nr = 4;
  for (const side of [1, -1]) {
    const c = at(u, v, side), a = at(u - du, v, side).sub(at(u + du, v, side)).normalize(), b = at(u, v - 0.05, side).sub(at(u, v + 0.05, side)); b.addScaledVector(a, -b.dot(a)).normalize();
    const n = a.clone().cross(b).multiplyScalar(-side); if (n.x * side < 0) n.negate();
    const put = (k, j) => { const g = (j / nR) * Math.PI * 2, q = k / nr, x = Math.cos(g) * q, y = Math.sin(g) * q, h = R * (0.42 * Math.sqrt(Math.max(0, 1 - q * q)) - 0.06);
      const P = c.clone().addScaledVector(a, x * R).addScaledVector(b, y * R).addScaledVector(n, h);
      return buf.v(P.x, P.y, P.z, 3 + x, 3 + y, part === PART.body ? u : 0, part, 0, 1, pivot); };
    const mid = put(0, 0), rows = []; for (let k = 1; k <= nr; k++) rows.push(Array.from({ length: nR }, (_, j) => put(k, j)));
    const T = (i, j, k) => (side > 0 ? buf.tri(i, k, j) : buf.tri(i, j, k));
    for (let j = 0; j < nR; j++) { const j2 = (j + 1) % nR; T(mid, rows[0][j], rows[0][j2]); for (let k = 0; k < nr - 1; k++) { T(rows[k][j], rows[k + 1][j], rows[k + 1][j2]); T(rows[k][j], rows[k + 1][j2], rows[k][j2]); } }
  }
}
// a rounded outline through the points [from, to] of a polygon (its base stays straight)
function rounded(P, n) {
  const out = [P[0]], N = P.length;
  for (let i = 0; i < N - 1; i++) {
    const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(N - 1, i + 2)], l = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const la = Math.hypot(b[0] - a[0], b[1] - a[1]) || l, ld = Math.hypot(d[0] - c[0], d[1] - c[1]) || l, m = [0, 1].map((k) => [(c[k] - a[k]) / (la + l) * l, (d[k] - b[k]) / (l + ld) * l]);
    for (let j = 1; j <= n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((k) => (2 * t3 - 3 * t2 + 1) * b[k] + (t3 - 2 * t2 + t) * m[k][0] + (3 * t2 - 2 * t3) * c[k] + (t3 - t2) * m[k][1])); }
  }
  return out;
}

// ---- a species' geometry at a level of detail ('close' | 'near' | 'far')
export function fishGeometry(S, lod = 'near') {
  if (S.kind === 'jelly') return jellyGeometry(S, lod);
  const buf = new Buf(), L = S.L, o = outline(S.body), near = lod !== 'far', close = lod === 'close', soft = (P) => (near && S.kind !== 'turtle' ? rounded(P, close ? 6 : 3) : P);
  const nS = close ? 40 : near ? (S.kind === 'turtle' ? 20 : 24) : 9, nR = close ? 24 : near ? 12 : 6;
  loftBody(buf, o, { L, nS, nR, ex: S.body.ex ?? 2.2, s0: 0, s1: o.uP });
  if (close && S.kind !== 'turtle') { const e = eyeOf(S); if (e) eyes(buf, o, e, { L, nR: 16, ex: S.body.ex ?? 2.2 }); }
  const F = S.fins || {};
  const sub = near ? 0.05 : 0.2;
  for (const f of [].concat(F.dorsal || [], F.anal || [])) {
    const isD = (F.dorsal || []).includes(f), hs = f.hs || (isD ? [[0, 0], [0.12, 1], [0.6, 0.75], [1, 0.35], [1.04, 0]] : [[0, 0], [0.15, 1], [0.7, 0.6], [1, 0.3], [1.04, 0]]);
    const [a, b] = f.u, edge = (u) => (isD ? o.top(u) - 0.006 : o.bot(u) + 0.006), dir = isD ? 1 : -1;
    const poly = [], full = hs[hs.length - 1][0], hAt = curve(hs), ns = close ? (f.spines ? 70 : 28) : 12;
    if (near) {   // the shape along the base as one easy line
      const crest = []; for (let k = 0; k <= ns; k++) { const r = full * k / ns, h = hAt(r) * (f.spines && r < 0.55 ? 0.72 + 0.4 * (1 - ((r / 0.55 * f.spines) % 1)) : 1), ub = a + (b - a) * Math.min(1, r); poly.push([ub, edge(ub)]); crest.push([a + (b - a) * r + (f.rake ?? 0) * h * f.h, edge(ub) + dir * h * f.h]); }
      for (let k = ns; k >= 0; k--) if (hAt(full * k / ns) > 0) poly.push(crest[k]);
    } else for (const [r] of hs) { const u = a + (b - a) * Math.min(1, r); poly.push([u, edge(u)]); }
    if (!near) for (let k = hs.length - 1; k >= 0; k--) { const [r, h] = hs[k]; const u = a + (b - a) * r + (f.rake ?? 0) * h * f.h; if (h > 0) poly.push([u, edge(a + (b - a) * Math.min(1, r)) + dir * h * f.h]); }
    flatFin(buf, dedupe(poly), { L, sub });
  }
  if (F.caudal) flatFin(buf, dedupe(soft(caudalPoly(o, F.caudal))), { L, part: PART.caudal, sub });
  if (F.fluke) flatFin(buf, dedupe(soft(F.fluke.poly)), { L, part: PART.caudal, h: true, yAt: o.mid(o.uP), sub });
  if (F.extra) for (const p of F.extra) flatFin(buf, dedupe(soft(p)), { L, sub });
  if (F.pect) pairedFin(buf, o, F.pect, { L, nA: near ? 8 : 4, part: S.kind === 'turtle' ? PART.flipperF : PART.pect });
  if (F.pelv) pairedFin(buf, o, F.pelv, { L, nA: near ? 8 : 4, part: S.kind === 'turtle' ? PART.flipperR : PART.pelv });
  if (F.barbels && near) barbels(buf, o, F.barbels, { L });
  if (S.head) {   // the turtle's head and neck: a small loft in front of the shell
    const h = outline(S.head);
    loftBody(buf, h, { L: S.head.L, nS: near ? 10 : 5, nR: near ? 10 : 6, part: PART.head, zOff: L * 0.5 + S.head.L * 0.5 - S.head.back * L, ex: 2, s0: 0, s1: 0, vMap: (v) => pairV(v), pivot: [0, 0, L * 0.5 - S.head.back * L] });
    if (close && S.headEye) eyes(buf, h, S.headEye, { L: S.head.L, nR: 14, ex: 2, part: PART.head, zOff: L * 0.5 + S.head.L * 0.5 - S.head.back * L, pivot: [0, 0, L * 0.5 - S.head.back * L] });
  }
  const g = toGeometry(buf);
  g.userData.hb = (o.top(0.4) - o.bot(0.4)) * L / 2;
  g.userData.outline = o;
  return g;
}

function dedupe(poly) { const out = []; for (const p of poly) { const q = out[out.length - 1]; if (!q || Math.hypot(q[0] - p[0], q[1] - p[1]) > 1e-4) out.push(p); } return out; }

// the tail fin's outline in side view, round its base at the caudal peduncle
function caudalPoly(o, c) {
  const u0 = o.uP - 0.012, ym = o.mid(o.uP), pd = (o.top(o.uP) - o.bot(o.uP)) / 2, H = c.h, end = 1;
  const len = end - u0, f = c.fork ?? 0.6;
  switch (c.type) {
    case 'round': {
      const P = [[u0, ym + pd]];
      for (let k = 0; k <= 8; k++) { const a = Math.PI / 2 - (k / 8) * Math.PI; P.push([u0 + len * (0.35 + 0.65 * Math.cos(a)), ym + Math.sin(a) * H]); }
      P.push([u0, ym - pd]); return P;
    }
    case 'truncate': return [[u0, ym + pd], [u0 + len * 0.55, ym + H * 0.85], [end, ym + H], [end - len * 0.03, ym], [end, ym - H], [u0 + len * 0.55, ym - H * 0.85], [u0, ym - pd]];
    case 'lunate': return [[u0, ym + pd], [u0 + len * 0.5, ym + H * 0.55], [end, ym + H * 1.05], [u0 + len * 0.62, ym + H * 0.3], [u0 + len * 0.55, ym], [u0 + len * 0.62, ym - H * 0.3], [end, ym - H * 1.05], [u0 + len * 0.5, ym - H * 0.55], [u0, ym - pd]];
    case 'hetero': {   // sturgeon: the body runs on into the long upper lobe
      const up = c.up ?? 1.0;
      return [[u0, ym + pd], [u0 + len * 0.5, ym + pd + H * 0.25], [end, ym + H * up], [end - len * 0.08, ym + H * up * 0.85], [u0 + len * 0.55, ym + pd * 0.1],
        [u0 + len * 0.45, ym - H * 0.35], [u0 + len * 0.3, ym - H * 0.42], [u0 + len * 0.15, ym - pd * 1.1], [u0, ym - pd]];
    }
    default: {   // forked
      const bend = c.lobeBend ?? 0.15;
      return [[u0, ym + pd], [u0 + len * 0.45, ym + H * (0.45 + bend)], [end, ym + H], [end - len * 0.12, ym + H * 0.82],
        [u0 + len * (f + 0.05), ym + H * 0.25], [u0 + len * f, ym], [u0 + len * (f + 0.05), ym - H * 0.25],
        [end - len * 0.12, ym - H * 0.82], [end, ym - H], [u0 + len * 0.45, ym - H * (0.45 + bend)], [u0, ym - pd]];
    }
  }
}
