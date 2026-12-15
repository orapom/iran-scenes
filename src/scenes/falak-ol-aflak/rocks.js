// Angular rock for the castle hill: a lumpy blob cut by a few random planes (flat fractured faces) and stepped into
// ledges along its bedding, flat-shaded, coloured from below (dark, damp, soil-stained) to above (pale, weathered).
// Pushed into a Geo-like store {p, n, uv, c, idx, vc}. Optional cave: a dark hollow pressed into one face.
import { IcosahedronGeometry, Vector3 } from 'three';

export function angularRock(G, { x, y, z, sx, sy, sz, seed, rnd, fbm, noise, cuts = 5, bed = 0.45, tint = [1, 1, 1], yaw = 0, cave = null, detail = 2 }) {
  const g = new IcosahedronGeometry(1, detail).toNonIndexed(), p = g.attributes.position;
  const planes = [];
  for (let k = 0; k < cuts; k++) {
    const n = new Vector3(rnd() - 0.5, (rnd() - 0.5) * 0.8 + 0.15, rnd() - 0.5).normalize();
    planes.push([n, 0.55 + rnd() * 0.35]);
  }
  const cy = Math.cos(yaw), sy_ = Math.sin(yaw);
  const v = new Vector3(), pos = [];
  // the same vertex must move the same way in every triangle it belongs to: key the noise on the position
  for (let i = 0; i < p.count; i++) {
    v.set(p.getX(i), p.getY(i), p.getZ(i));
    const k = 0.82 + fbm(noise, v.x * 1.3 + seed * 0.37, v.y * 1.3 + v.z * 1.1, 3) * 0.42;
    v.multiplyScalar(k);
    for (const [n, d] of planes) { const s = v.dot(n) - d; if (s > 0) v.addScaledVector(n, -s * 0.92); }
    // ledges along the bedding: the top of each bed set back
    if (bed > 0) { const t = (v.y + 1) / bed, f = t - Math.floor(t); v.x *= 1 - 0.1 * f; v.z *= 1 - 0.1 * f; }
    if (v.y < -0.55) v.y = -0.55 + (v.y + 0.55) * 0.3;
    let X = v.x * sx, Y = v.y * sy, Z = v.z * sz;
    if (cave) {   // press a hollow into the face toward cave.dir (local), dark inside
      const dx = X - cave.x, dy = Y - cave.y, dz = Z - cave.z, d = Math.hypot(dx / cave.rx, dy / cave.ry, dz / cave.rz);
      if (d < 1) { const f = Math.cos(d * Math.PI / 2); X -= cave.dir[0] * cave.depth * f; Z -= cave.dir[2] * cave.depth * f; }
    }
    pos.push(x + X * cy - Z * sy_, y + Y, z + X * sy_ + Z * cy);
  }
  const base = G.vc, a = new Vector3(), b = new Vector3(), c = new Vector3(), n = new Vector3();
  for (let i = 0; i < pos.length / 3; i += 3) {
    a.fromArray(pos, i * 3); b.fromArray(pos, i * 3 + 3); c.fromArray(pos, i * 3 + 6);
    n.subVectors(c, b).cross(new Vector3().subVectors(a, b)).normalize();
    // project the texture on the face's main plane
    const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
    for (const q of [a, b, c]) {
      G.p.push(q.x, q.y, q.z); G.n.push(n.x, n.y, n.z);
      G.uv.push(...(ay > ax && ay > az ? [q.x / 5, q.z / 5] : ax > az ? [q.z / 5, q.y / 5] : [q.x / 5, q.y / 5]));
      const h = Math.min(1, Math.max(0, (q.y - y + sy * 0.4) / (sy * 1.2)));
      let k = (0.58 + 0.42 * h) * (0.88 + 0.24 * fbm(noise, q.x * 0.4 + 3, q.z * 0.4 + q.y * 0.3, 2));
      if (n.y > 0.75) k *= 0.92;   // the tops hold soil and moss
      let col = [tint[0] * k, tint[1] * k, tint[2] * k];
      if (n.y > 0.75) col = [col[0] * 0.86, col[1] * 0.88, col[2] * 0.72];
      if (cave) {
        const lx = (q.x - x) * cy + (q.z - z) * sy_, lz = -(q.x - x) * sy_ + (q.z - z) * cy, ly = q.y - y;
        const d = Math.hypot((lx - cave.x) / cave.rx, (ly - cave.y) / cave.ry, (lz - cave.z) / cave.rz);
        if (d < 1) { const f = 0.15 + 0.85 * Math.min(1, d * d * 1.2); col = col.map((cc) => cc * f); }
      }
      G.c.push(...col);
    }
  }
  for (let i = 0; i < pos.length / 3; i++) G.idx.push(base + i);
  G.vc += pos.length / 3;
}
