// The karan: the rocks of volcanic tuff (ash of Sahand, cut out by wind and rain) that the houses are dug into. Seen
// from across the valley they are not neat fluted cones but blunt, lumpy thumbs and bullets of pale grey-pink tuff,
// fused at their feet into masses, some with split crowns, a few with a snapped top. Each has a handful of deep
// irregular clefts (not even flutes), horizontal notches where a softer ash layer weathered back, bulges and
// overhangs, and rounded dark hollows scooped by the wind or dug by people.
// All cones are written into one geometry; `surf` gives a point on any cone (for doors and windows) and `inside`
// tells whether a point lies within any cone (for the baked sun shadows). The side that faces the camera is sampled
// densely around; the back, which only shows at the silhouette, coarsely.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Vector3 } from 'three';

const TAU = Math.PI * 2;
const wrap = (a) => { a %= TAU; return a < 0 ? a + TAU : a; };
const adiff = (a, b) => { const d = Math.abs(wrap(a - b)); return Math.min(d, TAU - d); };
// the shape across the height t (0 foot, 1 tip): radius as a share of the foot radius. A high tipP with a low blunt
// gives a rounded dome (a thumb); a lower tipP a blunt point.
export function profile(t, blunt = 0.55, tipP = 2.4) {
  if (t >= 1) return 0;
  const tt = Math.max(0, t);
  let p = Math.pow(1 - Math.pow(tt, tipP), blunt) * (1 - 0.32 * tt * tt) * (1 - 0.18 * tt);
  if (t < 0.14) p *= 1 + 0.3 * Math.pow(1 - Math.max(0, t) / 0.14, 2);   // the flared foot (talus and the fused base)
  return p;
}

