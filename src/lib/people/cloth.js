// Cloth cut on the body's own frames: one smooth skin over trunk and arms (no gap at the shoulder), head cloths that lie on
// the head, turn with the neck and lie on the shoulders whichever way the figure bends, the chador as it is worn (from the
// crown over shoulders and elbows, the edges drawn along the cheeks to the hand that holds them, an uneven hem), and one lap
// for whoever sits in a skirt or a long coat. figure.js puts them on; F is its bundle of what a figure needs.
import { Vector3 } from 'three';
import { SLOT, SW, loft, tube, ell, sm, lerp, bump } from './mesh.js';
import { torsoSec, armProf, legProf } from './body.js';
import { soleAt } from './pose.js';

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), TAU = Math.PI * 2;

// Coordinates of cloth for the shader (aFeat): (across, along, front) round the trunk or a limb, so creases, seams and prints go
// with the body. `along` says what it is: trunk -1..1 (half metres of its length), leg from 2, arm from 5, sheets of cloth from 8;
// and 20 more for each kind of front: 1 a shirt, 2 a jacket, 3 a manteau, 4 a buttoned coat.
export const FRONT = { NONE: 0, SHIRT: 20, JACKET: 40, MANTEAU: 60, COAT: 80, TEE: 100, TUNIC: 120 };

// how far a point is outside a garment over trunk and arms, as one smooth body: d(p) in metres, negative inside
export function trunkField(b, sk, { ease = () => 0.014, armEase = () => 0.014, t0 = -0.1, k = 0.08, prof = armProf } = {}) {
  const S = [], n = 26, q = new Vector3(), P = new Vector3();
  for (let i = 0; i <= n; i++) {
    const t = lerp(t0, 1, i / n), f = sk.spine(t), r = torsoSec(b, t), h = t < 0 ? torsoSec(b, 0) : null;
    S.push({ t, c: f.c, x: V(1, 0, 0).applyQuaternion(f.q), y: V(0, 1, 0).applyQuaternion(f.q), z: V(0, 0, 1).applyQuaternion(f.q), r: null, l: 0 });
    const R = new Float32Array(97); for (let j = 0; j <= 96; j++) { const th = (j / 96) * TAU; R[j] = (h ? Math.max(r(th), h(th)) : r(th)) + ease(t, th); } S[i].r = (th) => { const x = (th < 0 ? th + TAU : th) * (96 / TAU), a = Math.min(95, x | 0); return R[a] + (R[a + 1] - R[a]) * (x - a); };
  }
  const at = (s, p) => { const a = p.x - s.c.x, b = p.y - s.c.y, c = p.z - s.c.z, x = a * s.x.x + b * s.x.y + c * s.x.z, z = a * s.z.x + b * s.z.y + c * s.z.z; return Math.sqrt(x * x + z * z) - s.r(Math.atan2(x, z)); };
  const trunk = (p) => {
    let best = 1e9; for (let i = 0; i <= n; i++) { const s = S[i], c = s.c, y = s.y; s.l = (p.x - c.x) * y.x + (p.y - c.y) * y.y + (p.z - c.z) * y.z; }
    if (S[n].l >= 0) { const d = Math.max(0, at(S[n], p)); best = Math.hypot(d, S[n].l); }
    if (S[0].l <= 0) best = Math.min(best, Math.hypot(Math.max(0, at(S[0], p)), S[0].l));
    for (let i = 0; i < n; i++) if (S[i].l >= 0 && S[i + 1].l <= 0) { const w = S[i].l / (S[i].l - S[i + 1].l || 1); best = Math.min(best, lerp(at(S[i], p), at(S[i + 1], p), w)); }
    return best;
  };
  const armOf = (s) => {   // (the shoulder's round starts a little below the joint)
    const A = sk.sh[s], B = sk.elbow[s], C = sk.wrist[s], ab = B.clone().sub(A), bc = C.clone().sub(B), la = ab.length(), lb = bc.length(), R = Float32Array.from({ length: 65 }, (_, i) => prof(b, (i / 64) * (la + lb), 1.2, armEase((i / 64) * (la + lb)))), len = 64 / (la + lb), k0 = Math.min(la, 0.062 * b.H / 1.75), clampd = (x, a, c) => (x < a ? a : x > c ? c : x); ab.divideScalar(la); bc.divideScalar(lb);
    return (p) => {   // [distance, how far down the arm]
      let x = p.x - A.x, y = p.y - A.y, z = p.z - A.z; const k1 = clampd(x * ab.x + y * ab.y + z * ab.z, k0, la); x -= ab.x * k1; y -= ab.y * k1; z -= ab.z * k1; const d1 = Math.sqrt(x * x + y * y + z * z);
      x = p.x - B.x; y = p.y - B.y; z = p.z - B.z; const k2 = clampd(x * bc.x + y * bc.y + z * bc.z, 0, lb); x -= bc.x * k2; y -= bc.y * k2; z -= bc.z * k2; const d2 = Math.sqrt(x * x + y * y + z * z);
      const s1 = d1 <= d2 ? k1 : la + k2, q = Math.min(63.999, s1 * len), i = q | 0; return [Math.min(d1, d2) - R[i] - (R[i + 1] - R[i]) * (q - i), s1];
    };
  };
  const arm = { 1: armOf(1), [-1]: armOf(-1) };
  const smin = (a, c, k) => { const h = Math.max(0, k - Math.abs(a - c)) / k; return Math.min(a, c) - h * h * k * 0.25; };
  const d = (p) => { const A = arm[1](p), B = arm[-1](p), m = A[0] < B[0] ? A : B; return smin(trunk(p), m[0], k * (1 - 0.9 * sm(0.2, 0.46, m[1] / b.upper))); };   // wide over the shoulder, none where the arm hangs free beside the trunk
  const where = (p) => { for (const s of S) s.l = q.copy(p).sub(s.c).dot(s.y); let i = 0; while (i < n - 1 && S[i + 1].l > 0) i++; const w = Math.min(1, Math.max(0, S[i].l / (S[i].l - S[i + 1].l || 1))), A = S[i], x = q.copy(p).sub(A.c).lerp(P.copy(p).sub(S[i + 1].c), w); return [x.dot(A.x), lerp(A.t, S[i + 1].t, w), x.dot(A.z)]; };   // across, how far up the trunk, to the front
  const e = 0.004, G = new Vector3();
  let steep = 1;   // (measured across the trunk, the distance grows faster than the way out where the shoulders slope)
  const grad = (p, d0) => { G.set(d(P.copy(p).setX(p.x + e)) - d0, d(P.copy(p).setY(p.y + e)) - d0, d(P.copy(p).setZ(p.z + e)) - d0); steep = Math.max(1, G.length() / e); return G.normalize(); };
  return {
    d, arm, trunk, where,
    // put a point on the skin (w: how much of the way), or only move it out to at least `out` from it
    snap(p, w = 1, n = 3) { for (let i = 0; i < n; i++) { const x = d(p); if (Math.abs(x) < 0.0006) break; grad(p, x); p.addScaledVector(G, (-x * w) / steep); } return p; },
    normal: (p) => { const h = 0.016, f = (x, y, z) => d(P.set(p.x + x, p.y + y, p.z + z)); return new Vector3(f(h, 0, 0) - f(-h, 0, 0), f(0, h, 0) - f(0, -h, 0), f(0, 0, h) - f(0, 0, -h)).normalize(); },   // (over 3 cm: smooth where the sections meet)
    // (lie: 0..1, how far cloth that stands off also comes down on it)
    clear(p, out, lie = 0) { for (let i = 0; i < 3; i++) { const x = d(p), m = x < out ? out - x : (out - x) * lie; if (Math.abs(m) < 0.0005) break; p.addScaledVector(grad(p, x), m); } return p; },
  };
}

