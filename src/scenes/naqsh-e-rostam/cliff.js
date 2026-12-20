// The land: the pale limestone cliff of Hosein Kuh with its great rounded buttresses, deep vertical clefts, the long
// diagonal crack and the knobbly top; the cross-shaped tomb fronts and the Sasanian panels cut back into it with a
// dressed border; the plaza of packed gravel in front, the Ka'ba's excavated pit, the low mound toward the camera,
// the grassy talus at the west end; the far plain and the ranges round the Marvdasht basin.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, MathUtils } from 'three';
import { rng, noise2, fbm } from '../../tex.js';
import { TOMBS, PANELS, REG, KABA, faceZ, CORNER_E, CORNER_W } from './site.js';

export const sm = (a, b, x) => { const t = MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const lin = (c) => Math.pow(c, 2.2);
export const hex = (h) => [lin(((h >> 16) & 255) / 255), lin(((h >> 8) & 255) / 255), lin((h & 255) / 255)];
export const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// a non-uniform 1D grid: spacing df inside [a, b], dc outside
export function axis(lo, hi, a, b, df, dc) {
  const out = []; let x = lo;
  while (x < hi - 1e-6) { out.push(x); const d = x >= a - 1e-6 && x < b ? df : dc; x += x < a ? Math.min(dc, Math.max(df, a - x)) : d; }
  out.push(hi); return out;
}
export function gridGeo(xs, ys, f, flip) {
  const nu = xs.length, nv = ys.length, P = new Float32Array(nu * nv * 3), C = new Float32Array(nu * nv * 3);
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = (j * nu + i) * 3, v = f(xs[i], ys[j]); P[k] = v[0]; P[k + 1] = v[1]; P[k + 2] = v[2]; C[k] = v[3]; C[k + 1] = v[4]; C[k + 2] = v[5]; }
  const idx = new Uint32Array((nu - 1) * (nv - 1) * 6); let q = 0;
  for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) { const a = j * nu + i, b = a + 1, c = a + nu, d = c + 1; if (flip) { idx[q++] = a; idx[q++] = d; idx[q++] = b; idx[q++] = a; idx[q++] = c; idx[q++] = d; } else { idx[q++] = a; idx[q++] = b; idx[q++] = d; idx[q++] = a; idx[q++] = d; idx[q++] = c; } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3));
  g.setIndex(new Uint32BufferAttribute(idx, 1)); g.computeVertexNormals(); return g;
}
export function cullTris(g, cull) {
  const P = g.attributes.position.array, ix = g.index.array, keep = [];
  for (let i = 0; i < ix.length; i += 3) {
    const a = ix[i] * 3, b = ix[i + 1] * 3, c = ix[i + 2] * 3;
    if (cull(P[a], P[a + 1], P[a + 2]) && cull(P[b], P[b + 1], P[b + 2]) && cull(P[c], P[c + 1], P[c + 2])) continue;
    keep.push(ix[i], ix[i + 1], ix[i + 2]);
  }
  g.setIndex(new Uint32BufferAttribute(new Uint32Array(keep), 1)); return g;
}

// the distance (m) from (u, v) to the cross outline of a tomb (negative inside), in the tomb's own frame
export function crossDist(u, v) {
  const box = (x0, x1, y0, y1) => { const dx = Math.max(x0 - u, 0, u - x1), dy = Math.max(y0 - v, 0, v - y1); const out = Math.hypot(dx, dy); return out > 0 ? out : -Math.min(u - x0, x1 - u, v - y0, y1 - v); };
  const hw = REG.wTop / 2, hm = REG.wMid / 2, a = REG.low, b = REG.low + REG.mid, c = b + REG.top;
  return Math.min(box(-hw, hw, 0, a + 0.01), box(-hm, hm, a, b), box(-hw, hw, b - 0.01, c));
}

