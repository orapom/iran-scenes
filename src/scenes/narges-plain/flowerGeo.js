// Geometry of one Narcissus tazetta flower ('shahla', the single form that makes up ~95% of the Jereh field), at its
// true size in metres, built as real surfaces: six tepals (three outer, a little broader, three inner set just in
// front) that spread flat from the mouth of a green-white perianth tube, each narrow at its claw, broadest past the
// middle, with a small point at the tip, the edges curled forward, the tip a touch reflexed and the blade twisted; a
// short golden cup with a crinkled rim; three anthers at its mouth; the tube and the green ovary behind. Also the bud
// (a cream-green spindle) and the fading flower (tepals limp, crumpled and shrunken). The flower faces +z.
// Attributes: aPart (0 tepal, 1 cup outside, 2 cup inside and floor, 3 tube, 4 ovary, 5 anther, 6 bud),
// aUV (tepal: across -1..1, along 0..1; cup/tube: round 0..1, along 0..1).
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute } from 'three';
import { rng } from '../../tex.js';

export class Builder {
  constructor() { this.p = []; this.part = []; this.uv = []; this.idx = []; this.extra = {}; }
  v(x, y, z, part, u, w, ex) {
    this.p.push(x, y, z); this.part.push(part); this.uv.push(u, w);
    if (ex) for (const k in ex) { (this.extra[k] ||= []).push(...ex[k]); }
    return this.p.length / 3 - 1;
  }
  grid(NU, NV, fn, part, ex) { // fn(i, j) -> [x, y, z, u, v]; quads between rows
    const b = this.p.length / 3;
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const q = fn(i, j); this.v(q[0], q[1], q[2], part, q[3], q[4], ex); }
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
      const a = b + j * (NU + 1) + i, c = a + NU + 1; this.idx.push(a, c, a + 1, a + 1, c, c + 1);
    }
  }
  geometry() {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.p, 3));
    g.setAttribute('aPart', new Float32BufferAttribute(this.part, 1));
    g.setAttribute('aUV', new Float32BufferAttribute(this.uv, 2));
    for (const k in this.extra) g.setAttribute(k, new Float32BufferAttribute(this.extra[k], this.extra[k].length / (this.p.length / 3)));
    g.setIndex(new Uint32BufferAttribute(this.idx, 1));
    g.computeVertexNormals();
    return g;
  }
}

// tepal outline: half-width (fraction of the full half-width) along the blade, v 0 (claw) .. 1 (tip)
// (k004, k074: the tepals are broad and rounded, overlapping at their bases, with a tiny point at the tip)
function tepalShape(v) {
  if (v < 0.45) return 0.55 + 0.45 * Math.sin((v / 0.45) * Math.PI / 2);
  const t = (v - 0.45) / 0.55; return Math.pow(Math.max(0, 1 - Math.pow(t, 2.4)), 0.55);
}

