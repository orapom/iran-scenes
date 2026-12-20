// A small signed-distance sculpting kit and a narrow-band surface-nets mesher, used to carve the statue of the poet as
// one continuous marble surface (rather than stacked shapes): primitives are combined with smooth unions and
// subtractions, cloth and hair get their folds and locks as displacements, and the mesher samples the field on a fine
// grid only near the surface (blocks far from it are skipped), then shades each vertex by how enclosed it is (the
// cavities of folds, eyes, beard and turban go darker, as carved marble does).
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute } from 'three';

// ---------------------------------------------------------------------------------------------------- primitives
// each returns { f(x, y, z) -> distance, bb: [x0, y0, z0, x1, y1, z1] }
const hyp = Math.hypot;
export function sphere(c, r) {
  return { f: (x, y, z) => hyp(x - c[0], y - c[1], z - c[2]) - r, bb: [c[0] - r, c[1] - r, c[2] - r, c[0] + r, c[1] + r, c[2] + r] };
}
export function ellipsoid(c, r) {
  const [a, b, d] = r;
  return {
    f: (x, y, z) => {
      const px = (x - c[0]) / a, py = (y - c[1]) / b, pz = (z - c[2]) / d;
      const k0 = Math.sqrt(px * px + py * py + pz * pz), k1 = Math.sqrt(px * px / (a * a) + py * py / (b * b) + pz * pz / (d * d));
      return k1 > 1e-9 ? k0 * (k0 - 1) / k1 : -Math.min(a, b, d);
    },
    bb: [c[0] - a, c[1] - b, c[2] - d, c[0] + a, c[1] + b, c[2] + d],
  };
}
// a capsule tapering from radius ra at a to rb at b (a rounded cone)
export function cone(a, b, ra, rb = ra) {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], l2 = bx * bx + by * by + bz * bz;
  return {
    f: (x, y, z) => {
      const px = x - a[0], py = y - a[1], pz = z - a[2];
      const h = Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / l2));
      return hyp(px - bx * h, py - by * h, pz - bz * h) - (ra + (rb - ra) * h);
    },
    bb: [Math.min(a[0] - ra, b[0] - rb), Math.min(a[1] - ra, b[1] - rb), Math.min(a[2] - ra, b[2] - rb), Math.max(a[0] + ra, b[0] + rb), Math.max(a[1] + ra, b[1] + rb), Math.max(a[2] + ra, b[2] + rb)],
  };
}
// a chain of tapered capsules through points with radii
export function chain(pts, rads) {
  const segs = [];
  for (let i = 0; i < pts.length - 1; i++) segs.push(cone(pts[i], pts[i + 1], rads[i], rads[i + 1]));
  return { f: (x, y, z) => { let d = 1e9; for (const s of segs) d = Math.min(d, s.f(x, y, z)); return d; }, bb: union_bb(segs.map((s) => s.bb)) };
}
export function rbox(c, h, r = 0) {
  return {
    f: (x, y, z) => {
      const qx = Math.abs(x - c[0]) - h[0] + r, qy = Math.abs(y - c[1]) - h[1] + r, qz = Math.abs(z - c[2]) - h[2] + r;
      return hyp(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r;
    },
    bb: [c[0] - h[0], c[1] - h[1], c[2] - h[2], c[0] + h[0], c[1] + h[1], c[2] + h[2]],
  };
}
// a torus round the local y axis (major R, minor r)
export function torus(R, r) {
  return { f: (x, y, z) => hyp(hyp(x, z) - R, y) - r, bb: [-R - r, -r, -R - r, R + r, r, R + r] };
}

// ---------------------------------------------------------------------------------------------------- modifiers
export function union_bb(list) {
  const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
  for (const q of list) for (let i = 0; i < 3; i++) { b[i] = Math.min(b[i], q[i]); b[i + 3] = Math.max(b[i + 3], q[i + 3]); }
  return b;
}
// place a primitive defined in a local frame: rotate by yaw (about y), then pitch (about x), then roll (about z), at c
export function frame(p, c, { yaw = 0, pitch = 0, roll = 0 } = {}) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
  // world = c + Ry * Rx * Rz * local ; local = Rz^T Rx^T Ry^T (world - c)
  const toLocal = (x, y, z) => {
    x -= c[0]; y -= c[1]; z -= c[2];
    const X = cy * x - sy * z, Z = sy * x + cy * z;            // Ry^T
    const Y2 = cp * y + sp * Z, Z2 = -sp * y + cp * Z;          // Rx^T
    return f(cr * X + sr * Y2, -sr * X + cr * Y2, Z2);            // Rz^T
  };
  const f = p.f;
  const toWorld = (x, y, z) => {
    let X = cr * x - sr * y, Y = sr * x + cr * y, Z = z;
    const Y2 = cp * Y - sp * Z, Z2 = sp * Y + cp * Z; Y = Y2; Z = Z2;
    return [cy * X + sy * Z + c[0], Y + c[1], -sy * X + cy * Z + c[2]];
  };
  const b = p.bb, pts = [];
  for (let i = 0; i < 8; i++) pts.push(toWorld(i & 1 ? b[3] : b[0], i & 2 ? b[4] : b[1], i & 4 ? b[5] : b[2]));
  const bb = [Math.min(...pts.map((q) => q[0])), Math.min(...pts.map((q) => q[1])), Math.min(...pts.map((q) => q[2])),
    Math.max(...pts.map((q) => q[0])), Math.max(...pts.map((q) => q[1])), Math.max(...pts.map((q) => q[2]))];
  return { f: toLocal, bb };
}
// a displacement d += amp * g(x, y, z) (g in -1..1); the distance is scaled down to stay a safe bound
export function displace(p, amp, g) {
  const b = p.bb;
  return { f: (x, y, z) => (p.f(x, y, z) + amp * g(x, y, z)) * 0.8, bb: [b[0] - amp, b[1] - amp, b[2] - amp, b[3] + amp, b[4] + amp, b[5] + amp] };
}
export function scaleField(p, s) { return { f: (x, y, z) => p.f(x, y, z) * s, bb: p.bb }; }
export function intersect(p, q, k = 0) {
  return { f: (x, y, z) => smax(p.f(x, y, z), q.f(x, y, z), k), bb: [Math.max(p.bb[0], q.bb[0]), Math.max(p.bb[1], q.bb[1]), Math.max(p.bb[2], q.bb[2]), Math.min(p.bb[3], q.bb[3]), Math.min(p.bb[4], q.bb[4]), Math.min(p.bb[5], q.bb[5])] };
}
export function smin(a, b, k) {
  if (k <= 0) return Math.min(a, b);
  const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25;
}
export function smax(a, b, k) { return -smin(-a, -b, k); }