// the rock round a tomb's cross, in the tomb's frame (z forward of the top register's plane): the raw cliff stands
// forward by the tomb's own cut depth, deeper over the top register (the overhang above the relief), its edge broken
// and chipped where the rock spalled; d = distance from the cross outline (m)
const hs = (a, b, s) => { const t = Math.sin(a * 12.9898 + b * 78.233 + s * 37.719) * 43758.5453; return t - Math.floor(t) - 0.5; };
const fct = (x, y, c, s) => { const u = x / c, v = y / c, i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, a = hs(i, j, s), b = hs(i + 1, j, s), cc = hs(i, j + 1, s), d = hs(i + 1, j + 1, s); return fu > fv ? a + (b - a) * fu + (d - b) * fv : a + (d - cc) * fu + (cc - a) * fv; };
export function rimZ(T, u, v, d) {
  const B2 = REG.low + REG.mid, s = T.x | 0;
  let z = T.cut * (1 + 0.4 * sm(B2 + 2, B2 + REG.top + 0.5, v)) + REG.margin * 0;
  z += fct(u, v, 1.7, s) * 0.9 + fct(u + 0.4, v, 0.6, s + 3) * 0.25;           // broken planes
  const chip = fct(u, v, 2.3, s + 7);                                           // spalled bites out of the edge
  z -= sm(0.05, 0.35, chip) * sm(1.2, 0.1, d) * T.cut * 0.7;
  z += Math.min(d, 2) * 0.25;
  return Math.max(0.25, z);
}

