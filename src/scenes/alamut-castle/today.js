// Alamut today: the ruin on the crest as the photographs show it (c33, stan_016, stan_017, c27-c30, dk_5-2).
//  - the upper castle's great mass of rubble on the crest's south edge: not a wall with a flat top but a ragged,
//    rounded heap of grey-brown and red stones in gypsum mortar, standing on and between the boulders of the crest,
//    its face bulging and spalled, full of holes and patches, its shoulders sloping down at both ends;
//  - behind and along the crest, the low restored walls of the rooms, storerooms and cisterns of the dig;
//  - scaffolding of thin rusty poles standing a little out from the face, not on a grid: leaning, of uneven height,
//    tied with ledgers and braces, with tilted decks of planks and a ramp along the foot;
//  - the shelters of corrugated sheet on posts over the top and the digs, the little hut with pale panels;
//  - the visitors' path climbing the spur in zigzags with a railing, visitors in bright clothes, shrubs in the joints;
//  - by night a few lamps on posts along the path and at the hut.
import { BufferGeometry, Float32BufferAttribute, LineSegments, LineBasicMaterial, Mesh, MeshBasicMaterial } from 'three';
import { makeKit } from './kit.js';
import { buildWalkway } from './walkway.js';
import { makeFolk } from './folk.js';