// how far the cloth stands out from an upright axis at each height and direction, as bodies under it push it (see drape in
// mesh.js); `hull` 0..1: how taut it hangs between what holds it up, instead of following every hollow
export function reach(pts, { cx, cz, ys, M, margin, loose, band = 0.02, smooth = 2, hull = null }) {
  const K = ys.length, dx = [], dz = []; for (let j = 0; j < M; j++) { const th = (j / M) * TAU; dx.push(Math.sin(th)); dz.push(Math.cos(th)); }
  const P = pts.slice().sort((a, c) => c.y - a.y), mono = new Float32Array(M).fill(0.015), rad = []; let i = 0, lo = 0;
  for (let k = 0; k < K; k++) {
    const y = ys[k], loc = new Float32Array(M).fill(-1);
    while (i < P.length && P[i].y >= y) { const p = P[i++], x = p.x - cx, z = p.z - cz; for (let j = 0; j < M; j++) { const h = x * dx[j] + z * dz[j]; if (h > mono[j]) mono[j] = h; } }
    while (lo < P.length && P[lo].y > y + band) lo++;
    for (let q = lo; q < P.length && P[q].y >= y - band; q++) { const p = P[q], x = p.x - cx, z = p.z - cz; for (let j = 0; j < M; j++) { const h = x * dx[j] + z * dz[j]; if (h > loc[j]) loc[j] = h; } }
    const L = loose(y), row = new Float32Array(M); for (let j = 0; j < M; j++) row[j] = (loc[j] < 0 ? mono[j] : lerp(loc[j], mono[j], L)) + margin(y); rad.push(row);
  }
  for (let s = 0; s < smooth; s++) for (const row of rad) { const c = row.slice(); for (let j = 0; j < M; j++) row[j] = (c[(j + M - 1) % M] + 2 * c[j] + c[(j + 1) % M]) / 4; }
  if (hull) for (let j = 0; j < M; j++) {   // the taut line over the bulges of each direction
    const H = []; for (let k = 0; k < K; k++) { const q = [ys[k], rad[k][j]]; while (H.length > 1) { const a = H[H.length - 2], c = H[H.length - 1]; if ((c[1] - a[1]) * (a[0] - q[0]) <= (q[1] - a[1]) * (a[0] - c[0])) H.pop(); else break; } H.push(q); }
    for (let k = 0, h = 0; k < K; k++) { while (h < H.length - 2 && H[h + 1][0] >= ys[k]) h++; const A = H[h], B = H[h + 1] || A, f = A[0] === B[0] ? 0 : (A[0] - ys[k]) / (A[0] - B[0]); rad[k][j] = lerp(rad[k][j], lerp(A[1], B[1], f), hull(ys[k])); }
  }
  for (let s = 0; s < 1; s++) { const c = rad.map((r) => r.slice()); for (let k = 1; k < K - 1; k++) for (let j = 0; j < M; j++) rad[k][j] = (c[k - 1][j] + 2 * c[k][j] + c[k + 1][j]) / 4; }
  return (k, th) => { const x = ((th / TAU) % 1 + 1) % 1 * M, a = Math.floor(x) % M; return lerp(rad[k][a], rad[k][(a + 1) % M], x - Math.floor(x)); };
}

// an open sheet: rows of J + 1 points, its two side edges turned under by `rim`, its last row turned up inside. at(i, j) → { p, ao?, uv: [u, v] };
// apex: a point above the first row. closed(i): the two edges meet there and are shaded as one
export function sheet(g, K, J, at, { slot, sw, apex = null, closed = null, hem = 0.006, rim = null, lean = false, ease = null, lay = null }) {
  const base = g.n, W = J + 1, put = (o, ao = o.ao ?? 1, p = o.p) => g.v(p, typeof slot === 'function' ? slot(o) : slot, ao, [o.uv[0], 9 + o.uv[1], o.uv[2] ?? 0.11], sw(p)), R = [];
  for (let i = 0; i < K; i++) { const row = []; for (let j = 0; j <= J; j++) { row.push(at(i, j)); } R.push(row); }
  if (ease && !lean) for (let n = 0; n < 6; n++) { const c = R.map((r) => r.map((o) => o.p.clone())); for (let i = ease[0]; i <= Math.min(K - 2, ease[1]); i++) for (let j = 0; j <= J; j++) R[i][j].p.multiplyScalar(0.5).addScaledVector(c[i - 1][j], 0.25).addScaledVector(c[i + 1][j], 0.25); }   // no crease between its parts
  if (lay) R.forEach((r, i) => { for (const o of r) lay(o, i); });
  for (const r of R) for (const o of r) put(o);
  for (let i = 0; i < K - 1; i++) for (let j = 0; j < J; j++) { const a = base + i * W + j, c = a + W; g.t(a, c, a + 1); g.t(a + 1, c, c + 1); }
  if (apex) { const a = put({ p: apex, uv: [0, -0.12, 0.1] }); for (let j = 0; j < J; j++) g.t(a, base + j, base + j + 1); }
  if (closed) for (let i = 0; i < K; i++) if (closed(i)) g.weld(base + i * W, base + i * W + J);
  if (lean) return R;
  const turned = (list, move) => { let last = -1, lb = -1; for (const [o, i] of list) { const a = put(o), c = put(o, 0.45, move(o, i)); if (last >= 0) { g.t(last, a, lb); g.t(a, c, lb); } last = a; lb = c; } };
  if (rim) for (const j of [0, J]) turned(R.map((r, i) => [r[j], i]).filter(([, i]) => i >= rim.from), (o, i) => rim.move(o.p.clone(), i, j ? -1 : 1));
  if (hem) turned(R[K - 1].map((o, j) => [o, j]), (o, j) => { const c = R[K - 1][0].p.clone().add(R[K - 1][J >> 1].p).multiplyScalar(0.5); return o.p.clone().lerp(c, 0.05).add(V(0, hem, 0)); });
  return R;
}