export function land(era = 'today') {
  const nA = noise2(8101, 256), nB = noise2(8102, 256), nC = noise2(8103, 128), nD = noise2(8104, 64), nE = noise2(8105, 64);
  // The rock masses, read off the panoramas (cm_pan1, cm_pan4) with the tombs as anchors. Each is a broad slab of the
  // face between two fractures: [left edge x at y=0, its slope dx/dy, right edge x, slope, stands out (m), top (m),
  // edge rounding (m), depth of the joint on its right (m)]. The deep cleft is the dark slot right of the tall pillar
  // beside Darius II; the long diagonal fracture runs up to the right from the foot left of the Shapur relief and is
  // the left edge of the great smooth slab that carries Darius I's tomb and rises to the high dome.
  const MASS = [
    [-170, 0, -92, 0, -3.0, 19, 1.6, 3.5],
    [-92, 0, -70, 0.06, 0.2, 34, 1.3, 3.5],
    [-70, 0.06, -55, -0.03, 1.2, 42, 1.4, 3.0],
    [-55, -0.03, -34.5, 0.03, -0.6, 47, 2.0, 2.5],
    [-34.5, 0.03, -24.5, -0.02, 3.4, 53, 2.4, 7.5],     // the tall pillar standing free right of Darius II
    [-24.5, -0.02, -12.5, 0.02, 0.3, 51, 1.4, 2.0],
    [-12.5, 0.02, 4.5, 0.45, 0.0, 53, 2.6, 0.6],        // Artaxerxes I's face; right edge = the diagonal fracture
    [4.5, 0.45, 66, -0.12, 2.6, 58, 3.2, 1.6],          // the great slab: Darius I, the dome above the fracture
    [66, -0.12, 93, 0.0, 0.4, 38, 3.5, 2.0],           // the lower shoulder over the blank panel
    [93, 0.0, 240, 0, 0.2, 35, 2.5, 0],
  ];
  // the tombs and panels in the cliff's frame: their recess planes and clamps
  const T = TOMBS.map((t) => ({ ...t, c: Math.cos(t.rot), tn: Math.tan(t.rot) }));
  const P = era === 'today' ? PANELS.map((p) => ({ ...p, z: faceZ(p.x) + 0.6 })) : [];
  // the short pillar standing out before Artaxerxes I's lower register on the left: [x0, x1, out, top]
  const STUB = [-19.5, -12.5, 2.7, 22];
  const massAt = (x, y) => { for (let i = 0; i < MASS.length; i++) { const M = MASS[i]; if (x < M[2] + M[3] * y || i === MASS.length - 1) return i; } return MASS.length - 1; };
  // each mass ends in its own rounded dome: the skyline dips into a notch at every joint
  const ridge = (x) => {
    const i = massAt(x, 40), M = MASS[i], e = Math.min(x - (M[0] + M[1] * 40), M[2] + M[3] * 40 - x), w = M[2] - M[0];
    const dome = Math.sqrt(sm(0, Math.min(w * 0.3, 3 + M[6] * 1.5), e));
    return M[5] - (1 - dome) * Math.min(5, 1.2 + M[7] * 0.5) + (fbm(nC, x * 0.06, 3.7, 4) - 0.5) * 6 + (fbm(nD, x * 0.25, 1.7, 2) - 0.5) * (i < 3 ? 7 : 2.2);
  };
  // piecewise-planar facets: a random height per lattice point, interpolated on triangles, so the skin breaks into
  // flat planes with sharp creases like fractured limestone (not the smooth melt of value noise)
  const hsh = (a, b, s) => { const t = Math.sin(a * 12.9898 + b * 78.233 + s * 37.719) * 43758.5453; return t - Math.floor(t) - 0.5; };
  const facet = (x, y, cw, ch, s) => {
    const u = x / cw, v = y / ch, i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j;
    const a = hsh(i, j, s), b = hsh(i + 1, j, s), c = hsh(i, j + 1, s), d = hsh(i + 1, j + 1, s);
    return fu > fv ? a + (b - a) * fu + (d - b) * fv : a + (d - c) * fu + (c - a) * fv;
  };
  const natural = (x, y) => {
    const H0 = ridge(x), yy = Math.min(y, H0 + 2);
    const mi = massAt(x, yy), M = MASS[mi];
    const xl = M[0] + M[1] * yy, xr = M[2] + M[3] * yy;
    const dl = x - xl, dr = xr - x, e = Math.min(dl, dr);
    const H = H0;
    let z = faceZ(x) - 0.04 * yy;
    // the slab: its own standing-out, rounding over at its edges into the joint
    const ew = M[6] * (0.7 + 0.6 * (fbm(nB, x * 0.05, yy * 0.07, 2)));
    const edge = sm(0, ew, e);
    // the joint depth: the deeper of this slab's right joint or the left neighbour's
    const jd = dr < dl ? M[7] : (mi > 0 ? MASS[mi - 1][7] : 2);
    const tx = MathUtils.clamp(dl / Math.max(1, xr - xl), 0, 1), convex = 0.5 + 0.5 * Math.pow(Math.sin(Math.PI * tx), 0.6);
    z += M[4] * edge * convex * (1 + (hsh(mi, 8, 3)) * (yy - 22) / 40) - (1 - edge) * jd;
    // a gentle swell across the slab and with height (the faces are broad, not fluted columns)
    z += (fbm(nA, x * 0.03, yy * 0.012, 3) - 0.5) * 2.4 + Math.sin(yy * 0.07 + fbm(nC, x * 0.02, 2.2, 2) * 3) * 0.6;
    // fractured skin: planes of 2-4 m and 0.8-1.4 m, sharper and taller than wide (vertical jointing)
    const rough = mi < 3 ? 1.7 : 1;   // the west end is craggier, broken into blocks
    z += facet(x, yy, 2.6, 4.2, mi) * 1.25 * rough + facet(x + 0.7, yy + 0.3, 0.95, 1.5, mi + 9) * 0.38 + facet(x, yy, 0.42, 0.55, mi + 21) * 0.1;
    // horizontal breaks every 5-12 m: the slab steps back a little above each
    { const q = (yy + hsh(mi, 3, 1) * 20) / (6 + (hsh(mi, 4, 2) + 0.5) * 6), k = Math.floor(q), f = q - k; z += (hsh(mi, k, 5) * 1.2) * sm(0, 0.12, f) + hsh(mi, k - 1, 5) * 1.2 * (1 - sm(0, 0.12, f)); }
    // vertical rain flutes, shallow
    z -= Math.pow(1 - Math.abs(2 * fbm(nD, x * 0.32, yy * 0.01, 2) - 1), 5) * 0.35;
    z += (fbm(nE, x * 0.6, yy * 0.6, 2) - 0.5) * 0.3;
    // undercut at the foot
    z -= sm(2.5, 0, yy) * 0.4;
    let cl = (1 - sm(0, Math.max(0.6, ew * 0.6), e)) * Math.min(1, jd / 3);
    // the short pillar before Artaxerxes I
    if (x > STUB[0] - 1 && x < STUB[1] + 1 && yy < STUB[3] + 3) {
      const se = Math.min(x - STUB[0], STUB[1] - x), sz = faceZ(x) + STUB[2] * sm(-0.6, 0.8, se) - sm(STUB[3] - 2, STUB[3] + 2.5, yy + facet(x, 0, 1.5, 1, 7) * 2) * 6 + facet(x, yy, 1.1, 1.6, 31) * 0.3;
      if (sz > z) z = sz; else cl = Math.max(cl, sm(1.5, 0, z - sz) * 0.5);
    }
    // the rounded top: the face rolls back over its last metres
    const rl = mi < 3 ? 3.5 : 7 + (hsh(mi, 2, 4) + 0.5) * 6, top = Math.max(0, yy - (H - rl)); z -= top * top * 2.2 / rl;
    if (y > H) z -= (y - H) * 2.2;
    return { z, H, cl, col: (fbm(nA, x * 0.03, yy * 0.012, 3) - 0.5) + hsh(mi, 0, 9) * 0.6 };
  };

  // the cliff's surface z at (x, y): the natural rock, clamped flat round the tombs and panels, cut back inside them
  const surf = (x, y) => {
    const N = natural(x, y); let z = N.z, dressed = 0, inside = false;
    for (const t of T) {
      const u = (x - t.x) / t.c, v = y - t.y;
      if (Math.abs(u) > 25 || v < -14 || v > 40) continue;
      const pz = t.z - t.tn * (x - t.x), d = crossDist(u, v);
      // inside the cross the rock is cut back to the facade (the tomb mesh carries it, with its own broken rim out
      // to d ~ 1.1); beyond, the raw rock stands forward of the facade by the tomb's cut, blending into the cliff
      if (d < 0.55) { z = pz - 2.0; inside = true; dressed = 1; }
      else if (d < 1.1) { z = pz + rimZ(t, u, v, d) - 0.06; dressed = Math.max(dressed, 0.15); }
      else { const nv = fbm(nC, x * 0.13 + 3.1, y * 0.13, 3), rz = pz + rimZ(t, u, v, d), k = sm(2.5 + nv * 6, 1.1, d); z = MathUtils.lerp(z, Math.max(z, rz + (d - 1.1) * (0.2 + nv * 0.5)), k); }
    }
    for (const p of P) {
      const dx = Math.abs(x - p.x) - p.w / 2, y0 = p.y;
      let y1 = p.y + p.h; if (p.niche) { const a = (x - (p.x - p.w / 2 + p.niche[0] * p.w)) / (p.niche[1] + 0.3); if (Math.abs(a) < 1) y1 += p.niche[2] * Math.sqrt(1 - a * a); }
      const dy = Math.max(y0 - y, y - y1), d = Math.max(dx, dy);
      if (d > 4) continue;
      if (d < 0.25 && y > y0 - 0.25) { z = p.z - p.d - 0.3; inside = true; dressed = 1; }
      else if (d < 0.9) { z = Math.max(z, p.z); dressed = Math.max(dressed, 0.8); }
      else { const k = sm(3.5, 0.9, d); z = MathUtils.lerp(z, Math.max(z, p.z + (d - 0.9) * 0.4), k); }
      // the ledge under a panel steps out to the ground
      if (y < y0 && Math.abs(x - p.x) < p.w / 2 + 0.6) z = Math.max(z, p.z + 0.15);
    }
    return { z, y: y > N.H ? N.H - (y - N.H) * 0.05 : y, N, dressed, inside };
  };

  // ------------------------------------------------------------------ cliff mesh
  const xs = axis(CORNER_W - 80, CORNER_E + 120, -70, 140, 0.42, 1.4), ys = axis(-4.5, 80, -4.5, 60, 0.42, 1.0);
  const C = {
    buff: hex(0xdccfb8), light: hex(0xebe2d0), grey: hex(0xc4bdb1), pink: hex(0xdcc4a8), dark: hex(0x9d8e7b),
    varnish: hex(0x6e6152), dressed: hex(0xe2d6bf), foot: hex(0xc9b9a0), topG: hex(0xcdc6b9),
  };
  const nS = noise2(8106, 128);
  const cliffV = (x, y) => {
    const s = surf(x, y);
    let c = mix3(C.buff, C.light, sm(0.45, 0.7, fbm(nB, x * 0.03, y * 0.025, 3)));
    c = mix3(c, C.grey, sm(0.48, 0.68, fbm(nC, x * 0.02 + 9, y * 0.02, 3)) * 0.75);
    c = mix3(c, C.pink, sm(0.5, 0.7, fbm(nD, x * 0.05 + 3, y * 0.04, 3)) * 0.55);
    // dark rain streaks: long vertical stains below ledges and along the flutes
    const streak = sm(0.58, 0.8, fbm(nS, x * 0.4, y * 0.008, 3)) * (0.5 + 0.5 * sm(45, 15, y));
    c = mix3(c, C.dark, Math.min(0.75, streak * 0.85));
    c = mix3(c, C.varnish, Math.min(0.8, s.N.cl * 0.85));
    c = mix3(c, C.topG, sm(s.N.H - 12, s.N.H, y) * 0.6);
    c = mix3(c, C.foot, sm(4, 0, y) * 0.5);
    c = mix3(c, C.dressed, s.dressed * 0.6);
    const lum = 0.93 + (fbm(nE, x * 0.2, y * 0.2, 2) - 0.5) * 0.18 + s.N.col * 0.1;
    return [x, s.y, s.z, c[0] * lum, c[1] * lum, c[2] * lum];
  };
  const cliff = gridGeo(xs, ys, cliffV);

  // ------------------------------------------------------------------ ground
  const K = KABA, kc = Math.cos(K.rot), ks = Math.sin(K.rot);
  const pitD = (x, z) => { const dx = x - K.x, dz = z - K.z, u = dx * kc - dz * ks, w = dx * ks + dz * kc; return Math.max(Math.abs(u) - K.pit.w / 2, Math.abs(w) - K.pit.d / 2); };
  const groundY = (x, z) => {
    const fz = faceZ(x);
    let y = sm(55, 150, z) * 2.6 + (fbm(nB, x * 0.02, z * 0.02, 3) - 0.5) * 0.7 * sm(20, 60, z);
    y += sm(fz + 6, fz, z) * 0.45;                                  // a little scree at the foot
    y += sm(CORNER_W + 5, CORNER_W - 50, x) * sm(70, 5, z) * 16;    // the grassy talus at the west end
    y += sm(CORNER_E + 10, CORNER_E + 70, x) * sm(60, 0, z) * 5;    // and round the east corner
    y += sm(-170, -260, x) * 3 + sm(220, 300, x) * 4;               // the plain's edges rise a little
    if (era === 'today') { if (pitD(x, z) < 0) y = -K.pit.depth; }
    else y -= sm(115, 60, z) * K.pit.depth * sm(-200, -150, x) * sm(230, 180, x);   // the Achaemenid ground: down at the tower's foot
    return y;
  };
  return { cliff, surf, natural, ridge, groundY, pitD, C, era };
}

