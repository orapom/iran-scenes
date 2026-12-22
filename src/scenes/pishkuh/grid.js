// The land's heights: grids from the elevation data (data.js), finest first, read as one height field.
// Frame: x east, z south from the plan's origin (site.js), y up, metres above the origin's ground (1482.5 m). The
// earth's curve (with the usual refraction) is applied where the far land is drawn, so the ranges sink as they do.
import { NEAR, MID, FAR, RIDGE, TREES, GROUND } from './data.js';

const bytes = (b64) => { const s = atob(b64), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; };
const int16 = (b64) => new Int16Array(bytes(b64).buffer);
function decode(G) {
  const h = G.bytes === 2 ? Float32Array.from(int16(G.b64), (v) => v * G.q) : Float32Array.from(bytes(G.b64), (v) => G.off + v * G.q);
  return { ...G, h, x1: G.x0 + G.dx * (G.nx - 1), z1: G.z0 + G.dx * (G.nz - 1) };
}
export const GRIDS = [decode(NEAR), decode(MID), decode(FAR)];
export const RIDGES = { ...RIDGE, h: int16(RIDGE.b64) };        // the ranges: a polar sector, bearings x distances
// the park's trees at their places: [x, z, crown width] in decimetres, three to a tree
export const treeList = () => { const a = int16(TREES), out = []; for (let i = 0; i < a.length; i += 3) out.push([a[i] / 10, a[i + 1] / 10, a[i + 2] / 10]); return out; };
export function runs(b64, n) { const b = bytes(b64), c = new Uint8Array(n); let k = 0; for (let i = 0; i < b.length; i += 2) { c.fill(b[i], k, k + b[i + 1]); k += b[i + 1]; } return c; }
// ground classes round the park, 6 m cells: 0 brown soil, 1 grey-green schist, 2 dark rock or litter, 3 pale gravel, 4 grass
const GC = runs(GROUND.rle, GROUND.nx * GROUND.nz);
export function groundClass(x, z) { const i = Math.floor((x - GROUND.x0) / GROUND.cell), j = Math.floor((z - GROUND.z0) / GROUND.cell); return i < 0 || j < 0 || i >= GROUND.nx || j >= GROUND.nz ? -1 : GC[j * GROUND.nx + i]; }

const inside = (G, x, z) => x >= G.x0 && x <= G.x1 && z >= G.z0 && z <= G.z1;
function sample(G, x, z) {
  const fx = Math.min(G.nx - 1.001, Math.max(0, (x - G.x0) / G.dx)), fz = Math.min(G.nz - 1.001, Math.max(0, (z - G.z0) / G.dx));
  const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, k = j * G.nx + i, h = G.h;
  return h[k] * (1 - u) * (1 - v) + h[k + 1] * u * (1 - v) + h[k + G.nx] * (1 - u) * v + h[k + G.nx + 1] * u * v;
}
// the finest grid that holds the point, blended over the last stretch of each grid's edge so no step shows
export function heightAt(x, z) {
  const [N, M, F] = GRIDS;
  const edge = (G, m) => Math.min(1, Math.max(0, Math.min(x - G.x0, G.x1 - x, z - G.z0, G.z1 - z) / m));
  if (inside(N, x, z)) { const en = edge(N, 120); if (en >= 1) return sample(N, x, z); const m = sample(M, x, z); return m + (sample(N, x, z) - m) * en; }
  const hf = sample(F, x, z); if (!inside(M, x, z)) return hf;
  return hf + (sample(M, x, z) - hf) * edge(M, 1500);
}
// the drop of the earth's curve at distance d (refraction k = 0.13)
export const curve = (x, z) => (x * x + z * z) / (2 * 6371000 / (1 - 0.13));
export const LAT0 = 35.26983, LON0 = 59.18516;
