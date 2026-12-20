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
    [-170, 0, -92, 0, -3.0, 22, 1.0, 1.5],
    [-92, 0, -70, 0.06, 0.3, 45, 0.8, 1.0],
    [-70, 0.06, -55, -0.03, 0.8, 50, 0.8, 0.7],
    [-55, -0.03, -34.5, 0.03, -0.2, 53, 0.8, 1.0],      // Darius II's face
    [-34.5, 0.03, -24.5, -0.02, 2.6, 55, 1.5, 6.5],     // the tall pillar standing free right of Darius II; the cleft
    [-24.5, -0.02, -12.5, 0.02, 0.3, 54, 0.8, 0.8],
    [-12.5, 0.02, 4.5, 0.45, 0.0, 55, 0.8, 0.5],        // Artaxerxes I's face; right edge = the diagonal fracture
    [4.5, 0.45, 66, -0.12, 2.2, 58, 2.2, 1.4],          // the great slab: Darius I, the high dome above the fracture
    [66, -0.12, 93, 0.0, 0.4, 49, 1.2, 5.0],            // the lower shoulder over the blank panel
    [93, 0.0, 240, 0, 0.2, 38, 1.0, 0],                 // the face turning back to Xerxes, then the darker eroded spur
  ];
  // the tombs and panels in the cliff's frame: their recess planes and clamps
  const T = TOMBS.map((t) => ({ ...t, c: Math.cos(t.rot), tn: Math.tan(t.rot) }));
  const P = era === 'today' ? PANELS.map((p) => ({ ...p, z: faceZ(p.x) + 0.6 })) : [];
  // the short pillar standing out before Artaxerxes I's lower register on the left: [x0, x1, out, top]
  const STUB = [-19.5, -12.5, 2.7, 22];
  const massAt = (x, y) => { for (let i = 0; i < MASS.length; i++) { const M = MASS[i]; if (x < M[2] + M[3] * y || i === MASS.length - 1) return i; } return MASS.length - 1; };
  const hsh = (a, b, s) => { const t = Math.sin(a * 12.9898 + b * 78.233 + s * 37.719) * 43758.5453; return t - Math.floor(t) - 0.5; };
  // the skyline: one long broken crest, not domes. Blocks 4-8 m wide stepping up and down a few metres, a notch at
  // the deep joints, jagged at the metre scale; past Xerxes the face drops to the lower eroded spur
  const ridge = (x) => {
    const i = massAt(x, 40), M = MASS[i], e = Math.min(x - (M[0] + M[1] * 40), M[2] + M[3] * 40 - x);
    // the masses' heights blend into each other over 10-20 m (the dome over Darius I swells up out of the crest)
    let wsum = 0, hsum = 0;
    for (const Q of MASS) { const cx = (Q[0] + Q[1] * 40 + Q[2] + Q[3] * 40) / 2, hw = Math.max(6, (Q[2] - Q[0]) / 2); const w = Math.exp(-Math.pow(Math.max(0, Math.abs(x - cx) - hw * 0.7) / 5, 2)); wsum += w; hsum += w * Q[5]; }
    const base = hsum / Math.max(1e-4, wsum);
    const notch = (1 - sm(0, 2.5 + M[6] * 1.5, e)) * Math.min(9, M[7] > 3 ? 2 + M[7] : M[7] * 0.6);
    const u = x / 5.8 + fbm(nC, x * 0.02, 1.3, 2) * 2.5, k = Math.floor(u), f = u - k;
    const blk = (hsh(k, 1, 5) + (hsh(k + 1, 1, 5) - hsh(k, 1, 5)) * sm(0.7, 1.0, f)) * 4.5;
    let H = base - notch + blk + (fbm(nC, x * 0.045, 3.7, 4) - 0.5) * 8 + (fbm(nD, x * 0.45, 1.7, 2) - 0.5) * 2.2;
    H -= sm(135, 180, x) * 13 + sm(-90, -97, x) * 14 + sm(-100, -140, x) * 4;
    return H;
  };
  // piecewise-planar facets: a random height per lattice point, interpolated on triangles, so the skin breaks into
  // flat planes with sharp creases like fractured limestone (not the smooth melt of value noise)
  const facet = (x, y, cw, ch, s) => {
    const u = x / cw, v = y / ch, i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j;
    const a = hsh(i, j, s), b = hsh(i + 1, j, s), c = hsh(i, j + 1, s), d = hsh(i + 1, j + 1, s);
    return fu > fv ? a + (b - a) * fu + (d - b) * fv : a + (d - c) * fu + (c - a) * fv;
  };
  // the bedding: near-horizontal planes 2.5-7 m apart across the whole face, the rock stepping a little in or out at
  // each with a sharp lip, in segments 15-30 m long
  const bed = (x, y) => {
    const q = (y + x * 0.025 + (fbm(nB, x * 0.02, 0.7, 2) - 0.5) * 4) / 4.6, k = Math.floor(q), f = q - k;
    const seg = (kk) => Math.floor((x + hsh(kk, 2, 8) * 40) / (16 + (hsh(kk, 3, 8) + 0.5) * 14));
    const a = hsh(seg(k), k, 6), b = hsh(seg(k - 1), k - 1, 6);
    return { z: b + (a - b) * sm(0, 0.07, f), f, k };
  };
  const natural = (x, y) => {
    const H0 = ridge(x), yy = Math.min(y, H0 + 2);
    // the joints wander a few metres as they climb, not ruled lines
    const xw = x + (fbm(nC, x * 0.012 + 4.1, yy * 0.035, 3) - 0.5) * 6;
    const mi = massAt(xw, yy), M = MASS[mi];
    const xl = M[0] + M[1] * yy, xr = M[2] + M[3] * yy;
    const dl = xw - xl, dr = xr - xw, e = Math.min(dl, dr);
    const H = H0, spur = sm(128, 170, x);
    // the wall leans back a little as it rises: one continuous face
    let z = faceZ(x) - 0.065 * yy;
    // the slab: its own standing-out, its edges turned only over the last metre or two into the joint
    const ew = M[6] * (0.7 + 0.6 * (fbm(nB, x * 0.05, yy * 0.07, 2)));
    const edge = sm(0, ew, e);
    const jd = dr < dl ? M[7] : (mi > 0 ? MASS[mi - 1][7] : 2);
    const tx = MathUtils.clamp(dl / Math.max(1, xr - xl), 0, 1), convex = 0.8 + 0.2 * Math.pow(Math.sin(Math.PI * tx), 0.5);
    z += M[4] * edge * convex - (1 - edge) * jd;
    // broad swells, low: the face is a wall, not a row of columns
    z += (fbm(nA, x * 0.022, yy * 0.018, 3) - 0.5) * 3.2;
    // fractured skin: planes of 3-5 m, 1-1.6 m and 0.5 m, sharper in the eroded spur
    const rough = (mi < 3 ? 1.4 : 1) * (1 + spur * 0.9);
    z += facet(x, yy, 3.4, 4.6, mi) * 1.1 * rough + facet(x + 0.7, yy + 0.3, 1.25, 1.6, mi + 9) * 0.45 * rough + facet(x, yy, 0.5, 0.55, mi + 21) * 0.13;
    const B = bed(x, yy); z += B.z * 0.75;
    // a shallow vertical runnel here and there
    z -= Math.pow(1 - Math.abs(2 * fbm(nD, x * 0.22, yy * 0.01, 2) - 1), 8) * 0.25;
    z += (fbm(nE, x * 0.6, yy * 0.6, 2) - 0.5) * 0.25;
    z -= sm(2.5, 0, yy) * 0.4;   // undercut at the foot
    let cl = (1 - sm(0, Math.max(0.6, ew * 0.6), e)) * Math.min(1, jd / 3);
    if (x > STUB[0] - 1 && x < STUB[1] + 1 && yy < STUB[3] + 3) {
      const se = Math.min(x - STUB[0], STUB[1] - x), sz = faceZ(x) + STUB[2] * sm(-0.6, 0.8, se) - sm(STUB[3] - 2, STUB[3] + 2.5, yy + facet(x, 0, 1.5, 1, 7) * 2) * 6 + facet(x, yy, 1.1, 1.6, 31) * 0.3;
      if (sz > z) z = sz; else cl = Math.max(cl, sm(1.5, 0, z - sz) * 0.5);
    }
    // the crest: the face breaks back over its last 2-5 m
    const rl = 2.2 + (hsh(Math.floor(x / 6), 2, 4) + 0.5) * 3, top = Math.max(0, yy - (H - rl)); z -= top * top * 1.4 / rl;
    if (y > H) z -= (y - H) * 2.2;
    return { z, H, cl, bed: B, spur, col: (fbm(nA, x * 0.03, yy * 0.012, 3) - 0.5) + hsh(mi, 0, 9) * 0.6 };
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
  // colours from web_48098749143 / cm_pan5 / fl_24727080492: honey-ochre to orange-brown, greyer and paler where
  // fresh, dark grey-black desert varnish running down in streaks from the crest, darker in the joints and the spur
  const C = {
    honey: hex(0xd2ad88), light: hex(0xdfc6a6), orange: hex(0xc99a72), grey: hex(0xaca295), scar: hex(0xe8d8c0),
    varnish: hex(0x5d544c), black: hex(0x3c3632), cleft: hex(0x6a5644), dressed: hex(0xe0bf98), foot: hex(0xc59f7c), spur: hex(0x86695a), warm: hex(0xbf8a60),
  };
  const nS = noise2(8106, 128), nT = noise2(8107, 128);
  const cliffV = (x, y) => {
    const s = surf(x, y), N = s.N;
    let c = mix3(C.honey, C.light, sm(0.42, 0.72, fbm(nB, x * 0.025, y * 0.03, 3)));
    c = mix3(c, C.orange, sm(0.5, 0.72, fbm(nD, x * 0.04 + 3, y * 0.035, 3)) * 0.55);
    c = mix3(c, C.grey, sm(0.46, 0.68, fbm(nC, x * 0.018 + 9, y * 0.022, 3)) * 0.7);
    // the bedding shows as faint horizontal bands
    c = mix3(c, (N.bed.k & 1) ? C.light : C.orange, 0.12 * (0.5 + N.bed.z));
    // desert varnish: long dark streaks from the crest down, many reaching half way, a few to the foot
    const sx = fbm(nS, x * 0.21 + fbm(nT, x * 0.05, y * 0.02, 2) * 2, y * 0.005, 3), len = fbm(nT, x * 0.06, 0.5, 2);
    const reach = N.H - (8 + len * 70), sx2 = fbm(nT, x * 0.55 + sx * 3, y * 0.012 + 4.1, 3), len2 = fbm(nS, x * 0.17 + 9, 1.7, 2);
    const reach2 = N.H - (4 + len2 * 46);
    // broad sheets and many narrow runs, darkest near the crest, fading out where the water spread
    const streak = Math.max(sm(0.54, 0.7, sx) * sm(reach, reach + 10, y), sm(0.58, 0.7, sx2) * sm(reach2, reach2 + 8, y) * 0.85);
    c = mix3(c, C.varnish, Math.min(0.82, streak * 0.95));
    c = mix3(c, C.black, Math.max(sm(0.68, 0.82, sx) * sm(reach + 6, N.H - 4, y), sm(0.66, 0.76, sx2) * sm(reach2 + 8, N.H - 2, y) * 0.8) * 0.65);
    // the lower half warmer orange-brown, where the run-off has stained and the dust settles
    c = mix3(c, C.warm, sm(30, 8, y) * 0.45 * (1 - streak * 0.6));
    // fresh pale scars where slabs fell
    c = mix3(c, C.scar, sm(0.66, 0.78, fbm(nE, x * 0.07 + 5, y * 0.09, 3)) * 0.55 * (1 - streak));
    c = mix3(c, C.cleft, Math.min(0.85, N.cl * 0.9));
    c = mix3(c, C.spur, N.spur * 0.85);
    c = mix3(c, C.foot, sm(3, 0, y) * 0.4);
    c = mix3(c, C.dressed, s.dressed * 0.55);
    const lum = 0.95 + (fbm(nE, x * 0.2, y * 0.2, 2) - 0.5) * 0.2 + N.col * 0.08;
    return [x, s.y, s.z, c[0] * lum, c[1] * lum, c[2] * lum];
  };
  const cliff = gridGeo(xs, ys, cliffV);

  // ------------------------------------------------------------------ ground
  const K = KABA, kc = Math.cos(K.rot), ks = Math.sin(K.rot);
  const pitD = (x, z) => { const dx = x - K.x, dz = z - K.z, u = dx * kc - dz * ks, w = dx * ks + dz * kc; return Math.max(Math.abs(u) - K.pit.w / 2, Math.abs(w) - K.pit.d / 2); };
  // the entrance terrace by the ticket office, where the camera stands: its edge wanders
  const terraceEdge = (x) => 140 + (fbm(nC, x * 0.03, 2.2, 3) - 0.5) * 34;
  const terrace = (x, z) => { const ez = terraceEdge(x); return sm(ez - 14, ez + 26, z) * sm(-80, -20, x) * sm(130, 70, x); };
  const groundY = (x, z) => {
    const fz = faceZ(x);
    let y = sm(70, 200, z) * 5.2 + (fbm(nB, x * 0.02, z * 0.02, 3) - 0.5) * 0.9 * sm(20, 60, z) + (fbm(nA, x * 0.09, z * 0.09, 2) - 0.5) * 0.35 * sm(90, 120, z);
    y += sm(fz + 6, fz, z) * 0.45;                                  // a little scree at the foot
    y += terrace(x, z) * 4.5;  // the entrance terrace by the ticket office
    y += sm(CORNER_W + 5, CORNER_W - 50, x) * sm(70, 5, z) * 16;    // the grassy talus at the west end
    y += sm(CORNER_E + 10, CORNER_E + 70, x) * sm(60, 0, z) * 5;    // and round the east corner
    y += sm(-170, -260, x) * 3 + sm(220, 300, x) * 4;               // the plain's edges rise a little
    if (era === 'today') { if (pitD(x, z) < 0) y = -K.pit.depth; }
    else y -= sm(115, 60, z) * K.pit.depth * sm(-200, -150, x) * sm(230, 180, x);   // the Achaemenid ground: down at the tower's foot
    return y;
  };
  return { cliff, surf, natural, ridge, groundY, pitD, C, era, terrace, terraceEdge };
}

