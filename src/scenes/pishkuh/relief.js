// The park's ground: the elevation data, with what people levelled cut into it: the memorial's walled knoll, the
// water garden's terraces, the square, the promenade, the lots and the roads. Worked out once into a 1.2 m raster that
// the land mesh, the walls, the trees and the walkers all read, so everything stands on the same ground.
import { heightAt } from './grid.js';
import { TERRACE, LOT, SQUARE, PROMENADE, ROADS, SANDLOT, GRAVEL, GARDEN, POOL, Y, toAxis, polyDist, along, LOOKOUT } from './site.js';
import { noise2, fbm } from '../../tex.js';

export const PARK = { x0: 24, z0: -330, x1: 480, z1: 102, c: 1.2 };
const NX = Math.round((PARK.x1 - PARK.x0) / PARK.c) + 1, NZ = Math.round((PARK.z1 - PARK.z0) / PARK.c) + 1;
const nA = noise2(501, 256), mix = (a, b, t) => a + (b - a) * t, sat = (t) => Math.min(1, Math.max(0, t)), ease = (t) => { t = sat(t); return t * t * (3 - 2 * t); };

// the knoll outside its terrace's edge (d metres out): the upper wall, a planted bank, two low walls with beds between
function knoll(d) {
  if (d <= -1.2) return 0;
  if (d <= 0) return mix(0, 1.9, (d + 1.2) / 1.2);
  if (d <= 7.8) return mix(1.9, 5.2, d / 7.8);
  if (d <= 9) return mix(5.2, 6.3, (d - 7.8) / 1.2);
  if (d <= 10.3) return 6.3;
  if (d <= 11.5) return mix(6.3, 7.3, (d - 10.3) / 1.2);
  return 7.3 + (d - 11.5) * 0.9;
}
// the promenade falls evenly from the square to its far end
const PR = [[300, -148], [360, -258]], PL2 = (PR[1][0] - PR[0][0]) ** 2 + (PR[1][1] - PR[0][1]) ** 2;
export const promenadeY = (x, z) => { const t = Math.min(1.12, Math.max(-0.25, (((x - PR[0][0]) * (PR[1][0] - PR[0][0]) + (z - PR[0][1]) * (PR[1][1] - PR[0][1])) / PL2))); return mix(-48.6, -56.6, t); };
// the walks beside the water garden: level, down past the basins, level
export function gardenY(u) { return u < 12 ? Y.plaza : u < 56 ? mix(Y.plaza, Y.plazaLow, (u - 12) / 44) : u < 86 ? Y.plazaLow : u < 92 ? mix(Y.plazaLow, Y.yard, (u - 86) / 6) : Y.yard; }
export const squareY = (x) => -46 - (x - 236) * 0.045;         // the square leans to the north-east
export const WALK = { half: 10.2, u0: -9, u1: 142 };
export const stairY = (u) => mix(-21.6, -27.3, sat((u + 39) / 17));      // the stone tiers above the road, u -39..-22

