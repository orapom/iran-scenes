// The real plan of the Kaluts round the viewpoint, read from plan-data.js (made by gen/plan.py from SRTM elevation data
// and outlines traced from satellite pictures) into grids the land can ask: how far a point lies inside the clay-silt
// ground (the kaluts' ramps, the low streaks) or outside it on the dark sand floor; white salt crusts; the nearest castle.
// Frame: metres; (0, 0) = the viewpoint, 30.80661 N 57.77786 E; -z = bearing 157 deg (down the wind), +x = bearing 247 deg.
import { BOX, base, far, rough, rock, salt, castles } from './plan-data.js';

export const meta = {
  id: 'lut-kaluts/plan', name: { fa: 'نقشهٔ واقعی کلوت‌ها', en: 'True plan of the Kaluts' }, kind: 'terrain', place: 'lut-kaluts', made: 'code',
  generator: 'src/scenes/lut-kaluts/gen/plan.py', size: { w: 2800, d: 4300, h: 60 }, sources: ['places/lut-kaluts/NOTES.md#the-plan'], budget: { tris: 0 },
};

function varints(b64) {
  const s = atob(b64), out = []; let v = 0, m = 1;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); v += (c & 127) * m; if (c & 128) m *= 128; else { out.push(v & 1 ? -(v + 1) / 2 : v / 2); v = 0; m = 1; } }
  return out;
}
export function unpackGrid(b64, scale) { const d = varints(b64), a = new Float32Array(d.length); let p = 0; for (let i = 0; i < d.length; i++) { p += d[i]; a[i] = p / scale; } return a; }
export function unpackPolys(b64) {
  const d = varints(b64), out = []; let i = 1;
  for (let k = 0; k < d[0]; k++) { const n = d[i++], p = []; let a = 0, b = 0; for (let j = 0; j < n; j++) { a += d[i++]; b += d[i++]; p.push([a, b]); } out.push(p); }
  return out;
}

// a smooth look-up in a grid (quadratic B-spline: no creases at the cell lines)
export function spline(g, a) {
  const { x0, z0, cell, nx, nz } = g;
  return (x, z) => {
    let u = (x - x0) / cell, v = (z - z0) / cell; u = u < 0.5 ? 0.5 : u > nx - 1.51 ? nx - 1.51 : u; v = v < 0.5 ? 0.5 : v > nz - 1.51 ? nz - 1.51 : v;
    const i = Math.round(u), j = Math.round(v), f = u - i, h = v - j;
    const a0 = 0.5 * (0.5 - f) * (0.5 - f), a1 = 0.75 - f * f, a2 = 0.5 * (0.5 + f) * (0.5 + f), b0 = 0.5 * (0.5 - h) * (0.5 - h), b1 = 0.75 - h * h, b2 = 0.5 * (0.5 + h) * (0.5 + h);
    const q = j * nx + i, r = q - nx, s = q + nx;
    return b0 * (a0 * a[r - 1] + a1 * a[r] + a2 * a[r + 1]) + b1 * (a0 * a[q - 1] + a1 * a[q] + a2 * a[q + 1]) + b2 * (a0 * a[s - 1] + a1 * a[s] + a2 * a[s + 1]);
  };
}

