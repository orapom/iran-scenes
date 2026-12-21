// The Kaluts' layout and the height of the land. The yardangs stand in long rows along the wind (from the NNW): each is
// a ridge with a blunt, high "castle" head facing the wind (toward us) and a body that steps down to a tapering tail.
// Their walls are near vertical, fluted by sand-blast into narrow columns and alcoves, layered in benches; their feet
// sit on ramps of fallen sediment and sand; the corridors between them are flat floors of firm, wind-scoured silt with patches of rippled sand and cracked clay.
//
// Units are metres near the camera. Far away the world is miniaturised (a kalut 4 km off is drawn ~1 km off at a quarter
// of its size), so the rows run on to the horizon inside the camera's far plane with their real angular size.
import { MathUtils } from 'three';
import { simplex2, fbm2, smooth } from './noise.js';
import { rng } from '../../tex.js';

export const R_END = 1150;                     // the land's far edge (world units)
const NEAR = 380, SPAN = R_END - 30 - NEAR, FALL = 1700;
export const toWorld = (r) => (r < NEAR ? r : NEAR + SPAN * (1 - Math.exp(-(r - NEAR) / FALL)));

// ------------------------------------------------------------------ the layout
// Each kalut: head position (true metres), axis angle, half-width W, length L, height H, apron fraction, layers.
function layout() {
  const R = rng(4417), out = [];
  const add = (x, z, o) => out.push({ x, z, ang: 0, W: 20, L: 200, H: 25, apron: 0.24, hr: 0.8, tail: 0.5, nb: 3, ...o });
  // the near ones, placed by hand to frame the view across the open floor (heads facing us, bodies running away)
  add(-100, -175, { W: 30, L: 230, H: 26, ang: 0.05, apron: 0.3, hr: 0.7, nb: 3 });    // the big castle on the left
  add(128, -265, { W: 36, L: 280, H: 38, ang: -0.04, apron: 0.24, hr: 0.55, nb: 4 });  // the tall one on the right
  add(-30, -52, { W: 5, L: 16, H: 3.4, ang: 0.12, apron: 0.2, hr: 0.8, nb: 2 });       // a mud ledge on the left
  add(38, -80, { W: 4, L: 7, H: 2.6, ang: -0.1, apron: 0.15, hr: 0.9, nb: 2 });        // a low broken block in front
  add(-14, -120, { W: 3, L: 5, H: 1.8, ang: 0.2, apron: 0.2, hr: 1.0, nb: 1 });        // a smaller one
  add(62, -150, { W: 8, L: 26, H: 8, ang: -0.06, apron: 0.22, hr: 0.8, nb: 2 });       // a remnant before the right one
  add(6, -390, { W: 9, L: 18, H: 15, ang: 0.02, apron: 0.2, hr: 1.0, nb: 3 });         // a lone stack down the corridor
  add(-48, -560, { W: 16, L: 90, H: 19, ang: 0.03, apron: 0.25, hr: 0.7, nb: 3 });
  add(-170, -470, { W: 30, L: 220, H: 28, ang: 0.06, apron: 0.28, hr: 0.7, nb: 3 });   // the left row goes on
  add(80, -720, { W: 26, L: 260, H: 32, ang: -0.05, apron: 0.25, hr: 0.6, nb: 3 });
  // offset ridges at several depths, so the corridor reads as one of many parallel ones (w5, w6), not one canyon
  add(-62, -300, { W: 11, L: 70, H: 11, ang: 0.04, apron: 0.3, hr: 0.8, nb: 2 });
  add(48, -500, { W: 13, L: 120, H: 21, ang: -0.03, apron: 0.26, hr: 0.7, nb: 3 });
  add(-118, -760, { W: 18, L: 160, H: 24, ang: 0.05, apron: 0.25, hr: 0.6, nb: 3 });
  add(22, -980, { W: 15, L: 140, H: 22, ang: 0.0, apron: 0.25, hr: 0.7, nb: 3 });
  const HAND = out.length;
  // rows across the wind, broken into segments, out to the horizon
  for (let row = -34; row <= 34; row++) {
    const x0 = row * 125 + (R() - 0.5) * 70;
    let z = -300 - R() * 400;
    if (Math.abs(row) <= 1) z = -900 - R() * 300;                                     // keep our corridor open
    while (z > -7000) {
      const big = R();
      const W = 8 + R() * 24 + (big > 0.85 ? 14 : 0), L = W * (1.5 + R() * 7), H = 10 + R() * 24 + (big > 0.85 ? 16 : 0);
      const x = x0 + (R() - 0.5) * 60, r = Math.hypot(x, z);
      const az = Math.atan2(x, -z);
      if (Math.abs(az) < 0.95 && r > 300) add(x, z, { W, L, H, ang: (R() - 0.5) * 0.14 + 0.03, apron: 0.15 + R() * 0.2, hr: 0.5 + R() * 0.5, tail: 0.3 + R() * 0.5, nb: 2 + Math.floor(R() * 3) });
      z -= L + 30 + R() * 160;
    }
  }
  // all round us, for walking and flying (explore mode): more rows to the sides and behind, upwind, with our corridor
  // running on behind us; none of them reaches into the set view (|azimuth| < 0.95 rad), so that view is unchanged
  const R2 = rng(7781), aw = (x, z) => Math.abs(Math.atan2(x, -z));
  for (let row = -10; row <= 10; row++) {
    const x0 = row * 118 + (R2() - 0.5) * 60;
    let z = 1100 - R2() * 200;
    while (z > -1500) {
      const big = R2();
      const W = 8 + R2() * 22 + (big > 0.85 ? 12 : 0), L = W * (1.5 + R2() * 6), H = 10 + R2() * 22 + (big > 0.85 ? 14 : 0);
      const x = x0 + (R2() - 0.5) * 50, ax = Math.abs(x), reach = W + H + 6;
      const clear = (ax > 48 || z < -L - 60) && Math.hypot(x, z) > 70 && aw(x, z) > 0.95 && aw(Math.max(0, ax - reach), z - L - reach) > 0.95 && aw(Math.max(0, ax - reach), z + reach) > 0.95;
      if (clear) add(x, z, { W, L, H, ang: (R2() - 0.5) * 0.14 + 0.03, apron: 0.15 + R2() * 0.2, hr: 0.5 + R2() * 0.5, tail: 0.3 + R2() * 0.5, nb: 2 + Math.floor(R2() * 3) });
      z -= L + 40 + R2() * 150;
    }
  }
  // the near hand-placed ones win over generated ones that would overlap them
  return out.filter((k, i) => i < HAND || !out.slice(0, HAND).some((h) => Math.abs(h.x - k.x) < h.W + k.W + 40 && k.z < h.z + 60 && k.z > h.z - h.L - 80));
}

