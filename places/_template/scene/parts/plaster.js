// The arithmetic of the plaster's sheet, for a worker: no three.js, no document. One channel only (how light), so it takes a quarter of a colour sheet.
export function draw(n, seed) {
  let s = seed; const rnd = () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296, H = new Float32Array(n * n);
  for (let cells = 4, a = 1; cells <= n / 4; cells *= 2, a *= 0.62) {
    const g = Float32Array.from({ length: cells * cells }, rnd), k = cells / n, e = (t) => t * t * (3 - 2 * t);
    for (let y = 0; y < n; y++) { const v = y * k, j = v | 0, fv = e(v - j), j1 = (j + 1) % cells; for (let x = 0; x < n; x++) { const u = x * k, i = u | 0, fu = e(u - i), i1 = (i + 1) % cells; H[y * n + x] += a * ((g[j * cells + i] * (1 - fu) + g[j * cells + i1] * fu) * (1 - fv) + (g[j1 * cells + i] * (1 - fu) + g[j1 * cells + i1] * fu) * fv); } }
  }
  let lo = 1e9, hi = -1e9; for (const h of H) { if (h < lo) lo = h; if (h > hi) hi = h; } return { map: Uint8Array.from(H, (h) => 255 * (h - lo) / (hi - lo)) };
}