export function makeCones(list, noise, camPos) {
  for (const c of list) {
    const r = c.rng;
    const facing = Math.atan2(camPos.z - c.z, camPos.x - c.x);
    c.sx = r() * 50; c.sz = r() * 50;
    c.ell = 0.05 + r() * 0.18; c.ellPhi = r() * TAU; c.f3 = r() * 0.1; c.f3Phi = r() * TAU;
    if (c.mass) { c.tipP = 2.6 + r(); c.blunt = 0.42 + r() * 0.1; }               // the rounded rock mass a cluster stands on
    else if (r() < 0.8) { c.tipP = 2.3 + r() * 1.8; c.blunt = 0.38 + r() * 0.22; }   // a thumb with a rounded top
    else { c.tipP = 1.8 + r() * 0.5; c.blunt = 0.5 + r() * 0.2; }                 // a bullet with a blunt point
    c.broken = !c.mass && r() < 0.22 ? 0.78 + r() * 0.14 : 1;                         // the top snapped off (jagged)
    // a few deep clefts, unevenly placed, of different depth and length, wandering as they run down
    c.clefts = [];
    const nC = c.mass ? 2 + Math.floor(r() * 3) : 2 + Math.floor(r() * 4);
    for (let k = 0; k < nC; k++) c.clefts.push({ th: r() * TAU, w: 0.07 + r() * 0.14, d: 0.1 + Math.pow(r(), 0.7) * 0.28, t0: r() * 0.25, t1: 0.55 + r() * 0.5, wa: (r() - 0.5) * 0.8 });
    // notches: a softer ash layer weathered back into a horizontal groove, over part of the girth
    c.notches = [];
    for (let k = 0, n = Math.floor(r() * 3.4); k < n; k++) c.notches.push({ t: 0.18 + r() * 0.6, w: 0.012 + r() * 0.025, d: 0.05 + r() * 0.1, th: r() * TAU, span: 0.6 + r() * 1.8 });
    // bulges and overhangs: a lump of harder rock standing out
    c.bulges = [];
    for (let k = 0, n = 1 + Math.floor(r() * 3); k < n; k++) c.bulges.push({ t: 0.2 + r() * 0.6, th: r() * TAU, a: 0.08 + r() * 0.16, st: 0.06 + r() * 0.1, sa: 0.4 + r() * 0.6 });
    // rounded hollows on the side we see (scooped by the wind, or old rooms), dark inside
    c.holes = [];
    // most at the lived-in heights low down, a few big scoops higher; many cones have none
    if (!c.mass && r() < 0.75) for (let k = 0, n = Math.floor(c.H / 10 + r() * 2.2); k < n; k++) {
      const t = 0.12 + Math.pow(r(), 1.4) * 0.6, size = 0.5 + Math.pow(r(), 2.2) * 2.4, rad = Math.max(1, c.R * profile(t, c.blunt, c.tipP));
      c.holes.push({ t, th: facing + (r() - 0.5) * 2.4, st: size / c.H, sa: size / rad, d: Math.min(0.7, size * 0.45) / rad });
    }
    c.shoulder = r() < 0.4 ? { t: 0.3 + r() * 0.35, a: 0.1 + r() * 0.18, phi: r() * TAU } : null;
    c.skew = [(r() - 0.5) * 0.3, (r() - 0.5) * 0.22];
  }
  // the radius at angle th and height t, and how dark that point is from clefts and hollows (g: 0 open .. 1 deep)
  const radius = (c, th, t) => {
    let k = profile(t, c.blunt, c.tipP);
    if (c.broken < 1 && t > c.broken) {   // a snapped top: a rough, tilted, jagged plate
      const cut = c.broken + 0.05 * Math.cos(th - c.ellPhi) + 0.05 * (noise(Math.cos(th) * 3 + c.sx, Math.sin(th) * 3) - 0.5);
      k = t > cut ? profile(cut, c.blunt, c.tipP) * Math.max(0, 1 - (t - cut) / 0.03) : k;
    }
    const tt = Math.max(0, t), y = t * c.H, ct = Math.cos(th), st = Math.sin(th);
    let g = 0;
    // the clefts: a V that opens into a rounded gully, fading at its ends
    for (const q of c.clefts) {
      if (tt < q.t0 - 0.08 || tt > q.t1 + 0.08) continue;
      const a0 = q.th + q.wa * tt; if (adiff(th, a0) > q.w + 0.16) continue;
      const a = adiff(th, a0 + (noise(c.sx + y * 0.08, q.th * 3) - 0.5) * 0.3);
      if (a > q.w) continue;
      const e = Math.min(1, (tt - q.t0 + 0.08) / 0.12, (q.t1 + 0.08 - tt) / 0.12);
      const v = (1 - a / q.w), f = q.d * e * (0.6 * v * v + 0.4 * Math.sqrt(v));
      k *= 1 - f; g = Math.max(g, f * 2.4);
    }
    for (const q of c.notches) {
      const dt = Math.abs(tt - q.t); if (dt > q.w * 2) continue;
      const a = adiff(th, q.th); if (a > q.span) continue;
      const f = q.d * Math.exp(-(dt * dt) / (q.w * q.w)) * Math.min(1, (q.span - a) / 0.3);
      // the groove is cut under a lip: deepest just below its middle
      k *= 1 - f; g = Math.max(g, f * (tt < q.t ? 3.2 : 1.6));
    }
    for (const q of c.bulges) { const a = adiff(th, q.th); k *= 1 + q.a * Math.exp(-((tt - q.t) ** 2) / (q.st * q.st) - (a * a) / (q.sa * q.sa)); }
    for (const q of c.holes) {
      const a = adiff(th, q.th) / q.sa, b = (tt - q.t) / q.st; const d2 = a * a + b * b * 0.8; if (d2 > 1.6) continue;
      if (d2 < 1) { const f = q.d * Math.pow(1 - d2, 0.6); k *= 1 - f; g = Math.max(g, 0.2 + 0.35 * (1 - d2)); }
      else g = Math.max(g, 0.15 * (1.6 - d2));                         // the worn lip around it
    }
    // uneven section: an oval and a three-sided bulge
    k *= 1 + c.ell * Math.cos(2 * (th - c.ellPhi)) + c.f3 * Math.cos(3 * (th - c.f3Phi));
    // big lumps (the rock is knobbly, not smooth), then smaller knobs and rough scars, stronger low down
    k *= 1 + (noise(ct * 1.1 + c.sx, y * 0.09 + st * 1.1 + c.sz) - 0.5) * 0.5;
    k *= 1 + (noise(ct * 2.6 + c.sz, y * 0.22 + st * 2.6) - 0.5) * 0.24;
    const rgh = noise(ct * 7 + c.sx * 2, y * 0.6 + st * 7);
    k *= 1 + (rgh - 0.5) * 0.12 * (1.25 - tt) - (rgh < 0.3 ? (0.3 - rgh) * 0.3 : 0);
    if (rgh < 0.3) g = Math.max(g, (0.3 - rgh) * 1.2);
    if (c.shoulder) { const dd = adiff(th, c.shoulder.phi); k *= 1 + c.shoulder.a * Math.exp(-((t - c.shoulder.t) ** 2) / 0.02) * Math.exp(-(dd * dd) / 0.8); }
    return { k: k * c.R, g: Math.min(1, g) };
  };
  const centre = (c, t) => {
    const tt = Math.max(0, t), s = Math.pow(tt, 1.5) * c.H, s2 = Math.pow(tt, 3) * c.H;
    const wx = (noise(c.sx + t * 2.2, c.sz + 7) - 0.5) * 1.2 * tt, wz = (noise(c.sz + t * 2.2, c.sx + 3) - 0.5) * 0.8 * tt;
    return [c.x + c.lean[0] * s + c.skew[0] * s2 * 0.3 + wx, c.y0 + t * c.H, c.z + c.lean[1] * s + c.skew[1] * s2 * 0.3 + wz];
  };
  const surf = (c, th, t, out = new Vector3()) => { const [cx, cy, cz] = centre(c, t), { k } = radius(c, th, t); return out.set(cx + Math.cos(th) * k, cy, cz + Math.sin(th) * k); };

  const T0 = -0.18;
  const pos = [], uv = [], col = [], idx = [];
  for (const c of list) {
    const base = pos.length / 3;
    const NT = Math.max(18, Math.min(42, Math.round(c.H * 1.3)));
    const NR = Math.max(26, Math.min(96, Math.round(c.R * 9.5)));
    const facing = Math.atan2(camPos.z - c.z, camPos.x - c.x);
    const dens = (th) => (adiff(th, facing) < 1.95 ? 1 : 0.25);
    const M = 720, cum = [0]; for (let i = 0; i < M; i++) cum.push(cum[i] + dens((i + 0.5) / M * TAU + facing + Math.PI));
    const ths = []; for (let i = 0, q = 0; i <= NR; i++) { const target = i / NR * cum[M]; while (q < M - 1 && cum[q + 1] < target) q++; const f = (target - cum[q]) / (cum[q + 1] - cum[q] || 1); ths.push(((q + f) / M) * TAU + facing + Math.PI); }
    c.NR = NR; c.NT = NT;
    // colour patches: paler grey-pink weathered rind, warmer ochre stains, grey lichen, soot round the lived-in holes
    for (let j = 0; j <= NT; j++) {
      const t = j === NT ? 0.997 : T0 + (1 - T0) * (1 - Math.pow(1 - j / NT, 1.25)) * 0.995;
      const [cx, cy, cz] = centre(c, t);
      for (let i = 0; i <= NR; i++) {
        const th = i === NR ? ths[0] + TAU : ths[i], { k, g } = radius(c, th, t);
        pos.push(cx + Math.cos(th) * k, cy, cz + Math.sin(th) * k);
        uv.push(((th - ths[0]) / TAU) * Math.max(1, Math.round(TAU * c.R / 8)), cy / 8);
        const tt = Math.max(0, t), ct = Math.cos(th), st = Math.sin(th);
        const ao = (1 - g * 0.78) * (t < 0.1 ? 0.72 + 0.28 * Math.max(0, t) / 0.1 : 1);
        const pn = noise(ct * 1.6 + c.sz, cy * 0.1 + st * 1.6), pn2 = noise(ct * 4 + c.sx, cy * 0.3 + st * 4);
        let cr = c.col[0], cg = c.col[1], cb = c.col[2];
        if (pn > 0.6) { const f = Math.min(1, (pn - 0.6) * 4) * 0.5; cr *= 1 + 0.07 * f; cg *= 1 + 0.03 * f; cb *= 1 - 0.06 * f; }   // warm ochre
        if (pn < 0.38) { const f = Math.min(1, (0.38 - pn) * 4) * 0.4; cr *= 1 - 0.05 * f; cg *= 1 - 0.02 * f; cb *= 1 + 0.02 * f; }  // greyer
        const rind = 1 + 0.07 * tt + (pn2 > 0.62 ? 0.06 : 0) - (pn2 < 0.3 ? 0.07 : 0);
        // rain stains below the clefts and hollows, and the darker, greyer foot
        let stain = 1; for (const q of c.holes) if (tt < q.t && adiff(th, q.th) < q.sa * 0.5 && q.t - tt < 0.25) stain = Math.min(stain, 0.86 + 0.14 * (q.t - tt) / 0.25);
        const foot = t < 0.3 ? 0.86 + 0.14 * Math.max(0, t) / 0.3 : 1;
        const a = Math.max(0.2, ao) * rind * stain * foot;
        col.push(cr * a, cg * a, cb * a);
      }
    }
    for (let j = 0; j < NT; j++) for (let i = 0; i < NR; i++) {
      const a = base + j * (NR + 1) + i, b = a + 1, d = a + NR + 1, e = d + 1;
      idx.push(a, d, b, b, d, e);
    }
    const tip = pos.length / 3, [tx, ty, tz] = centre(c, 1); pos.push(tx, ty + 0.05, tz); uv.push(0.5, (ty + 0.05) / 8); col.push(c.col[0] * 1.05, c.col[1] * 1.05, c.col[2] * 1.05);
    const top = base + NT * (NR + 1);
    for (let i = 0; i < NR; i++) idx.push(top + i, tip, top + i + 1);
    c.vBase = base; c.vCount = tip + 1 - base;
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.setIndex(new Uint32BufferAttribute(idx, 1));
  g.computeVertexNormals();
  const nr = g.attributes.normal;
  for (const c of list) for (let j = 0; j <= c.NT; j++) {
    const a = c.vBase + j * (c.NR + 1), b = a + c.NR;
    const nx = nr.getX(a) + nr.getX(b), ny = nr.getY(a) + nr.getY(b), nz = nr.getZ(a) + nr.getZ(b), l = Math.hypot(nx, ny, nz) || 1;
    nr.setXYZ(a, nx / l, ny / l, nz / l); nr.setXYZ(b, nx / l, ny / l, nz / l);
  }
  const owners = new Int32Array(pos.length / 3); list.forEach((c, k) => owners.fill(k, c.vBase, c.vBase + c.vCount));

  const CELLS = 12, grid = new Map();
  for (const c of list) {
    const ext = c.R * 1.6 + Math.hypot(c.lean[0], c.lean[1]) * c.H + 0.3 * c.H * Math.hypot(c.skew[0], c.skew[1]);
    for (let gx = Math.floor((c.x - ext) / CELLS); gx <= Math.floor((c.x + ext) / CELLS); gx++)
      for (let gz = Math.floor((c.z - ext) / CELLS); gz <= Math.floor((c.z + ext) / CELLS); gz++) {
        const key = gx * 10007 + gz; if (!grid.has(key)) grid.set(key, []); grid.get(key).push(c);
      }
  }
  const inside = (x, y, z, skip) => {
    const cell = grid.get(Math.floor(x / CELLS) * 10007 + Math.floor(z / CELLS)); if (!cell) return false;
    for (const c of cell) {
      if (c === skip) continue;
      const t = (y - c.y0) / c.H; if (t < -0.1 || t > 1) continue;
      const tt = Math.max(0, t), s1 = Math.pow(tt, 1.5) * c.H, s2 = tt * tt * tt * c.H * 0.3;
      const cx = c.x + c.lean[0] * s1 + c.skew[0] * s2, cz = c.z + c.lean[1] * s1 + c.skew[1] * s2, rr = profile(t, c.blunt, c.tipP) * c.R * 0.9;
      if ((x - cx) ** 2 + (z - cz) ** 2 < rr * rr) return true;
    }
    return false;
  };
  return { geometry: g, surf, centre, radius, inside, owner: (i) => list[owners[i]] };
}

// Bake the sun's shadows (from the cones only) into a geometry's vertex colours: march from each vertex toward the
// sun and darken it where the ray passes through a cone. `owner(i)` returns the cone a vertex belongs to (or null).
export function bakeShadows(g, inside, sun, strength, owner = () => null, cam = null) {
  const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (n.getX(i) * sun.x + n.getY(i) * sun.y + n.getZ(i) * sun.z < -0.05) continue;
    // faces turned away from the camera only show at the silhouette: not worth the march
    if (cam && n.getX(i) * (cam.x - x) + n.getY(i) * (cam.y - y) + n.getZ(i) * (cam.z - z) < 0) continue;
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
