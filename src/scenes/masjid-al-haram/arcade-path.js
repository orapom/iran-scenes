// Laying out the arcades round the mataf: path.js's outline cut into bays that close exactly (no slits where the ring
// curves). `bays(grow, step)` cuts the outline grown by `grow` metres every `step` metres; every row of the building, at any
// depth z behind that line, then takes its posts and spans from the same cuts, so columns stand square behind each other.
// `sweep(profile)` runs a cross-section [[z, y], ...] all the way round: slabs, beams, cornices, rails.
import { BufferGeometry, Float32BufferAttribute, Matrix4, Quaternion, Vector3, InstancedMesh } from 'three';
import { outline } from './path.js';
import { COURT } from './plan.js';

const lens = (pts) => pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
export const perimeter = (grow) => lens(outline(grow)).reduce((a, b) => a + b, 0);

// how far a point stands outside the court's outline (negative inside it), and the way out from there
export const growAt = (x, z) => { const r = COURT.r, a = Math.abs(x) - (COURT.hx - r), b = Math.abs(z - COURT.cz) - (COURT.hz - r); return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r; };
export const wayOut = (x, z) => { const e = 0.05, a = growAt(x + e, z) - growAt(x - e, z), b = growAt(x, z + e) - growAt(x, z - e), l = Math.hypot(a, b) || 1; return [a / l, b / l]; };

export function bays(grow, step) {
  const base = outline(grow), L = lens(base), P = L.reduce((a, b) => a + b, 0), n = Math.floor(P / step + 0.02), cuts = [];
  const cut = (s) => { let i = 0; while (i < L.length - 1 && s > L[i] + 1e-9) { s -= L[i]; i++; } return [i, Math.min(1, s / L[i])]; };
  for (let k = 0; k <= n; k++) cuts.push(cut(Math.min(P, k * step)));
  const cache = new Map(), out = (z) => { if (!cache.has(z)) cache.set(z, outline(grow + z)); return cache.get(z); };
  const at = (k, z = 0) => { const [i, f] = cuts[k], o = out(z); return [o[i][0] + (o[i + 1][0] - o[i][0]) * f, o[i][1] + (o[i + 1][1] - o[i][1]) * f]; };
  // the post between two bays, and the span of bay k, both at depth z: { x, z, ry, len }; local +z points outward
  const post = (k, z = 0) => { const a = at(k, z), b = at(k, z + 1); return { k, x: a[0], z: a[1], ry: Math.atan2(b[0] - a[0], b[1] - a[1]), len: 0 }; };
  const span = (k, z = 0) => { const a = at(k, z), b = at(k + 1, z), dx = b[0] - a[0], dz = b[1] - a[1]; return { k, x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, ry: Math.atan2(dz, -dx), len: Math.hypot(dx, dz) }; };
  // the piece left over between the last cut and the first one
  const rest = (z = 0) => { const a = at(n, z), b = at(0, z), dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz); return len < 0.12 ? null : { k: n, x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, ry: Math.atan2(dz, -dx), len }; };
  return { n, step, P, closed: P - n * step < 0.12, at, post, span, rest };
}

const Y = new Vector3(0, 1, 0), q = new Quaternion(), p = new Vector3(), s = new Vector3(), m4 = new Matrix4();
// one instanced mesh of `geo` at `list` ({ x, y, z, ry, sx, sy, sz })
export function instances(geo, mat, list, { cast = true, receive = true, name = '' } = {}) {
  const m = new InstancedMesh(geo, mat, list.length);
  list.forEach((f, i) => m.setMatrixAt(i, m4.compose(p.set(f.x, f.y || 0, f.z), q.setFromAxisAngle(Y, f.ry), s.set(f.sx ?? 1, f.sy ?? 1, f.sz ?? 1))));
  m.castShadow = cast; m.receiveShadow = receive; m.name = name; m.computeBoundingSphere(); return m;
}

// a closed box section, seen from outside: z0 (court side) to z1, y0 to y1
export const section = (z0, z1, y0, y1) => [[z0, y1], [z1, y1], [z1, y0], [z0, y0], [z0, y1]];
// uv in metres: u along the ring (measured on `grow`), v = height on upright faces, depth on level ones
export function sweep(grow, ...profiles) {
  const pos = [], nor = [], uv = [], base = outline(grow), L = lens(base);
  for (const pr of profiles) for (let e = 0; e < pr.length - 1; e++) {
    const [za, ya] = pr[e], [zb, yb] = pr[e + 1], A = outline(grow + za), B = outline(grow + zb), l = Math.hypot(zb - za, yb - ya); if (l < 1e-6) continue;
    const up = (zb - za) / l, out = -(yb - ya) / l, flat = Math.abs(up) > 0.7, va = flat ? za : ya, vb = flat ? zb : yb; let u = 0;
    for (let i = 0; i < base.length - 1; i++) {
      const u1 = u + L[i]; if (L[i] < 1e-6) continue;
      const nx = (base[i + 1][1] - base[i][1]) / L[i], nz = -(base[i + 1][0] - base[i][0]) / L[i];
      pos.push(A[i][0], ya, A[i][1], A[i + 1][0], ya, A[i + 1][1], B[i + 1][0], yb, B[i + 1][1], A[i][0], ya, A[i][1], B[i + 1][0], yb, B[i + 1][1], B[i][0], yb, B[i][1]);
      for (let k = 0; k < 6; k++) nor.push(nx * out, up, nz * out);
      uv.push(u, va, u1, va, u1, vb, u, va, u1, vb, u, vb); u = u1;
    }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  return g;
}
// the same placements written into one plain geometry, for small things that share a material (one draw call for all)
export const bake = (geo, list) => { const n = geo.index ? geo.toNonIndexed() : geo; return list.map((f) => n.clone().applyMatrix4(m4.compose(p.set(f.x, f.y || 0, f.z), q.setFromAxisAngle(Y, f.ry), s.set(f.sx ?? 1, f.sy ?? 1, f.sz ?? 1)))); };
