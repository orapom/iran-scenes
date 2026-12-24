// The temple's masonry toolkit: a triangle buffer with a colour and a normal per vertex, a dressed and worn block, a
// face of coursed ashlar, plain boxes, and the stone's tones, streaks and patina. Every temple part lays its stone with
// these (into a buffer of its own when built alone, or a shared one when the temple is assembled).
import { Mesh, BufferGeometry, Float32BufferAttribute, Vector3, MeshStandardMaterial } from 'three';
import { COURSES, SH, TER, vn } from './plan.js';

// a frame: O origin, U along, V up the face, N out of it
export const frame = (O, U, V, N) => ({ O: new Vector3(...O), U: new Vector3(...U), V: new Vector3(...V), N: new Vector3(...N) });
export const at = (F, u, v, n) => new Vector3().copy(F.O).addScaledVector(F.U, u).addScaledVector(F.V, v).addScaledVector(F.N, n);
export const dirOf = (F, a, b, c) => new Vector3().addScaledVector(F.U, a).addScaledVector(F.V, b).addScaledVector(F.N, c);
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const GREY = [0.66, 0.65, 0.62];

// the stone's tones (b009, f104, f272): cream, pale grey, warm ochre, a few fresh white and grey weathered; new stone
// (the complete state) an even warm cream (the freshly broken faces in f272, b088)
export function tone(r, fresh = false) {
  const q = r(); let c;
  if (fresh) { c = q < 0.6 ? [0.95, 0.91, 0.83] : q < 0.9 ? [0.93, 0.9, 0.84] : [0.95, 0.88, 0.76]; const b = 0.95 + r() * 0.07; return [c[0] * b, c[1] * b, c[2] * b]; }
  if (q < 0.42) c = [0.93, 0.9, 0.83]; else if (q < 0.72) c = [0.88, 0.87, 0.84]; else if (q < 0.79) c = [0.95, 0.84, 0.66]; else if (q < 0.87) c = [0.95, 0.82, 0.75];   // (ochre and pink ones here and there: b088)
  else if (q < 0.91) c = [0.97, 0.95, 0.9]; else if (q < 0.95) c = [0.76, 0.75, 0.72]; else c = [0.66, 0.64, 0.6];
  // (pass 5: wider spread, b081; and a third less saturated: in b009 and f203 the weathered faces a cool cream-grey,
  // not sand)
  const b = 0.86 + r() * 0.2, l = (c[0] + c[1] + c[2]) / 3; c = mix(c, [l * 1.01, l, l * 0.97], 0.33);
  return [c[0] * b, c[1] * b, c[2] * b];
}

