// The land: the grey limestone cliff at the foot of the mountain with the carved block of the iwans (its face cut back
// in flat recesses where the two arch fronts and the open relief panel stand), the paved walk and the garden ground,
// the hollow of the spring-fed pond, the grassy hill on the right, and the great grey massif far behind.
// x runs along the cliff (to the right), y up, z toward the camera; the walk at the arches' feet is y = 0, the big
// iwan's front is the plane z = 0 with its axis at x = 0.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, MathUtils } from 'three';
import { rng, noise2, fbm } from '../../tex.js';

const sm = (a, b, x) => { const t = MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lin = (c) => Math.pow(c, 2.2);
const hex = (h) => [lin(((h >> 16) & 255) / 255), lin(((h >> 8) & 255) / 255), lin((h & 255) / 255)];
const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// the carved fronts (metres): big iwan frame, small iwan frame, the relief panel
export const SITE = {
  big: { x: 0, w: 11.6, h: 12.4, ow: 7.7, spring: 4.95, pil: 4.3, merlonH: 1.4, depth: 7.6, z: 0 },
  small: { x: 9.9, w: 7.4, h: 6.3, ow: 6.0, spring: 2.1, depth: 3.8, z: 0.75 },
  panel: { x: 26, w: 5.0, h: 4.4, y: 0.55, z: 1.15 },
  pond: { x0: -78, x1: 88, z0: 19, z1: 90, water: -0.42 },
};

// a non-uniform 1D grid: fine spacing df inside [a, b], coarse dc outside, from lo to hi
function axis(lo, hi, a, b, df, dc) {
  const out = []; let x = lo;
  while (x < hi) { out.push(x); const d = x >= a && x < b ? df : dc; x += Math.min(d, x < a ? Math.max(df, a - x) : d); }
  out.push(hi); return out;
}

function gridGeo(xs, ys, f, flip) {
  const nu = xs.length, nv = ys.length, P = new Float32Array(nu * nv * 3), C = new Float32Array(nu * nv * 3);
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = (j * nu + i) * 3, v = f(xs[i], ys[j]); P[k] = v[0]; P[k + 1] = v[1]; P[k + 2] = v[2]; C[k] = v[3]; C[k + 1] = v[4]; C[k + 2] = v[5]; }
  const idx = new Uint32Array((nu - 1) * (nv - 1) * 6); let q = 0;
  for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) { const a = j * nu + i, b = a + 1, c = a + nu, d = c + 1; if (flip) { idx[q++] = a; idx[q++] = d; idx[q++] = b; idx[q++] = a; idx[q++] = c; idx[q++] = d; } else { idx[q++] = a; idx[q++] = b; idx[q++] = d; idx[q++] = a; idx[q++] = d; idx[q++] = c; } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3));
  g.setIndex(new Uint32BufferAttribute(idx, 1)); g.computeVertexNormals(); return g;
}
// drop the triangles whose three corners all satisfy cull(x, y, z) (hidden under the water or inside the rock)
function cullTris(g, cull) {
  const P = g.attributes.position.array, ix = g.index.array, keep = [];
  for (let i = 0; i < ix.length; i += 3) {
    const a = ix[i] * 3, b = ix[i + 1] * 3, c = ix[i + 2] * 3;
    if (cull(P[a], P[a + 1], P[a + 2]) && cull(P[b], P[b + 1], P[b + 2]) && cull(P[c], P[c + 1], P[c + 2])) continue;
    keep.push(ix[i], ix[i + 1], ix[i + 2]);
  }
  g.setIndex(new Uint32BufferAttribute(new Uint32Array(keep), 1)); return g;
}