// a cheap smooth value noise in 3D (-1..1) for rough stone and hair
const P = new Uint8Array(512);
{ let s = 1234567; const a = []; for (let i = 0; i < 256; i++) a.push(i); for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } for (let i = 0; i < 512; i++) P[i] = a[i & 255]; }
const fade = (t) => t * t * (3 - 2 * t);
export function vnoise(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), fx = fade(x - X), fy = fade(y - Y), fz = fade(z - Z);
  const h = (i, j, k) => P[(P[(P[(X + i) & 255] + Y + j) & 255] + Z + k) & 255] / 127.5 - 1;
  const l = (a, b, t) => a + (b - a) * t;
  return l(l(l(h(0, 0, 0), h(1, 0, 0), fx), l(h(0, 1, 0), h(1, 1, 0), fx), fy), l(l(h(0, 0, 1), h(1, 0, 1), fx), l(h(0, 1, 1), h(1, 1, 1), fx), fy), fz);
}

// ---------------------------------------------------------------------------------------------------- the mesher
// ops: [{ p, op: 'u' | 's', k }], applied in order. Returns an indexed BufferGeometry with position, normal and a
// grey 'color' carrying the cavity shading.
export function mesh(ops, opts) { const g = meshSteps(ops, opts); let r; while (!(r = g.next()).done); return r.value; }
// the same, as a generator that yields now and then so the work can be spread over several frames
export function* meshSteps(ops, { min, max, cell = 0.01, block = 8, ao = [0.015, 0.035, 0.07], aoK = 1.0 }) {
  const nx = Math.ceil((max[0] - min[0]) / cell) + 1, ny = Math.ceil((max[1] - min[1]) / cell) + 1, nz = Math.ceil((max[2] - min[2]) / cell) + 1;
  const grid = new Float32Array(nx * ny * nz).fill(1);
  const at = (i, j, k) => i + nx * (j + ny * k);
  // expanded bounds per op
  const B = ops.map((o) => { const b = o.p.bb, e = (o.k || 0) + 0.01; return [b[0] - e, b[1] - e, b[2] - e, b[3] + e, b[4] + e, b[5] + e]; });
  const evalList = (list, x, y, z, bounded = false) => {
    let d = 1e9, bound = 1e9;
    for (const i of list) {
      const b = B[i];
      if (x < b[0] || x > b[3] || y < b[1] || y > b[4] || z < b[2] || z > b[5]) {
        // outside this primitive's reach: a union leaves d as it is, unless nothing is near yet (keep a bound)
        if (bounded && ops[i].op !== 's') { const dx = Math.max(b[0] - x, 0, x - b[3]), dy = Math.max(b[1] - y, 0, y - b[4]), dz = Math.max(b[2] - z, 0, z - b[5]); bound = Math.min(bound, Math.hypot(dx, dy, dz)); }
        continue;
      }
      const o = ops[i], v = o.p.f(x, y, z);
      d = o.op === 's' ? smax(d, -v, o.k || 0) : smin(d, v, o.k || 0);
    }
    return bounded ? Math.min(d, bound) : d;
  };
  const bs = block * cell, hd = bs * 0.866;
  for (let bk = 0; bk * block < nz - 1; bk++) for (let bj = 0; bj * block < ny - 1; bj++) for (let bi = 0; bi * block < nx - 1; bi++) {
    if (bi === 0) yield 0;
    const x0 = min[0] + bi * bs, y0 = min[1] + bj * bs, z0 = min[2] + bk * bs, m = hd + 0.002;
    const list = [];
    for (let i = 0; i < ops.length; i++) { const b = B[i]; if (b[0] < x0 + bs + m && b[3] > x0 - m && b[1] < y0 + bs + m && b[4] > y0 - m && b[2] < z0 + bs + m && b[5] > z0 - m) list.push(i); }
    const i1 = Math.min(nx - 1, (bi + 1) * block), j1 = Math.min(ny - 1, (bj + 1) * block), k1 = Math.min(nz - 1, (bk + 1) * block);
    let fillV = 1;
    if (list.length && list.some((i) => ops[i].op !== 's')) {
      const dc = evalList(list, x0 + bs / 2, y0 + bs / 2, z0 + bs / 2, true);
      if (Math.abs(dc) < hd * 1.7 + 0.01) {
        for (let k = bk * block; k <= k1; k++) for (let j = bj * block; j <= j1; j++) for (let i = bi * block; i <= i1; i++)
          grid[at(i, j, k)] = evalList(list, min[0] + i * cell, min[1] + j * cell, min[2] + k * cell);
        continue;
      }
      fillV = dc;
    }
    for (let k = bk * block; k <= k1; k++) for (let j = bj * block; j <= j1; j++) for (let i = bi * block; i <= i1; i++) {
      const a = at(i, j, k);
      // a corner shared with an evaluated block keeps its value
      if (grid[a] === 1) grid[a] = fillV;
    }
  }
  // surface nets: a vertex per cell that the surface crosses
  const vid = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)).fill(-1);
  const cid = (i, j, k) => i + (nx - 1) * (j + (ny - 1) * k);
  const pos = [], nor = [], idx = [];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const v = new Float32Array(8);
  yield 0;
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    if (i === 0 && j === 0) yield 0;
    let mask = 0;
    for (let c = 0; c < 8; c++) { v[c] = grid[at(i + (c & 1), j + ((c >> 1) & 1), k + ((c >> 2) & 1))]; if (v[c] < 0) mask |= 1 << c; }
    if (mask === 0 || mask === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of E) {
      if ((v[a] < 0) === (v[b] < 0)) continue;
      const t = v[a] / (v[a] - v[b]);
      sx += (a & 1) + (((b & 1) - (a & 1)) * t); sy += ((a >> 1) & 1) + ((((b >> 1) & 1) - ((a >> 1) & 1)) * t); sz += ((a >> 2) & 1) + ((((b >> 2) & 1) - ((a >> 2) & 1)) * t); n++;
    }
    sx /= n; sy /= n; sz /= n;
    // the trilinear gradient at that point
    const gx = lerp2(v[1] - v[0], v[3] - v[2], v[5] - v[4], v[7] - v[6], sy, sz);
    const gy = lerp2(v[2] - v[0], v[3] - v[1], v[6] - v[4], v[7] - v[5], sx, sz);
    const gz = lerp2(v[4] - v[0], v[5] - v[1], v[6] - v[2], v[7] - v[3], sx, sy);
    const gl = Math.hypot(gx, gy, gz) || 1;
    vid[cid(i, j, k)] = pos.length / 3;
    pos.push(min[0] + (i + sx) * cell, min[1] + (j + sy) * cell, min[2] + (k + sz) * cell);
    nor.push(gx / gl, gy / gl, gz / gl);
  }
  // quads across every grid edge that changes sign
  yield 0;
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    if (i === 1 && j === 1) yield 0;
    const s0 = grid[at(i, j, k)] < 0;
    // x edge (i,j,k)-(i+1,j,k): cells (i, j-1..j, k-1..k)
    if (i < nx - 1 && s0 !== (grid[at(i + 1, j, k)] < 0)) quad(cid(i, j - 1, k - 1), cid(i, j, k - 1), cid(i, j, k), cid(i, j - 1, k), s0);
    if (j < ny - 1 && s0 !== (grid[at(i, j + 1, k)] < 0)) quad(cid(i - 1, j, k - 1), cid(i, j, k - 1), cid(i, j, k), cid(i - 1, j, k), !s0);
    if (k < nz - 1 && s0 !== (grid[at(i, j, k + 1)] < 0)) quad(cid(i - 1, j - 1, k), cid(i, j - 1, k), cid(i, j, k), cid(i - 1, j, k), s0);
  }
  function quad(a, b, c, d, flip) {
    a = vid[a]; b = vid[b]; c = vid[c]; d = vid[d];
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (flip) idx.push(a, b, c, a, c, d); else idx.push(a, c, b, a, d, c);
  }
  // cavity shading from the field: how far the field falls short of the distance stepped out along the normal
  const sample = (x, y, z) => {
    const fx = (x - min[0]) / cell, fy = (y - min[1]) / cell, fz = (z - min[2]) / cell;
    const i = Math.max(0, Math.min(nx - 2, Math.floor(fx))), j = Math.max(0, Math.min(ny - 2, Math.floor(fy))), k = Math.max(0, Math.min(nz - 2, Math.floor(fz)));
    const tx = Math.min(1, Math.max(0, fx - i)), ty = Math.min(1, Math.max(0, fy - j)), tz = Math.min(1, Math.max(0, fz - k));
    const c00 = grid[at(i, j, k)] * (1 - tx) + grid[at(i + 1, j, k)] * tx, c10 = grid[at(i, j + 1, k)] * (1 - tx) + grid[at(i + 1, j + 1, k)] * tx;
    const c01 = grid[at(i, j, k + 1)] * (1 - tx) + grid[at(i + 1, j, k + 1)] * tx, c11 = grid[at(i, j + 1, k + 1)] * (1 - tx) + grid[at(i + 1, j + 1, k + 1)] * tx;
    return (c00 * (1 - ty) + c10 * ty) * (1 - tz) + (c01 * (1 - ty) + c11 * ty) * tz;
  };
  const col = new Float32Array(pos.length);
  for (let q = 0; q < pos.length; q += 3) {
    let occ = 0, w = 1, wsum = 0;
    for (const s of ao) {
      const d = sample(pos[q] + nor[q] * s, pos[q + 1] + nor[q + 1] * s, pos[q + 2] + nor[q + 2] * s);
      occ += w * Math.max(0, s - d) / s; wsum += w; w *= 0.7;
    }
    const a = Math.max(0.25, 1 - aoK * occ / wsum);
    col[q] = col[q + 1] = col[q + 2] = a;
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new Float32BufferAttribute(col, 3));
  g.setIndex(new Uint32BufferAttribute(new Uint32Array(idx), 1));
  return g;
}
function lerp2(a, b, c, d, s, t) { return (a * (1 - s) + b * s) * (1 - t) + (c * (1 - s) + d * s) * t; }