// the ground mesh for an era: the plaza near, the plain far
export function groundGeo(LD) {
  const era = LD.era;
  const nA = noise2(8201, 128), nB = noise2(8202, 64);
  const xs = axis(-700, 800, -150, 190, 1.5, 8), zs = axis(-40, 900, -5, 200, 1.4, 9);
  const G = { mud: hex(0xb08a63), mudD: hex(0xa27d58), growth: hex(0x9a8560), spring: hex(0x78883f), springD: hex(0x5f7034), path: hex(0xd8c9ad), grav: hex(0xc6ae8c), gravD: hex(0xb29672), dust: hex(0xd2bf9f), dry: hex(0xd3c9b2), soil: hex(0xa88d6c), field: hex(0x8c8a5c), green: hex(0x6f7a46), pit: hex(0xb79c7c), pz: hex(0xc6b293), pzL: hex(0xd8ccb4), pzD: hex(0xb39d7e), earthL: hex(0xc29e74) };   // dry orange-brown earth, the plaza a paler trodden beige, pale gravel walks
  const nC = noise2(8203, 64);
  const g = gridGeo(xs, zs, (x, z) => {
    const y = LD.groundY(x, z);
    const n = fbm(nA, x * 0.05, z * 0.05, 3), m = fbm(nB, x * 0.012, z * 0.012, 3), fz = faceZ(x);
    // one dry orange-brown earth over the whole ground (no hard plaza/slope seam): fine mottling, paler dusty
    // compacted patches, a little darker where low growth holds, flecks of pale gravel
    let c = mix3(G.mud, G.mudD, sm(0.3, 0.75, fbm(nB, x * 0.35, z * 0.35, 3)) * 0.55);
    c = mix3(c, G.earthL, sm(0.42, 0.72, n) * 0.4);
    c = mix3(c, G.growth, sm(0.5, 0.78, fbm(nB, x * 0.4 + 2, z * 0.12, 3)) * 0.25);
    c = mix3(c, G.grav, sm(0.6, 0.8, fbm(nC, x * 0.9, z * 0.9, 2)) * 0.35);
    c = mix3(c, G.pzD, sm(0.35, 0.7, fbm(nA, x * 0.04 + 9, z * 0.05, 3)) * 0.35);   // broad duller, greyer stretches
    { const k = 0.9 + (fbm(nC, x * 0.08 + 4, z * 0.08, 3) - 0.5) * 0.22; c = [c[0] * k, c[1] * k, c[2] * k]; }
    // the plaza at the cliff's foot is trodden harder: a little paler and greyer, its edge wandering softly
    const edgeZ = 98 + (fbm(nA, x * 0.03, 7.7, 3) - 0.5) * 14;
    const plaza = sm(-118, -100, x) * sm(150, 128, x) * sm(edgeZ + 25, edgeZ - 15, z);
    c = mix3(c, mix3(G.pz, G.pzD, sm(0.45, 0.75, fbm(nB, x * 0.45, z * 0.45, 2))), plaza * 0.55);
    // spring: a green strip at the cliff's foot where the run-off soaks in, green in the hollows of the slope
    const foot = sm(9, 4, z - fz) * sm(1, 3, z - fz);
    c = mix3(c, mix3(G.spring, G.springD, sm(0.4, 0.7, n)), foot * sm(0.3, 0.55, fbm(nC, x * 0.12, z * 0.3, 2)) * 0.85);
    c = mix3(c, G.spring, sm(0.66, 0.8, fbm(nC, x * 0.08 + 3, z * 0.08, 3)) * 0.3);
    // the pale gravel walks: along the foot of the cliff, out to the Ka'ba's pit, from the entrance down the slope,
    // and across the terrace by the ticket office; edges frayed
    const fray = (fbm(nA, x * 0.6, z * 0.6, 2) - 0.5) * 0.9;
    const walkFoot = sm(3.2, 1.6, Math.abs(z - fz - 13 - (fbm(nC, x * 0.03, 1, 2) - 0.5) * 2) + fray) * sm(-105, -95, x) * sm(130, 118, x);
    const walkKaba = sm(2.4, 1.2, Math.abs(x - (-34 + (z - 50) * 0.5)) + fray) * sm(55, 62, z) * sm(150, 140, z);
    const walkIn = sm(2.6, 1.3, Math.abs(x - (14 + (z - 100) * 0.12) + (fbm(nB, z * 0.05, 1.1, 2) - 0.5) * 4) + fray) * sm(96, 104, z) * sm(166, 156, z);
    const walkT = sm(2.8, 1.4, Math.abs(z - LD.terraceEdge(x) - 12 + (fbm(nB, x * 0.04, 3.3, 2) - 0.5) * 5) + fray) * sm(-70, -40, x) * sm(120, 90, x);
    const walks = Math.max(walkFoot, walkKaba, walkIn, walkT);
    c = mix3(c, mix3(G.path, G.grav, sm(0.4, 0.7, n) * 0.5), walks * 0.9);
    c = mix3(c, G.soil, sm(170, 280, z) * 0.35);
    // the far plain: fields, fallow and a few green strips
    const far = sm(200, 340, Math.hypot(x, z - 100));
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