export function land() {
  const nA = noise2(5101, 256), nB = noise2(5102, 256), nC = noise2(5103, 128), nD = noise2(5104, 64), r = rng(5105);
  // Worley cells for the flat facets of broken limestone: each cell a tilted plane
  const CELL = 9, cellCache = new Map();
  const cell = (ci, cj) => {
    const key = ci * 7919 + cj; let c = cellCache.get(key);
    if (!c) { const rr = rng(key * 13 + 5); c = { x: (ci + rr()) * CELL, y: (cj + rr()) * CELL, a: (rr() - 0.5) * 0.45, b: (rr() - 0.3) * 0.5, o: (rr() - 0.5) * 2.2, t: rr() }; cellCache.set(key, c); }
    return c;
  };
  const facet = (x, y) => {
    const ci = Math.floor(x / CELL), cj = Math.floor(y / CELL); let best = 1e9, bc = null, second = 1e9;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const c = cell(ci + i, cj + j), d = (x - c.x) ** 2 + (y - c.y) ** 2; if (d < best) { second = best; best = d; bc = c; } else if (d < second) second = d; }
    const edge = Math.sqrt(second) - Math.sqrt(best);   // distance to the cell's border (cracks between blocks)
    return { z: bc.a * (x - bc.x) + bc.b * (y - bc.y) + bc.o, t: bc.t, edge };
  };

  // the ridge of the near cliff: high on the left, falling to the right into the grassy hill
  const ridge = (x) => {
    const base = x < -45 ? 165 : x < 0 ? MathUtils.lerp(165, 46, sm(-45, 0, x) ** 0.8) : x < 62 ? MathUtils.lerp(46, 3, sm(0, 62, x) ** 0.75) : 3;
    return base + (fbm(nC, x * 0.03, 3.7, 4) - 0.5) * 22 + (fbm(nD, x * 0.06, 1.3, 3) - 0.5) * 4;
  };
  const slope = (x) => MathUtils.lerp(MathUtils.lerp(0.16, 0.42, sm(-45, -12, x)), 0.75, sm(30, 80, x));
  const foot = (x) => 1.6 - sm(-38, -95, x) * 5 - sm(40, 70, x) * 14;
  // carved block: x in [-10, 32], y < 17 the rock is a flattened bulk; the recesses are cut into it
  const carvedK = (x, y) => sm(-14, -9, x) * sm(36, 31, x) * sm(19, 15, y);
  const cut = (x, y) => {
    const B = SITE.big, S = SITE.small, P = SITE.panel;
    // the arch openings themselves: the rock lies far back, behind the iwans' back walls
    const inArch = (cx, ow, spring) => { const dx = x - cx; return Math.abs(dx) < ow / 2 + 0.15 && y < spring + 0.36 + Math.sqrt(Math.max(0, (ow / 2 + 0.15) ** 2 - dx * dx)); };
    if (inArch(B.x, B.ow, B.spring)) return B.z - B.depth - 1.5;
    if (inArch(S.x, S.ow, S.spring)) return S.z - S.depth - 1.5;
    // the deep recess behind the big front, up over its merlons to a flat overhang
    if (Math.abs(x - B.x) < B.w / 2 + 0.05 && y < B.h + 1.6) return B.z - 1.7 - (y > B.h ? (y - B.h) * 0.15 : 0);
    if (x > S.x - S.w / 2 && x < S.x + S.w / 2 && y < S.h) return S.z - 0.8;
    if (x > P.x - P.w / 2 && x < P.x + P.w / 2 && y > P.y && y < P.y + P.h) return P.z - 0.5;
    return null;
  };
  const surf = (x, y) => {   // -> [z, shadeInfo]
    const H = ridge(x), yy = Math.min(y, H);
    const knee = MathUtils.lerp(10, 15, sm(-20, 0, x) * sm(40, 20, x));
    let z = foot(x) - 0.05 * yy - slope(x) * Math.max(0, yy - knee) - 0.008 * Math.max(0, yy - knee) ** 2 * sm(-20, 10, x);
    // relief: bulges, gullies (vertical channels), facets, diagonal joints
    const big = (fbm(nA, x * 0.016, yy * 0.016, 5) - 0.5) * 12;
    const mid = (fbm(nB, x * 0.035, yy * 0.03, 3) - 0.5) * 3.0;
    const gul = Math.pow(1 - Math.abs(2 * fbm(nC, x * 0.045, yy * 0.012, 3) - 1), 6) * 2.2;
    const F = facet(x, yy), F2 = facet(x * 2.6 + 311, yy * 2.6 + 97);
    const dj = (x * 0.6 + yy) / 13, fj = dj - Math.floor(dj), saw = Math.exp(-(((fj - 0.5) / 0.12) ** 2)) * 0.45 * sm(0.45, 0.6, fbm(nD, x * 0.02, yy * 0.03, 2));
    const wall = sm(-30, -60, x);   // the steep wall on the left: vertical flutes
    const flute = wall * (Math.sin(x * 1.3 + fbm(nB, x * 0.2, yy * 0.01, 2) * 9) * 0.35 + Math.pow(1 - Math.abs(2 * fbm(nD, x * 0.4, yy * 0.008, 2) - 1), 5) * -1.5);
    const k = carvedK(x, y);
    const rough = big + mid - gul + F.z * 1.1 + F2.z * 0.22 - saw + flute - (F.edge < 0.35 ? (0.35 - F.edge) * 1.8 : 0) - (F2.edge < 0.3 ? (0.3 - F2.edge) * 0.5 : 0);
    z += rough * (1 - k * 0.88);
    if (k > 0) {
      const bulk = 1.6 + (fbm(nD, x * 0.15, y * 0.15, 3) - 0.5) * 0.8 + F.z * 0.15;
      z = MathUtils.lerp(z, bulk, k);
      // the pier between the iwans: stepped blocks rising beside the big front
      if (x > 5.9 && x < 7.2 && y < 14) z = Math.max(z, 1.25 - Math.floor((x - 5.9) / 0.45) * 0.2 + (Math.floor(y / 1.1) % 2) * 0.12);
      const c = cut(x, y); if (c !== null) z = c;
    }
    // on the right the rock sinks back under the grassy hill
    z -= sm(45, 70, x) * 30;
    // behind the ridge the rock lies back as a plateau
    if (y > H) z -= (y - H) * 1.2;
    return { z, y: y > H ? H - (y - H) * 0.3 : y, gul, F, F2, big, mid, k, wall, saw };
  };

  // ---------------------------------------------------------------- the cliff mesh
  const xs = axis(-230, 175, -15, 34, 0.22, 1.5), ys = axis(-3, 190, -1, 20, 0.22, 1.3);
  const C = {
    lime: hex(0xe2d5c0), warm: hex(0xe6cda8), grey: hex(0xc4beb4), dark: hex(0x8f877d), stain: hex(0x6e6860),
    wallG: hex(0x8d877f), dirty: hex(0x948473), dressed: hex(0xc2ad95), moss: hex(0x6f6f55),
  };
  const cliffV = (x, y) => {
    const s = surf(x, y);
    // colour: pale limestone, greyer weathered patches, dark streaks under ledges (rain runs down the gullies), dirtier
    // toward the foot, the left wall darker and greyer; the dressed carved block warmer and smoother
    let c = mix3(C.lime, C.grey, sm(0.42, 0.62, fbm(nB, x * 0.03, y * 0.02, 3)));
    c = mix3(c, C.warm, sm(0.55, 0.7, fbm(nC, x * 0.02 + 5, y * 0.03, 3)) * 0.7);
    const streak = sm(0.6, 0.85, fbm(nD, x * 0.25, y * 0.01, 3)) * (0.4 + s.gul * 0.3);
    c = mix3(c, C.dark, Math.min(0.8, streak * 0.9 + s.gul * 0.12));
    c = mix3(c, C.stain, Math.max(0, (0.3 - s.F.edge) * 1.6));
    c = mix3(c, C.wallG, s.wall * 0.75);
    c = mix3(c, C.dirty, sm(5, 0, y) * 0.6);
    c = mix3(c, C.moss, sm(0.7, 0.8, fbm(nA, x * 0.2, y * 0.2, 2)) * sm(30, 10, y) * 0.4);
    c = mix3(c, C.dressed, s.k * 0.55);
    if (s.k > 0.5 && Math.abs(x - SITE.big.x) < SITE.big.w / 2 + 0.05 && y > SITE.big.h - SITE.big.merlonH - 0.2 && y < SITE.big.h + 1.7) c = mix3(c, C.stain, 0.55);
    const lum = (0.92 + s.F.t * 0.12 + (s.F2.t - 0.5) * 0.14) * (s.F2.edge < 0.15 ? 0.82 : 1);
    return [x, s.y, s.z, c[0] * lum, c[1] * lum, c[2] * lum];
  };
  const cliff = gridGeo(xs, ys, cliffV);
  // a coarse copy for the pond's mirror (the reflection is small and rippled)
  const cliffLo = gridGeo(axis(-230, 175, -15, 34, 0.5, 3.2), axis(-3, 190, -1, 20, 0.5, 2.8), cliffV);

  // ---------------------------------------------------------------- the ground: walk, garden, pond hollow, hill
  const P = SITE.pond;
  const pondD = (x, z) => {   // signed distance outside the pond's rounded outline (it narrows a little to the right)
    const cx = (P.x0 + P.x1) / 2, cz = (P.z0 + P.z1) / 2, hx = (P.x1 - P.x0) / 2, hz = (P.z1 - P.z0) / 2 - (x - cx) * 0.03;
    const wob = (fbm(nD, x * 0.04, z * 0.04, 2) - 0.5) * 3;
    const qx = Math.abs(x - cx) - hx + 12, qz = Math.abs(z - cz) - hz + 12;
    return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - 12 + wob;
  };
  const hill = (x, z) => sm(34, 90, x) * sm(20, -30, z) * 24 + sm(70, 140, x) * sm(60, 0, z) * 8 + sm(-60, -140, x) * sm(10, -30, z) * 6;
  const groundY = (x, z) => {
    const d = pondD(x, z);
    let y = hill(x, z) + (fbm(nB, x * 0.05, z * 0.05, 3) - 0.5) * 0.35 * sm(0, 8, d);
    if (d < 0) y = Math.min(y, -0.3 - sm(0, -6, d) * 1.4);   // the bank drops to the pond's bed
    else if (d < 1.2) y = Math.min(y, -0.05);
    return y;
  };
  const zs = axis(-40, 175, -2, 22, 0.5, 2), gx = axis(-260, 260, -60, 100, 1, 3);
  const G = { pave: hex(0xa59d92), paveD: hex(0x8e877d), grass: hex(0x5d7a3a), grassL: hex(0x8aa04e), dirt: hex(0x8a7a62), bed: hex(0x4b5a44), hillG: hex(0x6d7d45), hillD: hex(0x9a8564) };
  const ground = gridGeo(gx, zs, (x, z) => {
    const y = groundY(x, z), d = pondD(x, z);
    const walk = sm(1, 2.5, z) * sm(17.5, 15.5, z) * sm(-95, -80, x) * sm(70, 55, x);
    const n = fbm(nC, x * 0.08, z * 0.08, 3);
    let c = mix3(G.grass, G.grassL, sm(0.4, 0.65, n));
    c = mix3(c, G.dirt, sm(0.6, 0.75, fbm(nD, x * 0.03, z * 0.03, 2)) * 0.6);
    c = mix3(c, mix3(G.hillG, G.hillD, sm(0.45, 0.6, n)), sm(45, 70, x) * sm(20, 0, z));
    c = mix3(c, mix3(G.pave, G.paveD, sm(0.35, 0.7, n)), walk);
    c = mix3(c, G.bed, sm(0.5, -2, d));
    // the far shore by the camera: a gravel and earth strip
    c = mix3(c, G.dirt, sm(1, 3, d) * sm(85, 92, z) * 0.5);
    return [x, y, z, c[0], c[1], c[2]];
  }, true);

  cullTris(ground, (x, y, z) => y < P.water - 0.25 || (z < -12 && x > -40 && x < 40));

  // ---------------------------------------------------------------- the massif behind, hazy grey with strata
  const mx = axis(-1800, 2200, 0, 0, 10, 10), my = axis(0, 1, 0, 0, 1 / 90, 1 / 90);
  const MC = { a: hex(0x8a8784), b: hex(0x67646a), c: hex(0xa9a49c), scrub: hex(0x6e6a55) };
  const massif = gridGeo(mx, my, (x, v) => {
    const top = 420 - Math.max(0, x - 60) * 0.3 + sm(1200, 1900, x) * 60 + (fbm(nA, x * 0.003, 7.1, 5) - 0.5) * 120 + Math.abs(fbm(nB, x * 0.012, 2.2, 3) - 0.5) * 70;
    const y = -20 + v * (top + 20);
    // spurs and gullies running down the face, a steep upper wall over a talus apron
    const gull = Math.pow(1 - Math.abs(2 * fbm(nC, x * 0.012, v * 0.6, 3) - 1), 3);
    const ledge = Math.floor(y / 28) * 0.4 + (y / 28 - Math.floor(y / 28)) * 0.6;   // stepped strata ledges
    const z = -520 - Math.pow(v, 0.7) * 380 + gull * 55 * v + (fbm(nD, x * 0.006, v * 3, 3) - 0.5) * 90 + (fbm(nC, x * 0.03, v * 8, 3) - 0.5) * 30 + ledge * 6;
    const strata = Math.sin(y * 0.11 + fbm(nD, x * 0.008, v, 2) * 5) * 0.5 + 0.5;
    let c = mix3(MC.a, MC.b, strata * 0.45 + (1 - gull) * 0.25); c = mix3(c, MC.c, sm(0.55, 0.7, fbm(nB, x * 0.01, v * 3, 3)) * 0.7);
    c = mix3(c, MC.scrub, sm(0.35, 0.0, v) * 0.6);
    return [x, y, z, c[0], c[1], c[2]];
  });

  return { cliff, cliffLo, ground, massif, groundY, surf, ridge, pondD };
}
