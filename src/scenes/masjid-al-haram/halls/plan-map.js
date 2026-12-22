// A map of the halls from above that the materials read (indoor.js): how far it is to the nearest column and lamp, how much
// lamplight falls there and from which side, how warm it is, and where daylight comes in. With it every surface gets the
// light of the real lamps with its falloff, and polished marble can follow a reflected ray to the columns and lamps it
// meets, without drawing the hall twice. Half a metre to a texel (one metre on phones); made once.
import { DataTexture, DataUtils, RGBAFormat, HalfFloatType, UnsignedByteType, LinearFilter } from 'three';

export const MAP = { x0: -272, z0: -392, w: 520, d: 552 };
// N columns [x, z, turn, scale, pier, style]; L lamps [x, z, light, radius (-9: too small to mirror), warmth]; D daylight [x, z, radius, strength]; F lit trays [x, z]
export function planMap({ N, L, D, F }, step = 0.5) {
  const W = Math.round(MAP.w / step), H = Math.round(MAP.d / step), n = W * H, sd = new Float32Array(n).fill(8), ld = new Float32Array(n).fill(8), E = new Float32Array(n), gx = new Float32Array(n), gz = new Float32Array(n), warm = new Float32Array(n), day = new Float32Array(n), tray = new Float32Array(n);
  const around = (x, z, r, fn) => { const i0 = Math.max(0, Math.floor((x - r - MAP.x0) / step)), i1 = Math.min(W - 1, Math.ceil((x + r - MAP.x0) / step)), j0 = Math.max(0, Math.floor((z - r - MAP.z0) / step)), j1 = Math.min(H - 1, Math.ceil((z + r - MAP.z0) / step)); for (let j = j0; j <= j1; j++) { const dz = MAP.z0 + (j + 0.5) * step - z; for (let i = i0; i <= i1; i++) fn(j * W + i, MAP.x0 + (i + 0.5) * step - x, dz); } };
  for (const [x, z, ry, s, pier, style] of N) {
    const c = Math.cos(ry), q = Math.sin(ry), r = (style === 'north' ? (pier ? 0.93 : 0.44) : pier ? 0.75 : 0.57) * s;
    around(x, z, 7, pier ? (k, dx, dz) => { const a = Math.abs(dx * c - dz * q) - r, b = Math.abs(dx * q + dz * c) - r, d = Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(0, Math.max(a, b)); if (d < sd[k]) sd[k] = d; } : (k, dx, dz) => { const d = Math.hypot(dx, dz) - r; if (d < sd[k]) sd[k] = d; });
  }
  for (const [x, z, I, r, w] of L) { const R = 13 + 7 * Math.sqrt(I); around(x, z, R, (k, dx, dz) => { const d2 = dx * dx + dz * dz, t = 1 - d2 / (R * R); if (t <= 0) return; const e = I * 26 / (d2 + 26) * t * t, l = 1 / Math.sqrt(d2 + 26); E[k] += e; gx[k] -= e * dx * l; gz[k] -= e * dz * l; warm[k] += e * w; const d = Math.sqrt(d2) - r; if (d < ld[k]) ld[k] = d; }); }
  for (const [x, z, r, a] of D) around(x, z, r * 2.4, (k, dx, dz) => { const v = a / (1 + Math.pow(Math.hypot(dx, dz) / r, 4)); day[k] = Math.min(1, day[k] + v * 0.9); });
  for (const [x, z] of F) around(x, z, 4.4, (k, dx, dz) => { const t = 1 - (dx * dx + dz * dz) / 19.4; if (t > 0) tray[k] = Math.min(1, tray[k] + t); });
  const P = new Uint16Array(n * 4), Q = new Uint8Array(n * 4), h = DataUtils.toHalfFloat;
  for (let k = 0; k < n; k++) { const e = E[k] + 1e-4, o = k * 4; P[o] = h(sd[k]); P[o + 1] = h(ld[k]); P[o + 2] = h(E[k]); P[o + 3] = h(tray[k]); Q[o] = (gx[k] / e * 0.5 + 0.5) * 255; Q[o + 1] = (gz[k] / e * 0.5 + 0.5) * 255; Q[o + 2] = warm[k] / e * 255; Q[o + 3] = day[k] * 255; }
  const tex = (a, t) => { const x = new DataTexture(a, W, H, RGBAFormat, t); x.magFilter = x.minFilter = LinearFilter; x.needsUpdate = true; return x; };
  return { P: tex(P, HalfFloatType), Q: tex(Q, UnsignedByteType) };
}
