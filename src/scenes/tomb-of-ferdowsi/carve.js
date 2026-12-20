// The statue of the poet carved as one marble surface: a small signed-distance sculpting kit (primitives combined with
// smooth unions and subtractions, cloth and hair as displacements), the figure itself, and a narrow-band surface-nets
// mesher that samples the field on a fine grid only near the surface and shades each vertex by how enclosed it is
// (the hollows of folds, eyes, beard and turban go darker, as carved marble does).
// Everything lives inside kernel() and uses nothing outside it, so the same code runs on the page (for a still picture)
// or as text in Web Workers, one per part, so the fine carving never holds up the page.
//
// The figure as carved: seated upright on a rough block of stone, a little forward, the head turned a touch to his right
// and down; a tall turban wound in diagonal rolls with a fanned knot at the front of its right side; a broad, furrowed
// brow drawn down in a frown over deep-set eyes, a straight strong nose, a drooping moustache and a full squared beard
// in wavy locks; a long shawl round the neck falling down both sides of the chest over an open coat; the inner robe
// fastened with three frog toggles, a wide wound sash; wide sleeves with turned-back cuffs; the right hand held forward
// at the waist with the pen, the left hand on the open book lying on the left thigh; the robe sagging between the knees
// in deep folds, draped over the right shin to a flared hem, the left leg a straight column of cloth; books stacked at the
// feet. In life-size metres: y up from the top of the slab, z forward (where he faces), x to his left.
export function kernel() {
const hyp = Math.hypot;
function sphere(c, r) {
  return { f: (x, y, z) => hyp(x - c[0], y - c[1], z - c[2]) - r, bb: [c[0] - r, c[1] - r, c[2] - r, c[0] + r, c[1] + r, c[2] + r] };
}
function ellipsoid(c, r) {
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
function cone(a, b, ra, rb = ra) {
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
function chain(pts, rads) {
  const segs = [];
  for (let i = 0; i < pts.length - 1; i++) segs.push(cone(pts[i], pts[i + 1], rads[i], rads[i + 1]));
  return { f: (x, y, z) => { let d = 1e9; for (const s of segs) d = Math.min(d, s.f(x, y, z)); return d; }, bb: union_bb(segs.map((s) => s.bb)) };
}
function rbox(c, h, r = 0) {
  return {
    f: (x, y, z) => {
      const qx = Math.abs(x - c[0]) - h[0] + r, qy = Math.abs(y - c[1]) - h[1] + r, qz = Math.abs(z - c[2]) - h[2] + r;
      return hyp(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r;
    },
    bb: [c[0] - h[0], c[1] - h[1], c[2] - h[2], c[0] + h[0], c[1] + h[1], c[2] + h[2]],
  };
}
// a torus round the local y axis (major R, minor r)
function torus(R, r) {
  return { f: (x, y, z) => hyp(hyp(x, z) - R, y) - r, bb: [-R - r, -r, -R - r, R + r, r, R + r] };
}

// ---------------------------------------------------------------------------------------------------- modifiers
function union_bb(list) {
  const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
  for (const q of list) for (let i = 0; i < 3; i++) { b[i] = Math.min(b[i], q[i]); b[i + 3] = Math.max(b[i + 3], q[i + 3]); }
  return b;
}
// place a primitive defined in a local frame: rotate by yaw (about y), then pitch (about x), then roll (about z), at c
function frame(p, c, { yaw = 0, pitch = 0, roll = 0 } = {}) {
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
function displace(p, amp, g) {
  const b = p.bb;
  return { f: (x, y, z) => (p.f(x, y, z) + amp * g(x, y, z)) * 0.8, bb: [b[0] - amp, b[1] - amp, b[2] - amp, b[3] + amp, b[4] + amp, b[5] + amp] };
}
function scaleField(p, s) { return { f: (x, y, z) => p.f(x, y, z) * s, bb: p.bb }; }
function intersect(p, q, k = 0) {
  return { f: (x, y, z) => smax(p.f(x, y, z), q.f(x, y, z), k), bb: [Math.max(p.bb[0], q.bb[0]), Math.max(p.bb[1], q.bb[1]), Math.max(p.bb[2], q.bb[2]), Math.min(p.bb[3], q.bb[3]), Math.min(p.bb[4], q.bb[4]), Math.min(p.bb[5], q.bb[5])] };
}
function smin(a, b, k) {
  if (k <= 0) return Math.min(a, b);
  const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25;
}
function smax(a, b, k) { return -smin(-a, -b, k); }

// a cheap smooth value noise in 3D (-1..1) for rough stone and hair
const P = new Uint8Array(512);
{ let s = 1234567; const a = []; for (let i = 0; i < 256; i++) a.push(i); for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } for (let i = 0; i < 512; i++) P[i] = a[i & 255]; }
const fade = (t) => t * t * (3 - 2 * t);
function vnoise(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), fx = fade(x - X), fy = fade(y - Y), fz = fade(z - Z);
  const h = (i, j, k) => P[(P[(P[(X + i) & 255] + Y + j) & 255] + Z + k) & 255] / 127.5 - 1;
  const l = (a, b, t) => a + (b - a) * t;
  return l(l(l(h(0, 0, 0), h(1, 0, 0), fx), l(h(0, 1, 0), h(1, 1, 0), fx), fy), l(l(h(0, 0, 1), h(1, 0, 1), fx), l(h(0, 1, 1), h(1, 1, 1), fx), fy), fz);
}

// ---------------------------------------------------------------------------------------------------- the mesher
// ops: [{ p, op: 'u' | 's', k }], applied in order. Returns an indexed BufferGeometry with position, normal and a
// grey 'color' carrying the cavity shading.
// the same, as a generator that yields now and then so the work can be spread over several frames
function* meshSteps(ops, { min, max, cell = 0.01, block = 8, ao = [0.015, 0.035, 0.07], aoK = 1.0, pad = 0.01, layers = 0 }) {
  const nx = Math.ceil((max[0] - min[0]) / cell) + 1, ny = layers || Math.ceil((max[1] - min[1]) / cell) + 1, nz = Math.ceil((max[2] - min[2]) / cell) + 1;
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
      if (Math.abs(dc) < hd * 1.7 + pad) {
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
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), col, idx: new Uint32Array(idx) };
}
function lerp2(a, b, c, d, s, t) { return (a * (1 - s) + b * s) * (1 - t) + (c * (1 - s) + d * s) * t; }

// a flat band through points: width w either side of the path, thickness t across the normal n (a direction the band
// faces), rounded by r
function ribbon(pts, w, t, n, r = 0.004) {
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

function figureOps() {
  const O = [];
  let tag = 'body';
  const U = (p, k = 0) => O.push({ p, op: 'u', k, tag });
  const S = (p, k = 0) => O.push({ p, op: 's', k, tag });

  // ------------------------------------------------------------------ the seat: a rough-cut block behind and under him
  const rough = (p, amp, f) => displace(p, amp, (x, y, z) => vnoise(x * f, y * f, z * f) * 0.7 + vnoise(x * f * 2.7, y * f * 2.7, z * f * 2.7) * 0.3);
  U(rough(rbox([0.0, 0.25, -0.17], [0.22, 0.25, 0.18], 0.03), 0.02, 8));
  U(rough(rbox([0.0, 0.08, -0.13], [0.29, 0.08, 0.23], 0.03), 0.022, 7), 0.02);   // its broader foot, a rough step
  U(rough(rbox([-0.27, 0.12, -0.02], [0.06, 0.12, 0.12], 0.04), 0.02, 11), 0.04);   // a broken lump out by the right leg

  // ------------------------------------------------------------------ legs under the robe
  // thighs, close to horizontal, the knees apart
  U(cone([-0.1, 0.45, -0.06], [-0.18, 0.47, 0.35], 0.11, 0.09), 0.0);
  U(cone([0.11, 0.45, -0.06], [0.155, 0.47, 0.35], 0.11, 0.09), 0.05);
  // the lap cloth joining them, the robe pulled over the thighs
  U(rbox([0.0, 0.47, 0.06], [0.15, 0.05, 0.16], 0.04), 0.06);
  // the right leg (his right, -x): the robe draped over the knee and falling to a flared hem, folds running down
  const fallFolds = (cx, cz, n, ph) => (x, y, z) => Math.sin(Math.atan2(x - cx, z - cz) * n + ph + y * 3) * Math.min(1, (0.5 - y) * 2.2);
  U(displace(cone([-0.19, 0.45, 0.37], [-0.21, 0.15, 0.42], 0.1, 0.125), 0.04, fallFolds(-0.23, 0.4, 6, 0.5)), 0.035);
  // the hem's edge: the flare is cut off level a little above the slab, and the lower leg shows below it
  S(rbox([-0.25, 0.06, 0.42], [0.22, 0.085, 0.22], 0.0), 0.015);
  U(cone([-0.25, 0.17, 0.45], [-0.255, 0.05, 0.48], 0.06, 0.055), 0.02);
  // the pointed shoe, toe forward and out, a little upturned
  U(chain([[-0.25, 0.04, 0.45], [-0.265, 0.035, 0.55], [-0.285, 0.035, 0.63], [-0.3, 0.05, 0.67]], [0.05, 0.045, 0.03, 0.012]), 0.02);
  // the left leg: a straight column of cloth from the knee to the ankle, folds down its length, a cuff at the foot
  U(displace(cone([0.155, 0.45, 0.37], [0.175, 0.09, 0.42], 0.09, 0.098), 0.03, (x, y, z) => Math.sin(Math.atan2(x - 0.18, z - 0.4) * 4 + y * 5) * 0.7 + Math.sin(Math.atan2(x - 0.18, z - 0.4) * 9) * 0.3), 0.04);
  U(cone([0.175, 0.1, 0.42], [0.18, 0.06, 0.43], 0.103, 0.108), 0.01);
  U(ellipsoid([0.19, 0.045, 0.5], [0.062, 0.045, 0.115]), 0.02);   // the broad shoe

  // the robe hanging between the knees: a sheet sagging into a deep V whose point falls near the right foot, the folds
  // radiating from that point up to the knees
  {
    const tip = [-0.11, 0.07];
    const zs = (x, y) => 0.38 + 0.08 * (0.48 - y) - 0.11 * Math.max(0, 1 - ((x + 0.02) / 0.17) ** 2) * (y - 0.07) * 2
      + (Math.sin(Math.atan2(x - tip[0], y - tip[1]) * 8 + 0.4) * 0.7 + Math.sin(Math.atan2(x - tip[0], y - tip[1]) * 13 + 1.1) * 0.3) * 0.062 * Math.min(1, (y - tip[1]) * 4) * (0.4 + y);
    const hem = (x) => tip[1] + 1.15 * Math.abs(x - tip[0]) ** 1.15 + 0.02 * Math.sin(x * 60);
    const sheet = {
      f: (x, y, z) => {
        const d = Math.abs(z - zs(x, y)) * 0.5 - 0.016;
        const edge = Math.max(hem(x) - y, y - 0.42, x - 0.15, -0.26 - x);
        return Math.max(d, edge * 0.8);
      },
      bb: [-0.27, 0.05, 0.3, 0.16, 0.43, 0.52],
    };
    U(sheet, 0.06);
  }
  // the robe falling from the thighs to the slab between the seat and the shins (no gap under the legs)
  U(displace(rbox([0.0, 0.24, 0.17], [0.2, 0.22, 0.16], 0.05), 0.022, (x, y, z) => Math.sin(x * 34 + y * 8) * 0.8 + Math.sin(x * 71 + 1.3) * 0.2), 0.06);
  // the coat's skirts hanging down the outer sides of the thighs
  for (const s of [-1, 1]) {
    const p = displace(rbox([s * 0.225, 0.3, 0.08], [0.045, 0.24, 0.2], 0.04), 0.02, (x, y, z) => Math.sin(z * 32 + y * 9 + s));
    U(p, 0.06);
  }

  // the books stacked between the feet: two lying, one leaning on them, a small one in front
  U(frame(rbox([0, 0.026, 0], [0.12, 0.026, 0.085], 0.005), [-0.04, 0, 0.5], { yaw: 0.1 }), 0.003);
  U(frame(rbox([0, 0.022, 0], [0.11, 0.022, 0.08], 0.005), [-0.03, 0.052, 0.49], { yaw: -0.12 }), 0.003);
  U(frame(rbox([0, 0.02, 0], [0.1, 0.02, 0.075], 0.005), [-0.045, 0.096, 0.5], { yaw: 0.22 }), 0.003);
  U(frame(rbox([0, 0.022, 0], [0.075, 0.022, 0.05], 0.004), [0.07, 0, 0.62], { yaw: -0.4 }), 0.003);

  // ------------------------------------------------------------------ torso: the coat over the robe, a little forward
  const lean = (p) => frame(p, [0, 0.5, -0.08], { pitch: 0.08 });
  U(lean(ellipsoid([0, 0.16, 0.0], [0.185, 0.17, 0.14])), 0.06);    // the belly and hips
  U(lean(ellipsoid([0, 0.39, -0.005], [0.172, 0.17, 0.128])), 0.07);    // the chest, narrow (c1: shoulders 0.29 of the seated height)
  U(lean(chain([[-0.15, 0.455, -0.02], [-0.07, 0.5, -0.02], [0.07, 0.5, -0.02], [0.15, 0.455, -0.02]], [0.055, 0.06, 0.06, 0.055])), 0.08);   // across the shoulders, sloping
  // the back of the coat falling over the seat
  U(lean(ellipsoid([0, 0.2, -0.06], [0.19, 0.2, 0.12])), 0.06);
  // the coat open in front: the robe beneath is set back between the lapels
  S(lean(rbox([0, 0.33, 0.145], [0.075, 0.2, 0.03], 0.02)), 0.015);
  // the frog toggles on the robe: a cord loop and a knot each
  for (const [y, w] of [[0.5, 0.045], [0.42, 0.04], [0.355, 0.038]]) {
    U(lean(cone([-w, y, 0.118], [w, y, 0.118], 0.008)), 0.004);
    U(lean(sphere([0.0, y, 0.125], 0.013)), 0.004);
  }
  // the sash, wound round the waist in a few thick turns, and its end hanging in front
  const ering = (a, b, y0, z0, r) => ({ f: (x, y, z) => hyp(((x / a) ** 2 + ((z - z0) / b) ** 2) ** 0.5 * 0.5 * (a + b) - 0.5 * (a + b), y - y0) - r, bb: [-a - r, y0 - r, z0 - b - r, a + r, y0 + r, z0 + b + r] });
  U(lean(displace(ering(0.178, 0.134, 0.245, -0.005, 0.042), 0.005, (x, y, z) => Math.sin(y * 260 + x * 12))), 0.02);
  // (its end is tucked in: the hanging flap read as a board between the knees)
  // the shawl: a roll round the back of the neck and two long bands down the lapels over the coat
  U(frame(torus(0.082, 0.026), [0, 1.07, -0.05], { pitch: -0.35 }), 0.02);
  U(cone([0, 1.04, -0.045], [0, 1.085, -0.04], 0.066, 0.064), 0.01);   // the robe's band collar (c4, c7)
  // (each band a flat fold of cloth, a little wavy, lying on the lapel; his left one reaches down to the book)
  const wav = (ph) => (x, y, z) => Math.sin(y * 30 + x * 60 + ph) * 0.65 + vnoise(x * 40, y * 40, z * 40) * 0.35;
  // (c1, s191, c3: two flat bands a hand wide hanging straight down either side of the toggles, standing proud of the
  // coat; his right one reaches the lap beside the pen hand with a knotted end, his left one runs under the book)
  U(displace(ribbon([[-0.055, 1.07, 0.0], [-0.085, 1.0, 0.085], [-0.098, 0.88, 0.128], [-0.104, 0.74, 0.146], [-0.108, 0.62, 0.152], [-0.11, 0.53, 0.16]], [0.03, 0.04, 0.042, 0.044, 0.045, 0.046], 0.016,
    [[0.3, 0.3, 1], [0.1, 0.1, 1], [0.05, 0.05, 1], [0, 0, 1], [0, -0.1, 1]], 0.008), 0.005, wav(0)), 0.014);
  U(chain([[-0.11, 0.545, 0.165], [-0.112, 0.51, 0.17]], [0.022, 0.018]), 0.01);   // its knotted end
  U(displace(ribbon([[0.055, 1.07, 0.0], [0.085, 1.0, 0.085], [0.1, 0.88, 0.128], [0.108, 0.76, 0.146], [0.115, 0.66, 0.155]], [0.03, 0.04, 0.042, 0.044, 0.045], 0.016,
    [[-0.3, 0.3, 1], [-0.1, 0.1, 1], [-0.05, 0.05, 1], [0, 0, 1]], 0.008), 0.005, wav(2)), 0.014);
  // the coat's lapel edges beside the robe

  // ------------------------------------------------------------------ arms in wide sleeves, cuffs turned back
  const sleeve = (pts, rads, ph) => displace(chain(pts, rads), 0.011, (x, y, z) => Math.sin(y * 42 + (x + z) * 30 + ph + vnoise(x * 12, y * 12, z * 12) * 2) * 0.75 + vnoise(x * 30, y * 30 + ph, z * 30) * 0.25);
  // a cuff: a short wide tube along the forearm with a thick turned-back rim at its mouth
  const along = (p, c, d) => { const l = Math.hypot(...d), dx = d[0] / l, dy = d[1] / l, dz = d[2] / l, pitch = Math.acos(dy), sp = Math.sin(pitch) || 1e-6; return frame(p, c, { pitch, yaw: Math.atan2(dx / sp, dz / sp) }); };
  const cuff = (a, b, r) => {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d);
    const tube = along({ f: (x, y, z) => Math.max(Math.hypot(x, z) - r, Math.abs(y - L / 2) - L / 2), bb: [-r, 0, -r, r, L, r] }, a, d);
    const rim = along(torus(r - 0.012, 0.011), b, d);
    return { f: (x, y, z) => smin(tube.f(x, y, z), rim.f(x, y, z), 0.008), bb: [Math.min(tube.bb[0], rim.bb[0]), Math.min(tube.bb[1], rim.bb[1]), Math.min(tube.bb[2], rim.bb[2]), Math.max(tube.bb[3], rim.bb[3]), Math.max(tube.bb[4], rim.bb[4]), Math.max(tube.bb[5], rim.bb[5])] };
  };
  // his right: the upper arm hanging, the forearm forward and in, the hand at the waist with the pen
  U(sleeve([[-0.15, 0.96, -0.07], [-0.195, 0.87, -0.06], [-0.212, 0.77, -0.035]], [0.056, 0.064, 0.07], 0.3), 0.05);
  U(sleeve([[-0.212, 0.77, -0.035], [-0.2, 0.735, 0.06], [-0.178, 0.718, 0.14]], [0.07, 0.068, 0.064], 1.3), 0.04);
  U(cuff([-0.19, 0.722, 0.115], [-0.172, 0.716, 0.165], 0.062), 0.02);              // the turned-back cuff
  tag = 'rhand';
  {
    const H = (p) => frame(p, [-0.155, 0.712, 0.19], { yaw: 0.55, pitch: 0.15 });
    U(cone([-0.175, 0.716, 0.13], [-0.155, 0.712, 0.2], 0.06, 0.03), 0.02);        // the wrist in the mouth of the sleeve
    U(H(ellipsoid([0, 0, 0.035], [0.034, 0.022, 0.048])), 0.015);
    for (let f = 0; f < 4; f++) {
      const x = -0.02 + f * 0.0135, l = [0.022, 0.025, 0.024, 0.019][f];
      U(H(chain([[x, 0.004, 0.075], [x, -0.002, 0.075 + l], [x, -0.022, 0.08 + l], [x, -0.03, 0.07 + l * 0.6]], [0.0085, 0.0078, 0.007, 0.0065])), 0.004);
    }
    U(H(chain([[0.03, 0.0, 0.03], [0.042, 0.01, 0.06], [0.04, 0.012, 0.085]], [0.011, 0.009, 0.0075])), 0.006);   // thumb
    U(H(cone([0.02, 0.012, 0.085], [0.09, 0.018, 0.115], 0.0055, 0.004)), 0.002);   // the pen
  }
  tag = 'body';
  // his left: the forearm down along the thigh, the hand spread on the book's outer edge
  U(sleeve([[0.15, 0.96, -0.07], [0.2, 0.86, -0.06], [0.232, 0.75, -0.035]], [0.056, 0.064, 0.07], 2.1), 0.05);
  U(sleeve([[0.232, 0.75, -0.035], [0.258, 0.68, 0.06], [0.272, 0.63, 0.13]], [0.07, 0.068, 0.064], 0.7), 0.04);
  U(cuff([0.272, 0.645, 0.105], [0.272, 0.625, 0.155], 0.062), 0.02);
  tag = 'book';
  {
    const H = (p) => frame(p, [0.272, 0.6, 0.18], { yaw: -0.25, pitch: 0.55 });
    U(cone([0.272, 0.63, 0.12], [0.272, 0.605, 0.19], 0.06, 0.03), 0.02);
    U(H(ellipsoid([0, 0, 0.035], [0.036, 0.018, 0.05])), 0.015);
    for (let f = 0; f < 4; f++) {
      const x = -0.024 + f * 0.015, l = [0.026, 0.03, 0.028, 0.022][f];
      U(H(chain([[x, 0.0, 0.075], [x, -0.004, 0.08 + l], [x, -0.014, 0.085 + l * 1.6]], [0.009, 0.008, 0.007])), 0.004);
    }
    U(H(chain([[-0.03, 0.0, 0.03], [-0.05, -0.004, 0.06], [-0.055, -0.01, 0.085]], [0.011, 0.009, 0.0075])), 0.006);
  }

  // ------------------------------------------------------------------ the open book on the left thigh, tipped to the viewer
  {
    const BS = 1.3, B = (p) => frame({ f: (x, y, z) => p.f(x / BS, y / BS, z / BS) * BS, bb: p.bb.map((v) => v * BS) }, [0.17, 0.556, 0.24], { yaw: -0.15, pitch: 0.24, roll: 0.16 });   // 1.3x: c1, c5 show a large volume   // lying on the thigh, tipped out over the knee
    // the two leaves: each a thick block of pages curving up from the spine and flattening out
    const leaf = (s) => ({
      f: (x, y, z) => {
        const u = s * x; if (u < -0.01) return Math.max(-u - 0.01, 0.0) + 0.02;
        const top = 0.006 + 0.028 * Math.sqrt(Math.min(1, Math.max(0, u) / 0.03)) - 0.014 * Math.max(0, u - 0.03) / 0.12 + 0.014 * Math.max(0, u - 0.11) / 0.04;
        const dy = Math.max(-0.003 - y + 0.01 * Math.max(0, u - 0.11) / 0.04, y - top), du = u - 0.15, dz = Math.abs(z) - 0.105;
        return Math.max(dy, du, dz);
      },
      bb: [s > 0 ? -0.01 : -0.2, -0.01, -0.13, s > 0 ? 0.2 : 0.01, 0.05, 0.13],
    });
    U(B(leaf(1)), 0.004); U(B(leaf(-1)), 0.004);
    U(B(rbox([0, -0.004, 0], [0.153, 0.0025, 0.107], 0.002)), 0.003);   // the thin cover under the pages
    // (the page turning over is left out: carved as a standing arc it read as a board)
  }


  // ------------------------------------------------------------------ head, turned a little to his right and down
  // Measured on the close frontal photos (c1, c8, c3), in the head's own frame (y up from the neck's top, z forward):
  // eyes 0.12, brows 0.135-0.145 (sloping down to the nose in a frown), nose tip 0.083 and 0.112 forward, mouth 0.05,
  // chin under the beard 0.015, beard's end -0.045; face 0.14 wide at the cheekbones, beard 0.15 at the mouth and 0.12
  // at its squared end; turban 0.215 wide, its lower edge 0.165 over the brow, rising to his right, crown 0.315, the
  // fanned knot to 0.36 at the front of his right side
  tag = 'head';
  const HP = [0, 1.1, -0.035], HR = { yaw: -0.2, pitch: 0.1 };
  const Hd = (p) => frame(p, HP, HR);
  U(cone([0, 1.03, -0.05], [0, 1.12, -0.03], 0.062, 0.058), 0.03);                         // the neck
  // the skull and the face's mass: a broad forehead, flat in front, full cheeks and a strong jaw under the beard
  U(Hd(ellipsoid([0, 0.14, -0.008], [0.068, 0.1, 0.084])), 0.0);
  U(Hd(ellipsoid([0, 0.1, 0.025], [0.064, 0.075, 0.07])), 0.03);
  U(Hd(ellipsoid([0, 0.152, 0.035], [0.062, 0.04, 0.05])), 0.03);                           // the forehead, broad
  for (const s of [-1, 1]) {
    U(Hd(ellipsoid([s * 0.043, 0.103, 0.058], [0.022, 0.017, 0.022])), 0.016);              // the cheekbone
    U(Hd(ellipsoid([s * 0.036, 0.084, 0.055], [0.022, 0.026, 0.027])), 0.02);                   // the cheek, lean under the bone
    U(Hd(ellipsoid([s * 0.07, 0.112, -0.004], [0.011, 0.028, 0.018])), 0.006);              // the ear, under the turban
    // the brow ridge and the heavy brow over it, drawn down toward the nose (the frown of c1)
    U(Hd(chain([[s * 0.007, 0.134, 0.091], [s * 0.026, 0.142, 0.091], [s * 0.048, 0.143, 0.08], [s * 0.06, 0.136, 0.064]], [0.008, 0.009, 0.0085, 0.006])), 0.012);
    U(Hd(chain([[s * 0.01, 0.137, 0.097], [s * 0.028, 0.146, 0.096], [s * 0.05, 0.145, 0.084]], [0.0045, 0.0055, 0.004])), 0.005);
    // the eye: a deep socket under the brow, the eyeball with an incised pupil, a hooded upper lid, a heavy lower lid
    // and the bag under it
    S(Hd(ellipsoid([s * 0.031, 0.122, 0.09], [0.021, 0.0135, 0.016])), 0.012);
    U(Hd(sphere([s * 0.031, 0.1185, 0.0685], 0.0142)), 0.003);
    S(Hd(sphere([s * 0.031, 0.1185, 0.0815], 0.0034)), 0.0015);                               // the pupil, drilled, looking down
    U(Hd(chain([[s * 0.017, 0.1222, 0.081], [s * 0.026, 0.1282, 0.0835], [s * 0.037, 0.129, 0.0825], [s * 0.047, 0.1238, 0.0745]], [0.0034, 0.005, 0.005, 0.0032])), 0.004);   // heavy, half over the eye (c4: looking down)
    U(Hd(chain([[s * 0.019, 0.1115, 0.0805], [s * 0.031, 0.1075, 0.082], [s * 0.045, 0.112, 0.0745]], [0.0026, 0.0034, 0.0026])), 0.004);
    U(Hd(ellipsoid([s * 0.033, 0.103, 0.075], [0.017, 0.0075, 0.007])), 0.006);              // the bag
    U(Hd(cone([s * 0.013, 0.0835, 0.097], [s * 0.016, 0.084, 0.09], 0.0082)), 0.005);        // the nostril wing
    S(Hd(ellipsoid([s * 0.008, 0.0775, 0.1], [0.004, 0.0025, 0.004])), 0.002);          // the nostril
    S(Hd(chain([[s * 0.023, 0.094, 0.096], [s * 0.033, 0.077, 0.092], [s * 0.039, 0.062, 0.086]], [0.0018, 0.002, 0.0015])), 0.005);   // nose to cheek
      }
  U(Hd(ellipsoid([0, 0.134, 0.092], [0.007, 0.0045, 0.0045])), 0.006);                         // knitted at the root of the nose
  S(Hd(cone([0, 0.134, 0.1], [0, 0.144, 0.099], 0.003)), 0.003);                          // the frown's crease
  // the nose: straight, a broad bridge and a fleshy tip
  U(Hd(cone([0, 0.131, 0.093], [0, 0.09, 0.11], 0.0068, 0.0092)), 0.008);   // long, straight and narrow (c4, c7)
  U(Hd(sphere([0, 0.0865, 0.1045], 0.0118)), 0.006);
  // the moustache, thick, drooping over the corners of the mouth into the beard, in strands
  const strands = (x, y, z) => Math.sin(Math.atan2(y - 0.075, Math.abs(x)) * 9 + vnoise(x * 40, y * 40, z * 40) * 0.8);
  for (const s of [-1, 1]) U(Hd(displace(chain([[s * 0.003, 0.073, 0.106], [s * 0.016, 0.068, 0.106], [s * 0.026, 0.055, 0.102], [s * 0.031, 0.038, 0.097]], [0.0095, 0.0105, 0.0098, 0.0075]), 0.0005, strands)), 0.009);
  U(Hd(cone([-0.012, 0.0505, 0.1005], [0.012, 0.0505, 0.1005], 0.0058)), 0.004);             // the lower lip, full
  S(Hd(cone([-0.014, 0.0565, 0.105], [0.014, 0.0565, 0.105], 0.0028)), 0.003);               // the line of the mouth
  // the beard: from the cheeks over the jaw to a broad squared end on the chest, in carved wavy locks
  {
    const locks = (x, y, z) => {
      const a = Math.atan2(x, z - 0.02);
      const w = Math.sin(a * 9 + Math.sin(y * 70 + a * 2) * 1.1 + vnoise(x * 45, y * 22, z * 45) * 1.6);
      const curl = vnoise(x * 95, y * 60, z * 95);
      return w * 0.65 + curl * 0.45 + 0.25 * Math.sin(y * 210 + a * 5) * Math.max(0, 0.05 - y) * 18;
    };
    const beard = {
      f: (x, y, z) => {
        // short and close (c7 profile, c4): from the mouth only ~0.06 down to a blunt point just under the chin
        let d = ellipsoid([0, 0.04, 0.052], [0.068, 0.052, 0.052]).f(x, y, z);
        d = smin(d, ellipsoid([0, 0.004, 0.064], [0.045, 0.03, 0.034]).f(x, y, z), 0.03);
        for (const s of [-1, 1]) d = smin(d, ellipsoid([s * 0.046, 0.068, 0.038], [0.016, 0.034, 0.03]).f(x, y, z), 0.03);
        return smax(d, -0.022 - y, 0.01);
      },
      bb: [-0.1, -0.04, -0.025, 0.1, 0.11, 0.12],
    };
    U(Hd(displace(beard, 0.0052, locks)), 0.012);
  }
  // the turban: a full onion of wound cloth tilted up on his right (the band's lower edge higher over his right brow),
  // its wraps rolling diagonally down to his left as soft bands with creased edges between; a fanned knot rising from
  // the front of its right side
  {
    const TP = [0.002, 0.0, -0.016], TR = { roll: -0.13, pitch: -0.05 };
    const PR = [[0.12, 0.095], [0.15, 0.104], [0.2, 0.109], [0.24, 0.107], [0.262, 0.099], [0.278, 0.082], [0.288, 0.055], [0.293, 0.025], [0.295, 0.0]];   // c4: straight sides, a rounded flat top
    // c4, c7: the turban only ~1.2x the face's width, close round the head and tall, the face and nose standing well out in
    // front of it (it was 1.65x): the radius table x0.8
    const rAt = (y) => 0.8 * rAt0(0.12 + (y - 0.12) / 0.88);   // r8 cmp-f vs c9, c3: the crown 12% lower, rounder
    const rAt0 = (y) => { if (y <= PR[0][0]) return PR[0][1]; for (let i = 1; i < PR.length; i++) if (y <= PR[i][0]) { const [y0, r0] = PR[i - 1], [y1, r1] = PR[i]; const t = (y - y0) / (y1 - y0); return r0 + (r1 - r0) * (t * t * (3 - 2 * t)); } return 0; };
    // the lower edge round the head: 0.165 over the middle of the brow, 0.15 at the temples, 0.14 behind
    const edgeY = (x, z) => { const a = Math.atan2(x, z + 0.02), c = Math.max(0, Math.cos(a)); return 0.128 + 0.034 * c * c; };
    const band = 0.042;
    const core = {
      f: (x, y, z) => {
        const ez = z * 0.96;                          // a little deeper than wide
        const r = Math.hypot(x, ez);
        let d = (r - rAt(y)) * 0.85;
        d = smax(d, y - 0.274, 0.02);
        d = smax(d, edgeY(x, z) - y, 0.014);
        // the wraps: rolls across planes tilted down to his left; a crease between each, deepest at the front
        const u = (y + 0.38 * x + 0.06 * z) / band + vnoise(x * 18, y * 9, z * 18) * 0.45, f = u - Math.floor(u);
        const roll = Math.sin(Math.PI * f) * (0.75 + 0.5 * vnoise(Math.floor(u) * 3.1, x * 12, z * 12));
        const front = 0.6 + 0.4 * Math.max(0, z / (r + 1e-6));
        const cloth = vnoise(x * 70, y * 40 + u * 3, z * 70) * 0.4 + Math.sin((x * 0.6 - z) * 90 + u * 2) * 0.15;
        d -= (roll * 0.0075 - 0.0035) * front * Math.min(1, (0.29 - y) * 30) + cloth * 0.0008;
        return d;
      },
      bb: [-0.105, 0.12, -0.105, 0.105, 0.285, 0.105],
    };
    const T = (p) => Hd(frame(p, TP, TR));
    U(T(core), 0.012);
    // the folded lower edge over the brow: a roll a little proud of the forehead
    // (its lower edge is the core's own, rounded)
    // the knot: cloth gathered at the front of the right side of the crown, twisted and fanned out upward in four lobes
    const KB = [-0.03, 0.248, 0.036];
    U(T(chain([[-0.022, 0.226, 0.04], [-0.028, 0.252, 0.045], [-0.034, 0.274, 0.042]], [0.028, 0.025, 0.02])), 0.014);
    for (const [ang, h, dz] of [[-0.6, 0.05, -0.006], [-0.2, 0.066, 0.006], [0.2, 0.062, 0.0], [0.6, 0.046, -0.01]]) {
      const lobe = displace(ellipsoid([0, h * 0.6, 0], [0.019, h * 0.62, 0.034]), 0.0018, (x, y, z) => Math.sin(z * 380));   // c1, c7: a big fanned tuft
      U(T(frame(lobe, [KB[0] + Math.sin(ang) * 0.006, KB[1] + 0.012, KB[2] + dz], { roll: ang - 0.15, yaw: 0.25 })), 0.006);
    }
  }
  return O;
}

  // the parts and their grids: the body on 8 mm, the head, beard and turban on 2.8 mm, the right hand on 3 mm, the book
  // and the left hand on 4 mm (all at life size)
  const JOBS = {
    body: { min: [-0.48, -0.005, -0.42], max: [0.52, 1.2, 0.72], cell: 0.008, block: 6, ao: [0.012, 0.03, 0.06], aoK: 1.1 },
    head: { min: [-0.17, 0.98, -0.2], max: [0.17, 1.52, 0.2], cell: 0.0025, block: 6, ao: [0.005, 0.013, 0.03], aoK: 0.85, pad: 0.02 },
    rhand: { min: [-0.2, 0.66, 0.13], max: [-0.03, 0.77, 0.3], cell: 0.003, block: 6, ao: [0.005, 0.012, 0.028], aoK: 1.0 },
    book: { min: [-0.1, 0.48, 0.06], max: [0.42, 0.74, 0.48], cell: 0.0046, block: 6, ao: [0.005, 0.013, 0.032], aoK: 1.0 },
  };
  let OPS = null;
  const widen = (p) => {
    const sx = (y) => { const t = Math.min(1, Math.max(0, (y - 0.62) / 0.3)); return 1 + 0.17 * t * t * (3 - 2 * t); };
    const b = p.bb, m = Math.max(sx(b[1]), sx(b[4]));
    return { f: (x, y, z) => p.f(x / sx(y), y, z), bb: [b[0] * (b[0] < 0 ? m : 1), b[1], b[2], b[3] * (b[3] > 0 ? m : 1), b[4], b[5]] };
  };
  // a part can be carved in horizontal slices ('head:1/3'), each in its own worker: slice k takes the grid's layers
  // m_k .. m_(k+1)+1, one layer more than its share, so the surface-nets quads of neighbouring slices meet without a gap
  // or a doubled face
  function* part(id) {
    OPS = OPS || figureOps();
    // a '~' after the name: a quick coarse version (cells x2.2), shown while the fine one is carved
    const coarse = id.includes('~'), [name, sl] = id.replace('~', '').split(':'), J0 = JOBS[name];
    const J = coarse ? { ...J0, cell: J0.cell * 2.2, ao: J0.ao.map((v) => v * 1.6) } : J0;
    let job = J;
    if (sl) {
      const [k, n] = sl.split('/').map(Number), NY = Math.ceil((J.max[1] - J.min[1]) / J.cell) + 1;
      const m0 = Math.round(k * (NY - 1) / n), m1 = k === n - 1 ? NY - 1 : Math.round((k + 1) * (NY - 1) / n) + 1;
      job = { ...J, min: [J.min[0], J.min[1] + m0 * J.cell, J.min[2]], max: [J.max[0], J.min[1] + m1 * J.cell, J.max[2]], layers: m1 - m0 + 1 };
    }
    return yield* meshSteps(OPS.filter((o) => o.tag === name), job);
  }
  function run(name) { const g = part(name); let r; while (!(r = g.next()).done); return r.value; }
  return { JOBS, part, run };
}

// carve every part, in Web Workers when the page has them (each part in its own, at the same time), otherwise a slice at
// a time on the page; calls back with the parts' arrays, in JOBS order
export function carve(sync = false, coarse = false) {
  // a worker's job is one part or several joined by '+'; the coarse carving runs in only two workers, since the page
  // starts no more than a few while its own build holds the main thread
  const jobs = coarse ? ['body~+rhand~+book~', 'head~']
    : ['body:0/3', 'body:1/3', 'body:2/3', 'head:0/6', 'head:1/6', 'head:2/6', 'head:3/6', 'head:4/6', 'head:5/6', 'rhand', 'book'];
  const names = jobs.flatMap((j) => j.split('+'));
  if (!sync && typeof Worker !== 'undefined' && typeof Blob !== 'undefined') {
    try {
      const src = `const K = (${kernel.toString()})();\nonmessage = (e) => { const rs = e.data.split('+').map((n) => K.run(n)); postMessage(rs, rs.flatMap((r) => [r.pos.buffer, r.nor.buffer, r.col.buffer, r.idx.buffer])); close(); };`;
      const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
      const out = new Array(jobs.length); let left = jobs.length, failed = false;
      const state = { done: false, parts: [], step: () => state.done };
      jobs.forEach((n, i) => {
        const w = new Worker(url);
        w.onmessage = (e) => { out[i] = e.data; if (--left === 0) { state.parts = out.flat(); state.done = true; URL.revokeObjectURL(url); } };
        w.onerror = () => { failed = true; };
      w.postMessage(n);
      });
      // if a worker cannot run here, fall back to carving on the page
      let fb = null;
      state.step = (ms) => {
        if (state.done) return true;
        if (!failed) return false;
        fb = fb || pageCarve(names); const r = fb.step(ms); if (r) { state.parts = fb.parts; state.done = true; } return r;
      };
      return state;
    } catch (e) { /* fall through */ }
  }
  return pageCarve(names);
}
function pageCarve(names) {
  const K = kernel(), parts = [];
  let i = 0, g = null;
  const state = {
    done: false, parts,
    step(ms = 1e9) {
      const t0 = performance.now();
      while (i < names.length) {
        g = g || K.part(names[i]);
        const r = g.next();
        if (r.done) { parts.push(r.value); g = null; i++; }
        if (performance.now() - t0 > ms) break;
      }
      return (state.done = i >= names.length);
    },
  };
  return state;
}
