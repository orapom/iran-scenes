// The Kaluts' layout and the height of the land. The yardangs stand in long rows along the wind (from the NNW): each is
// a ridge with a blunt, high "castle" head facing the wind (toward us) and a body that steps down to a tapering tail.
// Their walls are near vertical, fluted by sand-blast into narrow columns and alcoves, layered in benches; their feet
// sit on ramps of fallen sediment and sand; the corridors between them are flat floors of sand and cracked clay.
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
  // the near hand-placed ones win over generated ones that would overlap them
  return out.filter((k, i) => i < 10 || !out.slice(0, 10).some((h) => Math.abs(h.x - k.x) < h.W + k.W + 40 && k.z < h.z + 60 && k.z > h.z - h.L - 80));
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
    const ba = Math.min(2.2 * s, W * 0.25);
    d += (1 - Math.abs(b)) * ba - ba * 0.5 + (Math.abs(f) - 0.5) * Math.min(0.3 * s, W * 0.05);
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
    o.rock = rock; o.d = d; o.c = c; o.Ht = Ht; o.cav = (Math.abs(b) - 0.5) * 0.6 + (0.5 - Math.abs(f)) * 0.4;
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
      const prof = 0.5 + 0.5 * fbm2(n4, az * 1.6, 3.7, 4);
      const side = smooth(-0.9, 0.0, az) * 0.75 + 0.25;
      const rid = 1 - Math.abs(fbm2(n5, az * 5, r * 0.003, 2)), rid2 = 1 - Math.abs(n2(az * 30, r * 0.012));
      h += m * side * prof * (34 + 16 * rid * rid + 3 * rid2);
    }
    if (o) { o.r = r; o.rock = rock; o.top = top; o.apron = apron; o.clay = best > 0.5 ? clay * (1 - smooth(0, 6, best)) : clay; o.dune = dune; o.kh = best; o.d = dd; o.Ht = hk; o.cav = cav; }
    return h;
  }
  return { land, K };
}