// the part of a cloth that lies on the head: rows over the crown, then down past the chin, open round the face. In the head's own frame.
// o: { e: how thick it lies [side, front, back], top, bot, w: the opening, tuck, nTop, nFace, gap(i): overlap }
function hood(F, o) {
  const { b, sk } = F, k = b.head.hh / 0.118, { hw, hh, hd } = b.head, top = o.top * k, bot = o.bot * k, ym = (top + bot) / 2, hy = (top - bot) / 2, H = hh + o.e[3], rows = [];
  const phT = Math.acos(Math.min(1, top / H));
  for (let i = 1; i <= o.nTop; i++) rows.push([Math.cos((i / o.nTop) ** 0.8 * phT) * H, 0]);
  for (let i = 1; i <= o.nFace; i++) { const a = (i / o.nFace) * Math.PI; rows.push([ym + hy * Math.cos(a), o.w * k * Math.sin(a) ** (a < 1.57 ? 0.85 : 0.8)]); }
  const rx = (y) => (y > 0 ? Math.max(0.02, Math.sqrt(Math.max(0, 1 - (y / H) ** 2))) : 1);
  const wide = (y, c) => (y > 0 ? 1 : lerp(1, c > 0 ? lerp(o.low[0], o.low[2], c * c) : lerp(o.low[0], o.low[1], c * c), sm(0.02, -hh * 1.05, y)));   // how it falls below the temples: at the sides, behind, in front
  const point = (i, u, extra = 0) => {   // u 0..1 round the head from one edge over the back to the other
    const [y, wx] = rows[i], r = rx(y), X = (hw + o.e[0]) * r, a0 = Math.asin(Math.min(0.96, wx / X)), th = a0 + (TAU - 2 * a0) * u, s = Math.sin(th), c = Math.cos(th), full = sm(0.5, 0.95, r);
    const f = o.fold ? o.fold(th, y / k, i) * full : 0, lift = o.edge * sm(0.16, 0, Math.min(u, 1 - u)) * sm(0, 0.05, wx), under = c > 0 ? 0.034 * c * c * sm(-0.08, -0.114, y / k) : 0;
    const q = wide(y, c), p = V(s * (X * q + f + extra), y, c * ((c > 0 ? (hd + o.e[1]) * (1 - o.close * sm(0.06, -0.02, y / k)) : hd + o.e[2]) * r * q + f + extra) + lift - under - 0.012 * k);
    return { th, p: p.applyQuaternion(sk.qH).add(sk.head), y };
  };
  return { rows, point, k, apex: sk.head.clone().add(V(0, H + 0.001, -0.012 * k).applyQuaternion(sk.qH)) };
}

// A headscarf: on the head, turning into the chest's frame under the chin, its corners over collar and shoulders. `field`: the garment below it
// (trunkField), which it always clears. Fits every pose, bent or seated.
export function scarf(F, { slot = SLOT.ACC, field, out = 0.009, long = 1, style = 0, thick = 0 }) {
  const { g, b, sk, Q, seed, headSwY } = F, J = Q.lean ? (Q.ear ? 26 : Q.tiny ? 7 : 12) : Q.close ? 60 : 38, nT = Q.tiny ? 1 : Q.ear ? (Q.close ? 7 : 5) : 2, nF = Q.tiny ? 2 : Q.ear ? (Q.lean ? 8 : Q.close ? 16 : 10) : 4, nN = Q.tiny ? 1 : Q.ear ? 4 : 1, nC = Q.tiny ? 1 : Q.ear ? (Q.lean ? 5 : 9) : 2;
  const h = hood(F, { e: [0.017, b.age === 'child' ? 0.022 : 0.014, 0.026, 0.015].map((x) => x + thick + (Q.lean ? 0.006 : 0)), top: style ? 0.084 : 0.074, bot: -0.114, w: 0.0635, nTop: nT, nFace: nF, low: [0.99, 0.95, 0.93], close: 0.1, edge: 0.007, fold: Q.ear ? (th, y) => 0.0022 * Math.sin(Math.abs(th - Math.PI) * 9 + y * 70 + seed) * sm(0.05, -0.05, y) : null });
  const nH = h.rows.length, T = b.T / 0.5, end = Array.from({ length: J + 1 }, (_, j) => h.point(nH - 1, j / J));
  const ring = (t, ease, th) => { const f = sk.spine(t), r = torsoSec(b, Math.min(1, t))(th) + ease; return V(Math.sin(th) * r, 0, Math.cos(th) * r).applyQuaternion(f.q).add(f.c); };
  const cape = (th) => { const c = Math.cos(th); return ((c > 0 ? 0.062 + 0.19 * c * c : 0.062 + 0.18 * c * c) + 0.014 * Math.sin(th * 3 + seed * 2) + (style ? 0.1 * Math.exp(-(((th - 0.55) / 0.34) ** 2)) : 0)) * long; };
  const pleat = (th, v) => 0.005 * v * (Math.sin(th * 5 + v * 5 + seed + 1.4 * Math.sin(th * 2 + seed)) + 0.6 * Math.sin(th * 9 - v * 7 - seed * 2));   // slanting, not ribs
  const at = (i, j) => {
    const u = j / J; let o, along;
    if (i < nH) { o = h.point(i, u); along = -o.y; o = { p: o.p, th: o.th }; }
    else {
      const E = end[j], th = u * TAU, wrap = 0.12 * sm(0.88, 1, u) - 0.12 * sm(0.12, 0, u);   // one corner over the other in front
      const n = i - nH + 1, foot = ring(0.975, 0.055, th), p = V();
      if (n <= nN) { const x = n / (nN + 1); foot.copy(ring(0.975, 0.055 + (u < 0.5 ? 0.004 * sm(0.1, 0, u) : 0), th + wrap * 0.6)); p.copy(E.p).lerp(foot, x); const mid = sk.neckBase.clone().lerp(sk.neckTop, 1 - x); p.lerp(mid, 0.06 * Math.sin(x * Math.PI)); along = 0.13 + 0.09 * x; if (Q.ear) p.addScaledVector(p.clone().sub(mid).normalize(), 0.0055 * Math.sin(x * Math.PI) * (Math.sin(th * 4 + x * 9 + seed) + 0.6 * Math.sin(th * 7 - x * 8 - seed))); }
      else { const v = (n - nN - 1) / nC, t = 0.975 - (cape(th) * v) / T; p.copy(ring(t, lerp(0.05, 0.026, v) + pleat(th, 0.4 + v) * (Q.ear ? 1 : 0), th + wrap * v * 0.6)); along = 0.22 + cape(th) * v; if (field) field.clear(p, out + (Q.ear ? 0.5 * Math.max(0, pleat(th, v)) : 0) + (u < 0.5 ? 0.003 * sm(0.1, 0, u) : 0), 0.5 * v); }
      o = { p, th };
    }
    return { p: o.p, uv: [o.th - Math.PI, along, 0.11], ao: i >= nH && i < nH + nN ? 0.86 : 1 };
  };
  sheet(g, nH + nN + nC + 1, J, at, { slot, sw: headSwY, apex: h.apex, closed: (i) => h.rows[Math.min(i, nH - 1)][1] < 1e-4 && i < nH, hem: 0.004, lean: Q.lean && !Q.ear, ease: [nH - 3, nH + nN + 1], rim: { from: nT, move: (p, i, s) => { const l = p.sub(sk.head).applyQuaternion(sk.qH.clone().invert()); if (i < nH) { l.z -= 0.014; l.x *= 1.0; } else l.z -= 0.004; return l.applyQuaternion(sk.qH).add(sk.head); } } });
}

