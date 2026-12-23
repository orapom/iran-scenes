// Where a visitor who jumps to a room or court stands, and which way he looks: at one end, clear of the walls, along the longest free view.
// The map (sitemap-complete.js) and the furniture (furnish.js, which leaves the place free) ask here.
import { inPoly } from './mesh.js';
const edge = (r, x, z) => { let e = 9; for (let a = 0, b = r.length - 1; a < r.length; b = a++) { const p = r[a], q = r[b], dx = q[0] - p[0], dz = q[1] - p[1], t = Math.min(1, Math.max(0, ((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz || 1))); e = Math.min(e, Math.hypot(x - p[0] - dx * t, z - p[1] - dz * t)); } return e; };
const ray = (R, x, z, dx, dz) => { let m = 40; for (const r of R) for (let a = 0, b = r.length - 1; a < r.length; b = a++) { const px = r[b][0] - x, pz = r[b][1] - z, ex = r[a][0] - r[b][0], ez = r[a][1] - r[b][1], d = dx * ez - dz * ex; if (Math.abs(d) < 1e-9) continue; const t = (px * ez - pz * ex) / d, u = (px * dz - pz * dx) / d; if (t > 0.01 && u >= 0 && u <= 1 && t < m) m = t; } return m; };
export function spot(q) {   // [x, z, yaw]; yaw 0 looks north, turning left
  if (q.spot) return q.spot; const R = [q.p, ...(q.holes || [])], X = q.p.map((p) => p[0]), Z = q.p.map((p) => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z), n = Math.max(0.3, Math.max(x1 - x0, z1 - z0) / 11); let best = [q.box[0], q.box[1], 0], v = -1;
  for (const need of q.open ? [1, 0.6, 0.36, 0.2] : [0.5, 0.36, 0.2]) { for (let x = x0 + n / 2; x < x1; x += n) for (let z = z0 + n / 2; z < z1; z += n) { if (!inPoly(q.p, x, z)) continue; const c = Math.min(...R.map((r) => edge(r, x, z))); if (c < need || R.slice(1).some((r) => inPoly(r, x, z))) continue;
    for (let k = 0; k < 12; k++) { const w = k * Math.PI / 6; let s = 0; for (const a of [-0.5, -0.22, 0, 0.22, 0.5]) s += Math.min(q.open ? 24 : 8, ray(R, x, z, -Math.sin(w + a), -Math.cos(w + a))); if (s > v) { v = s; best = [x, z, w > Math.PI ? w - 2 * Math.PI : w]; } } } if (v > 0) break; }
  q.spot = best.map((e) => +e.toFixed(2)); return q.spot;
}