export function buildToday(P) {
  const { top, scene, fbm, noise2 } = P;
  const K = makeKit(P, 6101), { R, r } = K;
  const STONE = [0.86, 0.8, 0.76], STONE2 = [0.9, 0.84, 0.78];
  const lines = [], bushes = [];
  // a tube of the scaffold or the railing in 3D (a thin square section along a to b, any direction), rusty
  const tube = (a, b, w = 0.05) => {
    let d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const L = Math.hypot(...d) || 1; d = d.map((v) => v / L);
    const up = Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    let e1 = [d[1] * up[2] - d[2] * up[1], d[2] * up[0] - d[0] * up[2], d[0] * up[1] - d[1] * up[0]]; const l1 = Math.hypot(...e1); e1 = e1.map((v) => v / l1);
    const e2 = [e1[1] * d[2] - e1[2] * d[1], e1[2] * d[0] - e1[0] * d[2], e1[0] * d[1] - e1[1] * d[0]];
    const P = (p, s1, s2) => [p[0] + (e1[0] * s1 + e2[0] * s2) * w, p[1] + (e1[1] * s1 + e2[1] * s2) * w, p[2] + (e1[2] * s1 + e2[2] * s2) * w];
    const col = [0.33, 0.15, 0.07].map((v) => v * (0.85 + 0.3 * Math.abs(Math.sin(a[0] * 7.1 + a[2] * 3.3))));
    for (const [s1, s2, t1, t2] of [[1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1], [-1, -1, 1, -1]]) {
      const n = [e1[0] * (s1 + t1) + e2[0] * (s2 + t2), e1[1] * (s1 + t1) + e2[1] * (s2 + t2), e1[2] * (s1 + t1) + e2[2] * (s2 + t2)];
      K.Pl.quad([P(a, s1, s2), n, [0, 0], col, 0, [5, 5]], [P(a, t1, t2), n, [1, 0], col, 0, [5, 5]], [P(b, t1, t2), n, [1, 1], col, 0, [5, 5]], [P(b, s1, s2), n, [0, 1], col, 0, [5, 5]]);
    }
  };
  const mn = noise2(6111, 64); let deckN = 0;

  // ---------------------------------------------------------------- the great mass of the upper castle
  // its line along the crest's south edge (west to east), bowed outward in the middle
  const X0 = -146, X1 = -60, NS = 120, NT = 30;
  const lineZ = (x) => -656.5 - 2.2 * Math.sin((x - X0) / (X1 - X0) * Math.PI) + 0.6 * Math.sin(x * 0.11);
  // its height over the rock: rising in rounded shoulders from both ends, ragged along the top
  const shoulder = (u) => Math.pow(Math.sin(Math.min(1, u * 1.35) * Math.PI / 2), 0.8) * Math.pow(Math.sin(Math.min(1, (1 - u) * 1.6) * Math.PI / 2), 0.9);
  const C = [];
  for (let i = 0; i <= NS; i++) {
    const u = i / NS, x = X0 + (X1 - X0) * u, z = lineZ(x);
    const zt = lineZ(x + 0.5) - lineZ(x - 0.5); const l = Math.hypot(1, zt), T = [1 / l, zt / l], N = [-T[1], T[0]];
    // (N points out of the face, to the south: z grows toward the camera)
    const Nn = N[1] > 0 ? N : [-N[0], -N[1]];
    // (its foot on a shelf of the rock, never hanging down the cliff like a cloth: where the rock falls away further, the
    // rock itself stands under it, a skirt of the slab's stone)
    const lowR = top.low(x + Nn[0] * 4, z + Nn[1] * 4, 2.5), foot = Math.max(Math.min(lowR, top.y(x, z) - 3), top.y(x, z) - 12) - 1.5;
    const H = (205.5 + 1.5 * Math.sin(u * 9.0) - foot) * shoulder(u) + (fbm(mn, u * 9, 1.3, 3) - 0.5) * 3.5 * shoulder(u);
    C.push({ x, z, T, N: Nn, foot, H: Math.max(1.5, H), u, s: (X1 - X0) * u, gap: foot + 1.5 - lowR });
  }
  // the cross-section: buried foot, a steep bulging face, a rounded shoulder, the crown sloping back into the fill
  const PROF = [[7.4, -0.12], [7.0, 0.1], [6.6, 0.35], [6.2, 0.6], [5.4, 0.82], [3.8, 0.95], [1.6, 1.0], [-2.5, 0.97], [-7, 0.88]];
  const prof = (t) => { const f = t * (PROF.length - 1), i = Math.min(PROF.length - 2, Math.floor(f)), k = f - i; return [PROF[i][0] + (PROF[i + 1][0] - PROF[i][0]) * k, PROF[i][1] + (PROF[i + 1][1] - PROF[i][1]) * k]; };
  const G = [];
  for (let j = 0; j <= NT; j++) for (let i = 0; i <= NS; i++) {
    const c = C[i], t = j / NT, [off0, yr] = prof(t), y0 = c.foot + yr * c.H;
    // lumps and bulges, spalled hollows where the facing has fallen, deeper on the face than on the crown
    const lump = (fbm(mn, c.s * 0.16 + 3, y0 * 0.16, 3) - 0.5) * 1.3 + (Math.abs(fbm(mn, c.s * 0.5, y0 * 0.5 + 9, 2) - 0.5)) * 1.4;
    const spall = Math.max(0, fbm(mn, c.s * 0.09 + 20, y0 * 0.11, 3) - 0.55) * 10 * (t < 0.7 ? 1 : 0.4);
    const off = off0 + lump - spall + 1.6 * Math.sin(c.u * Math.PI);
    // the top: broken into steps and teeth, not a smooth crown
    const yj = (t > 0.55 ? ((fbm(mn, c.s * 0.35 + 40, t * 3, 2) - 0.5) * 3.2 + (Math.floor(fbm(mn, c.s * 0.12 + 70, 2.5, 2) * 4) - 2) * 0.9) * Math.min(1, c.H / 6) : 0);
    G.push({ x: c.x + c.N[0] * off, y: y0 + yj, z: c.z + c.N[1] * off, c, t, spall });
  }
  const at2 = (i, j) => G[j * (NS + 1) + i];
  K.skirt(C.map((c) => ({ x: c.x, z: c.z, N: c.N, y0: c.foot + 1.2, out: 6.6 + 1.6 * Math.sin(c.u * Math.PI), gap: Math.min(c.gap, 7), s: c.s })), false);
  const nrm = (i, j) => {
    const a = at2(Math.min(NS, i + 1), j), b = at2(Math.max(0, i - 1), j), c = at2(i, Math.min(NT, j + 1)), d = at2(i, Math.max(0, j - 1));
    const ex = [a.x - b.x, a.y - b.y, a.z - b.z], ey = [c.x - d.x, c.y - d.y, c.z - d.z];
    let n = [ey[1] * ex[2] - ey[2] * ex[1], ey[2] * ex[0] - ey[0] * ex[2], ey[0] * ex[1] - ey[1] * ex[0]];
    const l = Math.hypot(...n) || 1; n = n.map((v) => v / l);
    const g = at2(i, j); if (n[0] * g.c.N[0] + n[2] * g.c.N[1] + n[1] * 0.3 < 0) n = n.map((v) => -v);
    return n;
  };
  const crownY = (i) => at2(i, Math.round(NT * 0.75)).y;
  const V = (i, j) => {
    const g = at2(i, j), k = 0.9 + 0.16 * fbm(mn, g.c.s * 0.05, g.y * 0.05, 2) - 0.12 * Math.min(1, g.spall);
    const topY = g.c.foot + g.c.H;
    return [[g.x, g.y, g.z], nrm(i, j), [g.c.s + g.t * 3, g.y + (g.t > 0.75 ? g.t * 9 : 0)], STONE.map((v) => v * k), 0, [Math.max(0, topY - g.y), g.y - g.c.foot]];
  };
  for (let j = 0; j < NT; j++) for (let i = 0; i < NS; i++) K.M.quad(V(i, j), V(i + 1, j), V(i + 1, j + 1), V(i, j + 1));
  // the mass's ends: closed by sloping down to the rock (the shoulders go to 1.5 m), nothing more needed
  // holes in its face: dark cavities where stones have fallen out, and a few beam holes in rows
  for (let k = 0; k < 34; k++) {
    const i = 4 + Math.floor(r() * (NS - 8)), j = 3 + Math.floor(r() * (NT * 0.6 - 3)), g = at2(i, j); if (g.c.H < 6) continue;
    const n = nrm(i, j), w = Math.pow(r(), 2) * 1.1 + 0.25, h = w * R(0.45, 0.8);
    K.opening([g.x + n[0] * 0.05, g.y, g.z + n[2] * 0.05], [g.c.T[0], 0, g.c.T[1]], n, w, h, { arch: r() < 0.6, col: r() < 0.4 ? [0.1, 0.08, 0.065] : [0.2, 0.16, 0.13] });
  }
  // a crest-compatible list for the rest (scaffold, roofs, lamps): along the face at its middle height
  const HS = C.map((c, i) => ({ x: c.x, z: c.z, s: c.s, T: c.T, N: c.N, yt: crownY(i), foot: c.foot, i }));
  // shrubs and grass in the joints and on the ledges of the mass
  for (let k = 0; k < 40; k++) { const i = Math.floor(r() * NS), j = Math.floor(R(0.2, 0.95) * NT), g = at2(i, j); if (g.c.H > 4) bushes.push({ x: g.x + g.c.N[0] * 0.3, y: g.y - 0.3, z: g.z + g.c.N[1] * 0.3, h: R(0.8, 2.2) }); }

  // the inner walls of the upper castle behind it, low and broken
  K.wall([[-138, -674], [-100, -676], [-70, -673]], { top: (x, z) => top.y(x, z) + R(3, 5), th: 1.6, brick: 0, par: null, slits: 0, wear: 2.2, jag: 1.5, tone: STONE2, foot: 2, blobs: false });
  K.wall([[-70, -688], [-104, -690], [-136, -688]], { top: (x, z) => top.y(x, z) + 4, th: 1.6, brick: 0, par: null, slits: 0, wear: 2.5, jag: 1.5, tone: STONE2, foot: 2, blobs: false });

  // ---------------------------------------------------------------- the low restored walls of the rooms along the crest
  const room = (x0, x1, z0, z1, h) => {
    K.wall([[x0, z1], [x1, z1], [x1, z0], [x0, z0]], { closed: true, top: (x, z) => top.y(x, z) + h + R(-0.3, 0.3), th: 0.9, batter: 0, brick: 0, par: null, slits: 0, putlog: false, wear: 0.5, tone: STONE2, foot: 1.2, blobs: false });
  };
  for (let x = -196; x < 6; x += R(8, 14)) {
    if (x > -150 && x < -56) continue;
    const w = R(5, 9), z0 = R(-686, -676);
    room(x, x + w, z0, z0 + R(6, 10), R(1.4, 2.8));
    if (r() < 0.6) { const a = x + R(-1, 2), b = x + w + R(-1, 2), c = -659 + R(-1, 1), h = R(1.2, 2.4); if (x > -58) room(a, b, -661.9, c + 2, h * 0.8); else room(a, b, -668, c, h); }   // (east: south of the walkway)
  }
  // the outer wall's lower stumps along the south edge, east and west of the mass: ragged, broken into lengths
  K.wall([[-198, -670], [-192, -658], [-172, -655.5], [-152, -656]], { top: (x, z) => top.y(x, z) + 3.5, th: 1.8, brick: 0, par: null, slits: 0, wear: 2.8, jag: 2.5, tone: STONE, foot: 2, gaps: [[22, 27]], blobs: false });
  K.wall([[-56, -657], [-30, -655], [0, -655], [12, -660]], { top: (x, z) => top.y(x, z) + 3, th: 1.8, brick: 0, par: null, slits: 0, wear: 2.5, jag: 2.2, tone: STONE, foot: 2, gaps: [[30, 36]], blobs: false });

  // ---------------------------------------------------------------- scaffolding: thin rusty tubes standing 1-2 m out
  // from the face, leaning, of uneven height, on the rock and the boulders; ledgers every ~2 m with gaps, braces,
  // tilted decks of planks, and a sloping walkway of planks along the foot (as in c33)
  const RUST = [0.34, 0.155, 0.075], PLANK = [0.3, 0.22, 0.14];
  const pole = (a, b, w = 0.07) => {
    const dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz) || 1, T = [dx / L, dz / L];
    // a box along a to b (vertical-ish): short half-size in x/z, from a's y to b's y, sheared to b by its own lean
    const N = [-T[1], T[0]], q = (u, v, y) => [y === 0 ? a[0] + T[0] * u + N[0] * v : b[0] + T[0] * u + N[0] * v, y === 0 ? a[1] : b[1], y === 0 ? a[2] + T[1] * u + N[1] * v : b[2] + T[1] * u + N[1] * v];
    for (const [u0, v0, u1, v1, n] of [[-w, w, w, w, [N[0], 0, N[1]]], [w, -w, -w, -w, [-N[0], 0, -N[1]]], [w, w, w, -w, [T[0], 0, T[1]]], [-w, -w, -w, w, [-T[0], 0, -T[1]]]]) {
      K.Pl.quad([q(u0, v0, 0), n, [0, 0], RUST, 0, [5, 5]], [q(u1, v1, 0), n, [1, 0], RUST, 0, [5, 5]], [q(u1, v1, 1), n, [1, 1], RUST, 0, [5, 5]], [q(u0, v0, 1), n, [0, 1], RUST, 0, [5, 5]]);
    }
  };
  const cols = [];
  for (let s = 4 + R(0, 2); s < (X1 - X0) - 6; s += R(1.7, 2.3)) {
    const i = Math.round(s / (X1 - X0) * NS), c = C[i]; if (c.H < 7 && r() < 0.7) continue;
    const off = 9.3 + 1.6 * Math.sin(c.u * Math.PI) + R(-0.4, 0.6), x = c.x + c.N[0] * off, z = c.z + c.N[1] * off;
    // (standing on the rock in front of the foot, or on a boulder where the rock falls away)
    const g0 = top.y(x, z), y0 = Math.max(g0, c.foot - 6) - 0.3, y1 = Math.min(crownY(i) + R(0.5, 3.5), y0 + R(9, 24));
    if (y1 - y0 < 3) continue;
    const lean = [R(-0.18, 0.18), R(-0.15, 0.15)];
    const p0 = [x, y0, z], p1 = [x + lean[0], y1, z + lean[1]];
    pole(p0, p1, 0.06);
    // the inner standard, a metre and a bit behind it against the face, tied to the outer one at every lift (c33: a full
    // frame two poles deep, not single sticks)
    const iw = 1.25, q0 = [x - c.N[0] * iw, Math.max(top.y(x - c.N[0] * iw, z - c.N[1] * iw), y0) - 0.2, z - c.N[1] * iw], q1 = [q0[0] + lean[0], y1 - R(0.2, 1.4), q0[2] + lean[1]];
    if (q1[1] - q0[1] > 2) { pole(q0, q1, 0.055); for (let y = Math.max(y0, q0[1]) + 1.9; y < q1[1]; y += 2) tube([x + lean[0] * (y - y0) / (y1 - y0), y, z], [q0[0] + lean[0] * (y - y0) / (y1 - y0), y, q0[2]]); }
    cols.push({ p0, p1, c, s });
  }
  // ledgers between neighbouring poles (some missing), braces, decks
  for (let k = 0; k + 1 < cols.length; k++) {
    const a = cols[k], b = cols[k + 1]; if (b.s - a.s > 4) continue;
    const ya0 = a.p0[1], yb0 = b.p0[1], top2 = Math.min(a.p1[1], b.p1[1]);
    const pa = (y) => { const f = (y - a.p0[1]) / (a.p1[1] - a.p0[1]); return [a.p0[0] + (a.p1[0] - a.p0[0]) * f, y, a.p0[2] + (a.p1[2] - a.p0[2]) * f]; };
    const pb = (y) => { const f = (y - b.p0[1]) / (b.p1[1] - b.p0[1]); return [b.p0[0] + (b.p1[0] - b.p0[0]) * f, y, b.p0[2] + (b.p1[2] - b.p0[2]) * f]; };
    for (let y = (Math.floor(Math.max(ya0, yb0) / 2) + 1) * 2; y < top2; y += 2) {
      if (r() < 0.06) continue;
      const tilt = R(-0.08, 0.08);
      tube(pa(y), pb(y + tilt));
      if (r() < 0.3) { // a deck of planks across the bay, a little out of level
        const A = pa(y + 0.05), B = pb(y + tilt + 0.05), n = [a.c.N[0], 0, a.c.N[1]], w = R(0.8, 1.3);
        const P4 = [[A[0], A[1], A[2]], [B[0], B[1], B[2]], [B[0] - n[0] * w, B[1] + R(-0.1, 0.1), B[2] - n[2] * w], [A[0] - n[0] * w, A[1] + R(-0.1, 0.1), A[2] - n[2] * w]];
        const col = PLANK.map((v) => v * R(0.8, 1.2));
        K.Pl.quad([P4[0], [0, 1, 0], [0, 0], col, 0, [5, 5]], [P4[3], [0, 1, 0], [0, 1], col, 0, [5, 5]], [P4[2], [0, 1, 0], [1, 1], col, 0, [5, 5]], [P4[1], [0, 1, 0], [1, 0], col, 0, [5, 5]]);
        K.Pl.quad([P4[1], [0, -1, 0], [0, 0], col, 0, [5, 5]], [P4[2], [0, -1, 0], [0, 1], col, 0, [5, 5]], [P4[3], [0, -1, 0], [1, 1], col, 0, [5, 5]], [P4[0], [0, -1, 0], [1, 0], col, 0, [5, 5]]);
      }
    }
    if (r() < 0.35) tube(pa(Math.max(ya0, yb0) + 1), pb(Math.min(top2, Math.max(ya0, yb0) + R(5, 9))));
    // the inner row of short poles against the face, tied back with putlogs
    if (r() < 0.5) { const i = Math.round(a.s / (X1 - X0) * NS), g = at2(i, Math.round(NT * 0.4)); tube(pa(g.y), [g.x + a.c.N[0] * 0.3, g.y, g.z + a.c.N[1] * 0.3]); }
  }
  // the walkway of planks along the foot of the scaffold, sloping down to the east, on short posts (c33)
  { let prev = null;
    for (let s = 20; s < 84; s += 2) {
      const i = Math.round(s / (X1 - X0) * NS), c = C[Math.min(NS, i)], off = 10.8 + 1.6 * Math.sin(c.u * Math.PI);
      const x = c.x + c.N[0] * off, z = c.z + c.N[1] * off, y = Math.max(top.y(x, z) + 0.8, 192 - (s - 20) * 0.12);
      if (y - top.y(x, z) > 3) { prev = null; continue; }   // only where it runs over the rock, not in the air
      const pt = [x, y, z];
      if (prev) {
        const w = 0.6, n = [c.N[0], 0, c.N[1]], col = PLANK.map((v) => v * R(0.85, 1.15));
        const P4 = [[prev[0] - n[0] * w, prev[1], prev[2] - n[2] * w], [pt[0] - n[0] * w, pt[1], pt[2] - n[2] * w], [pt[0] + n[0] * w, pt[1], pt[2] + n[2] * w], [prev[0] + n[0] * w, prev[1], prev[2] + n[2] * w]];
        K.Pl.quad([P4[0], [0, 1, 0], [0, 0], col, 0, [5, 5]], [P4[3], [0, 1, 0], [0, 1], col, 0, [5, 5]], [P4[2], [0, 1, 0], [1, 1], col, 0, [5, 5]], [P4[1], [0, 1, 0], [1, 0], col, 0, [5, 5]]);
        tube([pt[0] + n[0] * w, pt[1] + 1, pt[2] + n[2] * w], [prev[0] + n[0] * w, prev[1] + 1, prev[2] + n[2] * w]);
        const g = top.y(pt[0], pt[2]); if (pt[1] - g > 0.4) pole([pt[0], g - 0.2, pt[2]], [pt[0], pt[1] + 1, pt[2]], 0.05);
      }
      prev = pt;
    }
  }

  // ---------------------------------------------------------------- corrugated sheet shelters on posts over the top and
  // the digs, and the hut on the top with its pale panels (c33, stan_016/017)
  const sheet = (cx, cz, w, d, y, tilt, col, ang = 0) => {
    // the sheet: corrugations across its slope (ribs every 0.15 m drawn as alternating shade strips, 0.6 m wide bands)
    const ca = Math.cos(ang), sa = Math.sin(ang), Wp = (u, v, yy) => [cx + ca * u - sa * v, yy, cz + sa * u + ca * v];
    const nb = Math.max(2, Math.round(w / 0.6));
    for (let k = 0; k < nb; k++) {
      const u0 = -w / 2 + w * k / nb, u1 = -w / 2 + w * (k + 1) / nb, sh = k % 2 ? 1 : 0.86, cc = col.map((v) => v * sh * (0.95 + 0.1 * Math.sin(k * 7.3)));
      const a = Wp(u0, d / 2, y + tilt), b = Wp(u1, d / 2, y + tilt), c = Wp(u1, -d / 2, y + 0.9), dd = Wp(u0, -d / 2, y + 0.9);
      K.Pl.quad([a, [0, 1, 0], [0, 0], cc, 0, [5, 5]], [b, [0, 1, 0], [1, 0], cc, 0, [5, 5]], [c, [0, 1, 0], [1, 1], cc, 0, [5, 5]], [dd, [0, 1, 0], [0, 1], cc, 0, [5, 5]]);
      const u = cc.map((v) => v * 0.8);
      K.Pl.quad([dd, [0, -0.25, 1], [0, 1], u, 0, [5, 5]], [c, [0, -0.25, 1], [1, 1], u, 0, [5, 5]], [b, [0, -0.25, 1], [1, 0], u, 0, [5, 5]], [a, [0, -0.25, 1], [0, 0], u, 0, [5, 5]]);
    }
    const f = Wp(0, d / 2, y + tilt);
    K.box(K.Pl, f[0], f[2], y + tilt - 0.35, y + tilt, [ca, sa], [-sa, ca], w / 2, 0.06, [0.06, 0.055, 0.05], 0);   // the front beam
    for (let u = -w / 2 + 0.3; u <= w / 2; u += w / Math.max(1, Math.round(w / 4))) for (const v of [-d / 2 + 0.3, d / 2 - 0.3]) {
      const p = Wp(u, v, 0), yb = top.y(p[0], p[2]) - 0.3; pole([p[0], yb, p[2]], [p[0], y + (v > 0 ? tilt : 0.9), p[2]], 0.1);
    }
  };
  { const i = Math.round(0.36 * NS), cx = C[i].x, cz = -667, y = crownY(i) + 0.6;
    K.box(K.Pl, cx, cz, y - 1, y + 3, [1, 0], [0, 1], 5.5, 2.8, [0.62, 0.6, 0.56], 0);
    K.box(K.Pl, cx + 2.5, cz + 2.85, y + 0.2, y + 1.6, [1, 0], [0, 1], 2.2, 0.04, [0.28, 0.16, 0.09], 0);   // a plank panel
    sheet(cx, cz + 3, 17, 13, y + 2.7, 1.9, [0.36, 0.37, 0.37], 0.04); }
  { const i = Math.round(0.72 * NS); sheet(C[i].x, -665, 15, 11, crownY(i) + 1.6, 1.8, [0.52, 0.53, 0.53], -0.05); }
  sheet(-45.5, -663, 9.5, 8, top.y(-51, -663) + 2.9, 1.0, [0.4, 0.4, 0.4], 0.1);
  sheet(-160, -668, 10, 8, top.y(-160, -668) + 3.5, 0.3, [0.46, 0.46, 0.44]);
  sheet(-20, -672, 14, 9, top.y(-20, -672) + 3.5, -0.3, [0.43, 0.43, 0.41], -0.08);

  // ---------------------------------------------------------------- the visitors' path up the spur: earth and stone steps
  // in zigzags near the top, a pipe railing on posts
  const spurPt = (t, d) => [20 + 0.69 * t - 0.72 * d, -668 + 0.72 * t + 0.69 * d];
  const path = [[22.8, -664.4], spurPt(22, -8), spurPt(38, 8), spurPt(56, -6), spurPt(76, 6)];
  for (let t = 96; t <= 330; t += 18) path.push(spurPt(t, 2 + 4 * Math.sin(t * 0.03)));
  const line = K.steps(path, { w: 1.6, step: 0.8, walls: 0, tone: [0.72, 0.64, 0.56] });
  for (let i = 9; i + 3 < line.length; i += 3) {   // (from past the head of the path, where the walkway begins)
    const a = line[i], b = line[i + 3], off = 1.0;
    const pa = [a.x - a.T[1] * off, a.y + 1.0, a.z + a.T[0] * off], pb = [b.x - b.T[1] * off, b.y + 1.0, b.z + b.T[0] * off];
    tube(pa, pb); tube([pa[0], a.y, pa[2]], pa);
  }
  const deck = buildWalkway({ P, K, R: (a, b) => a + ((Math.abs(Math.sin((a + deckN++) * 12.9)) * 437.5) % 1) * (b - a) });

  // visitors: bright jackets, a few in black chadors, families on the steps, at the walkway and at the top
  for (let k = 0; k < 22; k++) {
    const a = line[9 + Math.floor(Math.pow(r(), 1.3) * line.length * 0.8)]; if (!a) continue;
    K.figure(a.x + a.T[1] * R(-0.4, 0.4), a.z - a.T[0] * R(-0.4, 0.4), Math.atan2(a.T[1], a.T[0]) + (r() < 0.6 ? Math.PI : 0), { y: a.y + 0.02, pose: r() < 0.75 ? 'walk' : 'stand' });
  }
  for (const [x, z] of [[-40, -668], [-39, -668.4], [-160, -672], [-52, -660.8], [-54, -661]]) K.figure(x, z, R(0, 6));
  for (const i of deck.stand) K.figure(...i);

  // night: lamps on posts along the path, at the walkway and the hut
  const lamps = [];
  for (let i = 12; i < line.length; i += 36) { const a = line[i]; K.box(K.Pl, a.x + 1.3, a.z, a.y, a.y + 3.4, [1, 0], [0, 1], 0.05, 0.05, [0.06, 0.06, 0.06], 0); lamps.push(a.x + 1.3, a.y + 3.5, a.z, r()); }
  { const i = Math.round(0.36 * NS); lamps.push(C[i].x + 2, crownY(i) + 3.2, -663.9, 0.5); }
  // lamps on short posts along the crest walkway past the rooms and at the top of the steps
  for (const x of [-52, -36, -20, -4]) { const z = -661.4, y = top.y(x, z); K.box(K.Pl, x, z, y, y + 2.6, [1, 0], [0, 1], 0.05, 0.05, [0.06, 0.06, 0.06], 0); lamps.push(x, y + 2.7, z, r()); }
  { const y = top.y(-150, -664); lamps.push(-150, y + 3.2, -664, 0.3); }
  const stoneLights = [];
  for (const x of [-52, -36, -20, -4]) stoneLights.push([x, top.y(x, -661.4) + 2.7, -661.4, 0.45]);
  stoneLights.push([-150, top.y(-150, -664) + 3.2, -664, 1.0]);
  { const i = Math.round(0.36 * NS); stoneLights.push([C[i].x + 2, crownY(i) + 3.2, -662.5, 1.4]); }
  for (let i = 12; i < line.length && stoneLights.length < 8; i += 36) { const a = line[i]; stoneLights.push([a.x + 1.3, a.y + 3.5, a.z, 0.8]); }

  const fin = K.finish();
  const wg = new BufferGeometry(); wg.setAttribute('position', new Float32BufferAttribute(deck.p, 3)); wg.setIndex(deck.idx);
  const walkMesh = new Mesh(wg, new MeshBasicMaterial()); walkMesh.layers.set(31); walkMesh.frustumCulled = false; scene.add(walkMesh);   // (only the explore grid sees it)
  const lg = new BufferGeometry(); lg.setAttribute('position', new Float32BufferAttribute(lines, 3));
  const lm = new LineBasicMaterial({ color: 0x5a3220, transparent: true, opacity: 0.9 });
  scene.add(new LineSegments(lg, lm));
  return {
    torches: [], lamps, stoneLights, blobs: K.blobs, skirt: K.SK, bushes, line, plainMat: fin.plainMat, casters: fin.meshes, rooms: { walkMesh }, folk: makeFolk(P, K.folk, false),
    applyColors(night) { lm.color.set(0x5a3220).multiplyScalar(1 - 0.8 * night); },
  };
}
