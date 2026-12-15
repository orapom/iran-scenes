// The karan: the cone-shaped rocks of volcanic tuff (ash of Sahand, cut out by wind and rain) that the houses are dug
// into. No two are alike: each is a sugarloaf or a spire with a flared foot sunk in the slope, an uneven, flattened
// section, a tip that may be sharp, blunt or broken and skewed, a lean, and many vertical flutes with knife-edge ribs
// between rounded gullies (unevenly spaced, wandering a little, some deep, fading toward the tip), lumps and shoulders.
// All cones are written into one geometry; `surf` gives a point on any cone (for doors and windows) and `inside`
// tells whether a point lies within any cone (for the baked sun shadows). The side that faces the camera is sampled
// densely around; the back, which only shows at the silhouette, coarsely.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Vector3 } from 'three';

const TAU = Math.PI * 2;
const wrap = (a) => { a %= TAU; return a < 0 ? a + TAU : a; };
const adiff = (a, b) => { let d = Math.abs(wrap(a - b)); return Math.min(d, TAU - d); };
// the shape across the height t (0 foot, 1 tip): radius as a share of the foot radius
export function profile(t, blunt = 0.55, tipP = 2.4) {
  if (t >= 1) return 0;
  const tt = Math.max(0, t);
  let p = Math.pow(1 - Math.pow(tt, tipP), blunt) * (1 - 0.45 * tt * tt) * (1 - 0.25 * tt);
  if (t < 0.12) p *= 1 + 0.22 * Math.pow(1 - Math.max(0, t) / 0.12, 2);   // the flared foot
  return p;
}

