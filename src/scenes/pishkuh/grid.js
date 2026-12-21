// The land's heights: three grids from the elevation data (data.js), finest first, read as one height field.
// Frame: x east, z south from the lookout, y up, metres above the lookout's ground. The earth's curve (with the
// usual refraction) is applied where the land is drawn, so the far ranges sink as they really do.
import { NEAR, MID, FAR } from './data.js';

function decode(G) {
  const bin = atob(G.b64), n = G.nx * G.nz, h = new Float32Array(n);
  if (G.bytes === 2) { for (let i = 0; i < n; i++) { let v = bin.charCodeAt(i * 2) | (bin.charCodeAt(i * 2 + 1) << 8); if (v > 32767) v -= 65536; h[i] = v * G.q; } }
  else for (let i = 0; i < n; i++) h[i] = G.off + bin.charCodeAt(i) * G.q;
  return { ...G, h, x1: G.x0 + G.dx * (G.nx - 1), z1: G.z0 + G.dx * (G.nz - 1) };
}
export const GRIDS = [decode(NEAR), decode(MID), decode(FAR)];
const inside = (G, x, z, m = 0) => x >= G.x0 + m && x <= G.x1 - m && z >= G.z0 + m && z <= G.z1 - m;
function sample(G, x, z) {
  const fx = Math.min(G.nx - 1.001, Math.max(0, (x - G.x0) / G.dx)), fz = Math.min(G.nz - 1.001, Math.max(0, (z - G.z0) / G.dx));
  const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, k = j * G.nx + i, h = G.h;
  return h[k] * (1 - u) * (1 - v) + h[k + 1] * u * (1 - v) + h[k + G.nx] * (1 - u) * v + h[k + G.nx + 1] * u * v;
}
// the finest grid that holds the point, blended over the last 300 m of each grid's edge so no step shows
export function heightAt(x, z) {
  const [N, M, F] = GRIDS;
  const edge = (G, m) => Math.min(1, Math.max(0, Math.min(x - G.x0, G.x1 - x, z - G.z0, G.z1 - z) / m));
  const hf = sample(F, x, z);
  if (!inside(M, x, z)) return hf;
  const hm = sample(M, x, z), em = edge(M, 1500), mm = hf + (hm - hf) * em;
  if (!inside(N, x, z)) return mm;
  const en = edge(N, 120); return mm + (sample(N, x, z) - mm) * en;
}
// the drop of the earth's curve at distance d (refraction k = 0.13)
export const curve = (x, z) => (x * x + z * z) / (2 * 6371000 / (1 - 0.13));
export const LAT0 = 35.26983, LON0 = 59.18516;
