// The geometry builder behind the people: a few primitives that make smooth closed surfaces.
//   loft:  rings of cross-sections strung along a path (limbs, torso, garments), with rounded caps
//   tube:  rings along a smooth curve through joints (a leg through hip, knee and ankle)
//   drape: cloth falling from above around a set of body points (chador, skirts, cloaks, scarves)
// Every vertex carries, besides its position: aSlot = (colour slot, baked occlusion), aFeat = a point in the head's
// own frame (for the face drawn in the shader), aSwing = how it moves when walking (side, kind, pivot, pivot2).
import { Vector3, BufferGeometry, Float32BufferAttribute, CatmullRomCurve3 } from 'three';

// colour slots; the shader picks each vertex's colour from the person's own set
export const SLOT = { SKIN: 0, HAIR: 1, TOP: 2, BOTTOM: 3, SHOE: 4, ACC: 5, ACC2: 6, SOLE: 7, PATTERN: 8, PHONE: 9, SCREEN: 10, HEAD: 11, SOCK: 4.3, LEATHER: 6.6, WOOD: 6.8, BRONZE: 7.3 };   // (SOCK: the shoes' colour, but knitted; the last three: arms and staffs, one colour for all)
// walking: aSwing.y kinds
// (WORK: a hand at work: how far it goes, kind, 1 up and down or 0 to and fro, rad/s)
// (HEAD: 10 + how much the point goes with the head when it turns, 0..1; the library itself leaves heads still)
export const SW = { NONE: 0, THIGH: 1, SHIN: 2, ARM: 3, FORE: 4, CLOTH: 5, FOOT: 7, WORK: 8, HEAD: 10 };

const ZF = [0, 0, 0], ZS = [0, 0, 0, 0], TAU = Math.PI * 2;
export const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;
export const bump = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));

export class Geo {
  constructor() { this.P = []; this.A = []; this.F = []; this.S = []; this.I = []; this.W = []; this.N = new Map(); this.L = []; this.n = 0; }
  v(p, slot = 0, ao = 1, feat = ZF, sw = ZS) {
    this.P.push(p.x, p.y, p.z); this.A.push(slot, ao); this.F.push(feat[0], feat[1], feat[2]); this.S.push(sw[0], sw[1], sw[2], sw[3]);
    if (p.nrm) { this.N.set(this.n, p.nrm); p.nrm.w = p.nw ?? 1; }   // a normal known better than the triangles tell it (nw: by how much)
    return this.n++;
  }
  t(a, b, c) { this.I.push(a, b, c); }
  mark(name) { this.L.push([this.n, name]); }   // what the points from here on belong to (tools/check-layers.mjs)
  weld(a, b) { this.W.push(a, b); }   // two points at one place, shaded as one
  floor(y, from = 0) { for (let i = from * 3 + 1; i < this.P.length; i += 3) if (this.P[i] < y) this.P[i] = y + 0.02 * Math.max(-0.05, this.P[i] - y); }   // what would go into the ground is pressed flat on it
  mirror() {   // left and right changed over (the side of a swinging limb too)
    for (let i = 0; i < this.P.length; i += 3) this.P[i] = -this.P[i];
    for (const n of this.N.values()) n.x = -n.x;
    for (let i = 0; i < this.S.length; i += 4) this.S[i] = -this.S[i];
    for (let i = 0; i < this.I.length; i += 3) { const a = this.I[i]; this.I[i] = this.I[i + 1]; this.I[i + 1] = a; }
  }
  build() {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.P, 3));
    g.setAttribute('aSlot', new Float32BufferAttribute(this.A, 2));
    g.setAttribute('aFeat', new Float32BufferAttribute(this.F, 3));
    g.setAttribute('aSwing', new Float32BufferAttribute(this.S, 4));
    g.setIndex(this.I); g.computeVertexNormals();
    const N = g.attributes.normal.array; for (let i = 0; i < this.W.length; i += 2) { const a = this.W[i] * 3, b = this.W[i + 1] * 3, x = N[a] + N[b], y = N[a + 1] + N[b + 1], z = N[a + 2] + N[b + 2], l = Math.hypot(x, y, z) || 1; N[a] = N[b] = x / l; N[a + 1] = N[b + 1] = y / l; N[a + 2] = N[b + 2] = z / l; }
    for (const [i, n] of this.N) { if (n.w < 1) { n.x = lerp(N[i * 3], n.x, n.w); n.y = lerp(N[i * 3 + 1], n.y, n.w); n.z = lerp(N[i * 3 + 2], n.z, n.w); } N[i * 3] = n.x; N[i * 3 + 1] = n.y; N[i * 3 + 2] = n.z; }
    g.computeBoundingSphere(); g.computeBoundingBox();
    return g;
  }
}