// The chador on someone upright or sitting. drape: 0 held closed under the chin, 1 closed lower with one arm bent under it, 2 both arms folded under it,
// 3 open in front over what is worn beneath. pts: the body (figure.js bodyPts), hold: the hand that holds it or null.
export function chador(F, { slot, pts, hold, grip = null, drape = 0, bot, prayer = false }) {
  const { g, b, sk, Q, seed, headSwY, clothSw, hipY } = F, J = Q.tiny ? 9 : Q.lean ? (Q.ear ? 40 : 18) : Q.close ? 96 : 62, nT = Q.tiny ? 1 : Q.ear ? (Q.close ? 7 : 5) : 2, nF = Q.tiny ? 2 : Q.ear ? (Q.lean ? 8 : Q.close ? 16 : 10) : 4, nB = Q.tiny ? 4 : Q.ear ? (Q.lean ? 14 : Q.close ? 30 : 20) : 7;
  const h = hood(F, { e: [0.026, 0.02, 0.034, 0.022].map((x) => x + (Q.lean ? 0.005 : 0)), top: 0.07, bot: -0.116, w: 0.064, nTop: nT, nFace: nF, low: [1.3, 1.13, 0.9], close: 0.06, edge: 0.01, fold: Q.ear ? (th, y) => 0.003 * Math.sin(Math.abs(th - Math.PI) * 7 + y * 45 + seed) * sm(0.03, -0.09, y) : null });
  const nH = h.rows.length, sit = sk.seated, shY = (sk.sh[1].y + sk.sh[-1].y) / 2, top = sk.neckBase.y - 0.055, c = sk.head.clone().lerp(sk.Pc, 0.5); if (!sit) c.z = lerp(sk.head.z, sk.Pc.z, 0.6);
  const ys = [sk.head.y + 0.02], fine = Q.ear && !Q.lean, U = (x) => (fine ? x - 0.5 * Math.sin(TAU * x) / TAU : x);   // (rows closer together at the hand, columns toward the two edges)
  { const D = [0], N = 200; for (let i = 0; i < N; i++) { const x = (i + 0.5) / N, y = lerp(top, bot, x); D.push(D[i] + 1 - 0.1 * (1 - x) + (hold && fine ? 3.2 * bump(y, hold.y, 0.075) : 0)); } for (let i = 0, q = 0; i <= nB; i++) { const w = (i / nB) * D[N]; while (q < N - 1 && D[q + 1] < w) q++; ys.push(lerp(top, bot, (q + (w - D[q]) / (D[q + 1] - D[q])) / N)); } }
  const el = Math.min(sk.elbow[1].y, sk.elbow[-1].y), low = Math.min(...[1, -1].map((s) => sk.elbow[s].y));
  const R = reach(pts, { cx: c.x, cz: c.z, ys, M: Q.lean ? 32 : 72, margin: (y) => 0.004 + 0.009 * sm(shY, low, y), loose: () => 1, hull: (y) => 0.8 * sm(low - 0.05, low + 0.1, y) + (sit ? 0.2 : 0) * sm(low + 0.1, low - 0.05, y) });
  const H = Math.max(0.1, top - bot), free = (y) => sm(low + 0.06, bot, y), end = Array.from({ length: J + 1 }, (_, j) => h.point(nH - 1, U(j / J))), w1 = seed * 1.3, open = drape === 3 && !sit;
  // the two edges in front: closed (one over the other) down to where they are held, opening below it
  const hy = hold ? hold.y : lerp(shY, hipY, 0.55), gap = (y) => (open ? 0.1 + 0.62 * sm(top + 0.02, hipY, y) : -0.05 + (sk.walk ? 0.1 : 0.05 + 0.04 * Math.sin(w1 * 5)) * sm(hy - 0.12, bot, y));
  const pull = hold ? hold.clone() : V(c.x + 0.02, hy, c.z + R(Math.max(1, Math.round((top - hy) / H * nB)), 0));
  // folds: they hang from elbows and shoulders, sharp in the valleys, and run together where the edges are held
  const crease = (x) => { const s = Math.sin(x); return 1 - 2 * Math.pow(1 - Math.abs(s), 1.6); };
  const fold = (th, y) => { const f = free(y), a = 0.55 * crease(th * 4.2 + w1 + 0.9 * Math.sin(th * 2 + w1) + y * 0.5) + 0.35 * crease(th * 7.3 - w1 * 2 + 0.7 * Math.sin(th * 3 - w1) - y * 0.9) + 0.25 * Math.sin(th * 15 + w1 * 3 + y * 3); return a * (0.009 + 0.03 * f); };
  const hem = (th) => 0.05 * (0.5 + 0.5 * Math.cos(th)) + 0.036 * Math.sin(th * 2 + w1) + 0.02 * Math.sin(th * 5 - w1 * 2) + (hold ? 0.05 * Math.exp(-(((th - 1.0) / 0.6) ** 2)) : 0) + (sk.walk ? 0.03 * Math.cos(th) : 0) + 0.02;
  // the hand comes out from under the edge on its side: the cloth lies over wrist and back of the hand up to the knuckles, and runs in under the fingers beyond them
  const hd = hold && grip ? grip.dir.clone().setZ(0).normalize() : null;
  const under = (p) => { if (!hd || !fine) return pull.z - (hold ? 0.013 : 0); const x = p.x - pull.x, y = p.y - pull.y, a = -(x * hd.x + y * hd.y), l = Math.abs(x * hd.y - y * hd.x), over = sm(0.030, 0.046, a) * sm(0.075, 0.04, l) * sm(0.17, 0.1, a); return lerp(pull.z - 0.014 - 0.3 * Math.min(0.065, Math.max(0, -a)) * sm(0.09, 0.05, l), pull.z - grip.dir.z * a + b.hand.th * 0.62 + 0.006, over); };
  const at = (i, j) => {
    const u = U(j / J);
    if (i < nH) { const o = h.point(i, u); return { p: o.p, uv: [o.th - Math.PI, -o.y, 0.13], ao: 1 }; }
    const n = i - nH + 1, E = end[j]; let kk = Math.min(n, ys.length - 1), y = ys[kk];
    const half = gap(y), th = half + (TAU - 2 * half) * u, back = 0.5 - 0.5 * Math.cos(th); let ao = 1;
    let r = R(kk, th), fo = Q.tiny ? 0 : fold(th, y) * (Q.ear ? 1 : 1.25) * sm(top + 0.02, top - 0.12, y); r += fo; ao -= 0.5 * Math.min(1, Math.max(0, -fo / (0.004 + 0.03 * free(y)))) * 0.75;
    { const re = Math.hypot(E.p.x - c.x, E.p.z - c.z) * (1 - 0.3 * sm(top, top - 0.4, y)) * sm(0.35, -0.2, Math.cos(th)); if (re > r) r = re; }   // from the back of the head it hangs clear of the neck
    if (!sit) r *= 1 - 0.07 * sm(low, bot, y) * (1 - 0.7 * back * (sk.walk ? 1 : 0.5));   // it falls in a little below the elbows
    if (u < 0.5) r += 0.006 * sm(0.08, 0.02, u) * (open ? 0 : 1);   // the edge that lies on top
    const p = V(c.x + Math.sin(th) * r, y, c.z + Math.cos(th) * r);
    if (!sit && !Q.tiny) p.y += hem(th) * sm(lerp(low, bot, 0.35), bot, y);
    if (kk === 1) { p.lerp(E.p, 0.2); p.y = lerp(p.y, E.p.y, 0.06); }
    // where it is held: drawn in to the hand, creases running out from it
    if (!open) { const dx = p.x - pull.x, dy = p.y - pull.y, d = Math.hypot(dx, dy); if (Math.cos(th) > 0 && d < 0.3) { const a = Math.atan2(dx, dy), w = 1 - sm(0.02, 0.24, d); if (Q.ear) { const s = 0.009 * Math.sin(a * 6 + w1) * sm(1.5, 4, n) * sm(0.02, 0.06, d) * sm(0.3, 0.1, d); p.z += s; ao -= Math.max(0, -s) * 30; } p.z = lerp(p.z, under(p), w * (hold ? 0.95 : 0.35)); if (hold) { p.x -= dx * (0.25 + 0.6 * sm(0.09, 0.0, Math.min(u, 1 - u))) * w; } } }
    if (drape === 3 && F.field && y > low) F.field.clear(p, 0.009);
    if (p.y < 0.012 && sk.pose !== 'sitLedge') p.y = 0.012;
    return { p, uv: [th - Math.PI, 0.13 + (sk.head.y - 0.13 - p.y), 0.24], ao: Math.max(0.5, ao) };
  };
  // two rows between hood and shoulders are laid straight across, a little slack
  const nM = Q.tiny ? 0 : Q.ear ? 4 : 1, first = Array.from({ length: J + 1 }, (_, j) => at(nH, j)), mid = (m, j) => { const x = (m + 1) / (nM + 1), A = end[j].p, B = first[j], p = V(lerp(A.x, B.p.x, x ** 1.25), lerp(A.y, B.p.y, x), lerp(A.z, B.p.z, x ** 1.25)), th = U(j / J) * TAU, s = Math.sin(x * Math.PI); p.addScaledVector(V(c.x - p.x, 0, c.z - p.z).normalize(), -0.006 * s * (Math.cos(th) > 0.3 ? -0.8 : 1)); if (Q.ear) p.addScaledVector(V(p.x - c.x, 0, p.z - c.z).normalize(), 0.002 * s * Math.sin(th * 4 + w1)); if (drape === 3 && F.field) F.field.clear(p, 0.01); return { p, uv: [th - Math.PI, 0.13 + 0.12 * x, lerp(0.13, 0.24, x)], ao: 1 - 0.1 * s }; };
  sheet(g, nH + nM + nB + 1, J, (i, j) => (i < nH ? at(i, j) : i < nH + nM ? mid(i - nH, j) : at(i - nM, j)), {
    slot, sw: (p) => (p.y > sk.neckBase.y - 0.03 ? headSwY(p) : clothSw(drape === 3 ? 0.95 : 0.8)(p, p.y)), lay: drape === 3 && F.field ? (o, i) => { if (i >= nH && o.p.y > hipY - 0.05) F.field.clear(o.p, 0.012 + (Q.ear ? Q.lean ? 0.004 : 0 : 0.014)); } : null, apex: h.apex, lean: Q.lean && !Q.ear, hem: 0.008, ease: [nH - 4, nH + nM + 4],
    closed: (i) => i < nH && h.rows[i][1] < 1e-4,
    rim: { from: nT, move: (p, i) => { const l = p.sub(sk.head).applyQuaternion(sk.qH.clone().invert()); if (i < nH) l.z -= 0.02; else { l.z -= 0.008; } return l.applyQuaternion(sk.qH).add(sk.head); } },
  });
}

