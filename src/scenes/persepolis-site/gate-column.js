// The columns of the Gate of All Nations (terrace frame, returned as plain geometry for gate.js). Measured: 16.66 m
// from the floor to the top of the double bulls (the report: the SW column stands to 14.86 m, the missing bull unit
// was ~1.80 m); the base (the report's NE base, 1:40): a round plinth 1.9 m across, the bell 0.97 m high from
// 1.88 to 1.58 m across, carved in upright tongues, a torus 1.42 m across, then the shaft, ~1.30 m across at the
// foot with 48 sharp-edged flutes; the composite capital in photographs of the standing ones: a ring, the calyx of
// drooping leaves, the upright bell of palm leaves, the tall block with paired volutes rolled out on each face at its
// foot and head, and on top the two bulls' foreparts back to back (only on the re-erected SE column today).
import { BufferGeometry, Float32BufferAttribute, BoxGeometry, CylinderGeometry, Matrix4 } from 'three';

// a turned solid: rings [y, r] with a flute or petal count and depth per ring; segs around
function lathe(rings, { segs = 96, n = 0, depth = () => 0, shape = 'flute', y0 = 0, bid = 0 } = {}) {
  const pos = [], nor = [], af = [], ab = [], idx = [];
  const R = (k, a) => {
    const [y, r] = rings[k], d = depth(k);
    if (!n || !d) return r;
    const f = (a / (Math.PI * 2)) * n, t = f - Math.floor(f);
    if (shape === 'flute') return r - d * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2));     // concave flutes, sharp arrises
    return r + d * (Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)) - 0.6);                       // convex tongues / leaves
  };
  for (let k = 0; k < rings.length; k++) for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2, r = R(k, a), y = rings[k][1] !== undefined ? rings[k][0] : 0;
    pos.push(Math.cos(a) * r, y, Math.sin(a) * r); nor.push(0, 0, 0); af.push(y + y0, 50, 1000, 100); ab.push(bid);
  }
  const W = segs + 1;
  for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < segs; i++) {
    const a = k * W + i, b = a + 1, c = a + W, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
  g.setAttribute('aF', new Float32BufferAttribute(af, 4)); g.setAttribute('aB', new Float32BufferAttribute(ab, 1));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
// a profile from (y, r) points smoothly sampled
const prof = (pts, steps = 4) => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const [ya, ra] = pts[i], [yb, rb] = pts[i + 1]; for (let s = 0; s < steps; s++) { const t = s / steps, e = t * t * (3 - 2 * t); out.push([ya + (yb - ya) * t, ra + (rb - ra) * (pts[i][2] === 'c' ? e : t)]); } } out.push(pts[pts.length - 1].slice(0, 2)); return out; };

// shaftTop set so the volute block's top stands at 14.86 m (the report's SW column; satellite shadows agree)
export const COL = { H: 16.66, base: 1.25, shaftTop: 10.0, r0: 0.65, r1: 0.6 };