export function makeCones(list, noise, camPos) {
  for (const c of list) {
    const r = c.rng;
    // flute crests: unevenly spaced around, about one every 2-3.5 m of the foot's girth
    const n = Math.max(7, Math.round(TAU * c.R / (2 + r() * 1.5)));
    const crest = []; for (let k = 0; k < n; k++) crest.push(wrap((k + (r() - 0.5) * 0.7) / n * TAU));
    crest.sort((a, b) => a - b);
    c.crests = crest; c.fAmp = crest.map(() => 0.05 + Math.pow(r(), 1.6) * 0.17);   // the depth of the gully after each crest
    c.fluteK = 0.7 + r() * 0.6;
    c.sx = r() * 50; c.sz = r() * 50;
    c.ell = 0.08 + r() * 0.2; c.ellPhi = r() * TAU; c.f3 = r() * 0.08; c.f3Phi = r() * TAU;
    const spire = r() < 0.5;
    c.tipP = spire ? 1.15 + r() * 0.5 : 1.8 + r() * 1.4;           // low: a spire (most); high: a sugarloaf
    if (spire) { c.blunt = 0.9 + r() * 0.45; c.R *= 0.82 + r() * 0.1; c.H *= 1.05 + r() * 0.15; }   // a slim, straight-flanked spire
    c.broken = r() < 0.3 ? 0.8 + r() * 0.12 : 1;                  // the tip snapped off at this height (jagged)
    c.shoulder = r() < 0.5 ? { t: 0.3 + r() * 0.35, a: 0.12 + r() * 0.2, phi: r() * TAU } : null;
    c.skew = [(r() - 0.5) * 0.35, (r() - 0.5) * 0.25];          // the top bends over
  }
  // the radius at angle th and height t, and how deep in a gully that point is (g, for darkening)
  const radius = (c, th, t) => {
    let k = profile(t, c.blunt, c.tipP);
    if (c.broken < 1 && t > c.broken) {   // a snapped tip: the stump's top is a rough, tilted, jagged plate
      const cut = c.broken + 0.05 * Math.cos(th - c.ellPhi) + 0.04 * (noise(Math.cos(th) * 3 + c.sx, Math.sin(th) * 3) - 0.5);
      k = t > cut ? profile(cut, c.blunt, c.tipP) * Math.max(0, 1 - (t - cut) / 0.03) : k;
    }
    const tt = Math.max(0, t), y = t * c.H;
    // the flutes wander a little as they run down
    const thw = th + (noise(c.sx + y * 0.05, c.sz) - 0.5) * 0.35;
    const cr = c.crests, n = cr.length;
    const w = wrap(thw);
    let j = 0; while (j < n && cr[j] <= w) j++;
    const a0 = j === 0 ? cr[n - 1] - TAU : cr[j - 1], a1 = j === n ? cr[0] + TAU : cr[j];
    const uu = Math.min(1, Math.max(0, (w - a0) / (a1 - a0)));
    const d = Math.min(uu, 1 - uu) * 2;                        // 0 on a crest, 1 at the bottom of the gully
    const amp = c.fAmp[(j + n - 1) % n] * c.fluteK;
    // a sharp crest (steep power), a rounded gully bottom
    const g = amp * (0.55 * Math.pow(d, 0.55) + 0.45 * (1 - (1 - d) * (1 - d)));
    // the gullies are deepest at mid height, fade at the foot (talus) and toward the tip
    const hk = Math.min(1, tt / 0.15) * (1 - Math.pow(tt, 3) * 0.75);
    k *= 1 - g * hk;
    // uneven section: an oval and a three-sided bulge
    k *= 1 + c.ell * Math.cos(2 * (th - c.ellPhi)) + c.f3 * Math.cos(3 * (th - c.f3Phi));
    const ct = Math.cos(th), st = Math.sin(th);
    k *= 1 + (noise(ct * 1.3 + c.sx, y * 0.13 + st * 1.3 + c.sz) - 0.5) * 0.42 + (noise(ct * 3.5 + c.sz, y * 0.4 + st * 3.5) - 0.5) * 0.14;
    // rough ledges and hollows a metre or so across, stronger low down where the rock is softer
    const rgh = noise(ct * 8 + c.sx * 2, y * 0.75 + st * 8);
    k *= 1 + (rgh - 0.5) * 0.09 * (1.2 - tt) - (rgh < 0.3 ? (0.3 - rgh) * 0.25 : 0);
    if (c.shoulder) { const dd = adiff(th, c.shoulder.phi); k *= 1 + c.shoulder.a * Math.exp(-((t - c.shoulder.t) ** 2) / 0.02) * Math.exp(-(dd * dd) / 0.8); }
    return { k: k * c.R, g: g * hk };
  };
  const centre = (c, t) => {
    const tt = Math.max(0, t), s = Math.pow(tt, 1.5) * c.H, s2 = Math.pow(tt, 3) * c.H;
    // the axis wanders a little (absolute metres), so a slim tip kinks and hooks instead of a ruled needle
    const wx = (noise(c.sx + t * 2.2, c.sz + 7) - 0.5) * 1.6 * tt, wz = (noise(c.sz + t * 2.2, c.sx + 3) - 0.5) * 1.0 * tt;
    return [c.x + c.lean[0] * s + c.skew[0] * s2 * 0.3 + wx, c.y0 + t * c.H, c.z + c.lean[1] * s + c.skew[1] * s2 * 0.3 + wz];
  };
  const surf = (c, th, t, out = new Vector3()) => { const [cx, cy, cz] = centre(c, t), { k } = radius(c, th, t); return out.set(cx + Math.cos(th) * k, cy, cz + Math.sin(th) * k); };

  const NT = 34, T0 = -0.18;
  const pos = [], uv = [], col = [], idx = [];
  for (const c of list) {
    const base = pos.length / 3;
    // around: dense on the side that faces the camera, coarse at the back
    const NR = Math.max(36, Math.min(110, Math.round(c.R * 8.5)));
    const facing = Math.atan2(camPos.z - c.z, camPos.x - c.x);
    const dens = (th) => (adiff(th, facing) < 1.95 ? 1 : 0.28);
    const M = 720, cum = [0]; for (let i = 0; i < M; i++) cum.push(cum[i] + dens((i + 0.5) / M * TAU + facing + Math.PI));
    const ths = []; for (let i = 0, q = 0; i <= NR; i++) { const target = i / NR * cum[M]; while (q < M - 1 && cum[q + 1] < target) q++; const f = (target - cum[q]) / (cum[q + 1] - cum[q] || 1); ths.push(((q + f) / M) * TAU + facing + Math.PI); }
    c.NR = NR;
    for (let j = 0; j <= NT; j++) {
      const t = j === NT ? 0.997 : T0 + (1 - T0) * (1 - Math.pow(1 - j / NT, 1.3)) * 0.995;
      const [cx, cy, cz] = centre(c, t);
      for (let i = 0; i <= NR; i++) {
        const th = i === NR ? ths[0] + TAU : ths[i], { k, g } = radius(c, th, t);
        pos.push(cx + Math.cos(th) * k, cy, cz + Math.sin(th) * k);
        uv.push(((th - ths[0]) / TAU) * Math.max(1, Math.round(TAU * c.R / 8)), cy / 8);
        // colour: the cone's own tint, darker in the gullies and at the foot, with soot/lichen patches and paler
        // weathered ribs; a little warmer and paler high up where the rain washes it
        const ao = (1 - g * 2.6) * (t < 0.12 ? 0.6 + 0.4 * Math.max(0, t) / 0.12 : 1) * (0.93 + 0.12 * Math.max(0, t));
        const pn = noise(Math.cos(th) * 2 + c.sz, cy * 0.12 + Math.sin(th) * 2);
        const patch = pn > 0.66 ? 0.8 : pn < 0.3 ? 1.06 : 1;
        const low = t < 0.35 ? 0.88 + 0.12 * Math.max(0, t) / 0.35 : 1;                          // the foot is darker, greyer
        const streak = noise(th * 9 + c.sx, cy * 0.02) > 0.7 ? 0.86 : 1;                            // rain streaks down the flutes
        const a = Math.max(0.32, ao) * patch * low * streak * (g < 0.01 ? 1.05 : 1);
        col.push(c.col[0] * a, c.col[1] * a * (patch < 1 ? 0.98 : 1), c.col[2] * a * (patch < 1 ? 0.95 : 1));
      }
    }
    for (let j = 0; j < NT; j++) for (let i = 0; i < NR; i++) {
      const a = base + j * (NR + 1) + i, b = a + 1, d = a + NR + 1, e = d + 1;
      idx.push(a, d, b, b, d, e);
    }
    const tip = pos.length / 3, [tx, ty, tz] = centre(c, 1); pos.push(tx, ty + 0.1, tz); uv.push(0.5, (ty + 0.1) / 8); col.push(c.col[0], c.col[1], c.col[2]);
    const top = base + NT * (NR + 1);
    for (let i = 0; i < NR; i++) idx.push(top + i, tip, top + i + 1);
    c.vBase = base; c.vCount = tip + 1 - base;
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.setIndex(new Uint32BufferAttribute(idx, 1));
  g.computeVertexNormals();
  // the seam (i = 0 and i = NR) gets the same normal on both sides
  const nr = g.attributes.normal;
  for (const c of list) for (let j = 0; j <= NT; j++) {
    const a = c.vBase + j * (c.NR + 1), b = a + c.NR;
    const nx = nr.getX(a) + nr.getX(b), ny = nr.getY(a) + nr.getY(b), nz = nr.getZ(a) + nr.getZ(b), l = Math.hypot(nx, ny, nz) || 1;
    nr.setXYZ(a, nx / l, ny / l, nz / l); nr.setXYZ(b, nx / l, ny / l, nz / l);
  }
  // vertex -> cone, for the shadow bake
  const owners = new Int32Array(pos.length / 3); list.forEach((c, k) => owners.fill(k, c.vBase, c.vBase + c.vCount));

  // a coarse grid of the cones over x/z, for the shadow test
  const CELLS = 12, grid = new Map();
  for (const c of list) {
    const ext = c.R * 1.5 + Math.hypot(c.lean[0], c.lean[1]) * c.H + 0.3 * c.H * Math.hypot(c.skew[0], c.skew[1]);
    for (let gx = Math.floor((c.x - ext) / CELLS); gx <= Math.floor((c.x + ext) / CELLS); gx++)
      for (let gz = Math.floor((c.z - ext) / CELLS); gz <= Math.floor((c.z + ext) / CELLS); gz++) {
        const key = gx * 10007 + gz; if (!grid.has(key)) grid.set(key, []); grid.get(key).push(c);
      }
  }
  // is a point inside any cone (but `skip`)? approximate: a smooth cone of the profile, a little slimmer
  const inside = (x, y, z, skip) => {
    const cell = grid.get(Math.floor(x / CELLS) * 10007 + Math.floor(z / CELLS)); if (!cell) return false;
    for (const c of cell) {
      if (c === skip) continue;
      const t = (y - c.y0) / c.H; if (t < -0.1 || t > 1) continue;
      const tt = Math.max(0, t), s1 = Math.pow(tt, 1.5) * c.H, s2 = tt * tt * tt * c.H * 0.3;   // the axis without its small wander
      const cx = c.x + c.lean[0] * s1 + c.skew[0] * s2, cz = c.z + c.lean[1] * s1 + c.skew[1] * s2, rr = profile(t, c.blunt, c.tipP) * c.R * 0.9;
      if ((x - cx) ** 2 + (z - cz) ** 2 < rr * rr) return true;
    }
    return false;
  };
  return { geometry: g, surf, centre, radius, inside, owner: (i) => list[owners[i]] };
}

// Bake the sun's shadows (from the cones only) into a geometry's vertex colours: march from each vertex toward the
// sun and darken it where the ray passes through a cone. `owner(i)` returns the cone a vertex belongs to (or null).
export function bakeShadows(g, inside, sun, strength, owner = () => null) {
  const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (n.getX(i) * sun.x + n.getY(i) * sun.y + n.getZ(i) * sun.z < -0.05) continue;   // faces away: dark anyway
    const own = owner(i);
    let lit = 1;
    for (let k = 0; k < 12; k++) {
      const d = 0.8 + k * k * 0.45 + k * 1.2;
      if (inside(x + sun.x * d, y + sun.y * d, z + sun.z * d, own)) { lit = 0; break; }
    }
    if (!lit) { const s = 1 - strength; c.setXYZ(i, c.getX(i) * s, c.getY(i) * s, c.getZ(i) * s * 1.06); }
  }
  c.needsUpdate = true;
}
