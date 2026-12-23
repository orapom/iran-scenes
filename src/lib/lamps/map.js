// The lamps' light painted once, seen from above, into two small pictures laid over the ground they stand on:
//   A: the power that reaches a spot (red, green, blue), after walls have cut it off
//   B: where that light comes from: the mean way to the lamps (x, z), their mean height, the mean square of the distance along the ground
// From these a surface works out its light at any height and slope (light.js), so walls, columns, steps and people are lit from the right side.
// (Until now scenes lit only what the nearest few real lights reached, or laid flat glowing discs on the ground.)
import { DataTexture, DataUtils, HalfFloatType, LinearFilter, RGBAFormat, Vector4, Color } from 'three';

const col = new Color();
// lamps: [{ x, y (height of the light), z, power = 1, reach = 9 (m), colour = '#ffb469', aim: [dx, dz] (a wall lamp throws its light that way) }]
// walls: [[x0, z0, x1, z1, height = 99], ...] keep the light from going through; cell: metres to a point of the pictures
export class LampMap {
  constructor(lamps, { walls = [], cell = 0.25, max = 1024 } = {}) {
    const m = 1, L = lamps.map((l) => ({ power: 1, reach: 9, colour: '#ffb469', ...l }));
    const x0 = Math.min(...L.map((l) => l.x - l.reach)) - m, z0 = Math.min(...L.map((l) => l.z - l.reach)) - m, w = Math.max(...L.map((l) => l.x + l.reach)) + m - x0, h = Math.max(...L.map((l) => l.z + l.reach)) + m - z0;
    const c = Math.max(cell, w / max, h / max), W = Math.max(4, Math.ceil(w / c)), H = Math.max(4, Math.ceil(h / c)), A = new Float32Array(W * H * 4), B = new Float32Array(W * H * 4), S = new Float32Array(W * H);
    for (const l of L) {
      col.set(l.colour); const near = walls.filter(([a, b, e, f, top = 99]) => top > l.y * 0.6 && segDist(l.x, l.z, a, b, e, f) < l.reach), i0 = Math.max(0, Math.floor((l.x - l.reach - x0) / c)), i1 = Math.min(W - 1, Math.ceil((l.x + l.reach - x0) / c)), j0 = Math.max(0, Math.floor((l.z - l.reach - z0) / c)), j1 = Math.min(H - 1, Math.ceil((l.z + l.reach - z0) / c)), aim = l.aim ? Math.hypot(...l.aim) || 1 : 0;
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const x = x0 + (i + 0.5) * c, z = z0 + (j + 0.5) * c, dx = l.x - x, dz = l.z - z, d2 = dx * dx + dz * dz, q = d2 / (l.reach * l.reach); if (q >= 1) continue;
        let p = l.power * (1 - q) * (1 - q); if (aim) p *= 0.64 - 0.36 * (dx * l.aim[0] + dz * l.aim[1]) / aim / Math.sqrt(d2 + 0.05);
        // three looks past the walls, side by side: a soft edge to the dark behind a corner
        if (near.length) { let open = 0; const n = Math.sqrt(d2) || 1, ox = -dz / n * c * 0.6, oz = dx / n * c * 0.6; for (const k of [-1, 0, 1]) if (!near.some(([a, b, e, f]) => cross(x + ox * k + dx * 0.02, z + oz * k + dz * 0.02, l.x, l.z, a, b, e, f))) open++; p *= open / 3; }
        if (p <= 0) continue; const o = j * W + i, v = o * 4, e = p / (l.y * l.y + d2 + 0.3); A[v] += p * col.r; A[v + 1] += p * col.g; A[v + 2] += p * col.b; B[v] += dx * e; B[v + 1] += dz * e; B[v + 2] += l.y * e; B[v + 3] += d2 * e; S[o] += e;
      }
    }
    // what lies outside every lamp's reach keeps its neighbours' direction, so that the edges stay smooth
    for (let o = 0; o < W * H; o++) if (S[o] > 0) for (let k = 0; k < 4; k++) B[o * 4 + k] /= S[o]; else { B[o * 4 + 2] = 3; B[o * 4 + 3] = 60; }
    const tex = (F) => { const D = new Uint16Array(F.length); for (let i = 0; i < F.length; i++) D[i] = DataUtils.toHalfFloat(F[i]); const t = new DataTexture(D, W, H, RGBAFormat, HalfFloatType); t.minFilter = t.magFilter = LinearFilter; t.needsUpdate = true; return t; };
    this.a = tex(A); this.b = tex(B); this.at = new Vector4(x0, z0, 1 / (W * c), 1 / (H * c)); this.size = [W, H]; this.lamps = L;
  }
  dispose() { this.a.dispose(); this.b.dispose(); }
}
function segDist(px, pz, a, b, c, d) { const x = c - a, z = d - b, t = Math.max(0, Math.min(1, ((px - a) * x + (pz - b) * z) / (x * x + z * z || 1))); return Math.hypot(px - a - x * t, pz - b - z * t); }
function cross(ax, az, bx, bz, cx, cz, dx, dz) { const o = (px, pz, qx, qz, rx, rz) => (qx - px) * (rz - pz) - (qz - pz) * (rx - px); return o(ax, az, bx, bz, cx, cz) * o(ax, az, bx, bz, dx, dz) < 0 && o(cx, cz, dx, dz, ax, az) * o(cx, cz, dx, dz, bx, bz) < 0; }
