// Small geometry builders for the site model: flat-shaded quads with their own normals, vertical wall strips in a
// plane with a bottom and top line, boxes, the stepped merlon. Everything in metres in the terrace frame.
import { BufferGeometry, Float32BufferAttribute, Vector3 } from 'three';

const _a = new Vector3(), _b = new Vector3(), _n = new Vector3();

export class GB {
  constructor(extra = []) { this.pos = []; this.nor = []; this.ex = Object.fromEntries(extra.map(([k, n]) => [k, { n, a: [] }])); }
  // one vertex; e: values for the extra attributes
  v(p, n, e) { this.pos.push(p[0], p[1], p[2]); this.nor.push(n[0], n[1], n[2]); for (const k in this.ex) { const x = this.ex[k]; for (let i = 0; i < x.n; i++) x.a.push(e?.[k]?.[i] ?? 0); } }
  // a quad p0 p1 p2 p3 counter-clockwise seen from its front; normal from the corners unless given
  quad(p0, p1, p2, p3, n, e0, e1, e2, e3) {
    if (!n) { _a.set(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]); _b.set(p3[0] - p0[0], p3[1] - p0[1], p3[2] - p0[2]); _n.crossVectors(_a, _b); if (_n.lengthSq() < 1e-12) { _a.set(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]); _b.set(p0[0] - p1[0], p0[1] - p1[1], p0[2] - p1[2]); _n.crossVectors(_a, _b).negate(); } _n.normalize(); n = [_n.x, _n.y, _n.z]; }
    this.v(p0, n, e0); this.v(p1, n, e1); this.v(p2, n, e2); this.v(p0, n, e0); this.v(p2, n, e2); this.v(p3, n, e3);
  }
  // smooth quad with per-corner normals
  quadN(p0, p1, p2, p3, n0, n1, n2, n3, e0, e1, e2, e3) { this.v(p0, n0, e0); this.v(p1, n1, e1); this.v(p2, n2, e2); this.v(p0, n0, e0); this.v(p2, n2, e2); this.v(p3, n3, e3); }
  // smooth quad wound to face its normals whatever order the corners come in
  quadAuto(p0, p1, p2, p3, n0, n1, n2, n3, e0, e1, e2, e3) {
    _a.set(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]); _b.set(p3[0] - p0[0], p3[1] - p0[1], p3[2] - p0[2]); _n.crossVectors(_a, _b);
    if (_n.x * (n0[0] + n2[0]) + _n.y * (n0[1] + n2[1]) + _n.z * (n0[2] + n2[2]) >= 0) this.quadN(p0, p1, p2, p3, n0, n1, n2, n3, e0, e1, e2, e3);
    else this.quadN(p0, p3, p2, p1, n0, n3, n2, n1, e0, e3, e2, e1);
  }
  // an axis-aligned box (faces listed in `skip` left out: 'px','nx','py','ny','pz','nz')
  box(x0, x1, y0, y1, z0, z1, skip = '') {
    if (!skip.includes('px')) this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0]);
    if (!skip.includes('nx')) this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]);
    if (!skip.includes('py')) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0]);
    if (!skip.includes('ny')) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]);
    if (!skip.includes('pz')) this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]);
    if (!skip.includes('nz')) this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1]);
  }
  // a vertical strip in the plane x = X facing +x (f = 1) or -x (f = -1); columns at zs with bottom yb[i], top yt[i]
  stripX(X, f, zs, yb, yt) {
    for (let i = 0; i < zs.length - 1; i++) {
      const a = zs[i], b = zs[i + 1];
      if (f > 0) this.quad([X, yb[i + 1], b], [X, yb[i], a], [X, yt[i], a], [X, yt[i + 1], b], [1, 0, 0]);
      else this.quad([X, yb[i], a], [X, yb[i + 1], b], [X, yt[i + 1], b], [X, yt[i], a], [-1, 0, 0]);
    }
  }
  // the same in the plane z = Z facing +z (f = 1) or -z
  stripZ(Z, f, xs, yb, yt) {
    for (let i = 0; i < xs.length - 1; i++) {
      const a = xs[i], b = xs[i + 1];
      if (f > 0) this.quad([a, yb[i], Z], [b, yb[i + 1], Z], [b, yt[i + 1], Z], [a, yt[i], Z], [0, 0, 1]);
      else this.quad([b, yb[i + 1], Z], [a, yb[i], Z], [a, yt[i], Z], [b, yt[i + 1], Z], [0, 0, -1]);
    }
  }
  // a vertical wall face along a segment (x0,z0)->(x1,z1), facing to the segment's right-hand side seen from above
  // with +z down (i.e. outward for a clockwise outline in the x-right, z-down drawing)
  face(x0, z0, x1, z1, y0b, y0t, y1b, y1t) {
    const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz), n = [-dz / L, 0, dx / L];
    this.quad([x0, y0b, z0], [x1, y1b, z1], [x1, y1t, z1], [x0, y0t, z0], n);
  }
  get count() { return this.pos.length / 3; }
  build() {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new Float32BufferAttribute(this.nor, 3));
    for (const k in this.ex) g.setAttribute(k, new Float32BufferAttribute(this.ex[k].a, this.ex[k].n));
    g.computeBoundingSphere(); g.computeBoundingBox();
    return g;
  }
}

// the stepped Achaemenid merlon: four tiers narrowing upward, centred at (x, y, z) on its base, facing along x
// (its broad faces look ±x); w the base width (along z), h the height, d the thickness. `tiers` < 4 for a broken one.
export function merlon(gb, x, y, z, w = 0.62, h = 0.86, d = 0.42, tiers = 4) {
  // as the restored ones by the stair (cm-dblstair): a tall upright body, then three short steps in from each side,
  // so it reads as a square-shouldered stepped crenellation, not a pyramid
  const hs = [0.46, 0.18, 0.18, 0.18];
  for (let k = 0, y0 = y; k < tiers; k++) {
    const ww = w * (1 - k * 0.2) / 2, y1 = y0 + h * hs[k];
    gb.box(x - d / 2, x + d / 2, y0, y1, z - ww, z + ww, 'ny'); y0 = y1;
  }
}

// the height of the top edge over every point of a wall's faces (stone.js, the rain's runs): each triangle's highest corner
export function withTop(geo, d = 0) {
  const p = geo.attributes.position, a = new Float32Array(p.count); for (let i = 0; i < p.count; i += 3) { const y = Math.max(p.getY(i), p.getY(i + 1), p.getY(i + 2)) + d; a[i] = a[i + 1] = a[i + 2] = y; }
  geo.setAttribute('aTop', new Float32BufferAttribute(a, 1)); return geo;
}