// the ground mesh for an era: the plaza near, the plain far
export function groundGeo(LD) {
  const era = LD.era;
  const nA = noise2(8201, 128), nB = noise2(8202, 64);
  const xs = axis(-700, 800, -150, 190, 1.6, 8), zs = axis(-40, 900, -5, 165, 1.5, 9);
  const G = { mud: hex(0xc4ad8d), mudD: hex(0xb19a79), growth: hex(0x9c8d6a), path: hex(0xdcd0bb), grav: hex(0xdcd4c5), gravD: hex(0xc7bca9), dust: hex(0xe6dfd1), dry: hex(0xd3c9b2), dryD: hex(0xc0b498), soil: hex(0xb3a283), field: hex(0x8c8a5c), green: hex(0x6f7a46), pit: hex(0xa8957a) };
  const g = gridGeo(xs, zs, (x, z) => {
    const y = LD.groundY(x, z);
    const n = fbm(nA, x * 0.05, z * 0.05, 3), m = fbm(nB, x * 0.012, z * 0.012, 3);
    // the plaza: gravel, paler on the beaten paths, edged with dry grass where the ground rises
    let c = mix3(G.grav, G.dust, sm(0.45, 0.65, n));
    c = mix3(c, G.gravD, sm(0.45, 0.75, fbm(nB, x * 0.45, z * 0.45, 2)) * 0.35);       // patches a few metres across
    // the beaten paths: from the mound to the tower's pit, and along the foot of the cliff
    const path = Math.max(sm(3.5, 0.8, Math.abs(x - (-46 + (z - 60) * 0.55)) - (fbm(nA, z * 0.1, 3, 2) - 0.5) * 3) * sm(55, 65, z) * sm(150, 135, z), sm(9, 4, Math.abs(z - faceZ(x) - 11)) * sm(-100, -80, x) * sm(110, 90, x));
    c = mix3(c, G.dust, path * 0.6);
    c = mix3(c, G.gravD, sm(0.55, 0.7, m) * 0.5);
    // the mound toward the camera: brown dust and trodden earth, darker patches of low dry growth, a pale footpath
    // worn down to the plaza (cm_pan2, cm_pan3); the edge of the gravel wanders
    const edgeZ = 104 + (fbm(nA, x * 0.03, 7.7, 3) - 0.5) * 16;
    const plaza = sm(-118, -100, x) * sm(150, 128, x) * sm(edgeZ + 8, edgeZ - 6, z);
    let mc = mix3(G.mud, G.mudD, sm(0.42, 0.62, n));
    mc = mix3(mc, G.growth, sm(0.56, 0.7, fbm(nB, x * 0.18, z * 0.18, 3)) * 0.8);
    mc = mix3(mc, G.dust, sm(0.6, 0.75, fbm(nA, x * 0.09 + 5, z * 0.09, 2)) * 0.5);
    const foot = sm(2.6, 0.9, Math.abs(x - (2 + (146 - z) * 0.18) + (fbm(nB, z * 0.08, 1.1, 2) - 0.5) * 3)) * sm(95, 112, z);
    mc = mix3(mc, G.path, foot * 0.85);
    c = mix3(mc, c, plaza);
    c = mix3(c, G.soil, sm(150, 260, z) * 0.4);
    // the far plain: fields, fallow and a few green strips
    const far = sm(180, 320, Math.hypot(x, z - 100));
    c = mix3(c, mix3(G.field, G.soil, sm(0.4, 0.6, fbm(nB, x * 0.004, z * 0.009, 2))), far * 0.8);
    c = mix3(c, G.green, far * sm(0.62, 0.7, fbm(nA, x * 0.003 + 4, z * 0.01, 2)) * 0.7);
    if (era === 'today' && LD.pitD(x, z) < 0.5) c = G.pit;
    return [x, y, z, c[0], c[1], c[2]];
  }, true);
  // under the cliff the ground is hidden
  cullTris(g, (x, y, z) => z < faceZ(x) - 6);
  return g;
}