// the bed the roads and paving lie on is cut a hand's breadth below their surface, so no soil shows through them
export const CUT = 0.16;
function raster() {
  const H = new Float32Array(NX * NZ), LOW = new Uint8Array(NX * NZ), W = new Float32Array(NX * NZ), R = new Float32Array(NX * NZ), D = new Float32Array(NX * NZ).fill(99);
  // the roads: smoothed along their length, level across
  for (const rd of ROADS) {
    const P = along(rd.pts, 2), h = P.map(([x, z]) => heightAt(x, z));
    const s = h.map((_, i) => { let a = 0, n = 0; for (let k = -7; k <= 7; k++) { const v = h[Math.min(h.length - 1, Math.max(0, i + k))]; a += v; n++; } return a / n; });
    const L = s.length - 1; if (rd.y1 != null) { s.forEach((v, i) => { s[i] = mix(v, rd.y1, ease(i / L * 1.1)); }); } if (rd.y0 != null) s.forEach((v, i) => { s[i] = mix(rd.y0, v, ease(i / 30)); });
    if (rd.lin) s.forEach((v, i) => { s[i] = mix(rd.lin[0], rd.lin[1], sat(i / L * 1.16 - 0.08)); });
    rd.path = P; rd.y = s;
    const hw = rd.w / 2 + 1.6, rr = hw + 6, m = Math.ceil(rr / PARK.c);
    P.forEach(([x, z], k) => {
      const ci = Math.round((x - PARK.x0) / PARK.c), cj = Math.round((z - PARK.z0) / PARK.c);
      for (let j = Math.max(0, cj - m); j <= Math.min(NZ - 1, cj + m); j++) for (let i = Math.max(0, ci - m); i <= Math.min(NX - 1, ci + m); i++) {
        const d = Math.hypot(PARK.x0 + i * PARK.c - x, PARK.z0 + j * PARK.c - z), q = j * NX + i; if (d >= rr || d - hw >= D[q]) continue;
        D[q] = d - hw; R[q] = s[k]; W[q] = 1 - ease((d - hw) / 6);
      }
    });
  }
  const pads = [
    { poly: PROMENADE, y: promenadeY, m: 3 }, { poly: LOT, y: () => Y.lot, m: 5 },
    { poly: SANDLOT, y: (x, z) => heightAt(x, z) * 0.35 + 0.65 * mix(-28.5, -38.5, sat((x - 140) / 62)), m: 5 },
    { poly: GRAVEL, y: (x, z) => heightAt(x, z) * 0.4 + 0.6 * mix(-34, -40.5, sat((x - 84) / 90)), m: 6 },
  ].map((p) => ({ ...p, b: [Math.min(...p.poly.map((q) => q[0])) - p.m, Math.max(...p.poly.map((q) => q[0])) + p.m, Math.min(...p.poly.map((q) => q[1])) - p.m, Math.max(...p.poly.map((q) => q[1])) + p.m] }));
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const x = PARK.x0 + i * PARK.c, z = PARK.z0 + j * PARK.c, q = j * NX + i;
    let y = heightAt(x, z), flat = 0; const bump = (fbm(nA, x * 0.07, z * 0.07, 3) - 0.5) * 1.5;
    if (x > 285 && x < 392 && z > -190 && z < -80) { const d = polyDist(x, z, TERRACE), k = Y.terrace - knoll(d); if (d < 0) { y = k; flat = 1; } else if (k > y) { y = k; flat = d < 12 ? 0.8 : 0; } }
    for (const p of pads) if (x > p.b[0] && x < p.b[1] && z > p.b[2] && z < p.b[3]) { const d = polyDist(x, z, p.poly); let w = 1 - ease((d - 1.6) / p.m); if (w > 0 && p.poly !== LOT && d > 0) w *= Math.max(1 - d / 1.2, ease((polyDist(x, z, TERRACE) - 10.6) / 3)); if (w > 0) { y = mix(y, p.y(x, z), w); flat = Math.max(flat, w); } }
    const [u, v] = toAxis(x, z), av = Math.abs(v);
    if (u > -60 && u < 156 && av < 26) {          // the water garden
      const wu = ease(Math.min(u - (WALK.u0 - 4.6), WALK.u1 + 8 - u) / 3), wv = 1 - ease((av - WALK.half - 1.5) / 4), w = Math.min(wu, wv); if (w > 0) { let g = gardenY(u); if (u > 12.8 && u < 56 && av < 6.0) g -= 2.6; y = mix(y, g, w); flat = Math.max(flat, w); }
      const wt = Math.min(ease((u + 40.5) / 2), ease((-20.5 - u) / 1.5), 1 - ease((av - 9) / 6)); if (wt > 0) { y = mix(y, stairY(u) - 0.35, wt); flat = Math.max(flat, wt); }
    }
    {                                              // the upper garden's terraces
      const dx = x - GARDEN.o[0], dz = z - GARDEN.o[1], gu = dx * GARDEN.a[0] + dz * GARDEN.a[1], gv = dx * GARDEN.r[0] + dz * GARDEN.r[1];
      if (gu > -12 && gu < 32 && Math.abs(gv) < 18) {
        let t = GARDEN.tiers[0][2]; for (const T of GARDEN.tiers) if (gu > T[0] - 1.2) t = mix(t, T[2], sat((gu - T[0] + 1.2) / 1.2));
        const w = Math.min(ease((gu + 9) / 4), 1 - ease((gu - 24) / 7), 1 - ease((Math.abs(gv) - GARDEN.w) / 6)); y = mix(y, t, w); flat = Math.max(flat, w);
      }
      const pd = Math.hypot(x - POOL.c[0], z - POOL.c[1]); if (pd < 16) { const w = 1 - ease((pd - 8) / 7), py = heightAt(...POOL.c); y = mix(y, pd < POOL.r ? py - 1.0 : py, w); flat = Math.max(flat, w); }
    }
    const inGarden = u > WALK.u0 && u < WALK.u1 && av < WALK.half;
    if (W[q] > 0 && !inGarden && !(u > -39.5 && u < -21.4 && av < 9.4)) { y = mix(y, R[q], W[q]); flat = Math.max(flat, W[q]); }
    if (x > 220 && x < 316 && z > -192 && z < -94) { const d = polyDist(x, z, SQUARE), dT = polyDist(x, z, TERRACE), w = (1 - ease((d - 1.6) / 11)) * (d > 0 ? Math.max(1 - d / 1.2, ease((dT - 10.6) / 3)) : 1); if (w > 0) { y = mix(y, squareY(x), w); flat = Math.max(flat, w); } }
    if (u > -26 && u < -4 && v > -14 && v < 20) { const e = Math.max(-21 - u, u + 9.5, -9 - v, v - 13), w = 1 - ease(e / 6); if (w > 0 && !(u < -21.5 && av < 9.5)) { y = mix(y, Y.plaza + 0.05, w); flat = Math.max(flat, w); } }   // the crossing at the plaza's head
    if (D[q] < -2.2 || (u > -21 && u < -8 && v > -10.5 && v < 14.5) || (u > -8.4 && u < 141 && av < 9.4 && !(u > 11 && u < 57 && av < 6.4)) || (x > 230 && x < 372 && (polyDist(x, z, SQUARE) < -0.7 || polyDist(x, z, PROMENADE) < -0.7))) LOW[q] = 1;
    H[q] = y + bump * (1 - flat);
  }
  return { H, LOW };
}
let G = null, H = null;
const make = () => { G ||= raster(); H = G.H; return G; };
export const parkGrid = () => ({ H: make().H, LOW: G.LOW, NX, NZ });
export function groundY(x, z) {
  if (!H) make();
  const fx = (x - PARK.x0) / PARK.c, fz = (z - PARK.z0) / PARK.c;
  if (fx < 0 || fz < 0 || fx >= NX - 1 || fz >= NZ - 1) return heightAt(x, z);
  const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, k = j * NX + i;
  // as the mesh's two triangles have it
  return u + v <= 1 ? H[k] + (H[k + 1] - H[k]) * u + (H[k + NX] - H[k]) * v : H[k + NX + 1] + (H[k + NX] - H[k + NX + 1]) * (1 - u) + (H[k + 1] - H[k + NX + 1]) * (1 - v);
}
export const EYE = [LOOKOUT[0] + GARDEN.a[0] * 4.2 - GARDEN.r[0], Y.lookout + Y.eye, LOOKOUT[1] + GARDEN.a[1] * 4.2 - GARDEN.r[1]];   // at the top wall's edge