// a superellipse cross-section: half-width w across, f to the front, b to the back (θ = 0 is the front)
export const ell = (w, f, b = f, n = 2) => (th) => {
  const s = Math.abs(Math.sin(th)), c = Math.cos(th), d = c > 0 ? f : b;
  return 1 / Math.pow(Math.pow(s / w, n) + Math.pow(Math.abs(c) / d, n), 1 / n);
};

// rings: [{ c: centre, t: direction along the loft, v: the "front" direction, r(θ): radius, k?: scale, s?: any tag }]
// o: { slot, ao, feat, sw: (info, P) => value or constants; deform(P, info) => P; capStart, capEnd: lengths of
// rounded caps }. Faces point outward.
export function loft(g, rings, N, o = {}) {
  let R = rings;
  const t0 = R.length > 1 ? R[1].c.clone().sub(R[0].c).normalize() : R[0].t.clone().normalize();
  const tn = R.length > 1 ? R[R.length - 1].c.clone().sub(R[R.length - 2].c).normalize() : R[0].t.clone().normalize();
  if (o.capStart) R = [...capRings(R[0], t0, -o.capStart, o.capN || 3).reverse(), ...R];
  if (o.capEnd) R = [...R, ...capRings(R[R.length - 1], tn, o.capEnd, o.capN || 3)];
  const base = g.n, K = R.length;
  const attr = (f, info, P, d) => (f === undefined ? d : typeof f === 'function' ? f(info, P) : f);
  const u = new Vector3(), v = new Vector3(), t = new Vector3();
  for (let k = 0; k < K; k++) {
    const r = R[k];
    t.copy(r.t).normalize(); u.crossVectors(t, r.v).normalize(); v.crossVectors(u, t);
    for (let j = 0; j < N; j++) {
      const th = (j / N) * TAU, s = Math.sin(th), c = Math.cos(th), rad = r.r(th) * (r.k ?? 1);
      let P = r.c.clone().addScaledVector(u, s * rad).addScaledVector(v, c * rad);
      const info = { k, K, j, th, ring: r, u, v, t, rad };
      if (o.deform) P = o.deform(P, info);
      g.v(P, attr(o.slot, info, P, 0), attr(o.ao, info, P, 1), attr(o.feat, info, P, ZF), attr(o.sw, info, P, ZS));
    }
  }
  for (let k = 0; k < K - 1; k++) for (let j = 0; j < N; j++) {
    const a = base + k * N + j, b = base + k * N + ((j + 1) % N), c = base + (k + 1) * N + j, d = base + (k + 1) * N + ((j + 1) % N);
    g.t(a, b, c); g.t(b, d, c);
  }
  if (o.capStart || o.closeStart) {   // the pole of the first cap
    const r = R[0], info = { k: -1, K, j: 0, th: 0, ring: r, u, v, t: t0, rad: 0 };
    let P = r.c.clone().addScaledVector(t0, -(o.capStart ? 0.15 * o.capStart : 0)); if (o.deform) P = o.deform(P, info);
    const p = g.v(P, attr(o.slot, info, P, 0), attr(o.ao, info, P, 1), attr(o.feat, info, P, ZF), attr(o.sw, info, P, ZS));
    for (let j = 0; j < N; j++) g.t(p, base + ((j + 1) % N), base + j);
  }
  if (o.capEnd || o.closeEnd) {
    const r = R[K - 1], info = { k: K, K, j: 0, th: 0, ring: r, u, v, t: tn, rad: 0 };
    let P = r.c.clone().addScaledVector(tn, o.capEnd ? 0.15 * o.capEnd : 0); if (o.deform) P = o.deform(P, info);
    const p = g.v(P, attr(o.slot, info, P, 0), attr(o.ao, info, P, 1), attr(o.feat, info, P, ZF), attr(o.sw, info, P, ZS));
    const e = base + (K - 1) * N;
    for (let j = 0; j < N; j++) g.t(p, e + j, e + ((j + 1) % N));
  }
  return R;
}
// rounded end rings beyond a ring, going `len` along dir (negative: backwards)
function capRings(r, dir, len, n) {
  const out = [];
  for (let i = 1; i <= n; i++) {
    const a = (i / (n + 0.6)) * Math.PI / 2;
    out.push({ ...r, c: r.c.clone().addScaledVector(dir, len * Math.sin(a)), k: (r.k ?? 1) * Math.cos(a), cap: true });
  }
  return out;
}

