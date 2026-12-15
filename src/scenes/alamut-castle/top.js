// The rock's upper surface as a height field (world y over x, z), sampled from the finished rock mesh, so that walls,
// towers and paths can stand on it and run down into it. The face leans back, so its highest point over each cell is
// the surface we see from the front; cells with no rock return the ground (`fallback`).
export function rockTop(geometry, fallback, x0 = -260, x1 = 220, z0 = -780, z1 = -540, cell = 1.5) {
  const NX = Math.ceil((x1 - x0) / cell) + 1, NZ = Math.ceil((z1 - z0) / cell) + 1, H = new Float32Array(NX * NZ).fill(-1e9);
  const p = geometry.attributes.position.array;
  for (let i = 0; i < p.length; i += 3) {
    const ix = Math.round((p[i] - x0) / cell), iz = Math.round((p[i + 2] - z0) / cell);
    if (ix < 0 || iz < 0 || ix >= NX || iz >= NZ) continue;
    const k = iz * NX + ix; if (p[i + 1] > H[k]) H[k] = p[i + 1];
  }
  // close the small holes left between the mesh's rows
  for (let pass = 0; pass < 2; pass++) {
    const C = H.slice();
    for (let iz = 1; iz < NZ - 1; iz++) for (let ix = 1; ix < NX - 1; ix++) {
      const k = iz * NX + ix; if (H[k] > -1e8) continue;
      let s = 0, n = 0; for (const d of [1, -1, NX, -NX]) if (H[k + d] > -1e8) { s += H[k + d]; n++; }
      if (n >= 2) C[k] = s / n;
    }
    H.set(C);
  }
  const at = (ix, iz) => (ix < 0 || iz < 0 || ix >= NX || iz >= NZ) ? -1e9 : H[iz * NX + ix];
  // world y of the rock (or the ground) at x, z
  function y(x, z) {
    const fx = (x - x0) / cell, fz = (z - z0) / cell, ix = Math.floor(fx), iz = Math.floor(fz), u = fx - ix, v = fz - iz;
    const a = at(ix, iz), b = at(ix + 1, iz), c = at(ix, iz + 1), d = at(ix + 1, iz + 1);
    const g = fallback(x, z);
    if (a < -1e8 || b < -1e8 || c < -1e8 || d < -1e8) return Math.max(g, a, b, c, d);
    return Math.max(g, (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v);
  }
  // the lowest rock under a footprint of radius r round x, z (for a wall's or a tower's foot)
  function low(x, z, r = 2) { let m = 1e9; for (let a = 0; a < 8; a++) m = Math.min(m, y(x + Math.cos(a * 0.785) * r, z + Math.sin(a * 0.785) * r)); return Math.min(m, y(x, z)); }
  function high(x, z, r = 2) { let m = -1e9; for (let a = 0; a < 8; a++) m = Math.max(m, y(x + Math.cos(a * 0.785) * r, z + Math.sin(a * 0.785) * r)); return Math.max(m, y(x, z)); }
  return { y, low, high };
}
