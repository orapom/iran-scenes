// The light field of the complete palace, half a metre a cell: how much sky reaches a spot under the roofs (walked from the
// open air through the doors), how high the roof over it is, and how much the lamps and braziers give at night.
import { DataTexture, RGBAFormat, UnsignedByteType, LinearFilter } from 'three';
import { WALLS, ROOFS } from './plan.js';
export const BOX = { x0: -160, z0: -160, w: 480, d: 400, s: 0.5 };
/** lamps: [[x, z, power 0..1.5], ...]; bright: { group: least daylight in it, for halls with windows under the roof } */
export function* lightField(u, lamps, bright = {}) {
  const { x0, z0, w, d, s } = BOX, W = w / s, D = d / s, N = W * D, wall = new Uint8Array(N), roof = new Float32Array(N), low = new Float32Array(N), dist = new Float32Array(N).fill(1e6);
  const each = (a, b, c, e, f) => { const i0 = Math.max(0, Math.round((a - x0) / s)), i1 = Math.min(W, Math.round((c - x0) / s)), j0 = Math.max(0, Math.round((b - z0) / s)), j1 = Math.min(D, Math.round((e - z0) / s)); for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) f(j * W + i); };
  for (const [g, a, b, c, e, h] of ROOFS) each(a, b, c, e, (k) => { if (h > roof[k]) { roof[k] = h; low[k] = bright[g] || 0; } });
  for (const q of WALLS) if (!q.door) each(q.x0, q.z0, q.x1, q.z1, (k) => { wall[k] = 1; });
  yield;
  const spread = (F, max) => {   // chamfer distance that goes round the walls: sweeps until nothing changes much
    for (let pass = 0; pass < 6; pass++) { let ch = 0;
      for (let j = 1; j < D - 1; j++) for (let i = 1, k = j * W + 1; i < W - 1; i++, k++) { if (wall[k]) continue; const v = Math.min(F[k], F[k - 1] + 0.5, F[k - W] + 0.5, F[k - W - 1] + 0.7, F[k - W + 1] + 0.7); if (v < F[k]) { F[k] = v; if (v < max) ch++; } }
      for (let j = D - 2; j > 0; j--) for (let i = W - 2, k = j * W + i; i > 0; i--, k--) { if (wall[k]) continue; const v = Math.min(F[k], F[k + 1] + 0.5, F[k + W] + 0.5, F[k + W + 1] + 0.7, F[k + W - 1] + 0.7); if (v < F[k]) { F[k] = v; if (v < max) ch++; } }
      if (ch < 200) break; }
  };
  for (let k = 0; k < N; k++) if (!roof[k] && !wall[k]) dist[k] = 0;
  // the open porticoes are nearly as bright as the sky, so their doors throw daylight into the hall
  for (const [g, a, b, c, e] of ROOFS) if (g.startsWith('port')) each(a, b, c, e, (k) => { if (!wall[k]) dist[k] = 1.5; });
  spread(dist, 30); yield;
  const lamp = new Float32Array(N), near = new Float32Array(N);
  // each lamp fills its own room: a small walked neighbourhood
  for (const [lx, lz, p, R = 11] of lamps) {
    const ci = Math.round((lx - x0) / s), cj = Math.round((lz - z0) / s), r = Math.ceil(R / s), q = [cj * W + ci], seen = new Map([[q[0], 0]]);
    for (let h = 0; h < q.length; h++) { const k = q[h], e = seen.get(k); if (e > r) continue; const di = k % W - ci, dj = Math.floor(k / W) - cj, m = Math.hypot(di, dj) * s; lamp[k] += p / (1 + m * m * 0.09) * Math.max(0, 1 - (e / r) ** 2); for (const o of [1, -1, W, -W]) { const t = k + o; if (t > 0 && t < N && !seen.has(t)) { seen.set(t, wall[t] ? e + 6 : e + 1); if (!wall[t] || !wall[k]) q.push(t); } } }
  }
  yield;
  const out = new Uint8Array(N * 4);
  for (let k = 0; k < N; k++) { let v = roof[k] ? Math.min(0.92, low[k] * 0.8 + 0.27 + 0.72 * Math.exp(-dist[k] / 6)) : 1; if (wall[k] && roof[k]) { let m = 0; for (const o of [1, -1, W, -W, 2, -2, 2 * W, -2 * W]) { const t = k + o; if (t > 0 && t < N && !wall[t] && roof[t]) m = Math.max(m, Math.min(0.92, low[t] * 0.8 + 0.27 + 0.72 * Math.exp(-dist[t] / 6))); } v = m || v; } out[k * 4] = v * 255; out[k * 4 + 1] = roof[k] / 40 * 255; out[k * 4 + 2] = Math.min(1, Math.sqrt(lamp[k] * 0.5)) * 255; out[k * 4 + 3] = 255; }
  const t = new DataTexture(out, W, D, RGBAFormat, UnsignedByteType); t.magFilter = t.minFilter = LinearFilter; t.needsUpdate = true;
  u.uField.value = t; u.uBox.value = [x0, z0, 1 / w, 1 / d]; return t;
}
