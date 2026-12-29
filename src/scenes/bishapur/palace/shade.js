// How much sky each spot of the ruin's walls sees: the passages, the doorway and the niches lie in deep shade in the
// photos (b014, f242, f237), the open faces do not. The whole plan as one height grid, asked along three directions
// off a face. The walls' and the stones' colours are multiplied by it (masonry.js, stones.js).
import { HALL, RING, NROOMS, IWAN, IWAN_270, COURT, WROOMS, SEWING, topOf } from './plan.js';

const X0 = -72, Z0 = -45, C = 0.25, NX = 568, NZ = 380;
let H = null;
function grid() {
  H = new Float32Array(NX * NZ); const c = COURT();
  for (const [ops, key] of [[HALL(), 'hall'], [RING(), 'ring'], [NROOMS(), 'nrooms'], [IWAN(), 'iwan'], [c.walls, 'court'], [c.piers, 'piers'], [WROOMS(), 'wrooms'], [SEWING(), 'sewing']]) {
    const top = topOf(key, 'today'), seen = new Map(), at = (i, j) => { const k = (i >> 2) * 1000 + (j >> 2); if (!seen.has(k)) seen.set(k, top(X0 + ((i >> 2) + 0.5) * 4 * C, Z0 + ((j >> 2) + 0.5) * 4 * C)); return seen.get(k); };
    for (const p of ops) {
      if (p.niche) continue; const [x0, z0, x1, z1] = p.r;
      for (let j = Math.max(0, Math.round((z0 - Z0) / C)); j < Math.min(NZ, Math.round((z1 - Z0) / C)); j++) for (let i = Math.max(0, Math.round((x0 - X0) / C)); i < Math.min(NX, Math.round((x1 - X0) / C)); i++) H[j * NX + i] = p.s || p.arch?.keep ? at(i, j) : p.sill ?? 0;   // (a standing door's head shuts out the sky over it)
    }
  }
}
const STEPS = [0.5, 0.9, 1.4, 2.1, 3, 4.4, 6.5];
// 0.2 (deep in a passage) .. 1 (open) for a spot on a face looking to (nx, nz)
export function skyAt(x, y, z, nx, nz) {
  if (!H) grid(); let s = 0;
  for (const [c, q, w] of [[1, 0, 0.4], [0.5, 0.866, 0.3], [0.5, -0.866, 0.3]]) {
    const dx = nx * c - nz * q, dz = nz * c + nx * q; let t = 0;
    for (const d of STEPS) { const i = Math.floor((x + nx * 0.2 + dx * d - X0) / C), j = Math.floor((z + nz * 0.2 + dz * d - Z0) / C); if (i < 0 || j < 0 || i >= NX || j >= NZ) break; const e = (H[j * NX + i] - y) / d; if (e > t) t = e; }
    s += w * (1 - t / Math.sqrt(1 + t * t));
  }
  return 0.24 + 0.76 * Math.pow(s, 0.9);
}
// the complete state's rooms: 0 in a tight corner .. 1 out in the open square, by how far one sees along the same directions
// (it does not depend on the height: the points of one upright strip of wall ask the same again and again, a third of the walls' whole time in 270; the last four answers are kept)
let R = null, at = 0; const LAST = Array.from({ length: 4 }, () => [NaN, 0, 0, 0, 0]);
export function roomAt(x, z, nx, nz) { for (const l of LAST) if (l[0] === x && l[1] === z && l[2] === nx && l[3] === nz) return l[4]; const v = seen(x, z, nx, nz); LAST[at = (at + 1) & 3] = [x, z, nx, nz, v]; return v; }
function seen(x, z, nx, nz) {
  if (!R) { R = new Uint8Array(NX * NZ); for (const ops of [HALL(), RING(), NROOMS(), IWAN(true), IWAN_270(), WROOMS()]) for (const p of ops) { if (p.niche) continue; const [x0, z0, x1, z1] = p.r; for (let j = Math.max(0, Math.round((z0 - Z0) / C)); j < Math.min(NZ, Math.round((z1 - Z0) / C)); j++) R.fill(p.s ? 1 : 0, j * NX + Math.max(0, Math.round((x0 - X0) / C)), j * NX + Math.min(NX, Math.round((x1 - X0) / C))); } }
  let s = 0;
  for (const [c, q] of [[1, 0], [0.7, 0.71], [0.7, -0.71], [0.26, 0.966], [0.26, -0.966]]) {
    const dx = nx * c - nz * q, dz = nz * c + nx * q; let d = 0.4;
    for (; d < 9; d += 0.4) { const i = Math.floor((x + nx * 0.2 + dx * d - X0) / C), j = Math.floor((z + nz * 0.2 + dz * d - Z0) / C); if (i < 0 || j < 0 || i >= NX || j >= NZ || R[j * NX + i]) break; }
    s += Math.min(1, d / 9) / 5;
  }
  return s;
}
