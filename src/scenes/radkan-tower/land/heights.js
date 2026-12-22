// How high the land lies at any point, from the elevation data in dem.js, with the earth's own fall (and the air's bending of
// light) taken off, so that every ridge stands at its true height in the sky. Inside the enclosure the ground is level: y = 0.
import { AZ, R, DATA } from './dem.js';

const N = R.length; let H = null;
export const RINGS = R, BEARINGS = AZ;
const fall = (r) => r * r * 0.87 / 12742000;
function load() {
  const s = atob(DATA), n = s.length / 2; H = new Float32Array(N * AZ);
  for (let i = 0; i < N; i++) for (let j = 0, v = 0; j < AZ; j++) { const k = i * AZ + j; let d = s.charCodeAt(k) | (s.charCodeAt(n + k) << 8); if (d > 32767) d -= 65536; v = j ? v + d : (i ? H[(i - 1) * AZ] * 2 : 0) + d; H[k] = v / 2; }
}
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const level = (r) => sm(85, 460, r);
export const ringY = (i, j) => { if (!H) load(); return H[i * AZ + ((j % AZ) + AZ) % AZ] * level(R[i]) - fall(R[i]); };
export function height(x, z) {
  if (!H) load(); const r = Math.hypot(x, z); if (r <= 86) return 0;
  let i = 0; if (r > R[0]) { let a = 0, b = N - 1; while (b - a > 1) { const m = (a + b) >> 1; if (R[m] <= r) a = m; else b = m; } i = a; }
  const f = Math.min(1, Math.max(0, (r - R[i]) / (R[i + 1] - R[i]))), t = ((Math.atan2(x, -z) / (2 * Math.PI) + 1) % 1) * AZ, j = Math.floor(t), g = t - j, q = (a, b) => H[a * AZ + (b % AZ)];
  return ((q(i, j) * (1 - g) + q(i, j + 1) * g) * (1 - f) + (q(i + 1, j) * (1 - g) + q(i + 1, j + 1) * g) * f) * level(r) - fall(r);
}
// the skyline's height in degrees at a bearing, seen from near the tower (for the sun's rising and setting)
export function skyline(az, eye = 1.4) { const j = Math.round(((az % 360 + 360) % 360) * AZ / 360); let m = -0.2; for (let i = 14; i < N; i++) m = Math.max(m, Math.atan2(ringY(i, j) - eye, R[i]) * 180 / Math.PI); return m; }