// parts of one column as [geometry, matrix-free placement y] in the column's own frame (y up from the floor)
// top: 'full' (with the bulls), 'volutes' (to the top of the volute block), 'broken' (the volutes partly lost),
// 'base' (the base only)
export function columnParts(top, seed = 1) {
  const parts = [];
  // the base: plinth, fluted bell (24 tongues), torus, fillet
  parts.push(lathe(prof([[0, 0.95], [0.06, 0.95], [0.06, 0.94, 'c'], [0.5, 0.9, 'c'], [1.02, 0.79], [1.02, 0.72]], 4), { n: 24, depth: (k) => (k > 1 && k < 10 ? 0.035 : 0), shape: 'tongue', bid: seed }));
  parts.push(lathe(prof([[1.02, 0.66], [1.06, 0.7, 'c'], [1.12, 0.715, 'c'], [1.18, 0.7, 'c'], [1.22, 0.66], [1.25, 0.655]], 3), { bid: seed + 1 }));
  if (top === 'base') return parts;
  // the shaft: 48 flutes, a slight taper
  const sh = []; for (let i = 0; i <= 8; i++) { const t = i / 8; sh.push([COL.base + (COL.shaftTop - COL.base) * t, COL.r0 + (COL.r1 - COL.r0) * t]); }
  parts.push(lathe(sh, { segs: 192, n: 48, depth: () => 0.045, bid: seed + 2 }));
  // the capital
  const y = COL.shaftTop;
  parts.push(lathe(prof([[y, 0.61], [y + 0.04, 0.68], [y + 0.1, 0.68], [y + 0.12, 0.62]], 2), { bid: seed + 3 }));                     // ring
  // the calyx of drooping leaves: wide at its foot where the leaf tips hang, narrowing up to a neck
  parts.push(lathe(prof([[y + 0.12, 0.62], [y + 0.14, 0.82], [y + 0.32, 0.84, 'c'], [y + 0.75, 0.72, 'c'], [y + 1.0, 0.6], [y + 1.08, 0.56]], 4), { n: 16, depth: (k) => (k > 1 && k < 12 ? 0.07 : 0), shape: 'tongue', bid: seed + 4 }));
  // the upright bell of palm leaves, flaring to its rim
  parts.push(lathe(prof([[y + 1.08, 0.56], [y + 1.3, 0.6, 'c'], [y + 1.9, 0.75, 'c'], [y + 2.35, 0.93, 'c'], [y + 2.5, 0.95], [y + 2.52, 0.6]], 4), { n: 20, depth: (k) => (k > 1 && k < 13 ? 0.06 : 0), shape: 'tongue', bid: seed + 5 }));
  // the volute block: at its foot and head, on each face, a pair of scrolls rolled out (their eyes to the front)
  // under a bolster; between them a narrower square core
  const vb = (g, x, yy, z, rx = 0, rz = 0, ry = 0) => { g.applyMatrix4(new Matrix4().makeRotationX(rx)).applyMatrix4(new Matrix4().makeRotationZ(rz)).translate(x, yy, z).applyMatrix4(new Matrix4().makeRotationY(ry)); return tagH(g, seed + 6); };
  const yv0 = y + 2.54, zones = top === 'broken' ? [0] : [0, 1], z0 = [[yv0, yv0 + 0.92], [yv0 + 1.67, yv0 + 2.32 + 0.0]];
  parts.push(vb(new BoxGeometry(1.0, 0.92, 1.0), 0, yv0 + 0.46, 0));
  parts.push(vb(new BoxGeometry(0.76, 0.75, 0.76), 0, yv0 + 0.92 + 0.375, 0));
  if (top !== 'broken') parts.push(vb(new BoxGeometry(1.0, 0.65, 1.0), 0, yv0 + 1.67 + 0.325, 0));
  // 'stump': the volutes whole and a broken stump of the lost bull unit on them (the NW column: its shadow on the
  // satellite view is ~0.7 m longer than the SW one's)
  if (top === 'stump') { parts.push(vb(new BoxGeometry(0.95, 0.42, 0.62), 0.04, yv0 + 2.32 + 0.21, 0.05)); parts.push(vb(new BoxGeometry(0.5, 0.25, 0.4), -0.18, yv0 + 2.32 + 0.54, -0.04)); }
  else parts.push(vb(new BoxGeometry(0.9, 0.3, 0.7), 0.05, yv0 + 1.67 + 0.15, -0.1));   // a broken stump of the upper zone
  for (const zi of zones) {
    const [a, b] = z0[zi], ym = (a + b) / 2;
    for (let f = 0; f < 4; f++) {
      const ang = (f * Math.PI) / 2;
      for (const s of [-1, 1]) parts.push(vb(new CylinderGeometry(0.235, 0.235, 0.2, 18), s * 0.3, ym - 0.06, 0.58, Math.PI / 2, 0, ang));
      parts.push(vb(new CylinderGeometry(0.13, 0.13, 1.06, 14), 0, b - 0.1, 0.52, 0, Math.PI / 2, ang));
    }
  }
  return parts;
}
// a geometry from three's primitives, tagged for the column shader (height above the floor in aF.x)
function tagH(g, bid) {
  const p = g.attributes.position, af = [], ab = [];
  for (let i = 0; i < p.count; i++) { af.push(p.getY(i), 50, 1000, 100); ab.push(bid); }
  g.setAttribute('aF', new Float32BufferAttribute(af, 4)); g.setAttribute('aB', new Float32BufferAttribute(ab, 1));
  if (g.index) g = g.toNonIndexed();
  g.deleteAttribute('uv');
  return g;
}