// round both legs side by side: two half circles joined by straight lines
const stadium = (half, up, down) => (th) => { const s = Math.abs(Math.sin(th)), c = Math.cos(th), r = c > 0 ? up : down, a = Math.abs(c); if (s * r <= half * a) return r / Math.max(a, 1e-4); const q = half * s; return q + Math.sqrt(Math.max(0, r * r - half * half * a * a)); };
// the lower half of a coat, tunic or robe on someone who sits, squats, kneels or bows: one piece round both legs, over the seat and the lap
export function lap(F, { slot, to, ease, legs = null, legEase = 0.03 }) {   // legs: the rings of both legs (figure.js), kept clear of by legEase
  const { g, b, sk, Q, seed } = F, n = Q.tiny ? 4 : Q.lean ? (Q.ear ? 12 : 6) : Q.close ? 24 : 16, L = b.thigh + b.shin, end = Math.min(L * (to + (sk.pose === 'sitCross' && to > 0.4 ? 0.16 : 0)), L), mid = (o) => o[1].clone().add(o[-1]).multiplyScalar(0.5);
  const hip = mid(sk.hip), knee = mid(sk.knee), ank = mid(sk.ankle), s0 = sk.spine(0.24), s1 = sk.spine(0.05), pts = [s0.c, s1.c, hip.clone().lerp(knee, 0.22), knee, knee.clone().lerp(ank, 0.92)];
  if (sk.pose === 'ruku') pts.splice(1, 2, s1.c, sk.spine(-0.12).c.lerp(hip, 0.35), hip.clone().lerp(knee, 0.3));
  const R = tube(pts, () => 0.1, V(0, 0, 1).applyQuaternion(sk.spine(0).q), 40), lead = s0.c.distanceTo(s1.c) + s1.c.distanceTo(hip.clone().lerp(knee, 0.22)) - 0.22 * hip.distanceTo(knee), floor = sk.pose === 'sitLedge' ? 0.004 : 0.012;
  const total = Math.min(R.L, lead + end), side = V(1, 0, 0), rings = [];
  for (let i = 0; i <= n; i++) {
    const s = (i / n) * total, x = (s / R.L) * 40, a = R[Math.floor(x)], c = R[Math.min(40, Math.floor(x) + 1)], f = x - Math.floor(x), along = s - lead;
    const half = Math.max(0, along <= 0 ? 0 : along < b.thigh ? lerp(b.hipHalf, Math.abs(sk.knee[1].x - sk.knee[-1].x) / 2, along / b.thigh) : lerp(Math.abs(sk.knee[1].x - sk.knee[-1].x), Math.abs(sk.ankle[1].x - sk.ankle[-1].x), (along - b.thigh) / b.shin) / 2);
    const bow = sk.pose === 'ruku' ? 0.03 * sm(0.3, 0, along) * sm(-0.1, 0.05, along) : 0, rl = legProf(b, Math.max(0, along), 0) + ease + bow + 0.012, sec = torsoSec(b, Math.max(0, lerp(0.24, 0, s / Math.max(0.01, lead)))), w = sm(-0.06, 0.1, along), t = a.t.clone().lerp(c.t, f).normalize(), v = V().crossVectors(side, t).normalize();
    rings.push({ c: a.c.clone().lerp(c.c, f), t, v, s, r: (th) => (sk.floor ? -0.02 * sm(0.07, 0, s) : 0) + lerp(sec(th) + 0.024 + bow + 0.012 * sm(0, 1, s / lead), stadium(half, rl + 0.006, rl * (1 + 0.1 * w))(th), w) + (Q.ear ? 0.006 * Math.sin(th * 6 + s * 16 + seed) * w : 0) });
  }
  // clear of the legs as they really lie (splayed knees reach out past a cut round both): away from the bone that is nearest
  const bones = (legs || []).flatMap((R) => R.slice(1).map((B, i) => { const A = R[i], d = B.c.clone().sub(A.c), l = d.length() || 1e-4, wide = (o) => Math.max(o.r(0), o.r(1.57), o.r(3.14)); return { A: A.c, d: d.divideScalar(l), l, r0: wide(A), r1: wide(B) }; })), q = V(), off = legEase + (Q.ear ? Q.lean ? 0.016 : 0.01 : 0.022);
  const clear = (P, w) => { for (let n = 0; n < 3; n++) { let best = 0.0005, N = null; for (const e of bones) { q.copy(P).sub(e.A); const k = Math.min(e.l, Math.max(0, q.dot(e.d))); q.addScaledVector(e.d, -k); const l = q.length(), x = lerp(e.r0, e.r1, k / e.l) + off - l; if (x > best && l > 0.02) { best = x; N = q.clone().divideScalar(l); } } if (!N) break; P.addScaledVector(N, best * w); } };
  // on someone cross-legged it lies on either thigh and sinks between the knees onto the shins
  const dip = sk.pose === 'sitCross' ? Math.abs(sk.knee[1].x - sk.knee[-1].x) * 0.30 : 0, low = ank.y + 0.088 * b.H / 1.75;
  const o = { slot, feat: (i) => [Math.sin(i.th) * 0.12, 2 + (i.ring.s ?? 0), Math.cos(i.th) * 0.12], deform: (P, i) => { if (legs) clear(P, sm(lead * 0.5, lead + 0.03, i.ring.s ?? 0)); if (dip) { const m = P.x - knee.x, k = sm(lead + 0.03, lead + 0.26, i.ring.s ?? 0) * Math.exp(-((m / dip) ** 4)); if (P.y > low) P.y = lerp(P.y, low + (P.y - low) * 0.12, k); } if (P.y < floor && (sk.pose !== 'sitLedge' || P.z < knee.z - 0.06)) P.y = floor + (floor - P.y) * 0.04; return P; } };
  loft(g, rings, Q.tiny ? 6 : Q.lean ? (Q.ear ? 18 : 9) : Q.close ? 36 : 24, o);
  if (!Q.lean) { const e = rings[n]; loft(g, [e, { ...e, c: e.c.clone().addScaledVector(e.t, -0.006), k: 0.94 }], Q.close ? 36 : 24, { ...o, ao: 0.5 }); }
}