// a flat band through points: width w either side of the path, thickness t across the normal n (a direction the band
// faces), rounded by r
export function ribbon(pts, w, t, n, r = 0.004) {
  const segs = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], l2 = bx * bx + by * by + bz * bz, l = Math.sqrt(l2);
    const tx = bx / l, ty = by / l, tz = bz / l;
    const nn = Array.isArray(n[0]) ? n[i] : n;
    // the normal made square to the path, and the side direction
    let nx = nn[0] - tx * (nn[0] * tx + nn[1] * ty + nn[2] * tz), ny = nn[1] - ty * (nn[0] * tx + nn[1] * ty + nn[2] * tz), nz = nn[2] - tz * (nn[0] * tx + nn[1] * ty + nn[2] * tz);
    const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
    const sx = ty * nz - tz * ny, sy = tz * nx - tx * nz, sz = tx * ny - ty * nx;
    const wa = Array.isArray(w) ? w[i] : w, wb = Array.isArray(w) ? w[i + 1] : w;
    segs.push((x, y, z) => {
      const px = x - a[0], py = y - a[1], pz = z - a[2];
      const h = Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / l2));
      const qx = px - bx * h, qy = py - by * h, qz = pz - bz * h;
      const ww = wa + (wb - wa) * h;
      const u = Math.abs(qx * sx + qy * sy + qz * sz) - ww + r, v = Math.abs(qx * nx + qy * ny + qz * nz) - t + r, e = Math.abs(qx * tx + qy * ty + qz * tz);
      return Math.hypot(Math.max(u, 0), Math.max(v, 0), e) + (e > 0 ? 0 : Math.min(Math.max(u, v), 0)) - r;
    });
  }
  const m = Math.max(...[].concat(w)) + t;
  const bb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
  for (const p of pts) for (let i = 0; i < 3; i++) { bb[i] = Math.min(bb[i], p[i] - m); bb[i + 3] = Math.max(bb[i + 3], p[i] + m); }
  return { f: (x, y, z) => { let d = 1e9; for (const s of segs) d = Math.min(d, s(x, y, z)); return d; }, bb };
}
