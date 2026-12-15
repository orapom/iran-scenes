// Persepolis: carved figures as signed distance fields, meshed once at start-up with surface nets. Smooth unions of
// ellipsoids and tapered capsules give the soft, sculpted masses of the Achaemenid bulls (chest, dewlap, folded legs,
// horns, beard, wings) that boxes cannot. The mesher works in blocks and skips those far from the surface.
import { BufferGeometry, Float32BufferAttribute } from 'three';

// ------------------------------------------------------------------ primitives (all return a signed distance)
export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
export const smax = (a, b, k) => -smin(-a, -b, k);
export function ellipsoid(c, r) { // a cheap, well-behaved bound (iq's)
  return (x, y, z) => {
    const px = (x - c[0]) / r[0], py = (y - c[1]) / r[1], pz = (z - c[2]) / r[2];
    const k0 = Math.sqrt(px * px + py * py + pz * pz);
    const qx = px / r[0], qy = py / r[1], qz = pz / r[2], k1 = Math.sqrt(qx * qx + qy * qy + qz * qz) || 1e-6;
    return k0 * (k0 - 1) / k1;
  };
}
// a capsule from a to b whose radius goes ra -> rb
export function cone(a, b, ra, rb) {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], L2 = bx * bx + by * by + bz * bz;
  return (x, y, z) => {
    const px = x - a[0], py = y - a[1], pz = z - a[2];
    const t = Math.max(0, Math.min(1, (px * bx + py * by + pz * bz) / L2));
    const dx = px - bx * t, dy = py - by * t, dz = pz - bz * t;
    return Math.sqrt(dx * dx + dy * dy + dz * dz) - (ra + (rb - ra) * t);
  };
}
// a chain of points with radii: a bent limb or a horn
export function chain(pts) {
  const segs = []; for (let i = 0; i < pts.length - 1; i++) segs.push(cone(pts[i][0], pts[i + 1][0], pts[i][1], pts[i + 1][1]));
  return (x, y, z) => { let d = 1e9; for (const s of segs) d = Math.min(d, s(x, y, z)); return d; };
}
export function rbox(c, h, r = 0.05) {
  return (x, y, z) => {
    const qx = Math.abs(x - c[0]) - h[0] + r, qy = Math.abs(y - c[1]) - h[1] + r, qz = Math.abs(z - c[2]) - h[2] + r;
    const mx = Math.max(qx, 0), my = Math.max(qy, 0), mz = Math.max(qz, 0);
    return Math.sqrt(mx * mx + my * my + mz * mz) + Math.min(Math.max(qx, qy, qz), 0) - r;
  };
}
export function cylY(c, r, y0, y1, rr = 0.03) { // an upright drum
  return (x, y, z) => {
    const dx = x - c[0], dz = z - c[2], q = Math.sqrt(dx * dx + dz * dz) - r + rr, h = Math.abs(y - (y0 + y1) / 2) - (y1 - y0) / 2 + rr;
    return Math.min(Math.max(q, h), 0) + Math.hypot(Math.max(q, 0), Math.max(h, 0)) - rr;
  };
}