export function makeBuf() {
  const pos = [], col = [], nrm = [];
  const A = new Vector3(), Bv = new Vector3(), Cv = new Vector3();
  function tri(a, b, c, ca, cb, cc, nExp, na, nb, nc) {
    A.subVectors(b, a); Bv.subVectors(c, a); Cv.crossVectors(A, Bv);
    if (Cv.dot(nExp) < 0) { let t = b; b = c; c = t; const s = cb; cb = cc; cc = s; t = nb; nb = nc; nc = t; Cv.negate(); }
    Cv.normalize();
    for (const [p, q, n] of [[a, ca, na], [b, cb, nb], [c, cc, nc]]) { pos.push(p.x, p.y, p.z); col.push(q[0], q[1], q[2]); const m = n || Cv; nrm.push(m.x, m.y, m.z); }
  }
  const quad = (a, b, c, d, ca, cb, cc, cd, n, na, nb, nc, nd) => { tri(a, b, c, ca, cb, cc, n, na, nb, nc); tri(a, c, d, ca, cc, cd, n, na, nc, nd); };

  // a dressed block, worn: its face a low pillow (a grid of 3-4 x 3 points bulging by o.rough, with small dents), the
  // arrises rounded back by a chamfer ring shaded smooth into the face, chips at the corners; the back at -d. Colour c,
  // darker at the rim and on its sides; o.shade(p) bakes the shadow or the corridor's dark, o.vgrad(p) streaks
  function block(F, u0, u1, v0, v1, d, pr, c, o = {}) {
    const r = o.rnd, rough = o.rough ?? 0.3, ch = (o.ch ?? 0.022) * (1 + rough * 0.9);
    const cs = [0, 1, 2, 3].map(() => ch * (0.6 + r() * 0.9) + (r() < (o.chip ?? 0.08) ? 0.025 + r() * 0.06 : 0));
    const cd = Math.min(Math.max(...cs) * 0.8 + 0.008 + rough * 0.012, d * 0.5), w = [0, 1, 2, 3].map(() => (r() - 0.5) * 0.006);
    const Lu = u1 - u0, Lv = v1 - v0, nu = Lu > 1.05 ? 4 : 3, nv = 3;
    const Bg = Math.min(0.002 + rough * 0.05 + r() * 0.012 * rough, Math.min(Lu, Lv) * 0.1);
    const sh = (p, k) => { const s = o.shade ? o.shade(p) : 1, t = (o.vgrad ? o.vgrad(p) : 1) * k * s; return s < 1 && s > 0.45 ? [c[0] * t * 1.04, c[1] * t, c[2] * t * 0.94] : [c[0] * t, c[1] * t, c[2] * t]; };
    const fu = [u0 + cs[0], u1 - cs[1], u1 - cs[2], u0 + cs[3]], fv = [v0 + cs[0], v0 + cs[1], v1 - cs[2], v1 - cs[3]];
    const dent = r() < 0.25 * rough * 2 ? [0.25 + r() * 0.5, 0.25 + r() * 0.5, 0.012 + r() * 0.025] : null;   // a worn hollow
    const G = [], GN = [], GC = [];
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const s = i / (nu - 1), t = j / (nv - 1), edge = i === 0 || j === 0 || i === nu - 1 || j === nv - 1;
      const u = (fu[0] * (1 - s) + fu[1] * s) * (1 - t) + (fu[3] * (1 - s) + fu[2] * s) * t;
      const v = (fv[0] * (1 - s) + fv[1] * s) * (1 - t) + (fv[3] * (1 - s) + fv[2] * s) * t;
      const S = 2 * s - 1, Tt = 2 * t - 1, ps = 1 - S * S, pt = 1 - Tt * Tt;
      let n = pr + Bg * ps * pt + (edge ? w[(i > 0) + 2 * (j > 0)] : (r() - 0.5) * Bg * 0.5);
      if (dent && !edge) n -= dent[2] * Math.max(0, 1 - Math.hypot(s - dent[0], t - dent[1]) * 2.2);
      const du = -Bg * 4 * S * pt / Lu, dv = -Bg * 4 * Tt * ps / Lv;
      G.push(at(F, u, v, n)); GN.push(dirOf(F, -du * 1.6, -dv * 1.6, 1).normalize());
      GC.push(1 + (r() - 0.5) * 0.07 - (edge ? 0.04 : 0));
    }
    const gi = (i, j) => j * nu + i;
    const fc = G.map((p, k) => sh(p, GC[k]));
    for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) {
      const a = gi(i, j), b = gi(i + 1, j), e = gi(i + 1, j + 1), f = gi(i, j + 1);
      quad(G[a], G[b], G[e], G[f], fc[a], fc[b], fc[e], fc[f], F.N, GN[a], GN[b], GN[e], GN[f]);
    }
    const Rn = pr - cd, RC = [at(F, u0, v0, Rn), at(F, u1, v0, Rn), at(F, u1, v1, Rn), at(F, u0, v1, Rn)];
    const edges = [
      [[...Array(nu).keys()].map((i) => gi(i, 0)), 0, 1, dirOf(F, 0, -1, 0)],
      [[...Array(nv).keys()].map((j) => gi(nu - 1, j)), 1, 2, dirOf(F, 1, 0, 0)],
      [[...Array(nu).keys()].map((i) => gi(nu - 1 - i, nv - 1)), 2, 3, dirOf(F, 0, 1, 0)],
      [[...Array(nv).keys()].map((j) => gi(0, nv - 1 - j)), 3, 0, dirOf(F, -1, 0, 0)],
    ];
    for (const [ids, ra, rb, sd] of edges) {
      const m = ids.length - 1, rn = sd.clone().addScaledVector(F.N, 0.25).normalize();
      const rp = ids.map((_, k) => new Vector3().lerpVectors(RC[ra], RC[rb], k / m));
      const rc = rp.map((p) => sh(p, 0.58));
      for (let k = 0; k < m; k++) quad(G[ids[k]], G[ids[k + 1]], rp[k + 1], rp[k], fc[ids[k]], fc[ids[k + 1]], rc[k + 1], rc[k], dirOf(F, 0, 0, 1).add(sd), GN[ids[k]], GN[ids[k + 1]], rn, rn);
    }
    if (o.sides !== false) {
      const Bn = pr - d, BC = [at(F, u0, v0, Bn), at(F, u1, v0, Bn), at(F, u1, v1, Bn), at(F, u0, v1, Bn)];
      const rc = RC.map((p) => sh(p, o.ends ? 0.95 : 0.8)), bc = BC.map((p) => sh(p, o.ends ? 0.93 : 0.55));   // (ends: they show at a corner)
      for (const [a, b, sd] of [[0, 1, dirOf(F, 0, -1, 0)], [1, 2, dirOf(F, 1, 0, 0)], [2, 3, dirOf(F, 0, 1, 0)], [3, 0, dirOf(F, -1, 0, 0)]])
        quad(RC[a], RC[b], BC[b], BC[a], rc[a], rc[b], bc[b], bc[a], sd);
    }
  }

  // a plain box: only the faces named (px nx py ny pz nz)
  function box(x0, y0, z0, x1, y1, z1, c, faces = 'pxnxpypznz') {
    const P = (x, y, z) => new Vector3(x, y, z), cc = [c, c, c, c];
    if (faces.includes('px')) quad(P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1), ...cc, P(1, 0, 0));
    if (faces.includes('nx')) quad(P(x0, y0, z0), P(x0, y1, z0), P(x0, y1, z1), P(x0, y0, z1), ...cc, P(-1, 0, 0));
    if (faces.includes('py')) quad(P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1), ...cc, P(0, 1, 0));
    if (faces.includes('ny')) quad(P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1), ...cc, P(0, -1, 0));
    if (faces.includes('pz')) quad(P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1), ...cc, P(0, 0, 1));
    if (faces.includes('nz')) quad(P(x0, y0, z0), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0), ...cc, P(0, 0, -1));
  }

  // a face of coursed ashlar: course by course, the runs of u where the wall stands (top(u) over the course, low(u)
  // under it, hole(u, y0, y1) not true), filled with blocks of random length; ends(k) gives the face's span per course
  // (alternating at the outer corners, so the blocks bond round them). o.fresh: the complete state's new stone (tight
  // joints, soft-dressed faces, no spalls, no blocks out of line). o.courses: another set of courses; o.len: [least, spread] of a block's length
  function layFace(F, o) {
    const r = o.rnd, d = o.depth ?? 0.55, fresh = !!o.fresh, CS = o.courses || COURSES;
    for (let k = 0; k < CS.length; k++) {
      const [y0, h] = CS[k], y1 = y0 + h;
      if ( (o.maxY && y1 > o.maxY + 0.02)) break;
      const [uA, uB] = o.ends(k); let run = null; const runs = [];
      for (let u = uA; u <= uB + 1e-6; u += 0.05) {
        const ok = o.top(u) >= y1 - 0.02 && (o.low ? o.low(u) <= y0 + 0.02 : true) && !(o.hole && o.hole(u, y0, y1));
        if (ok && !run) run = [u, u]; else if (ok) run[1] = u; else if (run) { runs.push(run); run = null; }
      }
      if (run) runs.push(run);
      for (const [a0, b0] of runs) {
        const a = Math.max(uA, a0 - 0.025), b = Math.min(uB, b0 + 0.025);
        if (b - a < 0.12) continue;
        let u = a; let first = true;
        while (u < b - 0.05) {
          // higher up, the blocks rougher, shorter and more worn (f272, b042: the upper courses small rough blocks)
          const hi = fresh || o.even ? 0 : Math.min(1, Math.max(0, (y0 - (o.base ?? 0) - 2.2) / 4.5));
          const rough = fresh ? 0.06 + r() * 0.06 : (o.rough ?? 0.2) + hi * 0.55 + r() * (o.len ? 0.12 + hi * 0.18 : 0.3);
          let L = o.len ? (o.len[0] + r() * o.len[1]) * (1 - hi * 0.12) : r() < 0.22 - hi * 0.1 ? 1.35 + r() * 0.8 : (0.6 + r() * 0.75) * (1 - hi * 0.3);
          if (first) { L *= 0.35 + r() * 0.65; first = false; }
          if (b - u < L + 0.3) L = b - u;
          // joints: mostly tight, wider here and there (1-5 cm), the open joints showing the dark core
          const jl = fresh ? 0.004 + r() * 0.003 : 0.006 + r() * 0.012 + (r() < 0.2 + hi * 0.25 ? r() * 0.025 : 0);
          const jv = fresh ? 0.004 + r() * 0.002 : 0.005 + r() * 0.006 + (r() < 0.15 + hi * 0.2 ? r() * 0.016 : 0);
          let c0 = o.colour(u, y0, k, r), pr = (r() - 0.5) * (fresh ? 0.008 : 0.035);
          // a block whose face has spalled off: set back 5-15 cm, rough and darker (f272, b088)
          const lost = !fresh && o.lost && y0 > (o.base ?? 0) + 1.5 && r() < o.lost * (0.4 + hi);
          if (lost) { pr = -0.05 - r() * 0.1; c0 = mix(c0, [0.66, 0.64, 0.6], 0.2); }
          const bo = { rnd: r, shade: o.shade, chip: fresh ? 0.01 : lost ? 0.8 : (o.chip ?? 0.08) + hi * 0.15, sides: o.sides, ends: o.cornered, rough: lost ? 0.9 : rough, vgrad: o.vgrad, ch: fresh ? 0.012 : (o.ch ?? 0.011) + 0.016 * hi };
          // higher up the blocks sit out of line and some courses are made of two lower rows of small blocks, so the
          // course lines break (f272, f340, b042)
          const va = y0 + jv + r() * 0.03 * hi, vb = y1 - jv - r() * 0.05 * hi; pr += (r() - 0.5) * 0.045 * hi;
          if (!lost && hi > 0.25 && h > 0.36 && L > 0.5 && r() < (0.04 + hi * 0.14) * (o.len ? 0.3 : 1)) {
            const ym = y0 + h * (0.4 + r() * 0.2), L2 = L * (0.3 + r() * 0.4);
            block(F, u + jl, u + L - jl, va, ym - jv * 0.7, d, pr, c0, bo);
            const p2 = pr + (r() - 0.5) * 0.03;
            block(F, u + jl, u + L2 - jl, ym + jv * 0.7, vb, d, p2, o.colour(u, y0, k, r), bo);
            block(F, u + L2 + jl, u + L - jl, ym + jv * 0.7, vb - r() * 0.03, d, p2 + (r() - 0.5) * 0.03, o.colour(u, y0, k, r), bo);
          } else block(F, u + jl, u + L - jl, va, vb, d, pr, c0, bo);
          u += L;
        }
      }
    }
  }

  function mesh(mat) {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3));
    g.setAttribute('normal', new Float32BufferAttribute(nrm, 3));
    g.computeBoundingSphere();
    const m = new Mesh(g, mat || defaultStone()); m.castShadow = m.receiveShadow = true; return m;
  }
  return { tri, quad, block, box, layFace, mesh, get count() { return pos.length / 9; } };
}