// the ranges round the basin: a ring of hazy ridges far away (vertex colours only)
export function farRanges() {
  const nA = noise2(8301, 256), nB = noise2(8302, 128);
  const angs = axis(-Math.PI, Math.PI, 0, 0, 0.004, 0.004), vs = axis(0, 1, 0, 0, 0.05, 0.05);
  const C = { a: hex(0x9a8f86), b: hex(0x7d7c86), c: hex(0xb3a99b) };
  return gridGeo(angs, vs, (a, v) => {
    // a: bearing from the site (0 = straight away from the camera, NW), r: distance
    const r = 5200 + (fbm(nA, a * 3, 1.3, 3) - 0.5) * 2600;
    let top = 160 + (fbm(nA, a * 6, 5.1, 5) - 0.3) * 520 + Math.abs(fbm(nB, a * 22, 2.2, 3) - 0.5) * 220;
    // behind the camera the plain is open; to the north-west a flat-topped mesa, to the north high ranges
    top *= 0.55 + 0.45 * Math.cos(a * 0.9) ** 2;
    if (a > -1.0 && a < -0.5) top = Math.max(top, (240 + Math.sin((a + 0.75) * 15) * 20) * sm(-1.0, -0.9, a) * sm(-0.5, -0.6, a));
    const y = -20 + v * (top + 20);
    const x = Math.sin(a) * r, z = 100 - Math.cos(a) * r;
    const gul = Math.pow(1 - Math.abs(2 * fbm(nB, a * 60, v * 2, 3) - 1), 3);
    let c = mix3(C.a, C.b, gul * 0.5 + v * 0.2); c = mix3(c, C.c, sm(0.55, 0.7, fbm(nA, a * 30, v * 3, 3)) * 0.6);
    return [x, y, z, c[0], c[1], c[2]];
  });
}
