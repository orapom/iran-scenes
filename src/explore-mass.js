// Is a place to stand inside something solid? The grid of explore mode blocks the cells a wall's faces cross (explore-solids.js), so
// the middle of a thick wall or a pier is free ground there. Nobody walks into it, but a jump or a landing could end in it.
// The test: eight looks to the sides at chest height, and the faces they pass. From inside a wall each look goes out through
// more faces than it goes in by (blocks may overlap or touch); from a room, a closed one too, it first meets a face turned to it.
// In doubt the answer is no: a face drawn on both sides met first, a hidden inside of a room (hidden things count as they
// are), or fewer than six looks of the eight that meet anything within `reach` metres.
import { BackSide, DoubleSide, Matrix4 } from 'three';

const N = 8, DIR = Array.from({ length: N }, (_, k) => [Math.cos(0.13 + k / N * Math.PI * 2), Math.sin(0.13 + k / N * Math.PI * 2)]);

// root: what is looked at, all of it; (x, y, z): the feet
export function inMass(root, x, y, z, { up = 1.1, reach = 40 } = {}) {
  const Y = y + up, hits = DIR.map(() => []), mw = new Matrix4(), mi = new Matrix4();   // hits: [metres, 1 out | -1 in | 0 drawn on both sides]
  root.updateMatrixWorld();
  root.traverse((o) => {
    const g = o.geometry, pos = g?.attributes?.position; if (!o.isMesh || !pos || !pos.count) return;
    const side = [].concat(o.material)[0]?.side; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox;
    for (let k = 0, n = o.isInstancedMesh ? o.count : 1; k < n; k++) {
      mw.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(k, mi); mw.multiply(mi); }
      const e = mw.elements, half = [0, 0, 0], mid = [0, 0, 0];   // its box in the world
      for (let r = 0; r < 3; r++) { mid[r] = e[12 + r]; for (let c = 0; c < 3; c++) { const lo = b.min.getComponent(c), hi = b.max.getComponent(c); mid[r] += e[c * 4 + r] * (lo + hi) / 2; half[r] += Math.abs(e[c * 4 + r]) * (hi - lo) / 2; } }
      if (!(Math.abs(mid[1] - Y) <= half[1] && Math.abs(mid[0] - x) <= half[0] + reach && Math.abs(mid[2] - z) <= half[2] + reach)) continue;
      const turn = (side === BackSide ? -1 : 1) * (mw.determinant() < 0 ? -1 : 1), idx = g.index, T = (idx ? idx.count : pos.count) / 3, V = [0, 0, 0, 0, 0, 0, 0, 0, 0], H = [0, 0, 0];
      for (let t = 0; t < T; t++) {
        let above = 0;
        for (let c = 0; c < 3; c++) { const i = idx ? idx.getX(t * 3 + c) : t * 3 + c, px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i); V[c * 3] = px; V[c * 3 + 1] = py; V[c * 3 + 2] = pz; H[c] = e[1] * px + e[5] * py + e[9] * pz + e[13] - Y; if (H[c] >= 0) above++; }
        if (above === 0 || above === 3) continue;
        for (let c = 0; c < 9; c += 3) { const px = V[c], py = V[c + 1], pz = V[c + 2]; V[c] = e[0] * px + e[4] * py + e[8] * pz + e[12] - x; V[c + 2] = e[2] * px + e[6] * py + e[10] * pz + e[14] - z; }
        // where it cuts the level of the looks: a line from (x0, z0) to (x1, z1)
        let m = 0, x0 = 0, z0 = 0, x1 = 0, z1 = 0;
        for (let c = 0; c < 3; c++) { const d = (c + 1) % 3; if ((H[c] >= 0) === (H[d] >= 0)) continue; const s = H[c] / (H[c] - H[d]), qx = V[c * 3] + (V[d * 3] - V[c * 3]) * s, qz = V[c * 3 + 2] + (V[d * 3 + 2] - V[c * 3 + 2]) * s; if (m++) { x1 = qx; z1 = qz; } else { x0 = qx; z0 = qz; } }
        // the level part of its normal
        const ay = H[1] - H[0], by = H[2] - H[0], nx = ay * (V[8] - V[2]) - (V[5] - V[2]) * by, nz = (V[3] - V[0]) * by - ay * (V[6] - V[0]);
        const ex = x1 - x0, ez = z1 - z0;
        for (let q = 0; q < N; q++) {
          const [dx, dz] = DIR[q], den = dx * ez - dz * ex; if (Math.abs(den) < 1e-12) continue;
          const far = (x0 * ez - z0 * ex) / den, s = (x0 * dz - z0 * dx) / den; if (far < 0 || far > reach || s < -1e-6 || s > 1 + 1e-6) continue;
          hits[q].push([far, side === DoubleSide ? 0 : (nx * dx + nz * dz) * turn > 0 ? 1 : -1]);
        }
      }
    }
  });
  let some = 0, out = 0;   // looks that meet something; that first go out
  for (const h of hits) {
    if (!h.length) continue; some++; let first = Infinity, sum = 0; for (const [d, v] of h) { first = Math.min(first, d); sum += v; }
    const at = h.filter(([d]) => d < first + 1e-3); if (sum < 1 || at.some(([, v]) => v === 0)) return false;
    if (at.some(([, v]) => v > 0)) out++;   // (two blocks that touch: out of one and into the next)
  }
  return some >= 6 && out >= 3;
}