// a short wrap (a kilt) on someone who sits, squats or kneels: it goes with each thigh to the knee, and hangs between the two
export function wrapLap(F, { slot, hemSlot, ease, legRings, torRings, sec }) {
  const { g, b, sk, Q, seed } = F, T = b.thigh * 1.06, N = Q.close ? 26 : Q.fingers ? 18 : Q.tiny ? 5 : 8, n = Q.close ? 14 : Q.fingers ? 9 : Q.tiny ? 1 : 3, J = Q.close ? 14 : Q.fingers ? 8 : 2, floor = 0.012;
  const down = (P) => { if (P.y < floor && sk.pose !== 'sitLedge') P.y = floor + (floor - P.y) * 0.04; return P; }, feat = (i) => [Math.sin(i.th) * 0.12, 2 + (i.ring.s ?? 0), Math.cos(i.th) * 0.12];
  loft(g, torRings(-0.16, 0.2, Q.tiny ? 2 : 6, (t) => sec(t, () => ease + 0.006)), Q.torN, { slot, closeStart: true, feat, deform: down });
  const out = (s, th) => ease + 0.012 + 0.012 * sm(0.1, T, s) + (Q.ear ? 0.004 * Math.sin(th * 4 + s * 22 + seed) : 0), legs = {};
  for (const s of [1, -1]) {
    const R = legs[s] = legRings(s, out, 0.0, T), e = R[R.length - 1]; loft(g, R, N, { slot: (i) => ((i.ring.s ?? 0) > T - 0.05 ? hemSlot : slot), capStart: 0.05, feat, deform: down });
    if (!Q.lean) loft(g, [e, { ...e, c: e.c.clone().addScaledVector(e.t, -0.03), k: 0.9 }], N, { slot: hemSlot, ao: 0.45, feat, deform: down });
  }
  // from the top of one thigh to the other's, slack in the middle
  const top = (s, q) => { const R = legs[s], x = q * (R.length - 1), A = R[Math.floor(x)], B = R[Math.min(R.length - 1, Math.floor(x) + 1)], c = A.c.clone().lerp(B.c, x - Math.floor(x)), t = A.t, up = V(-s * 0.55, 1, -0.15).addScaledVector(t, -t.dot(V(-s * 0.55, 1, -0.15))).normalize(), u = V().crossVectors(t, A.v).normalize(), v = V().crossVectors(u, t); return c.addScaledVector(up, A.r(Math.atan2(up.dot(u), up.dot(v))) - 0.004); };
  const cols = []; for (let i = 0; i <= n; i++) { const q = lerp(0.12, 1, i / n); cols.push([top(1, q), top(-1, q)]); }
  sheet(g, n + 1, J, (i, j) => { const [A, B] = cols[i], u = j / J, gap = A.distanceTo(B), p = A.clone().lerp(B, u), sag = Math.sin(Math.PI * u); p.y -= sag * (0.30 * gap + 0.008 * Math.sin(u * 17 + i)); p.z -= 0.06 * gap * sag; return { p: down(p), uv: [u * 2, i / n * 0.4, 0.12], ao: 1 - 0.3 * sag * Math.min(1, gap * 3) }; }, { slot: (o) => (o.uv[1] > 0.36 ? hemSlot : slot), sw: () => [0, 0, 0, 0], hem: 0.006, lean: Q.lean });
}