// ------------------------------------------------------------------ surface nets
// f(x,y,z) -> distance; box [x0,y0,z0,x1,y1,z1]; h: cell size. Returns an indexed geometry with normals.
export function mesh(f, bb, h) {
  const nx = Math.ceil((bb[3] - bb[0]) / h) + 1, ny = Math.ceil((bb[4] - bb[1]) / h) + 1, nz = Math.ceil((bb[5] - bb[2]) / h) + 1;
  const N = nx * ny * nz, v = new Float32Array(N), sxy = nx * ny;
  const B = 6, band = h * B * 1.0;
  // fill by blocks: a block far from the surface gets its centre value everywhere
  for (let bz = 0; bz < nz; bz += B) for (let by = 0; by < ny; by += B) for (let bx = 0; bx < nx; bx += B) {
    const ex = Math.min(bx + B, nx), ey = Math.min(by + B, ny), ez = Math.min(bz + B, nz);
    const cx = bb[0] + (bx + ex - 1) / 2 * h, cy = bb[1] + (by + ey - 1) / 2 * h, cz = bb[2] + (bz + ez - 1) / 2 * h;
    const dc = f(cx, cy, cz);
    if (Math.abs(dc) > band * 1.2) { for (let k = bz; k < ez; k++) for (let j = by; j < ey; j++) v.fill(dc, k * sxy + j * nx + bx, k * sxy + j * nx + ex); continue; }
    for (let k = bz; k < ez; k++) for (let j = by; j < ey; j++) for (let i = bx; i < ex; i++) v[k * sxy + j * nx + i] = f(bb[0] + i * h, bb[1] + j * h, bb[2] + k * h);
  }
  // one vertex per cell the surface crosses
  const cid = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)).fill(-1), cxy = (nx - 1) * (ny - 1);
  const pos = [], nor = [];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const cv = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let mask = 0;
    for (let c = 0; c < 8; c++) { const val = v[(k + (c >> 2)) * sxy + (j + ((c >> 1) & 1)) * nx + i + (c & 1)]; cv[c] = val; if (val < 0) mask |= 1 << c; }
    if (mask === 0 || mask === 255) continue;
    let ax = 0, ay = 0, az = 0, n = 0;
    for (const [a, b] of E) {
      if ((cv[a] < 0) === (cv[b] < 0)) continue;
      const t = cv[a] / (cv[a] - cv[b]);
      ax += (a & 1) + ((b & 1) - (a & 1)) * t; ay += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; az += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++;
    }
    // gradient from the cell's corners
    const gx = (cv[1] - cv[0]) + (cv[3] - cv[2]) + (cv[5] - cv[4]) + (cv[7] - cv[6]);
    const gy = (cv[2] - cv[0]) + (cv[3] - cv[1]) + (cv[6] - cv[4]) + (cv[7] - cv[5]);
    const gz = (cv[4] - cv[0]) + (cv[5] - cv[1]) + (cv[6] - cv[2]) + (cv[7] - cv[3]);
    const gl = Math.hypot(gx, gy, gz) || 1;
    cid[k * cxy + j * (nx - 1) + i] = pos.length / 3;
    pos.push(bb[0] + (i + ax / n) * h, bb[1] + (j + ay / n) * h, bb[2] + (k + az / n) * h); nor.push(gx / gl, gy / gl, gz / gl);
  }
  // a quad across every grid edge with a sign change
  const idx = [], C = (i, j, k) => cid[k * cxy + j * (nx - 1) + i];
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = v[k * sxy + j * nx + i] < 0;
    if (i < nx - 1 && a !== (v[k * sxy + j * nx + i + 1] < 0)) { // x edge: cells around it in y,z
      const q = [C(i, j - 1, k - 1), C(i, j, k - 1), C(i, j, k), C(i, j - 1, k)]; quad(idx, q, a);
    }
    if (j < ny - 1 && a !== (v[k * sxy + (j + 1) * nx + i] < 0)) {
      const q = [C(i - 1, j, k - 1), C(i - 1, j, k), C(i, j, k), C(i, j, k - 1)]; quad(idx, q, a);
    }
    if (k < nz - 1 && a !== (v[(k + 1) * sxy + j * nx + i] < 0)) {
      const q = [C(i - 1, j - 1, k), C(i, j - 1, k), C(i, j, k), C(i - 1, j, k)]; quad(idx, q, a);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  return g;
}
function quad(idx, q, flip) {
  if (q[0] < 0 || q[1] < 0 || q[2] < 0 || q[3] < 0) return;
  if (flip) idx.push(q[0], q[1], q[2], q[0], q[2], q[3]); else idx.push(q[0], q[2], q[1], q[0], q[3], q[2]);
}
// smooth the normals over the mesh (one pass of averaging over shared triangles), for a softer surface
export function smoothNormals(g) { g.computeVertexNormals(); return g; }

// cheap 3D value noise in 0..1 for weathering the carved surfaces
export function noise3(seed = 1) {
  const P = new Uint8Array(512), r = (() => { let s = seed * 2654435761 >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); })();
  const V = new Float32Array(256); for (let i = 0; i < 256; i++) { P[i] = i; V[i] = r(); }
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = P[i]; P[i] = P[j]; P[j] = t; }
  for (let i = 0; i < 256; i++) P[i + 256] = P[i];
  const s = (t) => t * t * (3 - 2 * t), L = (a, b, t) => a + (b - a) * t;
  return (x, y, z) => {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), X = xi & 255, Y = yi & 255, Z = zi & 255;
    const u = s(x - xi), v = s(y - yi), w = s(z - zi);
    const h = (a, b, c) => V[P[P[P[X + a] + Y + b] + Z + c]];
    return L(L(L(h(0, 0, 0), h(1, 0, 0), u), L(h(0, 1, 0), h(1, 1, 0), u), v), L(L(h(0, 0, 1), h(1, 0, 1), u), L(h(0, 1, 1), h(1, 1, 1), u), v), w);
  };
}
