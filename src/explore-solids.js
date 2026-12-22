// What the solids do to explore mode's grid (src/explore.js, readSolids), cell by cell. For each triangle and each cell
// it lies over, the part of the triangle inside that cell is set against the ground of that very cell:
//   - it reaches into the body's band (from `step` to `head` above that ground): the cell is blocked;
//   - it is flat there and lower than a step: it raises the ground (a boardwalk, a plinth step);
//   - it is wholly over the head: nothing. So an arched wall in one piece blocks at its jambs and not under its arch, and
//     a slab or a skirting running past a stair blocks only where it stands in the way.
// Cells with no ground: on an upper floor (`upper`) they are skipped (what stands on the floor below is no obstacle and
// no floor here); on the first floor they take the ground under the triangle's middle, or else its lowest point.
// No three.js in here, so tools/check-explore-solids.mjs can run it in node.

// grid: { nx, nz, cell, H0 (the ground as drawn, NaN: none), H (raised here), blk (0 free, 1 solid, 2 out of bounds) }
// returns tri(P, a, b, c): P holds corners as x, y, z (x and z in cells, fractional; y in metres), a, b, c the index of each
// corner's x in it; true when the triangle lies on the grid
export function solidsOnGrid({ nx, nz, cell, H0, H, blk }, { step, head, upper = false }) {
  // two polygons of at most 8 corners each, flat arrays x, y, z; clip S to one side of a line into D
  const S = new Float64Array(30), T = new Float64Array(30), Q = new Float64Array(30);
  function clip(A, n, D, k, at, sign) {   // keep what has sign * (A[k] - at) >= 0
    let m = 0;
    for (let i = 0, p = (n - 1) * 3; i < n; i++) {
      const o = i * 3, dp = sign * (A[p + k] - at), d = sign * (A[o + k] - at);
      if ((dp < 0) !== (d < 0)) { const t = dp / (dp - d); D[m] = A[p] + (A[o] - A[p]) * t; D[m + 1] = A[p + 1] + (A[o + 1] - A[p + 1]) * t; D[m + 2] = A[p + 2] + (A[o + 2] - A[p + 2]) * t; D[m + k] = at; m += 3; }
      if (d >= 0) { D[m] = A[o]; D[m + 1] = A[o + 1]; D[m + 2] = A[o + 2]; m += 3; }
      p = o;
    }
    return m / 3;
  }
  // the ground's lowest and highest in tiles of 16 x 16 cells (each worked out when first asked for), to pass over the
  // large triangles that touch no body anywhere: roofs, ceilings, footings
  const tx = (nx + 15) >> 4, seen = new Uint8Array(tx * ((nz + 15) >> 4)), tLo = new Float32Array(seen.length), tHi = new Float32Array(seen.length);   // seen: 1 known, 2 with cells of no ground
  function tile(t, u) {
    const k = u * tx + t; if (seen[k]) return k;
    let l = Infinity, h = -Infinity, hole = false;
    for (let j = u << 4, je = Math.min(nz, j + 16); j < je; j++) for (let q = j * nx + (t << 4), qe = Math.min(j * nx + nx, q + 16); q < qe; q++) { const v = H0[q]; if (v < l) l = v; if (v > h) h = v; if (v !== v) hole = true; }
    tLo[k] = l; tHi[k] = h; seen[k] = hole ? 2 : 1; return k;
  }
  return function tri(P, a, b, c) {
    const ax = P[a], ay = P[a + 1], az = P[a + 2], bx = P[b], by = P[b + 1], bz = P[b + 2], cx = P[c], cy = P[c + 1], cz = P[c + 2];
    const xl = Math.min(ax, bx, cx), xh = Math.max(ax, bx, cx), zl = Math.min(az, bz, cz), zh = Math.max(az, bz, cz);
    if (!(xh >= 0 && zh >= 0 && xl < nx && zl < nz)) return false;
    const i0 = Math.floor(xl), i1 = Math.floor(xh), j0 = Math.floor(zl), j1 = Math.floor(zh);
    const lo = Math.min(ay, by, cy), hi = Math.max(ay, by, cy);
    const area = (bx - ax) * (cz - az) - (cx - ax) * (bz - az);
    // its plane, y = ay + gx (x - ax) + gz (z - az); flat enough to stand on (within 53 degrees of level)?
    let gx = 0, gz = 0, flat = false;
    if (Math.abs(area) > 1e-6) {
      gx = ((by - ay) * (cz - az) - (cy - ay) * (bz - az)) / area; gz = ((bx - ax) * (cy - ay) - (cx - ax) * (by - ay)) / area;
      flat = 1 / Math.sqrt(1 + (gx * gx + gz * gz) / (cell * cell)) >= 0.6;
    }
    let fall;   // the ground where a cell has none
    if (!upper) { const q = Math.min(nz - 1, Math.max(0, Math.floor((az + bz + cz) / 3))) * nx + Math.min(nx - 1, Math.max(0, Math.floor((ax + bx + cx) / 3))); fall = H0[q]; if (fall !== fall) fall = lo; }
    const one = i0 === i1 && j0 === j1, soft = (Math.abs(gx) + Math.abs(gz)) / 2, plane = flat && soft < 0.12;
    if ((i1 - i0 + 1) * (j1 - j0 + 1) <= 64) {   // most triangles are small: is there a cell here it could still change?
      let any = false;
      for (let j = Math.max(0, j0); !any && j <= j1 && j < nz; j++) for (let i = Math.max(0, i0); i <= i1 && i < nx; i++) {
        const q = j * nx + i; if (blk[q]) continue;
        let f = H0[q]; if (f !== f) { if (upper) continue; f = fall; }
        if (lo <= f + head && (hi >= f + step || (flat && !(H[q] >= hi)))) { any = true; break; }
      }
      if (!any) return true;
    } else {
      let any = false;
      for (let u = Math.max(0, j0) >> 4, ue = Math.min(nz - 1, j1) >> 4; !any && u <= ue; u++) for (let t = Math.max(0, i0) >> 4, te = Math.min(nx - 1, i1) >> 4; t <= te; t++) {
        const k = tile(t, u);
        if ((lo <= tHi[k] + head && (flat || hi >= tLo[k] + step)) || (seen[k] === 2 && !upper && lo <= fall + head && (flat || hi >= fall + step))) { any = true; break; }
      }
      if (!any) return true;
    }
    for (let j = Math.max(0, j0), je = Math.min(nz - 1, j1); j <= je; j++) {
      let n = 3, xa = xl, xb = xh, rl = lo, rh = hi;   // rl, rh: the heights it spans in this row
      if (!one) {
        S[0] = ax; S[1] = ay; S[2] = az; S[3] = bx; S[4] = by; S[5] = bz; S[6] = cx; S[7] = cy; S[8] = cz;
        if (j0 !== j1) { n = clip(S, 3, T, 2, j, 1); n = clip(T, n, S, 2, j + 1, -1); if (!n) continue; }
        xa = rl = Infinity; xb = rh = -Infinity; for (let v = 0; v < n * 3; v += 3) { const x = S[v], y = S[v + 1]; if (x < xa) xa = x; if (x > xb) xb = x; if (y < rl) rl = y; if (y > rh) rh = y; }
      }
      const ia = Math.max(0, Math.floor(xa)), ie = Math.min(nx - 1, Math.floor(xb));
      for (let i = ia; i <= ie; i++) {
        const q = j * nx + i; if (blk[q]) continue;   // (a blocked cell stays blocked whatever its height)
        let f = H0[q]; if (f !== f) { if (upper) continue; f = fall; }
        if (rl > f + head) continue;
        const mid = flat ? ay + gx * (i + 0.5 - ax) + gz * (j + 0.5 - az) : 0;
        if (rh >= f + step) {   // it may reach into the band: how high is it inside this cell?
          let l = rl, h = rh;
          if (!one && !(rl >= f + step && rh <= f + head)) {
            if (plane) { l = Math.max(lo, mid - soft); h = Math.min(hi, mid + soft); }
            else {
              let m = clip(S, n, T, 0, i, 1); m = clip(T, m, Q, 0, i + 1, -1); if (!m) continue;
              l = Infinity; h = -Infinity; for (let v = 1; v < m * 3; v += 3) { if (Q[v] < l) l = Q[v]; if (Q[v] > h) h = Q[v]; }
            }
          }
          if (h >= f + step && l <= f + head) { blk[q] = 1; continue; }
        }
        if (flat && mid < f + step && !(H[q] >= mid)) {   // low and flat: the ground here, where the cell's middle is on it
          const px = i + 0.5, pz = j + 0.5;
          const w1 = ((bx - px) * (cz - pz) - (cx - px) * (bz - pz)) / area, w2 = ((cx - px) * (az - pz) - (ax - px) * (cz - pz)) / area;
          if (w1 >= -0.05 && w2 >= -0.05 && 1 - w1 - w2 >= -0.05) H[q] = Math.min(hi, Math.max(lo, mid));
        }
      }
    }
    return true;
  };
}

// The one level of a LOD that counts for the walk, whichever is drawn: the first with something to collide with (a level
// may still be empty, or all noCollide; `ground`: the first with any mesh at all). null: none. `memo`, a Map, keeps answers.
export function levelOf(lod, memo = new Map(), ground = false) {
  if (memo.has(lod)) return memo.get(lod);
  const solid = (o, top) => (top || o.visible) && ((o.isMesh && o.geometry?.attributes.position?.count > 0 && (ground || !o.userData.noCollide)) || o.children.some((c) => solid(c)));
  const l = lod.levels.map((q) => q.object).find((o) => solid(o, true)) || null;
  memo.set(lod, l); return l;
}