// a stand-in stone when a part is built alone (the scene passes its own textured ashlar)
let DEF = null;
export function defaultStone() { return DEF || (DEF = new MeshStandardMaterial({ vertexColors: true, color: 0xf2f0eb, roughness: 0.9 })); }

// streaks and patina (per vertex): dark water streaks running down from the wall tops in bands, the top courses
// greyer, a damp dirty band at the foot (b088, b042, b078, b009). p in the temple's frame
export function streaks(top, base = 0, k = 1) {
  return (p) => {
    const u = p.x * 1.0 + p.z * 1.13, ft = top(Math.abs(p.x) > Math.abs(p.z) ? p.z : p.x) - p.y;
    const band = Math.max(0, vn(u * 1.9, 21) - 0.55) * 2.2 * Math.max(0, vn(u * 0.31, 22) * 1.4 - 0.3);
    const fall = Math.exp(-Math.max(0, ft) / (1.4 + vn(u * 3.1, 23) * 2.2));
    const foot = Math.max(0, 1 - (p.y - base) / 0.9);
    return 1 - (Math.min(0.42, band * fall * 0.55) + foot * 0.1 + Math.max(0, 1 - ft / 1.2) * 0.06) * k;
  };
}

// a block's colour on a face: kind.top(u) the face's top, kind.outer for the outer faces (the dirt band at the walk);
// fresh: new stone, only a faint warm dust at the foot
export function colourFor(kind) {
  return (u, y0, k, rr) => {
    if (kind.fresh) { let c = tone(rr, true); if (y0 < (kind.outer ? TER : 0) + 0.5) c = mix(c, [0.86, 0.8, 0.7], 0.15); return c; }
    let c = tone(rr);
    const fromTop = (kind.top ? kind.top(u) : SH) - y0;
    if (fromTop < 2.0) c = mix(c, GREY, (0.15 + 0.25 * rr()) * (1 - fromTop / 2.4));   // the exposed top courses greyer
    if (kind.outer && y0 < TER + 0.6) c = mix(c, [0.62, 0.56, 0.47], 0.3);   // the dirt band at the walk
    if (!kind.outer && y0 < 0.6) c = mix(c, [0.7, 0.64, 0.54], 0.25);        // and at the court's floor
    if (rr() < 0.04) c = mix(c, [0.42, 0.42, 0.38], 0.5);                     // lichen-dark blocks
    return c;
  };
}

// a part's standalone builder: its own buffer and the stand-in stone, or the assembled temple's shared buffer
export function standalone(fn, plan, seed) {
  return (ctx = {}) => {
    const P = ctx.plan || plan(ctx.era), own = !ctx.buf, B = ctx.buf || makeBuf();
    fn(B, P, ctx.rnd || (() => { let a = seed; return () => { a = (a * 16807) % 2147483647; return (a - 1) / 2147483646; }; })(), ctx);
    return own ? B.mesh(ctx.mat) : null;
  };
}