// a shirt's collar: a stand round the neck, folded over, its two points in front; `big`: a jacket's or coat's, lying lower and running into the lapels
export function collar(F, { slot, big = false, inner = false }) {   // inner: under a jacket
  const { g, b, sk, headSwY, field, Q } = F, nr = b.neckR, J = Q.close ? 48 : 24, k = b.H / 1.75, a0 = big ? 0.62 : 0.2;
  const prof = big ? [[0.010, -0.008], [0.011, 0.014], [0.015, 0.018], [0.023, 0.004], [0.031, -0.018]] : inner ? [[0.004, -0.008], [0.002, 0.024], [0.004, 0.029], [0.007, 0.02], [0.01, 0.006]] : [[0.007, -0.010], [0.003, 0.018], [0.0055, 0.023], [0.0115, 0.015], [0.022, -0.016]];
  const at = (i, j) => {
    const t0 = a0 + (TAU - 2 * a0) * (j / J), e0 = Math.min(t0, TAU - t0) - a0, front = big ? 0 : Math.exp(-((e0 / 0.42) ** 2)), th = t0 + (big || inner || i < 3 ? 0 : (t0 < Math.PI ? 1 : -1) * 0.2 * (i - 2) * front), c = Math.cos(th),   // (its points lie to the sides)
      [o0, y0] = prof[i], x = i / 4, w = big ? sm(-0.05, 0.5, e0) : 1, o = lerp(prof[0][0], o0, w), y = lerp(prof[0][1], y0, w);
    const r = ell(nr[0], nr[1], nr[2])(th) + (o + (i > 2 ? 0.010 * front * (i - 2) : 0)) * k, p = V(Math.sin(th) * r, (y + 0.006 - (big ? 0.012 : 0.012) * Math.max(0, c) * (i > 0 ? 1 : 0.6) - (i > 2 ? 0.016 * front * (i - 2) : 0)) * k, Math.cos(th) * r + 0.006 * front * x).applyQuaternion(sk.qN).add(sk.neckBase);
    if (i > 2 && field && big) { field.snap(p, 1, 2); p.addScaledVector(field.normal(p), lerp(-0.006, i === 3 ? 0.007 : 0.004, sm(0.02, 0.4, e0))); }   // a jacket's collar lies on its shoulders
    else if (i > 2 && field && !inner) field.clear(p, i === 3 ? 0.007 : 0.004, i === 4 ? 0.85 * front : 0);
    return { p, uv: [th - Math.PI, x * 0.05, 0.08], ao: i < 2 ? 0.75 : i === 2 ? 0.95 : 1 };
  };
  sheet(g, 5, J, at, { slot, sw: () => [0, 0, 0, 0], hem: 0.003 });
}

// the cloak (aba): from the neck over shoulders and arms to mid-shin, its two edges falling open in front; hem and folds as the chador's. Forearms that
// reach forward (a tray, hands on the knees, folded arms) come out between the edges; `back`: how far round it is thrown back below the shoulders (radians from the front). After its rows are smoothed it is laid clear of what is worn under it
// (tools/check-layers.mjs counts what comes through).
export function cloak(F, { slot, pts, bot, open = 0.16, back = 0, sweep = 0.12, out = 0.012 }) {
  const { g, b, sk, Q, seed, clothSw, hipY } = F, J = Q.tiny ? 10 : Q.lean ? (Q.ear ? 30 : 16) : Q.close ? 84 : 52, nS = Q.tiny ? 1 : Q.ear ? 5 : 2, nB = Q.tiny ? 3 : Q.ear ? (Q.close ? 28 : 16) : 5, w1 = seed * 1.7;
  const shY = (sk.sh[1].y + sk.sh[-1].y) / 2, top = shY - 0.05, low = Math.max(bot + 0.2, Math.min(sk.elbow[1].y, sk.elbow[-1].y)), c = sk.neckBase.clone().lerp(sk.Pc, 0.5), ys = [shY + 0.03]; for (let i = 0; i <= nB; i++) ys.push(lerp(top, bot, (i / nB) ** 1.05));
  const slack = Q.tiny ? 0.03 : Q.ear ? (Q.lean ? 0.006 : 0) : 0.016, R = reach(pts, { cx: c.x, cz: c.z, ys, M: Q.lean ? 32 : 60, margin: () => 0.012 + slack, loose: () => 1, hull: (y) => 0.6 * sm(low - 0.05, low + 0.1, y) });
  // each edge lies just outside the forearm on its side
  const side = {}; for (const s of [1, -1]) { const w = sk.wrist[s], fwd = w.z - c.z; side[s] = sk.hand[s].still || sk.hand[s].phone || (sk.seated && fwd > 0.1) ? Math.min(1.15, Math.max(0, Math.atan2(s * (w.x - c.x), fwd)) + 0.16) : 0; }
  const gap = (y, s) => Math.max(open + (back - open) * (back ? sm(shY + 0.03, shY - sweep, y) : 0) + 0.12 * sm(shY, hipY, y) + (sk.walk ? 0.06 : 0) * sm(hipY, bot, y), side[s] * sm(shY + 0.02, shY - 0.14, y)), crease = (x) => 1 - 2 * Math.pow(1 - Math.abs(Math.sin(x)), 1.6), nr = b.neckR;
  const body = (n, th) => { const y = ys[n + 1], f = sm(low + 0.1, bot, y), r = R(n + 1, th) + (Q.tiny ? 0 : (0.6 + 0.55 * crease(th * 3.6 + w1 + 0.8 * Math.sin(th * 2 + w1)) + 0.4 * crease(th * 6.1 - w1 * 2)) * (0.005 + 0.024 * f)); return V(c.x + Math.sin(th) * r, y - (Q.tiny ? 0 : (0.02 * Math.cos(th * 2 + w1) - 0.02 * Math.cos(th)) * f), c.z + Math.cos(th) * r); };
  const at = (i, j) => {
    const u = j / J, y = i <= nS ? shY : ys[i - nS + 1], h1 = gap(y, 1), h2 = gap(y, -1), th = h1 + (TAU - h1 - h2) * u; let p;
    if (i <= nS) { const x = i / (nS + 1), r0 = ell(nr[0] + 0.02, nr[1] + 0.03, nr[2] + 0.018)(th), A = V(Math.sin(th) * r0, 0.008 - 0.035 * Math.max(0, Math.cos(th)), Math.cos(th) * r0).applyQuaternion(sk.qN).add(sk.neckBase), B = body(0, th); p = A.lerp(B, x); p.y += 0.02 * Math.sin(x * Math.PI) * Math.abs(Math.sin(th)); }
    else p = body(i - nS, th);
    return { p, uv: [th - Math.PI, 0.1 + (sk.neckBase.y - p.y), 0.24], ao: 1 };
  };
  const lay = (o) => { if (F.field && o.p.y > hipY - 0.05) F.field.clear(o.p, out + slack); };
  sheet(g, nS + nB + 1, J, at, { slot, sw: (p) => clothSw(0.95)(p, p.y), hem: 0.008, lean: Q.lean && !Q.ear, ease: [1, nS + 2], lay, rim: { from: 0, move: (p) => p.add(V(0, 0, -0.016)) } });
}