// ------------------------------------------------------------------ the land
export function makeLand() {
  const n1 = simplex2(7), n2 = simplex2(19), n3 = simplex2(31), n4 = simplex2(43), n5 = simplex2(59), n6 = simplex2(71);
  // into world units: each kalut shrinks by its distance's compression
  const K = layout().map((k) => {
    const r = Math.hypot(k.x, k.z), rw = toWorld(r), s = rw / r;
    const w = { ...k, s, x: k.x * s, z: k.z * s, W: k.W * s, L: k.L * s, H: k.H * s, r: rw };
    w.dx = Math.sin(w.ang); w.dz = -Math.cos(w.ang);                                   // axis, pointing downwind
    w.apronW = w.H * 0.95 + 2 * s;
    w.reach = Math.max(w.L, w.W) + w.W + w.apronW + 3;
    w.seed = (k.x * 0.137 + k.z * 0.071) % 50;
    return w;
  });
  // a coarse grid of which kalut may touch each cell
  const CELL = 30, G = new Map();
  const key = (i, j) => i * 100003 + j;
  for (const k of K) {
    const cx = k.x + k.dx * k.L * 0.5, cz = k.z + k.dz * k.L * 0.5, rr = k.L * 0.5 + k.W + k.apronW + 3;
    for (let i = Math.floor((cx - rr) / CELL); i <= Math.floor((cx + rr) / CELL); i++)
      for (let j = Math.floor((cz - rr) / CELL); j <= Math.floor((cz + rr) / CELL); j++) {
        const kk = key(i, j); if (!G.has(kk)) G.set(kk, []); G.get(kk).push(k);
      }
  }

  // one kalut's height at (x, z), or -1 if it does not reach; fills o with what the colour needs
  function kalut(k, x, z, o) {
    const px = x - k.x, pz = z - k.z, s = k.s;
    const u = px * k.dx + pz * k.dz, v = px * k.dz - pz * k.dx;                       // along (downwind), across
    if (u < -k.W - k.apronW - 3 || u > k.L + k.apronW + 3 || Math.abs(v) > k.W + k.apronW + 3) return -1;
    const W = k.W, L = k.L, hr = k.hr;
    // the plan: a blunt rounded head, straight sides, a tapering tail
    let d;
    const wt = W * (1 - 0.82 * smooth(L * k.tail, L, u));
    if (u < 0) d = Math.hypot(u / hr, v) - W;
    else if (u > L) d = Math.hypot(u - L, v) - W * 0.18;
    else d = Math.abs(v) - wt;
    // sand-blast: wobbles, buttresses and alcoves, and fine vertical flutes (they do not depend on height, so they run
    // straight up the wall)
    const lx = x / s + k.seed * 13, lz = z / s;
    d += fbm2(n1, lx * 0.03, lz * 0.03, 3) * W * 0.22;
    const b = n2(lx * 0.12, lz * 0.12), f = n3(lx * 0.45, lz * 0.45);
    const ba = Math.min(1.6 * s, W * 0.2);
    d += (1 - Math.abs(b)) * ba - ba * 0.5 + (Math.abs(f) - 0.5) * Math.min(0.18 * s, W * 0.04);
    // deep, irregular clefts: narrow slots scoured into the wall, a few per face, not an even fluting (w5, c19)
    const cr = 1 - Math.abs(n4(lx * 0.028 + 11.3, lz * 0.028 - 4.1)), cr2 = 1 - Math.abs(n2(lx * 0.07 - 7.7, lz * 0.07 + 2.9));
    const cleft = Math.max(smooth(0.88, 0.985, cr), smooth(0.93, 0.995, cr2) * 0.55) * (W > 6 * s ? 1 : 0);
    d += cleft * Math.min(W * 0.4, 8 * s);
    // the body breaks into blocks where gaps have been scoured through it
    if (u > W * 0.8 && W > 8 * s) d += Math.max(0, n6(lx * 0.014 + 5, lz * 0.014) - 0.12) * W * 3.0 * smooth(W * 0.8, W * 2, u);
    // the height along the body: highest at the head, stepping down toward the tail
    const along = MathUtils.clamp(u / L, 0, 1);
    let Ht = k.H * (1 - 0.68 * smooth(0.12, 1, along) - 0.12 * Math.floor(along * 3.2) / 3);
    Ht *= 1 + 0.1 * n5(lx * 0.02, lz * 0.02) + 0.035 * n4(lx * 0.06, lz * 0.06);
    const Ha = k.H * k.apron;
    const c = 0.6 * s + Ht * 0.16, rd = Math.min(0.8 * s, Ht * 0.08);                                                      // the wall's horizontal run
    let h, rock;
    if (d < -c) {                                                                        // the top: crusted, rounded at the rim, gullied
      const rim = smooth(-c - 2.5 * s, -c, d);
      const inner = 1 - rim, sm = Math.min(1, Ht / (12 * s));
      h = Ht - (1 - inner * inner) * rd + (fbm2(n6, lx * 0.08, lz * 0.08, 3) * 0.4 * s - (1 - Math.abs(n2(lx * 0.05 + 3, lz * 0.05))) ** 4 * 1.4 * s) * smooth(0, 0.5, inner) * sm;
      h += k.H * 0.13 * smooth(0, 1, inner) * (0.6 + 0.4 * n5(lx * 0.03 + 9, lz * 0.03)) * sm;   // rounded silt humps on top (w5)
      rock = 1; o.top = 1 - rim * 0.7;
    } else if (d <= 0) {                                                                 // the wall: benches between near-vertical layers
      const t = -d / c, nb = k.nb, q = t * nb, fl = Math.floor(q), fr = q - fl;
      const step = (fl + smooth(0.0, 0.45, fr)) / nb;
      const prof = MathUtils.lerp(Math.pow(t, 0.6), step, 0.78);
      h = Ha + (Ht - rd - Ha) * prof;
      rock = 1; o.top = 0;
    } else {                                                                             // the apron: fallen sediment and sand, concave
      const aw = k.apronW * (0.75 + 0.35 * (n5(lx * 0.06, lz * 0.06) * 0.5 + 0.5));
      const e = Math.max(0, 1 - d / aw);
      h = Ha * e * e * (1 + 0.06 * n6(lx * 0.08, lz * 0.08));
      rock = smooth(0.6, 0.98, e) * 0.4; o.top = 0;
      // a tail of drifted sand trails downwind from the apron
    }
    o.rock = rock; o.d = d; o.c = c; o.Ht = Ht; o.cav = (Math.abs(b) - 0.5) * 0.45 + (0.5 - Math.abs(f)) * 0.2 - cleft * 1.4;
    return h;
  }

  const ok = { rock: 0, d: 0, c: 0, top: 0, Ht: 0, cav: 0 };
  // the land's height; fills o with: rock (exposed kalut), top, apron, clay, sand, r
  function land(x, z, o) {
    const r = Math.hypot(x, z);
    // the floor: almost flat, slow swells, low sand sheets and small dunes running across the wind
    let h = 0.35 * fbm2(n1, x * 0.012, z * 0.012, 3) + 0.25 * fbm2(n2, x * 0.05, z * 0.05, 2) * smooth(3, 20, r);
    const dn = n3(x * 0.045 + 0.3 * n4(x * 0.01, z * 0.01) * 4, z * 0.012);
    const dune = Math.max(0, dn - 0.25) * 1.2 * (0.5 + 0.5 * fbm2(n5, x * 0.006, z * 0.006, 2));
    h += dune;
    const clay = MathUtils.clamp((-fbm2(n6, x * 0.008, z * 0.008, 3) - 0.18) * 3, 0, 1) * (1 - smooth(0.1, 0.5, dune)) * smooth(18, 45, r);
    h -= clay * 0.15;
    // the floor is firm, wind-scoured silt; loose rippled sand lies only in patches, on the drifts and in the lee of kaluts (c10, c15, c24)
    let sand = MathUtils.clamp((fbm2(n4, x * 0.011 + 3.1, z * 0.006 - 1.7, 3) - 0.08) * 3.2, 0, 1);
    sand = Math.max(sand * (1 - clay), MathUtils.clamp(dune * 2.5, 0, 1));
    let best = 0, rock = 0, top = 0, apron = 0, dd = 99, hk = -1, cav = 0;
    const arr = G.get(key(Math.floor(x / CELL), Math.floor(z / CELL)));
    if (arr) for (const k of arr) {
      const kh = kalut(k, x, z, ok);
      if (kh > best) { best = kh; rock = ok.rock; top = ok.top; dd = ok.d; hk = ok.Ht; cav = ok.cav; }
    }
    if (best > 0) {
      apron = dd > 0 ? 1 : 0;
      h = Math.max(h, best);
    }
    // the far mountains: a long hazy range on the right and ahead, lower and broken on the left
    if (r > 1000) {
      const az = Math.atan2(x, -z);
      const m = smooth(1010, 1135, r) * (1 - 0.25 * smooth(1135, 1150, r));
      // round the back (seen only when exploring) the range is read from x, z so it closes on itself behind us
      const wrap = smooth(1.2, 2.4, Math.abs(az)), ux = x * 0.0016, uz = z * 0.0016;
      const prof = MathUtils.lerp(0.5 + 0.5 * fbm2(n4, az * 1.6, 3.7, 4), 0.5 + 0.5 * fbm2(n4, ux, uz + 9, 4), wrap);
      const side = MathUtils.lerp(smooth(-0.9, 0.0, az) * 0.75 + 0.25, 0.55, wrap);
      const rid = MathUtils.lerp(1 - Math.abs(fbm2(n5, az * 5, r * 0.003, 2)), 1 - Math.abs(fbm2(n5, ux * 3, uz * 3, 2)), wrap);
      const rid2 = MathUtils.lerp(1 - Math.abs(n2(az * 30, r * 0.012)), 1 - Math.abs(n2(ux * 18, uz * 18)), wrap);
      h += m * side * prof * (34 + 16 * rid * rid + 3 * rid2);
    }
    if (best > 0.3) sand = Math.max(sand, (dd > 0 ? 0.55 : 0) * smooth(0.3, 3, best));
    if (o) { o.sand = sand; o.r = r; o.rock = rock; o.top = top; o.apron = apron; o.clay = best > 0.5 ? clay * (1 - smooth(0, 6, best)) : clay; o.dune = dune; o.kh = best; o.d = dd; o.Ht = hk; o.cav = cav; }
    return h;
  }
  return { land, K };
}
