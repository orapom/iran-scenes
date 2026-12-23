// One bird's mesh from its species (species.js), in two poses that share every vertex:
//   position / normal    in flight: wings spread flat, legs tucked or trailing, neck as it is carried in the air, tail fanned
//   aRest / aRestN       at rest: wings folded on the flanks, standing on its legs, neck up, tail closed, body pitched
// The vertex shader (material.js) beats and folds the wings, swings the legs and bends the neck between and on top of these.
// Per vertex also: color (top) and aCol2 (underside of wings and tail: the shader picks by the face seen), aPart
// (x: wing side ±1, y: leg side × 0..1 from hip to foot, z: neck weight 0..1 (1 on the head), w: 1 on the head) and
// aWing (two numbers across and along the feathers, and what it is: 1 wing (s, v), 2 body feathers, 3 eye, 4 bill and legs, 5 tail).
// Origin: the point between the feet at rest (the ground); +z forward, +y up. Sizes are real, in metres.
import { BufferGeometry, Float32BufferAttribute, Color, SRGBColorSpace } from 'three';
import { skinRings, trunkTop, trunkLow, trunkWide } from './skin.js';

const TAU = Math.PI * 2;
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export function birdGeometry(sp, paint, lod = 'near') {
  const near = lod !== 'far', close = lod === 'close';   // close: within a few steps; near: the same shape with fewer rings; far
  const { body: Bd, neck: Nk, head: Hd, bill: Bl, tail: Tl, legs: Lg, wing: Wg } = sp;
  const { len, w, h } = Bd;

  // ---- frames: body frame → flight (lifted) and rest (pitched about the hip, then lifted)
  const Nb = [0, h * 0.5, len * 0.36];            // neck base
  const S = [w * 0.6, h * 0.42, len * 0.14];      // right shoulder
  const T = [0, h * 0.14, -len * 0.47];           // tail base
  const Hb = [w * 0.42, -h * 0.5, -len * 0.04];   // right hip
  const pa = Lg.pitch || 0, cpa = Math.cos(pa), spa = Math.sin(pa);
  const pitch = (p) => { const y = p[1] - Hb[1], z = p[2] - Hb[2]; return [p[0], Hb[1] + y * cpa + z * spa, Hb[2] - y * spa + z * cpa]; };
  // leg reach: the foot under the hip (a little forward), knees (ankles) bent by `crouch`
  const reach = (Lg.tibia + Lg.tarsus) * Lg.crouch;
  const footDz = Lg.tibia * 0.12, drop = Math.sqrt(Math.max(1e-6, reach * reach - footDz * footDz));
  const hb = drop - Hb[1];                        // body centre height at rest
  const F = (p) => [p[0], p[1] + hb, p[2]];
  const R = (p) => { const q = pitch(p); return [q[0], q[1] + hb, q[2]]; };
  // Rest positions are stored unpitched (except the legs): the shader pitches the body by `rest`, so wings folded in flight
  // (bounding flight) lie along the flying body and at rest along the raised one.
  const hy = Hb[1] + hb, hz = Hb[2];
  const unpitch = (p) => { const y = p[1] - hy, z = p[2] - hz; return [p[0], hy + y * cpa - z * spa, hz + y * spa + z * cpa]; };

  // ---- the vertex store
  const PF = [], PR = [], C1 = [], C2 = [], PT = [], WG = [], idx = [];
  const col = new Color();
  const toLin = (c) => { if (typeof c === 'string') col.set(c); else col.setRGB(c[0], c[1], c[2], SRGBColorSpace); return [col.r, col.g, col.b]; };
  let nv = 0, seam = null;
  function vert(pf, pr, part, q, partU, pt = [0, 0, 0, 0], wg = [0, 0, 0], bodyP = pf) {
    q.n = hash(nv); q.p = bodyP;
    const a = toLin(paint(part, q)), b = partU ? toLin(paint(partU, q)) : a;
    if (pt[1] === 0) pr = unpitch(pr);
    PF.push(pf[0], pf[1], pf[2]); PR.push(pr[0], pr[1], pr[2]); C1.push(...a); C2.push(...b); PT.push(...pt); WG.push(...wg);
    return nv++;
  }
  const quad = (a, b, c, d) => idx.push(a, b, c, b, d, c);   // a b / c d, counter-clockwise seen from the front

  // ---- the trunk, neck and head: one skin (skin.js), its own outline in each pose
  const tAt = (z) => z / len + 0.5;
  const bodyX = (z, y) => { const t = tAt(z); if (t < 0) return Math.max(Tl.wb, w * 0.26) * 0.9; const a = trunkTop(t) * h, b = trunkLow(t) * h, k = (y - (a + b) / 2) / ((a - b) / 2); return w * trunkWide(t) * Math.sqrt(Math.max(0.03, 1 - k * k)); };
  const bodyTop = (z) => { const t = tAt(z); return t < 0 ? h * (0.24 + t * 0.3) : trunkTop(t) * h; };
  const NbR = R(Nb);
  const [rx, ry, rz] = Hd.r;
  const sf = skinRings(sp, F, F(Nb), Nk.fly, close ? 4 : near ? 2 : 1, 0.84), sr = skinRings(sp, R, NbR, Nk.rest, close ? 4 : near ? 2 : 1);
  const headF = sf.head, headR = sr.head;
  {
    const keep = near ? sf.rings.map((_, i) => i) : sf.rings.map((_, i) => i).filter((i, _k, a) => i % 2 === 0 || i === a.length - 1);
    const M = close ? 40 : near ? 14 : 6, rings = [], cell = len * 0.085;
    const point = (r, cs, sn) => [r.W * cs, (r.D[0] + r.V[0]) / 2 + (r.D[0] - r.V[0]) / 2 * sn, (r.D[1] + r.V[1]) / 2 + (r.D[1] - r.V[1]) / 2 * sn];
    let along = 0, last = null;
    const q = (r, P, cs, sn) => (r.part === 'body' ? { t: r.t, up: sn, lat: cs } : r.part === 'neck' ? { u: r.u, up: sn, fwd: cs }
      : { x: P[0] / rx, y: (P[1] - headF[1]) / ry, z: (P[2] - headF[2]) / rz });
    for (const i of keep) {
      const f = sf.rings[i], r = sr.rings[i], c = point(r, 0, 0), ring = [];
      if (last) along += Math.hypot(c[1] - last[1], c[2] - last[2]) / cell / (1 - 0.45 * r.w); last = c;
      for (let j = 0; j <= M; j++) {   // (a seam under the belly, so that the feather rows run round without a jump)
        const th = -Math.PI / 2 + (j / M) * TAU, cs = Math.cos(th), sn = Math.sin(th), pf = point(f, cs, sn), pr = point(r, cs, sn);
        const Q = q(f, pf, cs, sn);
        ring.push(vert(pf, pr, f.part, Q, null, [0, 0, f.w, f.part === 'head' ? 1 : 0], [along, (j / M) * 16, f.part === 'head' ? 2.3 : 2], [pf[0], pf[1] - hb, pf[2]]));
      }
      rings.push(ring);
    }
    for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < M; j++) quad(rings[i][j], rings[i][j + 1], rings[i + 1][j], rings[i + 1][j + 1]);
    for (const [e, k] of [[0, 0], [rings.length - 1, keep[keep.length - 1]]]) {
      const f = sf.rings[k], r = sr.rings[k], pf = point(f, 0, 0), pr = point(r, 0, 0);
      const a = vert(pf, pr, f.part, q(f, pf, 0, 0), null, [0, 0, f.w, f.part === 'head' ? 1 : 0], [0, 0, 2]);
      for (let j = 0; j < M; j++) e ? idx.push(a, rings[e][j], rings[e][j + 1]) : idx.push(a, rings[e][j + 1], rings[e][j]);
    }
    seam = near ? { rings, M } : null;
  }
  // eyes
  if (near) for (const side of [1, -1]) {
    const e = Hd.eye; let d = [side * e[0], e[1], e[2]]; const l = Math.hypot(...d); d = d.map((x) => x / l);
    let n = [d[0] / rx, d[1] / ry, d[2] / rz]; const nl2 = Math.hypot(...n); n = n.map((x) => x / nl2);
    const r = Hd.eyeR, c0 = [d[0] * rx - n[0] * r * 0.6, d[1] * ry - n[1] * r * 0.6, d[2] * rz - n[2] * r * 0.6];
    const ref = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const u1 = [n[1] * ref[2] - n[2] * ref[1], n[2] * ref[0] - n[0] * ref[2], n[0] * ref[1] - n[1] * ref[0]]; const ul = Math.hypot(...u1); for (let k = 0; k < 3; k++) u1[k] /= ul;
    const u2 = [n[1] * u1[2] - n[2] * u1[1], n[2] * u1[0] - n[0] * u1[2], n[0] * u1[1] - n[1] * u1[0]];
    const nl = 5, M = 8, rings = [];
    const tip = (C) => [C[0] + c0[0] + n[0] * r, C[1] + c0[1] + n[1] * r, C[2] + c0[2] + n[2] * r];
    const pole = vert(tip(headF), tip(headR), 'eye', { c: 0 }, null, [0, 0, 1, 1], [0, 0, 3]);
    for (let i = 1; i <= nl; i++) {
      const ph = (i / nl) * Math.PI * 0.62, ring = [];
      for (let j = 0; j < M; j++) {
        const th = (j / M) * TAU, a = Math.sin(ph) * Math.cos(th), b = Math.sin(ph) * Math.sin(th), c = Math.cos(ph);
        const o = [c0[0] + (n[0] * c + u1[0] * a + u2[0] * b) * r, c0[1] + (n[1] * c + u1[1] * a + u2[1] * b) * r, c0[2] + (n[2] * c + u1[2] * a + u2[2] * b) * r];
        ring.push(vert([headF[0] + o[0], headF[1] + o[1], headF[2] + o[2]], [headR[0] + o[0], headR[1] + o[1], headR[2] + o[2]], 'eye', { c: ph / (Math.PI * 0.62) }, null, [0, 0, 1, 1], [0, 0, 3]));
      }
      rings.push(ring);
    }
    for (let j = 0; j < M; j++) idx.push(pole, rings[0][j], rings[0][(j + 1) % M]);
    for (let i = 0; i < nl - 1; i++) for (let j = 0; j < M; j++) { const j2 = (j + 1) % M; quad(rings[i][j2], rings[i][j], rings[i + 1][j2], rings[i + 1][j]); }
  }
  // crest (larks) and ears (bats): small pyramids on the head
  const spike = (base, apex, r, part) => {
    const M = near ? 4 : 3, ring = [];
    for (let j = 0; j < M; j++) {
      const th = (j / M) * TAU, o = [Math.cos(th) * r, Math.sin(th) * r * 0.5, Math.sin(th) * r * 0.5];
      ring.push(vert([headF[0] + base[0] + o[0], headF[1] + base[1] + o[1], headF[2] + base[2] + o[2]], [headR[0] + base[0] + o[0], headR[1] + base[1] + o[1], headR[2] + base[2] + o[2]], part, {}, null, [0, 0, 1, 1]));
    }
    const a = vert([headF[0] + apex[0], headF[1] + apex[1], headF[2] + apex[2]], [headR[0] + apex[0], headR[1] + apex[1], headR[2] + apex[2]], part, {}, null, [0, 0, 1, 1]);
    for (let j = 0; j < M; j++) idx.push(a, ring[(j + 1) % M], ring[j]);
  };
  if (Hd.crest) {   // a tuft of narrow feathers along the crown, the middle ones longest
    const n = near ? Hd.crestN || 4 : 1, lean = Hd.crestLean ?? 0.8;
    for (let i = 0; i < n; i++) { const k = n > 1 ? i / (n - 1) : 0.5, z = rz * (0.25 - 0.75 * k), y = ry * 0.96 * Math.sqrt(Math.max(0.1, 1 - (z / rz) ** 2)), L = Hd.crest * (0.6 + 0.4 * Math.sin(Math.PI * (0.2 + 0.7 * k)));
      spike([0, y, z], [((i % 2) - 0.5) * rx * 0.12, y + L * 0.62, z - L * lean * (0.4 + 0.9 * k)], Hd.crest * 0.34, 'crest'); }
  }
  if (Hd.ears) for (const s of [1, -1]) spike([s * rx * 0.5, ry * 0.55, -rz * 0.1], [s * rx * 0.9, ry * 0.55 + Hd.ears, -rz * 0.25], Hd.ears * 0.35, 'ear');

  // ---- the bill: a tapered loft along a bent line from the front of the head
  {
    const nb = close ? 10 : near ? 7 : 2, M = close ? 10 : near ? 6 : 3;
    const shape = Bl.shape;
    const bendAt = (t) => {
      switch (shape) {
        case 'hook': return ss(0.62, 1.0, t) * 1.5;
        case 'gull': return ss(0.8, 1.0, t) * 0.55;
        case 'decurved': return t * 0.55;
        case 'song': return t * t * 0.26;
        case 'crow': return ss(0.35, 1, t) * 0.34;
        case 'flamingo': return ss(0.38, 0.55, t) * 1.0;
        default: return 0;
      }
    };
    const size = (t) => {
      switch (shape) {
        case 'duck': return [Bl.w * (0.85 + 0.2 * t) * Math.sqrt(Math.max(0, 1 - Math.pow(t, 6))), Bl.h * (1 - 0.55 * t)];
        case 'hook': return [Bl.w * (1 - 0.75 * t), Bl.h * (1 - 0.6 * t) * (t > 0.85 ? (1 - (t - 0.85) / 0.15 * 0.7) : 1)];
        case 'flamingo': return [Bl.w * (1 - 0.65 * t), Bl.h * (t < 0.45 ? 1 - 0.3 * t : 0.86 - (t - 0.45) * 1.3)];
        case 'song': return [Bl.w * Math.pow(1 - t, 0.75), Bl.h * Math.pow(1 - t, 0.62)];
        case 'crow': return [Bl.w * (1 - t * 0.85), Bl.h * Math.pow(1 - t * t, 0.7) * (1 - 0.15 * t)];
        case 'snout': return [Bl.w * (1 - 0.5 * t), Bl.h * (1 - 0.5 * t)];
        default: return [Bl.w * Math.pow(1 - t, 0.8), Bl.h * Math.pow(1 - t, 0.8)];
      }
    };
    const line = (headC, pitch0) => {   // centre points and directions along the bill
      const pts = []; let y = headC[1] + ry * 0.08 - Math.sin(pitch0) * rz * 0.6, z = headC[2] + rz * 0.62 * Math.cos(pitch0);
      const L = Bl.len + rz * 0.25;
      for (let i = 0; i <= nb; i++) {
        const t = i / nb, a = pitch0 + bendAt(t);
        pts.push([y, z, a]);
        const a2 = pitch0 + bendAt(Math.min(1, t + 1 / nb)), step = L / nb, am = (a + a2) / 2;
        y -= Math.sin(am) * step; z += Math.cos(am) * step;
      }
      return pts;
    };
    const lf = line(headF, Bl.pitchFly ?? Bl.pitch), lr = line(headR, Bl.pitch), rings = [];
    for (let i = 0; i < nb; i++) {
      const t = i / nb, [bw, bh] = size(t), ring = [];
      for (let j = 0; j < M; j++) {
        const th = (j / M) * TAU + Math.PI / M, cs = Math.cos(th), sn = Math.sin(th);
        const o = (L) => { const a = L[2]; const yy = sn * bh, xx = cs * bw; return [xx, L[0] + yy * Math.cos(a), L[1] + yy * Math.sin(a)]; };
        ring.push(vert(o(lf[i]), o(lr[i]), 'bill', { t, up: sn }, null, [0, 0, 1, 1], [t, sn, 4]));
      }
      rings.push(ring);
    }
    const tip = vert([0, lf[nb][0], lf[nb][1]], [0, lr[nb][0], lr[nb][1]], 'bill', { t: 1, up: 0 }, null, [0, 0, 1, 1], [1, 0, 4]);
    for (let i = 0; i < nb - 1; i++) for (let j = 0; j < M; j++) { const j2 = (j + 1) % M; quad(rings[i][j], rings[i][j2], rings[i + 1][j], rings[i + 1][j2]); }
    for (let j = 0; j < M; j++) idx.push(tip, rings[nb - 1][j], rings[nb - 1][(j + 1) % M]);
  }

  // ---- the tail: a fan of feathers, spread in flight, closed at rest
  {
    const nt = close ? 10 : near ? 5 : 1, nc = close ? 12 : near ? 8 : 2, L = Tl.len, fk = Tl.fork || 0;
    const lenAt = (c) => {
      const a = Math.abs(c);
      switch (Tl.shape) {
        case 'round': return L * (1 - 0.2 * c * c);
        case 'wedge': return L * (1 - 0.4 * a);
        case 'notch': return L * (0.92 + fk * a);
        case 'fork': return L * (1 - fk + fk * Math.pow(a, 1.4));
        case 'streamers': return L * (0.5 + 0.5 * Math.pow(a, 2) + fk * Math.pow(a, 10));
        case 'membrane': return L * (1 - 0.35 * c * c);
        default: return L * (1 - 0.04 * c * c);
      }
    };
    const ra = Tl.restAngle || 0, cra = Math.cos(ra), sra = Math.sin(ra), wtR = Math.max(Tl.wb * 1.15, Tl.wt * 0.56);
    const grid = [];
    for (let i = 0; i <= nt; i++) {
      const u = i / nt, row = [];
      for (let j = 0; j <= nc; j++) {
        const c = (j / nc) * 2 - 1, l = lenAt(c) * u;
        const narrow = Tl.shape === 'streamers' ? (1 - 0.55 * Math.pow(Math.abs(c), 6) * u) : 1;
        const pfB = [c * (Tl.wb + (Tl.wt - Tl.wb) * u) * narrow, T[1] - l * 0.06, T[2] - l];
        const xr = c * (Tl.wb + (wtR - Tl.wb) * u) * narrow, prB = [xr, T[1] + l * sra - l * 0.02 - Math.abs(xr) * 0.35 * u, T[2] - l * cra];
        row.push(vert(F(pfB), R(prB), 'tailU', { u, c }, 'tailL', [0, 0, 0, 0], [c * 0.5 + 0.5, u, 5], pfB));
      }
      grid.push(row);
    }
    // seen from above the face is the top: a (i, j), b (i, j+1) across, c (i+1, j) back
    for (let i = 0; i < nt; i++) for (let j = 0; j < nc; j++) { const a = grid[i][j], b = grid[i][j + 1], c = grid[i + 1][j], d = grid[i + 1][j + 1]; idx.push(a, b, c, b, d, c); }
  }

  // ---- the wings: a spread strip per side (with separate fingers on slotted wings), folded onto the flanks at rest
  const Lw = Wg.span / 2 - S[0], c0 = Wg.chord, wr = Wg.wrist, cw = c0 * Wg.hand, sw = Math.tan(Wg.sweep || 0);
  const tip = (Wg.tip === 'slotted' && !near) ? 'round' : Wg.tip;
  const fs = 0.42, sb = wr + fs * (1 - wr);       // slotted: where the fingers start
  const zLead = (s) => {
    if (s <= wr) return c0 * 0.25 * (1 - 0.3 * s / wr);
    const sh = (s - wr) / (1 - wr), lw = c0 * 0.175;
    let z = lw - (s - wr) * Lw * sw * (tip === 'scythe' ? (0.4 + 1.0 * sh) : 1);
    if (tip === 'round' || tip === 'membrane') z -= (cw - chordAt(s)) * 0.45;
    if (tip === 'pointed') z -= (cw - chordAt(s)) * 0.12;
    return z;
  };
  function chordAt(s) {
    if (s <= wr) return c0 * (1 - (1 - Wg.hand) * s / wr) * (tip === 'membrane' ? 1 + 0.3 * (1 - s / wr) : 1);
    const sh = (s - wr) / (1 - wr);
    switch (tip) {
      case 'pointed': return cw * Math.pow(Math.max(0, 1 - Math.pow(sh, 1.4)), 0.75) + 0.0;
      case 'scythe': return cw * Math.pow(Math.max(0, 1 - sh), 0.85);
      case 'round': { const k = Math.max(0, (sh - 0.38) / 0.62); return cw * Math.sqrt(Math.max(0, 1 - k * k)) * (1 - 0.1 * sh); }
      case 'membrane': { const k = Math.max(0, (sh - 0.5) / 0.5); return cw * Math.sqrt(Math.max(0, 1 - k * k)); }
      case 'slotted': return cw;
      default: return cw;
    }
  }
  const scallop = (s, v) => (tip === 'membrane' && v > 0.75 ? 1 - 0.3 * Math.abs(Math.sin(Math.PI * s * 3.2)) * (v - 0.75) * 4 : 1);
  const camber = (s, v, c) => Math.sin(v * Math.PI) * 0.03 * c * (1 - 0.6 * s);
  const foldLen = Wg.foldLen;
  // Folded, the feathers point backward: along the arm the inner ones lie on top and the outer ones below, each showing its
  // length (v) front to back; the hand is folded in under them, and only its edge and the wing's tip stand out behind.
  const zF = Math.min(S[2] + c0 * 0.16, len * 0.36), armL = foldLen * (Wg.armFold ?? 0.74), wingH = Math.min(h * 1.28, c0 * 0.75 + h * 0.3) * (Wg.foldH ?? 1);
  function foldPoint(a, v) {   // a 0 the back .. 1 the lower edge
    const front = 0.16 * Math.pow(a - 0.42, 2) * 4, z = zF - (front * 0.5 + v * (1 - front * 0.5) * (1 - 0.14 * a)) * armL;
    const low = wingH * (0.62 + 0.5 * Math.sin(Math.PI * Math.min(1, 0.22 + v * 0.62))) * (1 - 0.42 * v * v);
    return [bodyTop(z) * 0.985 - h * 0.03 - a * low, z];
  }
  const tipZ = zF - foldLen, tipY = Math.max(bodyTop(tipZ), T[1] - h * 0.1 + (tipZ - T[2] < 0 ? (T[2] - tipZ) * Math.sin(Tl.restAngle || 0) : 0)) + h * 0.05;
  function folded(side, s, v) {
    let y, z, lift;
    if (s <= wr) { [y, z] = foldPoint(s / wr, v); lift = 0.05 + 0.1 * Math.sin(Math.PI * Math.min(1, v * 0.9 + 0.08)) * (0.6 + 0.4 * Math.sin(Math.PI * s / wr)); }
    else { const b = Math.pow((s - wr) / (1 - wr), 0.8), [y0, z0] = foldPoint(1, v); y = y0 + (tipY - y0) * b - (1 - v) * h * 0.1 * Math.sin(Math.PI * b); z = z0 + (tipZ - z0) * b; lift = 0.05 + 0.03 * v; }
    return [side * (bodyX(z, y) + w * lift), y, z];
  }
  for (const side of [1, -1]) {
    const flip = side < 0;
    const tri = (a, b, c) => (flip ? idx.push(a, c, b) : idx.push(a, b, c));
    const qd = (a, b, c, d) => { tri(a, c, b); tri(b, c, d); };   // a (s, v), b (s, v+), c (s+, v), d (s+, v+): top face up
    const na = near ? 5 : 2, nh = near ? 9 : 3, nv2 = close ? 14 : near ? 7 : 2;
    const sEnd = tip === 'slotted' ? sb : 1;
    const stations = [];
    for (let i = 0; i <= na; i++) stations.push((i / na) * wr);
    for (let i = 1; i <= nh; i++) { const k = i / nh; stations.push(wr + (sEnd - wr) * (tip === 'slotted' ? k : 1 - Math.pow(1 - k, 1.6))); }
    const grid = [];
    for (const s of stations) {
      const row = [], c = chordAt(s), zl = zLead(s);
      for (let j = 0; j <= nv2; j++) {
        const v = j / nv2, vv = v * scallop(s, v);
        const pB = [side * (S[0] + s * Lw), S[1] + camber(s, v, c), S[2] + zl - vv * c];
        const q = { s, v, hand: s > wr, finger: false };
        row.push(vert(F(pB), R(folded(side, s, v)), 'wingU', q, 'wingL', [side, 0, 0, 0], [s, v, 1], pB));
      }
      grid.push(row);
    }
    for (let i = 0; i < grid.length - 1; i++) for (let j = 0; j < nv2; j++) qd(grid[i][j], grid[i][j + 1], grid[i + 1][j], grid[i + 1][j + 1]);
    if (tip === 'slotted') {
      const n = Wg.fingers || 5, cb = chordAt(sb), zl = zLead(sb), base = S[0] + sb * Lw;
      for (let k = 0; k < n; k++) {
        const va = k / n, vb = (k + 0.82) / n, vm = (va + vb) / 2;
        const lk = (1 - sb) * Lw * (0.72 + 0.4 * Math.sin(Math.PI * (k + 0.6) / (n + 0.2))) * (1 + (Wg.fl || 0.25) - 0.25);
        const th = -0.04 + (k / Math.max(1, n - 1)) * 0.42, dx = Math.cos(th), dz = -Math.sin(th);
        const px = Math.sin(th), pz = Math.cos(th), hw0 = (vb - va) * cb / 2;
        const rows = 4, fr = [];
        for (let r = 0; r <= rows; r++) {
          const f = r / rows, l = lk * f, hw = hw0 * (r === rows ? 0.35 : 1 - 0.3 * f);
          const cx = base + dx * l, cz = S[2] + zl - vm * cb + dz * l, cy = S[1] + lk * 0.1 * f * f;
          const pair = [];
          for (const e of [1, -1]) {   // leading side then trailing side
            const pB = [side * (cx + px * hw * e), cy, cz + pz * hw * e];
            const s = Math.min(1, (cx - S[0]) / Lw), v = vm - e * (vb - va) / 2;
            pair.push(vert(F(pB), R(folded(side, s, v)), 'wingU', { s, v, hand: true, finger: true }, 'wingL', [side, 0, 0, 0], [s, v, 1], pB));
          }
          fr.push(pair);
        }
        for (let r = 0; r < rows; r++) qd(fr[r][0], fr[r][1], fr[r + 1][0], fr[r + 1][1]);
      }
    }
  }

  // ---- the legs: thigh feathers, bare tarsus and toes; at rest standing, in flight tucked or trailing
  const hipR = [Hb[0], Hb[1] + hb, Hb[2]];
  {
    const l1 = Lg.tibia, l2 = Lg.tarsus, M = near ? 6 : 3, feat = Lg.feathered ?? 0.5;
    for (const side of [1, -1]) {
      const H = [side * Hb[0], hipR[1], hipR[2]];
      const Fp = [side * Hb[0] * 1.05, 0.004, Hb[2] + footDz];
      const dy = Fp[1] - H[1], dz = Fp[2] - H[2], D = Math.min(l1 + l2 - 1e-4, Math.hypot(dy, dz));
      const a = (l1 * l1 - l2 * l2 + D * D) / (2 * D), hh = Math.sqrt(Math.max(0, l1 * l1 - a * a));
      const ux = dy / D, uz = dz / D; let px = -uz, pz = ux; if (pz > 0) { px = -px; pz = -pz; }   // bend backward
      const J = [H[0], H[1] + ux * a + px * hh, H[2] + uz * a + pz * hh];
      const HF = F([side * Hb[0], Hb[1], Hb[2]]);
      const trail = Lg.fly === 'trail';
      const JF = trail ? [HF[0], HF[1] - l1 * 0.12, HF[2] - l1 * 0.95] : [HF[0], HF[1] - l1 * 0.18, HF[2] - l1 * 0.32];
      const FF = trail ? [JF[0], JF[1] + l2 * 0.03, JF[2] - l2] : [JF[0], JF[1] + l2 * 0.08, JF[2] - l2 * 0.35];
      const chain = (k) => { const P = k < 0.5 ? [H, J] : [J, Fp], Q = k < 0.5 ? [HF, JF] : [JF, FF], f = k < 0.5 ? k * 2 : (k - 0.5) * 2;
        const lerp = (A, B) => [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, A[2] + (B[2] - A[2]) * f];
        return [lerp(Q[0], Q[1]), lerp(P[0], P[1])]; };
      const ks = near ? [0, 0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88, 1] : [0, 0.5, 1];
      const rings = [];
      for (const k of ks) {
        const [pf, pr] = chain(k), fe = k < feat;
        const fk = k / Math.max(0.01, feat), r = fe ? Math.max(Lg.r * (2.4 - 1.2 * fk), Math.min(w * 0.42, l1 * 0.42) * (1 - 0.85 * fk) * (near ? 1 : 0.8)) : Lg.r * (k < 0.52 ? 1.15 : 1);
        const q = { t: k, toe: false };
        const ring = [];
        for (let j = 0; j < M; j++) {
          const th = (j / M) * TAU, ox = Math.cos(th) * r, oz = Math.sin(th) * r;
          const pt = [0, side * Math.max(0.001, k), 0, 0];
          ring.push(fe ? vert([pf[0] + ox, pf[1], pf[2] + oz], [pr[0] + ox, pr[1], pr[2] + oz], 'body', { t: 0.4, up: -0.9, lat: 0 }, null, pt)
            : vert([pf[0] + ox, pf[1], pf[2] + oz], [pr[0] + ox, pr[1], pr[2] + oz], 'leg', q, null, pt, [k * 14, j, 4]));
        }
        rings.push(ring);
      }
      for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < M; j++) { const j2 = (j + 1) % M; quad(rings[i][j], rings[i][j2], rings[i + 1][j], rings[i + 1][j2]); }
      // toes: three forward, one back
      if (near || Lg.tarsus > 0.15) {
        const toes = [[-0.5, 1], [0, 1.1], [0.5, 1], [Math.PI, 0.55]];
        for (const [ang, lf] of toes) {
          const tl = (Lg.toe || l2 * 0.6) * lf, a2 = ang * side, tr = Lg.r * 0.55;
          const dirR = [Math.sin(a2), 0, Math.cos(a2)], dirF = trail ? [Math.sin(a2) * 0.3, 0, -1] : [Math.sin(a2) * 0.3, 0.3, -0.2];
          const segs = near ? 3 : 1, tring = [];
          for (let i = 0; i <= segs; i++) {
            const f = i / segs, rr = tr * (1 - 0.6 * f) + 1e-5;
            const cr = [Fp[0] + dirR[0] * tl * f, Fp[1] + 0.002 * (1 - f), Fp[2] + dirR[2] * tl * f];
            const cf = [FF[0] + dirF[0] * tl * f * 0.6, FF[1] + dirF[1] * tl * f * 0.6, FF[2] + dirF[2] * tl * f * 0.6];
            const ring = [];
            for (let j = 0; j < 3; j++) {
              const th = (j / 3) * TAU, ox = Math.cos(th) * rr * Math.cos(a2), oz = -Math.cos(th) * rr * Math.sin(a2), oy = Math.sin(th) * rr;
              ring.push(vert([cf[0] + ox, cf[1] + oy, cf[2] + oz], [cr[0] + ox, cr[1] + oy, cr[2] + oz], 'leg', { t: 1, toe: true }, null, [0, side, 0, 0], [f * 5, j, 4]));
            }
            tring.push(ring);
          }
          for (let i = 0; i < segs; i++) for (let j = 0; j < 3; j++) { const j2 = (j + 1) % 3; quad(tring[i][j], tring[i][j2], tring[i + 1][j], tring[i + 1][j2]); quad(tring[i][j2], tring[i][j], tring[i + 1][j2], tring[i + 1][j]); }
        }
      }
    }
  }

  // ---- assemble; normals for each pose
  const g = new BufferGeometry();
  g.setIndex(idx);
  g.setAttribute('position', new Float32BufferAttribute(PR, 3)); g.computeVertexNormals();
  const join = (N) => { if (seam) for (const r of seam.rings) { const a = r[0] * 3, b = r[seam.M] * 3, v = [0, 1, 2].map((k) => N[a + k] + N[b + k]), l = Math.hypot(...v) || 1; for (let k = 0; k < 3; k++) N[a + k] = N[b + k] = v[k] / l; } };
  join(g.getAttribute('normal').array); const nR = g.getAttribute('normal').array.slice();
  g.setAttribute('position', new Float32BufferAttribute(PF, 3)); g.computeVertexNormals(); join(g.getAttribute('normal').array);
  g.setAttribute('aRest', new Float32BufferAttribute(PR, 3));
  g.setAttribute('aRestN', new Float32BufferAttribute(nR, 3));
  g.setAttribute('color', new Float32BufferAttribute(C1, 3));
  g.setAttribute('aCol2', new Float32BufferAttribute(C2, 3));
  g.setAttribute('aPart', new Float32BufferAttribute(PT, 4));
  g.setAttribute('aWing', new Float32BufferAttribute(WG, 3));
  g.computeBoundingSphere(); g.boundingSphere.radius = Math.max(g.boundingSphere.radius, Wg.span * 0.6);
  let top = 0; for (let i = 1; i < PR.length; i += 3) top = Math.max(top, PR[i]);   // (unpitched: a rough height)
  g.userData = {
    hb, top, tris: idx.length / 3, pitch: pa,
    shoulder: F(S), wristX: S[0] + wr * Lw, hip: hipR, neck: NbR, headR, headF,
  };
  return g;
}