// a straight line, an arc that starts k before the corner B, a straight line
function fillet(A, B, C, k) {
  const u = A.clone().sub(B), w = C.clone().sub(B), la = u.length(), lc = w.length(); u.divideScalar(la); w.divideScalar(lc);
  const f = Math.acos(Math.max(-1, Math.min(1, u.dot(w)))) / 2, r = k * Math.tan(f), turn = Math.PI - 2 * f, arc = r * turn, P = B.clone().addScaledVector(u, k), O = B.clone().addScaledVector(u.clone().add(w).normalize(), k / Math.cos(f)), e = P.clone().sub(O).normalize(), t = u.clone().negate(), L1 = la - k, L = L1 + arc + lc - k;
  return {
    mid: L1 + arc / 2, getLength: () => L,
    getPointAt: (a) => { const s = a * L; if (s <= L1) return A.clone().addScaledVector(t, s); if (s >= L1 + arc) return B.clone().addScaledVector(w, k + s - L1 - arc); const q = (s - L1) / r; return O.clone().addScaledVector(e, r * Math.cos(q)).addScaledVector(t, r * Math.sin(q)); },
    getTangentAt: (a) => { const s = a * L; if (s <= L1) return t.clone(); if (s >= L1 + arc) return w.clone(); const q = (s - L1) / r; return t.clone().multiplyScalar(Math.cos(q)).addScaledVector(e, -Math.sin(q)); },
  };
}
// rings along a smooth curve through the given points; prof(s, θ) gives the radius at arc length s
export function tube(points, prof, front, samples) {
  let L0 = 0, curve = null, mid = 0;
  if (points.length === 3) {   // a joint closed far: its corner is an arc, or the rings would run through each other
    const [A, B0, C] = points, u = A.clone().sub(B0), w = C.clone().sub(B0), la = u.length(), lc = w.length(), cs = u.dot(w) / (la * lc);
    if (cs > -0.6) {
      const bi = u.clone().divideScalar(la).add(w.clone().divideScalar(lc)).normalize(), f = Math.acos(Math.min(0.999, cs)) / 2, k = 0.055 * sm(-0.6, -0.2, cs) + 0.004, B = B0.clone().addScaledVector(bi, -0.75 * (k / Math.cos(f) - k * Math.tan(f)));   // (the joint's tip stays where it was)
      curve = fillet(A, B, C, k); L0 = la + lc; mid = curve.mid; if (samples >= 10) samples = Math.round(samples * (1 + sm(-0.35, 0.3, cs)));
    }
  }
  curve ??= new CatmullRomCurve3(points, false, 'centripetal');
  const L = curve.getLength(), v = front.clone(), out = [];
  let warp = null; if (mid && samples >= 5) {   // rings closer together round the joint
     const T = [0], D = 80; for (let i = 1; i <= D; i++) T.push(T[i - 1] + 1 + 5 * bump((i / D) * L, mid, 0.06)); warp = []; for (let i = 0, q = 0; i <= samples; i++) { const w = (i / samples) * T[D]; while (q < D - 1 && T[q + 1] < w) q++; warp.push(Math.min(1, (q + (w - T[q]) / (T[q + 1] - T[q])) / D)); } }
  for (let i = 0; i <= samples; i++) {
    const a = warp ? warp[i] : i / samples, c = curve.getPointAt(a), t = curve.getTangentAt(a);
    v.addScaledVector(t, -v.dot(t));
    if (v.lengthSq() < 1e-6) v.set(0, 1, 0).addScaledVector(t, -t.y); v.normalize();
    const s = a * (L0 || L);   // (a rounded joint does not shift the measures along the limb)
    out.push({ c, t: t.clone(), v: v.clone(), s, r: (th) => prof(s, th) });
  }
  out.L = L0 || L; out.prof = prof;
  // on the inner side of a bend no wider than the bend itself
  for (let i = 1; i < samples; i++) {
    const a = out[i - 1], b = out[i + 1], r = out[i], K = b.t.clone().sub(a.t).multiplyScalar(1 / Math.max(1e-5, b.s - a.s)); if (K.length() < 4) continue;
    const u = new Vector3().crossVectors(r.t, r.v), ku = K.dot(u), kv = K.dot(r.v), f = r.r; r.r = (th) => { const q = ku * Math.sin(th) + kv * Math.cos(th), x = f(th); return q > 0.5 ? Math.min(x, 0.92 / q) : x; };
  }
  return out;
}

