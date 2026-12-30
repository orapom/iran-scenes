// Walking and flying on the JavaScript side of /rust/<place>/, step for step what rust/place/src/walk.rs does on the other, over the same floor (src/explore-ready.js).
import { unpack } from '../explore-ready.js';
const R = 0.35, STEP = 0.5, EYE = 1.6, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export async function floorOf(url) {
  const z = await (await fetch(url)).arrayBuffer(), b = new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()), V = new DataView(b.buffer), nx = V.getUint32(0, true), nz = V.getUint32(4, true), cell = V.getFloat64(8, true), x0 = V.getFloat64(16, true), z0 = V.getFloat64(24, true), { H, blk } = unpack(b.subarray(32), nx, nz).next().value;
  const at = (x, z) => { const i = Math.floor((x - x0) / cell), j = Math.floor((z - z0) / cell); return i < 0 || j < 0 || i >= nx || j >= nz ? -1 : j * nx + i; };
  return { height: (x, z) => { const q = at(x, z); return q < 0 ? NaN : H[q]; }, free(x, z, from) { for (let k = -1; k < 8; k++) { const q = at(k < 0 ? x : x + Math.cos(k * Math.PI / 4) * R, k < 0 ? z : z + Math.sin(k * Math.PI / 4) * R); if (q < 0 || blk[q]) return false; const h = H[q]; if (h !== h || Math.abs(h - from) > STEP + (k < 0 ? 0 : R * 0.6)) return false; } return true; } };
}
export function walker() {
  const at = [0, 0, 0], v = [0, 0, 0]; let yaw = 0, pitch = 0, fly = false, ground = 0; const me = {
    floor: null, from(x, y, z, a, b, f) { at[0] = x; at[1] = y; at[2] = z; yaw = a; pitch = b; fly = !!f; v.fill(0); ground = me.floor?.height(x, z) || 0; },
    step(dt, ahead, aside, up, fast, turn, tilt) {
      yaw += turn; pitch = clamp(pitch + tilt, -1.45, 1.45); const s = Math.sin(yaw), c = Math.cos(yaw), pace = (fly ? 7 * clamp(at[1] / 12, 1, 6) : 1.7) * (fast ? 2.4 : 1), k = fly ? Math.cos(pitch) : 1, want = [(-s * k * ahead + c * aside) * pace, fly ? (Math.sin(pitch) * ahead + up) * pace : 0, (-c * k * ahead - s * aside) * pace], e = 1 - Math.exp(-dt * 9); for (let i = 0; i < 3; i++) v[i] += (want[i] - v[i]) * e;
      const n = Math.max(1, Math.ceil(Math.hypot(...v) * dt / 0.12)); for (let q = 0; q < n; q++) go(v.map((x) => x * dt / n)); at[1] = fly ? clamp(at[1], 1, 180) : at[1] + (ground + EYE - at[1]) * (1 - Math.exp(-dt * 6)); at[0] = clamp(at[0], -266, 258); at[2] = clamp(at[2], -398, 224);
    },
    get() { const c = Math.cos(pitch); return { eye: at.slice(), dir: [-Math.sin(yaw) * c, Math.sin(pitch), -Math.cos(yaw) * c], yaw, pitch }; },
  };
  function go(d) { const f = me.floor; if (!f || fly) { for (let i = 0; i < 3; i++) at[i] += d[i]; return; } const stuck = !f.free(at[0], at[2], ground); for (const [a, b] of [[d[0], d[2]], [d[0], 0], [0, d[2]]]) if ((a || b) && (stuck || f.free(at[0] + a, at[2] + b, ground))) { at[0] += a; at[2] += b; const h = f.height(at[0], at[2]); if (h === h) ground = h; return; } }
  return me;
}