// lod 0: full detail (for the clumps nearest the camera); 1: fewer rows; fade 0..1: how far the flower has gone over
export function flowerGeometry(seed, lod = 0, fade = 0) {
  const r = rng(seed), B = new Builder();
  const NV = lod ? 2 : 6, NU = lod ? 2 : 6;
  const cm = 0.01;
  const shrink = 1 - 0.22 * fade;
  for (let k = 0; k < 6; k++) {
    const outer = k % 2 === 0;
    const th = k * Math.PI / 3 + (r() - 0.5) * 0.12 + 0.3;
    const L = (outer ? 1.32 : 1.24) * cm * (0.94 + r() * 0.12) * shrink, W = (outer ? 1.38 : 1.22) * cm * (0.92 + r() * 0.14) * (1 - 0.3 * fade);
    const r0 = 0.24 * cm, z0 = outer ? 0 : 0.06 * cm;
    const twist = (r() - 0.5) * 0.4 + (outer ? 0.1 : -0.08);             // the blade's twist, radians over its length
    const curl = (0.08 + r() * 0.12) * (1 + fade);                          // edges curled forward
    const reflex = (0.05 + r() * 0.1) + fade * 0.9;                        // tip bent back (much more when fading)
    const crumple = fade * 0.25;
    // (k026, k004: each tepal is folded a little along its midrib and its blade waves, so the two halves catch the
    // light differently; outer and inner tepals sit at slightly different angles)
    const fold = (0.06 + r() * 0.08) * (outer ? 1 : 1.3), wave = (r() - 0.5) * 0.12, wph = r() * 6;
    const cup = outer ? 0.0 : 0.05;                                         // inner ones cup forward a little more
    const ct = Math.cos(th), st = Math.sin(th);
    B.grid(NU, NV, (i, j) => {
      const u = i / NU * 2 - 1, v = j / NV;
      const hw = W * 0.5 * tepalShape(v) * u;
      const rho = r0 + L * v;
      // forward (z) at the claw where the tepals rise from the tube, then flat, the tip reflexed back
      let z = z0 + 0.12 * cm * Math.pow(1 - v, 2) - reflex * cm * v * v + curl * cm * u * u * tepalShape(v);
      z += crumple * cm * Math.sin(v * 9 + u * 3 + k) * v;
      z += fold * cm * Math.abs(u) * tepalShape(v) * Math.min(1, v * 3) + cup * cm * v + wave * cm * Math.sin(u * 2.2 + wph) * v * v;
      // twist about the blade's own axis
      const a = twist * v, lat = hw * Math.cos(a) - (z - z0) * 0.0 + 0, dz = hw * Math.sin(a);
      const x = rho * ct - lat * st, y = rho * st + lat * ct;
      return [x, y, z + dz, u, v];
    }, 0);
  }
  // the cup (corona): a shallow bowl, flaring a little, its rim crinkled
  const NS = lod ? 9 : 18, NR = lod ? 1 : 3;
  // (k074: the cup is about 0.4 of the flower across, shallow, its rim wavy and uneven)
  const rc0 = 0.3 * cm, rc1 = 0.62 * cm * (0.92 + r() * 0.16), dep = 0.42 * cm * (0.9 + r() * 0.2) * (1 - 0.3 * fade);
  const wob = [r() * 6, r() * 6, r() * 6, r() * 6];
  const cupAt = (i, j, inner) => {
    const ph = i / NS * Math.PI * 2, t = j / NR;
    const lobes = 0.07 * Math.sin(ph * 6 + wob[3]) + 0.05 * Math.sin(ph * 13 + wob[0]) + 0.03 * Math.sin(ph * 23 + wob[1]);
    const rim = 1 + (t > 0.6 ? lobes * (t - 0.6) / 0.4 : 0);
    const rad = (rc0 + (rc1 - rc0) * Math.pow(t, 0.75) + 0.025 * cm * Math.sin(ph * 3 + wob[2])) * rim * (inner ? 0.93 : 1);
    const z = 0.05 * cm + dep * t + (t > 0.75 ? 0.07 * cm * (Math.sin(ph * 6 + wob[3] + 1.3) * 0.6 + Math.sin(ph * 13 + wob[0]) * 0.4) * (t - 0.75) / 0.25 : 0);
    return [Math.cos(ph) * rad, Math.sin(ph) * rad, z, i / NS, t];
  };
  B.grid(NS, NR, (i, j) => cupAt(i, j, false), 1);
  if (!lod) {
    B.grid(NS, NR, (i, j) => cupAt(NS - i, j, true), 2);
    // the cup's floor
    const c = B.v(0, 0, 0.07 * cm, 2, 0.5, 0);
    const ring = []; for (let i = 0; i < NS; i++) { const ph = i / NS * Math.PI * 2; ring.push(B.v(Math.cos(ph) * rc0 * 0.95, Math.sin(ph) * rc0 * 0.95, 0.06 * cm, 2, i / NS, 0.05)); }
    for (let i = 0; i < NS; i++) B.idx.push(c, ring[i], ring[(i + 1) % NS]);
    // three anthers in the mouth (the other three sit hidden in the tube), and the style's tip
    for (let k = 0; k < 3; k++) {
      const ph = k * Math.PI * 2 / 3 + r(), rr = 0.1 * cm, z = 0.2 * cm, s = 0.055 * cm, l = 0.14 * cm;
      const cx = Math.cos(ph) * rr, cy = Math.sin(ph) * rr;
      const a = B.v(cx, cy, z - l, 5, 0, 0), b = B.v(cx + s, cy, z, 5, 1, 0.5), c2 = B.v(cx, cy + s, z, 5, 0, 0.5), d = B.v(cx - s, cy, z, 5, 1, 0.5), e = B.v(cx, cy - s, z, 5, 0, 0.5), f = B.v(cx, cy, z + l, 5, 0, 1);
      B.idx.push(a, b, c2, a, c2, d, a, d, e, a, e, b, f, c2, b, f, d, c2, f, e, d, f, b, e);
    }
  }
  // the perianth tube behind, swelling into the green ovary at its foot
  const TS = lod ? 4 : 7, TR = lod ? 2 : 4, tl = 1.55 * cm;
  B.grid(TS, TR, (i, j) => {
    const ph = i / TS * Math.PI * 2, t = j / TR;
    const z = 0.02 * cm - tl * t, rad = (0.16 - 0.04 * t) * cm + (t > 0.78 ? 0.09 * cm * Math.sin((t - 0.78) / 0.22 * Math.PI) : 0);
    return [Math.cos(ph) * rad, Math.sin(ph) * rad, z, i / TS, t];
  }, 3);
  return B.geometry();
}