// Cloth that falls from above around body points: for each height (from the top down) and each direction around a
// vertical axis, the cloth stands out as far as the body does there (`loose` 0) or as anything above it (`loose` 1,
// as a chador hangs), plus `margin(y)`. Then pleats, a window for the face and room for the hands that hold it.
//   pts: Vector3[]; o: { cx, cz, ys: heights top→bottom, N, margin(y), loose(y), pleat: { depth(y), seed },
//        face: { H, ax, ay, az (head axes), w, top, bot }, hands: [Vector3], slot(θ, y, P), sw(P, y), openTop: r,
//        shape(θ, y, r) => r, after(P, θ, y) => P }
export function drape(g, pts, o) {
  const N = o.N, ys = o.ys, K = ys.length, cx = o.cx, cz = o.cz;
  const dx = new Float32Array(N), dz = new Float32Array(N);
  for (let j = 0; j < N; j++) { const th = (j / N) * TAU; dx[j] = Math.sin(th); dz[j] = Math.cos(th); }
  const P = pts.slice().sort((a, b) => b.y - a.y);
  const mono = new Float32Array(N).fill(o.minR ?? 0.015), rad = [], band = o.band ?? 0.05;
  let i = 0, lo = 0;
  for (let k = 0; k < K; k++) {
    const y = ys[k];
    while (i < P.length && P[i].y >= y) { const p = P[i++]; for (let j = 0; j < N; j++) { const h = (p.x - cx) * dx[j] + (p.z - cz) * dz[j]; if (h > mono[j]) mono[j] = h; } }
    // the body's own extent in a band around this height
    const loc = new Float32Array(N).fill(-1);
    while (lo < P.length && P[lo].y > y + band) lo++;
    for (let q = lo; q < P.length && P[q].y >= y - band; q++) if (P[q].y <= y + 0.012) { const p = P[q]; for (let j = 0; j < N; j++) { const h = (p.x - cx) * dx[j] + (p.z - cz) * dz[j]; if (h > loc[j]) loc[j] = h; } }
    const L = o.loose(y), row = new Float32Array(N);
    for (let j = 0; j < N; j++) row[j] = (loc[j] < 0 ? mono[j] : lerp(loc[j], mono[j], L)) + o.margin(y);
    rad.push(row);
  }
  // smooth around and down
  for (let pass = 0; pass < (o.smooth ?? 2); pass++) for (const row of rad) {
    const c = row.slice(); for (let j = 0; j < N; j++) row[j] = (c[(j + N - 1) % N] + 2 * c[j] + c[(j + 1) % N]) / 4;
  }
  for (let pass = 0; pass < (o.smoothY ?? 1); pass++) { const c = rad.map((r) => r.slice()); for (let k = 1; k < K - 1; k++) for (let j = 0; j < N; j++) rad[k][j] = (c[k - 1][j] + 2 * c[k][j] + c[k + 1][j]) / 4; }

  const base = g.n, tmp = new Vector3(), loc = new Vector3();
  const f = o.face;
  for (let k = 0; k < K; k++) for (let j = 0; j < N; j++) {
    const y = ys[k], th = (j / N) * TAU;
    let r = rad[k][j], ao = 1;
    if (o.shape) r = o.shape(th, y, r);
    if (o.pleat) {
      const d = o.pleat.depth(y), s = o.pleat.seed || 0;
      const n = 0.55 * Math.sin(th * 9 + s + 0.6 * Math.sin(th * 3 + s * 2) + y * 1.1) + 0.3 * Math.sin(th * 17 + s * 3 - y * 2.3) + 0.15 * Math.sin(th * 5 - s + y * 4);
      r *= 1 + d * n; ao = 1 - Math.min(0.45, 3.5 * d * Math.max(0, -n));
    }
    let p = new Vector3(cx + dx[j] * r, y, cz + dz[j] * r);
    if (f) {   // the face shows through: cloth inside an oval in front of it tucks back behind the face
      loc.copy(p).sub(f.H); const lx = loc.dot(f.ax), ly = loc.dot(f.ay), lz = loc.dot(f.az);
      if (lz > 0) {
        const ym = (f.top + f.bot) / 2, hy = (f.top - f.bot) / 2;
        const e = (lx / f.w) ** 2 + ((ly - ym) / hy) ** 2;
        const m = 1 - sm(0.62, 1.0, e);
        if (m > 0) {
          const nz = lerp(lz, Math.min(lz, f.back ?? 0.0), m);
          p.copy(f.H).addScaledVector(f.ax, lx * (1 - 0.25 * m)).addScaledVector(f.ay, ly).addScaledVector(f.az, nz);
          ao *= 1 - 0.35 * m;
        }
      }
    }
    if (o.hands) for (const h of o.hands) {   // a hand holding the cloth stays outside it
      const d = Math.hypot(p.x - h.x, (p.y - h.y) * 0.8, p.z - h.z);
      if (d < 0.12) {
        const rh = Math.hypot(h.x - cx, h.z - cz) - 0.018, rp = Math.hypot(p.x - cx, p.z - cz);
        const w = 1 - sm(0.035, 0.12, d);
        if (rp > rh) { const nr = lerp(rp, rh, w); p.x = cx + ((p.x - cx) / rp) * nr; p.z = cz + ((p.z - cz) / rp) * nr; ao *= 1 - 0.3 * w; }
      }
    }
    if (o.after) p = o.after(p, th, y, k);
    tmp.copy(p); if (p.ao) ao *= p.ao;
    g.v(tmp, o.slot ? o.slot(th, y, p) : 0, ao, o.feat ? o.feat(p) : ZF, o.sw ? o.sw(p, y) : ZS);
  }
  for (let k = 0; k < K - 1; k++) for (let j = 0; j < N; j++) {
    const a = base + k * N + j, b = base + k * N + ((j + 1) % N), c = base + (k + 1) * N + j, d = base + (k + 1) * N + ((j + 1) % N);
    g.t(a, c, b); g.t(b, c, d);
  }
  if (!o.openTop) {
    const r0 = rad[0].reduce((a, b) => a + b, 0) / N, p = g.v(o.topAt ? o.topAt.clone() : new Vector3(cx, ys[0] + (o.topRise ?? r0 * 0.55), cz), o.slot ? o.slot(0, ys[0], new Vector3(cx, ys[0], cz)) : 0, 1, ZF, ZS);
    for (let j = 0; j < N; j++) g.t(p, base + j, base + ((j + 1) % N));
  }
  // the hem: turned in a little and closed underneath
  const e = base + (K - 1) * N, yb = ys[K - 1], inner = g.n;
  for (let j = 0; j < N; j++) {
    const th = (j / N) * TAU, x = g.P[(e + j) * 3], z = g.P[(e + j) * 3 + 2];
    const p = new Vector3(cx + (x - cx) * 0.96, g.P[(e + j) * 3 + 1] + 0.008, cz + (z - cz) * 0.96);   // along the hem, however it runs
    g.v(p, o.slot ? o.slot(th, yb, p) : 0, 0.6, ZF, o.sw ? o.sw(p, yb) : ZS);
  }
  for (let j = 0; j < N; j++) { const a = e + j, b = e + ((j + 1) % N), c = inner + j, d = inner + ((j + 1) % N); g.t(a, c, b); g.t(b, c, d); }
  const pc = g.v(new Vector3(cx, yb + 0.03, cz), o.slot ? o.slot(0, yb, new Vector3(cx, yb, cz)) : 0, 0.4, ZF, ZS);
  for (let j = 0; j < N; j++) g.t(pc, inner + ((j + 1) % N), inner + j);
  return rad;
}