// a chador over someone who bows or prays with the forehead on the ground: it lies on back and head and falls from them on every side (the upper envelope of
// steep caps standing on the body's points, followed outward from the middle in each direction down to `bot`; `front`: it ends there, so the head of someone in a cloak stays bare)
export function tent(F, { slot, pts, bot, lift = 0, front = 9 }) {
  const { g, sk, Q, seed, clothSw } = F, J = Q.tiny ? 8 : Q.lean ? (Q.ear ? 26 : 13) : Q.close ? 88 : 54, K = Q.tiny ? 4 : Q.lean ? (Q.ear ? 14 : 7) : Q.close ? 34 : 22, cell = new Map(), steep = 21;
  for (const s of [1, -1]) pts.push(sk.ankle[s].clone().addScaledVector(sk.foot[s].dir, 0.17), sk.ankle[s].clone().addScaledVector(sk.foot[s].dir, 0.08));
  if (sk.floor) { for (const s of [1, -1]) for (const x of [0, 0.25, 0.5, 0.75]) for (const w of [-0.035, 0.035]) { const o = soleAt(F.b, sk.foot[s], x * F.b.foot.len); pts.push(o.p.add(sk.ankle[s]).add(V(w, 0.005, -0.02))); } if (Q.lean) lift += Q.tiny ? 0.045 : 0.022; }   // heels up; a tent of few corners cuts across the round of the head
  for (const p of pts) { const k = `${Math.round(p.x / 0.045)},${Math.round(p.z / 0.045)}`, o = cell.get(k); if (!o || p.y > o.y) cell.set(k, p); }
  const P = [...cell.values()], c = sk.Pc.clone().lerp(sk.neckBase, 0.55), up = (x, z) => { let y = -9; for (const p of P) { const h = p.y + 0.022 + lift - steep * ((p.x - x) ** 2 + (p.z - z) ** 2); if (h > y) y = h; } return y; };
  const rows = [], cols = []; let top = up(c.x, c.z);
  for (let j = 0; j < J; j++) {
    const th = (j / J) * TAU, s = Math.sin(th), q = Math.cos(th), L = [[0, top]], A = [0]; let r = 0;
    while (r < 1.3) { r += 0.018; const y = up(c.x + s * r, c.z + q * r), a = L[L.length - 1], yy = Math.max(bot, y); A.push(A[A.length - 1] + Math.hypot(r - a[0], yy - a[1])); L.push([r, yy]); if (y <= bot) break; }
    cols.push(Array.from({ length: K }, (_, i) => { const w = ((i + 1) / K) * A[A.length - 1]; let k = 0; while (k < A.length - 2 && A[k + 1] < w) k++; const f = Math.min(1, (w - A[k]) / (A[k + 1] - A[k] || 1)); return [lerp(L[k][0], L[k + 1][0], f), lerp(L[k][1], L[k + 1][1], f), w]; }));
  }
  const base = g.n, put = (p, uv, ao = 1) => g.v(p, slot, ao, [uv[0], 9 + uv[1], 0.24], clothSw(0.5)(p, p.y));
  for (let i = 0; i < K; i++) for (let j = 0; j < J; j++) {
    const th = (j / J) * TAU; let r = 0, y = 0; for (const [d, w] of [[-1, 0.25], [0, 0.5], [1, 0.25]]) { const q = cols[(j + d + J) % J][i]; r += q[0] * w; y += q[1] * w; }   // smoothed round
    const f = sm(0.35, 1, i / K), n = Q.tiny ? 0 : 0.6 * Math.sin(th * 7 + seed + 1.2 * Math.sin(th * 2 + seed)) + 0.4 * Math.sin(th * 12 - seed * 2); r += n * 0.022 * f; if (i === K - 1) y = bot + (bot > 0.05 ? 0.03 * Math.sin(th * 3 + seed) : 0);
    put(V(c.x + Math.sin(th) * r, y, Math.min(front, c.z + Math.cos(th) * r)), [th - Math.PI, cols[j][i][2]], 1 - 0.4 * f * Math.max(0, -n));
  }
  const a0 = put(V(c.x, top, c.z), [0, 0]); for (let j = 0; j < J; j++) g.t(a0, base + j, base + ((j + 1) % J));
  for (let i = 0; i < K - 1; i++) for (let j = 0; j < J; j++) { const a = base + i * J + j, b = base + i * J + ((j + 1) % J), d = a + J, e = b + J; g.t(a, d, b); g.t(b, d, e); }
}