// the bud: a cream-green spindle, the tepals still folded (six seams), nodding on its pedicel; faces +z
export function budGeometry(seed, lod = 0) {
  const r = rng(seed), B = new Builder(), cm = 0.01;
  const NS = lod ? 5 : 8, NR = lod ? 4 : 8, L = (1.5 + r() * 0.6) * cm, R = (0.36 + r() * 0.1) * cm, tl = 1.3 * cm;
  B.grid(NS, NR, (i, j) => {
    const ph = i / NS * Math.PI * 2, t = j / NR;
    const z = -tl + (L + tl) * t;
    // thin tube, then the swelling bud, then its point
    const bud = t < 0.4 ? 0.14 * cm / R : Math.sin(Math.min(1, (t - 0.4) / 0.6) * Math.PI * 0.92 + 0.1) * (1 - 0.12 * Math.cos(ph * 6));
    const rad = Math.max(0.12 * cm, R * bud);
    return [Math.cos(ph) * rad, Math.sin(ph) * rad, z, i / NS, t];
  }, 6);
  return B.geometry();
}

// a flower seen from 12-30 m: a flat six-pointed star (white) and a raised hexagon of cup, 19 vertices
export function starGeometry(seed) {
  const r = rng(seed), B = new Builder(), cm = 0.01;
  const c = B.v(0, 0, 0, 0, 0, 0), ring = [];
  for (let k = 0; k < 12; k++) {
    const th = k * Math.PI / 6 + 0.3, tip = k % 2 === 0, rr = (tip ? 1.5 : 1.12) * cm * (0.93 + r() * 0.14);
    ring.push(B.v(Math.cos(th) * rr, Math.sin(th) * rr, tip ? -0.06 * cm : 0.02 * cm, 0, tip ? 0 : 1, tip ? 1 : 0.5));
  }
  for (let k = 0; k < 12; k++) B.idx.push(c, ring[k], ring[(k + 1) % 12]);
  const cc = B.v(0, 0, 0.16 * cm, 2, 0.5, 0), cr = [];
  for (let k = 0; k < 6; k++) { const th = k * Math.PI / 3; cr.push(B.v(Math.cos(th) * 0.42 * cm, Math.sin(th) * 0.42 * cm, 0.14 * cm, 1, k / 6, 1)); }
  for (let k = 0; k < 6; k++) B.idx.push(cc, cr[k], cr[(k + 1) % 6]);
  // the back, so the star is not see-through from behind: a cone to the tube
  const back = B.v(0, 0, -1.1 * cm, 3, 0.5, 1);
  for (let k = 0; k < 12; k += 2) B.idx.push(back, ring[(k + 2) % 12], ring[k]);
  return B.geometry();
}
