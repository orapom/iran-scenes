// The karan: the cone-shaped rocks of volcanic tuff (ash of Sahand, cut out by wind and rain) that the houses are dug
// into. Each cone is a sugarloaf: a wide flared foot sunk in the slope, flanks that steepen toward a blunt rounded tip,
// a slight lean downhill, vertical erosion flutes all round (deeper toward the foot), lumps and shoulders, and now and
// then a second fused peak. All cones are written into one geometry; `surf` gives a point and normal on any cone (for
// doors and windows), and `inside` tells whether a point lies within any cone (for the baked sun shadows).
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Vector3 } from 'three';

const TAU = Math.PI * 2;
// the shape across the height t (0 foot, 1 tip): radius as a share of the foot radius
export function profile(t, blunt = 0.55) {
  if (t >= 1) return 0;
  const tt = Math.max(0, t);
  let p = Math.pow(1 - Math.pow(tt, 2.4), blunt) * (1 - 0.5 * tt * tt) * (1 - 0.25 * tt);
  if (t < 0.1) p *= 1 + 0.18 * Math.pow(1 - Math.max(0, t) / 0.1, 2);   // the flared foot
  return p;
}

export function makeCones(list, noise) {
  // per cone: the grooves around it and its lumps
  for (const c of list) {
    const r = c.rng, n = 8 + Math.floor(r() * 6);
    c.grooves = Array.from({ length: n }, () => ({ phi: r() * TAU, w: 0.06 + r() * 0.12, a: 0.07 + r() * 0.15 }));
    c.sx = r() * 50; c.sz = r() * 50;
    c.shoulder = r() < 0.45 ? { t: 0.35 + r() * 0.3, a: 0.12 + r() * 0.15, phi: r() * TAU } : null;
  }
  const radius = (c, th, t) => {
    let k = profile(t, c.blunt);
    const ct = Math.cos(th), st = Math.sin(th);
    let g = 0;
    for (const q of c.grooves) { let d = Math.abs(((th - q.phi) % TAU + TAU) % TAU); d = Math.min(d, TAU - d); const e = d / q.w; g += q.a * Math.max(0, 1 - e) ** 1.5 + q.a * 0.35 * Math.exp(-e * e * 0.3); }
    k *= 1 - g * (0.55 + 0.45 * (1 - Math.max(0, t)));
    const y = t * c.H;
    k *= 1 + (noise(ct * 1.4 + c.sx, y * 0.16 + st * 1.4 + c.sz) - 0.5) * 0.38 + (noise(ct * 4 + c.sz, y * 0.5 + st * 4) - 0.5) * 0.12;
    if (c.shoulder) { let d = Math.abs(((th - c.shoulder.phi) % TAU + TAU) % TAU); d = Math.min(d, TAU - d); k *= 1 + c.shoulder.a * Math.exp(-((t - c.shoulder.t) ** 2) / 0.02) * Math.exp(-(d * d) / 0.8); }
    return { k: k * c.R, g };
  };
  const centre = (c, t) => { const s = Math.pow(Math.max(0, t), 1.5) * c.H; return [c.x + c.lean[0] * s, c.y0 + t * c.H, c.z + c.lean[1] * s]; };
  const surf = (c, th, t, out = new Vector3()) => { const [cx, cy, cz] = centre(c, t), { k } = radius(c, th, t); return out.set(cx + Math.cos(th) * k, cy, cz + Math.sin(th) * k); };

  const NR = 48, NT = 30, T0 = -0.18;
  const pos = [], uv = [], col = [], idx = [], grooveA = [];
  for (const c of list) {
    const base = pos.length / 3, nU = Math.max(1, Math.round(TAU * c.R * 0.75 / 8));
    for (let j = 0; j <= NT; j++) {
      const t = j === NT ? 0.998 : T0 + (1 - T0) * (1 - Math.pow(1 - j / NT, 1.25)) * 0.995;
      for (let i = 0; i <= NR; i++) {
        const th = (i / NR) * TAU, { k, g } = radius(c, th, t), [cx, cy, cz] = centre(c, t);
        pos.push(cx + Math.cos(th) * k, cy, cz + Math.sin(th) * k);
        uv.push((i / NR) * nU, cy / 8);
        // colour: the cone's own tint, darker in the grooves, at the foot and in a few soot/lichen patches; paler high up
        const ao = (1 - g * 2.2) * (t < 0.12 ? 0.62 + 0.38 * Math.max(0, t) / 0.12 : 1) * (0.94 + 0.12 * Math.max(0, t));
        const patch = noise(Math.cos(th) * 2 + c.sz, cy * 0.12 + Math.sin(th) * 2) > 0.68 ? 0.82 : 1;
        const a = Math.max(0.35, ao) * patch;
        col.push(c.col[0] * a, c.col[1] * a, c.col[2] * a); grooveA.push(g);
      }
    }
    for (let j = 0; j < NT; j++) for (let i = 0; i < NR; i++) {
      const a = base + j * (NR + 1) + i, b = a + 1, d = a + NR + 1, e = d + 1;
      idx.push(a, d, b, b, d, e);
    }
    // close the tip
    const tip = pos.length / 3, [tx, ty, tz] = centre(c, 1); pos.push(tx, ty + 0.15, tz); uv.push(0.5, (ty + 0.15) / 8); col.push(c.col[0], c.col[1], c.col[2]); grooveA.push(0);
    const top = base + NT * (NR + 1);
    for (let i = 0; i < NR; i++) idx.push(top + i, tip, top + i + 1);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.setIndex(new Uint32BufferAttribute(idx, 1));
  g.computeVertexNormals();
  // the seam (i = 0 and i = NR) gets the same normal on both sides
  const nr = g.attributes.normal;
  for (let s = 0, per = (NT + 1) * (NR + 1) + 1; s < list.length; s++) for (let j = 0; j <= NT; j++) {
    const a = s * per + j * (NR + 1), b = a + NR;
    const nx = nr.getX(a) + nr.getX(b), ny = nr.getY(a) + nr.getY(b), nz = nr.getZ(a) + nr.getZ(b), l = Math.hypot(nx, ny, nz) || 1;
    nr.setXYZ(a, nx / l, ny / l, nz / l); nr.setXYZ(b, nx / l, ny / l, nz / l);
  }

  // a coarse grid of the cones over x/z, for the shadow test
  const CELLS = 12, grid = new Map();
  for (const c of list) {
    const ext = c.R * 1.4 + Math.hypot(c.lean[0], c.lean[1]) * c.H;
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
      const [cx, , cz] = centre(c, t), rr = profile(t, c.blunt) * c.R * 0.92;
      if ((x - cx) ** 2 + (z - cz) ** 2 < rr * rr) return true;
    }
    return false;
  };
  return { geometry: g, surf, centre, radius, inside, perCone: (NT + 1) * (NR + 1) + 1 };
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
