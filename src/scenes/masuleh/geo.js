// A small geometry writer for the village: quads and boxes in a local frame (right, up, forward) placed in the world,
// with per-vertex colour and any extra per-vertex attributes, all into one merged BufferGeometry per material.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Vector3 } from 'three';

export class Geo {
  constructor(extra = {}) { this.p = []; this.n = []; this.uv = []; this.c = []; this.idx = []; this.extra = {}; for (const k in extra) this.extra[k] = { size: extra[k], a: [] }; this.vc = 0; }
  // a frame: o (origin), R, U, F unit vectors
  setFrame(o, R, U, F) { this.o = o; this.R = R; this.U = U; this.F = F; return this; }
  w(x, y, z) { const { o, R, U, F } = this; return [o.x + R.x * x + U.x * y + F.x * z, o.y + R.y * x + U.y * y + F.y * z, o.z + R.z * x + U.z * y + F.z * z]; }
  dir(x, y, z) { const { R, U, F } = this; return [R.x * x + U.x * y + F.x * z, R.y * x + U.y * y + F.y * z, R.z * x + U.z * y + F.z * z]; }
  // four local corners a b c d (counter-clockwise seen from the front), local normal n, uvs [[u,v] x4], colours [c x4] (each [r,g,b]), extra {name: value or [v x4]}
  quad(a, b, c, d, n, uv, col, ex = {}) {
    const N = this.dir(...n), base = this.vc;
    [a, b, c, d].forEach((q, k) => {
      this.p.push(...this.w(...q)); this.n.push(...N); this.uv.push(...uv[k]);
      const cc = Array.isArray(col[0]) ? col[k] : col; this.c.push(cc[0], cc[1], cc[2]);
      for (const name in this.extra) { const v = ex[name] ?? 0; const e = this.extra[name]; const vv = Array.isArray(v) && Array.isArray(v[0]) ? v[k] : v; if (e.size === 1) e.a.push(Array.isArray(vv) ? vv[0] : vv); else e.a.push(...vv); }
    });
    this.idx.push(base, base + 1, base + 2, base, base + 2, base + 3); this.vc += 4;
  }
  // an axis-aligned box in the local frame. faces: string of f b l r t d (front back left right top down).
  // uvf(face, x, y, z) -> [u, v]; colf(face, x, y, z) -> [r, g, b]
  box(x0, x1, y0, y1, z0, z1, faces, uvf, colf, ex) {
    const F = {
      f: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]],
      b: [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1]],
      r: [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0]],
      l: [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]],
      t: [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0]],
      d: [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]],
    };
    for (const f of faces) { const [a, b, c, d, n] = F[f]; this.quad(a, b, c, d, n, [a, b, c, d].map((q) => uvf(f, ...q)), [a, b, c, d].map((q) => colf(f, ...q)), ex); }
  }
  // drop every quad whose middle passes test(x, y, z) (world): to clear a space that other parts were built into
  cull(test) {
    const P = this.p, nq = this.vc / 4, keep = [];
    for (let q = 0; q < nq; q++) { let x = 0, y = 0, z = 0; for (let k = 0; k < 4; k++) { const i = (q * 4 + k) * 3; x += P[i]; y += P[i + 1]; z += P[i + 2]; } if (!test(x / 4, y / 4, z / 4)) keep.push(q); }
    if (keep.length === nq) return 0;
    const pick = (a, n) => { const o = []; for (const q of keep) for (let j = q * 4 * n; j < (q + 1) * 4 * n; j++) o.push(a[j]); return o; };
    this.p = pick(this.p, 3); this.n = pick(this.n, 3); this.uv = pick(this.uv, 2); this.c = pick(this.c, 3);
    for (const k in this.extra) this.extra[k].a = pick(this.extra[k].a, this.extra[k].size);
    this.idx = []; keep.forEach((_, i) => { const b = i * 4; this.idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }); this.vc = keep.length * 4;
    return nq - keep.length;
  }
  build() {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new Float32BufferAttribute(this.uv, 2)); g.setAttribute('color', new Float32BufferAttribute(this.c, 3));
    for (const k in this.extra) g.setAttribute(k, new Float32BufferAttribute(this.extra[k].a, this.extra[k].size));
    g.setIndex(new Uint32BufferAttribute(this.idx, 1)); g.computeBoundingSphere();
    return g;
  }
}
export const V = (x, y, z) => new Vector3(x, y, z);