const C = 3;   // the raster grids' cell
export function makePlan() {
  const [x0, z0, x1, z1] = BOX, nx = Math.floor((x1 - x0) / C), nz = Math.floor((z1 - z0) / C), N = nx * nz;
  // polygons into a mask, even-odd, row by row
  function fill(polys, out, val) {
    const rows = Array.from({ length: nz }, () => null);
    for (const p of polys) for (let a = 0, b = p.length - 1; a < p.length; b = a++) {
      let [xa, za] = p[b], [xb, zb] = p[a]; if (za === zb) continue; if (za > zb) { [xa, xb] = [xb, xa]; [za, zb] = [zb, za]; }
      const j0 = Math.max(0, Math.ceil((za - z0) / C - 0.5)), j1 = Math.min(nz - 1, Math.ceil((zb - z0) / C - 0.5) - 1);
      for (let j = j0; j <= j1; j++) (rows[j] ??= []).push(xa + (xb - xa) * ((z0 + (j + 0.5) * C) - za) / (zb - za));
    }
    for (let j = 0; j < nz; j++) { const r = rows[j]; if (!r) continue; r.sort((a, b) => a - b); for (let k = 0; k + 1 < r.length; k += 2) { const i0 = Math.max(0, Math.ceil((r[k] - x0) / C - 0.5)), i1 = Math.min(nx - 1, Math.ceil((r[k + 1] - x0) / C - 0.5) - 1); for (let i = i0; i <= i1; i++) out[j * nx + i] = val; } }
  }
  // chamfer distance (cells) to the nearest cell where m is `want`; `id` carries along which one it was
  function dist(m, want, id) {
    const d = new Float32Array(N); for (let i = 0; i < N; i++) d[i] = (want ? m[i] > 0 : m[i] === 0) ? 0 : 1e6;
    const t = (i, k, w) => { const v = d[k] + w; if (v < d[i]) { d[i] = v; if (id) id[i] = id[k]; } };
    for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) { const q = j * nx + i; if (d[q] === 0) continue; t(q, q - 1, 1); t(q, q - nx, 1); t(q, q - nx - 1, 1.414); t(q, q - nx + 1, 1.414); }
    for (let j = nz - 2; j > 0; j--) for (let i = nx - 2; i > 0; i--) { const q = j * nx + i; if (d[q] === 0) continue; t(q, q + 1, 1); t(q, q + nx, 1); t(q, q + nx + 1, 1.414); t(q, q + nx - 1, 1.414); }
    return d;
  }
  const rk = new Uint8Array(N); fill(unpackPolys(rock), rk, 1);
  const di = dist(rk, false), dOut = dist(rk, true), rs = new Float32Array(N);
  for (let i = 0; i < N; i++) rs[i] = Math.max(-60, Math.min(90, (di[i] > 0 ? di[i] - 0.5 : 0.5 - dOut[i]) * C));
  const st = new Uint8Array(N); fill(unpackPolys(salt), st, 1); const sf = Float32Array.from(st);
  // the castles: polygon, height, and how far any point lies from the nearest one
  const K = castles.map(([f, h], i) => { const p = []; for (let k = 0; k < f.length; k += 2) p.push([f[k], f[k + 1]]); return { i, p, H: h }; });
  const id = new Int16Array(N).fill(-1), cm = new Uint8Array(N); for (const k of K) fill([k.p], id, k.i);
  for (let i = 0; i < N; i++) cm[i] = id[i] >= 0 ? 1 : 0;
  const cd = dist(cm, true, id); for (let i = 0; i < N; i++) cd[i] = Math.min(200, cd[i] * C);
  const g = { x0: x0 + C / 2, z0: z0 + C / 2, cell: C, nx, nz };
  const inside = (x, z, m = 0) => x > x0 + m && x < x1 - m && z > z0 + m && z < z1 - m;
  const cell = (x, z) => { const i = Math.min(nx - 1, Math.max(0, Math.floor((x - x0) / C))), j = Math.min(nz - 1, Math.max(0, Math.floor((z - z0) / C))); return j * nx + i; };
  const fg = unpackGrid(far.data, far.scale), low = new Float32Array(fg.length);
  // the far land's low ground: the lowest nearby, smoothed; what stands over it is a kalut
  const n = far.nx; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let s = 0, w = 0, m = 1e9; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const p = fg[Math.min(n - 1, Math.max(0, j + b)) * n + Math.min(n - 1, Math.max(0, i + a))]; s += p; w++; if (p < m) m = p; } low[j * n + i] = 0.5 * (m + s / w); }
  return {
    BOX, K, inside, base: spline(base, unpackGrid(base.data, base.scale)), far: spline(far, fg), farLow: spline(far, low), rough: spline(base, unpackGrid(rough, 1)),
    rock: spline(g, rs), salt: spline(g, sf), castleDist: spline(g, cd), castleId: (x, z) => id[cell(x, z)],
  };
}
