// (copied from Kandovan, after Masuleh) A small geometry writer: quads, boxes and subdivided grids in a local frame
// with per-vertex colour and any extra per-vertex attributes, all into one merged BufferGeometry per material.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Vector3, Vector2, ShapeUtils } from 'three';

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
  // a subdivided surface in world space: f(i/nu, j/nv) -> {p:[x,y,z], n:[x,y,z], uv:[u,v], c:[r,g,b], ex:{}}
  grid(nu, nv, f) {
    const base = this.vc;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const v = f(i / nu, j / nv); this.p.push(...v.p); this.n.push(...v.n); this.uv.push(...v.uv); this.c.push(...v.c);
      for (const name in this.extra) { const e = this.extra[name], x = (v.ex && v.ex[name]) ?? 0; if (e.size === 1) e.a.push(x); else e.a.push(...x); }
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = base + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; this.idx.push(a, b, d, a, d, c);
    }
    this.vc += (nu + 1) * (nv + 1);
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

// a flat polygon (scene points [x, z]) at height y, facing up (or down), its holes cut out; y may be a function (x, z)
export function flatPoly(G, pts, y, { holes = [], col = [1, 1, 1], tile = 4, down = false } = {}) {
  const v2 = (P) => P.map(([x, z]) => new Vector2(x, z)), A = v2(pts), H = holes.map(v2);
  if (ShapeUtils.isClockWise(A)) A.reverse(); for (const h of H) if (!ShapeUtils.isClockWise(h)) h.reverse();
  const all = [...A, ...H.flat()], F = ShapeUtils.triangulateShape(A, H), b = G.vc;
  for (const p of all) { const c = typeof col === 'function' ? col(p.x, p.y) : col; G.p.push(p.x, typeof y === 'function' ? y(p.x, p.y) : y, p.y); G.n.push(0, down ? -1 : 1, 0); G.uv.push(p.x / tile, p.y / tile); G.c.push(...c); for (const k in G.extra) for (let i = 0; i < G.extra[k].size; i++) G.extra[k].a.push(0); }
  for (const [i, j, k] of F) { if (down) G.idx.push(b + i, b + j, b + k); else G.idx.push(b + i, b + k, b + j); }
  G.vc += all.length;
}
