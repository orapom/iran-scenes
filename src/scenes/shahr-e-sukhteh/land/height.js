// The bare land (no digs): y = height(x, z) in metres over the plain, for the whole site and out to the mountains.
// The mound comes from ../relief-today.js (elevation data, its foot and valleys after the satellite image); this adds what is smaller than its
// 10 m grid: clods and hummocks on the mound, and the ridges the 120-day wind has cut into the silt of the plain. The gullies: gullies.js.
// `before`: the same from ../relief.js, the relief that the city of 2500 BC was laid out on (whole/land.js closes its valleys anyway).
import { noise2 } from '../../../noise.js';
import { NEAR as OLD, FAR } from '../relief.js';
import { NEAR } from '../relief-today.js';
const bytes = (s) => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return a; };
const N0 = new Uint16Array(bytes(NEAR.b64).buffer), N1 = new Uint16Array(bytes(OLD.b64).buffer), F = new Int16Array(bytes(FAR.b64).buffer);
const n1 = noise2(911, 256), n2 = noise2(417, 256);
const cub = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
const { x0, z0, d, nx, nz } = NEAR;
export const inNear = (x, z) => x > x0 + d && z > z0 + d && x < x0 + (nx - 3) * d && z < z0 + (nz - 3) * d;
function relief(N, x, z) {
  const u = (x - x0) / d, v = (z - z0) / d, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, q = j * nx + i;
  const r = (k) => cub(N[k - 1], N[k], N[k + 1], N[k + 2], a);
  return (cub(r(q - nx), r(q), r(q + nx), r(q + 2 * nx), b) - 6000) * 20 / 65535;
}
function far(x, z) {
  const u = Math.min(79.99, Math.max(0, (x - FAR.x0) / FAR.d)), v = Math.min(79.99, Math.max(0, (z - FAR.z0) / FAR.d)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, q = j * 81 + i;
  return (F[q] * (1 - a) + F[q + 1] * a) * (1 - b) + (F[q + 81] * (1 - a) + F[q + 82] * a) * b;
}
const ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const WX = Math.cos(1.05), WZ = Math.sin(1.05);   // the wind blows from the north-north-west: ridges run along it
// how steeply the ground may be drawn at `res` metres a cell: detail finer than the grid is left out
export const height = (x, z, res = 0) => ground(N0, x, z, res), before = (x, z, res = 0) => ground(N1, x, z, res);
function ground(N, x, z, res) {
  let h0 = inNear(x, z) ? relief(N, x, z) : 0, h = h0;
  const r2 = x * x + z * z; if (r2 > 4e6) h += far(x, z) * ss(4e6, 1.4e8, r2);
  if (x < -170 && x > -480 && z < -440 && z > -760) { const q = ((x + 325) / 135) ** 2 + ((z + 600) / 135) ** 2; h0 = Math.max(h0, 2.6 * ss(1.15, 0.55, q)); h = h0; }   // the low dark rise on the west, too low for the elevation data (its tone and edge on the satellite image; height ours)
  const m = ss(0.9, 3.2, h0), a = n1(x * 0.11, z * 0.11) - 0.5;
  if (m < 1 && r2 < 2e8) {   // the plain: low swells and wind-cut ridges in patches
    const p = ss(0.5, 0.72, n1(x * 0.0023 + 31, z * 0.0023 + 7)), u = x * WX + z * WZ, w = -x * WZ + z * WX;
    const k = 1 - Math.abs(2 * n1(u * 0.06 + n2(w * 0.01, u * 0.02) * 1.5, w * 0.011) - 1);
    h += (1 - m) * (p * (1.7 * k * k * k - 0.25) + 0.12 * a);
  }
  if (x > 190 && x < 330 && z > -540 && z < -440) {   // the knoll of Building 1, smoothed away in the elevation data: heights and skyline of photo c2016-11
    const k = ss(-545, -500, z) * ss(-446, -466, z); h += 0.55 * Math.exp(-((x - 260) ** 2 + (z + 484) ** 2) / 480) - k * (1.3 * ss(243, 222, x) * ss(190, 205, x) + 1.1 * ss(272, 292, x) * ss(330, 310, x));
  }
  if (res < 4.5) h += a * 0.26 * m * ss(4.5, 1.5, res);
  if (N === N0 && res < 3 && m > 0) { const p = ss(0.48, 0.7, n1(x * 0.013 + 3, z * 0.013)); if (p > 0) { const b = n2(x * 0.17, z * 0.17) - 0.5; h += p * m * ss(3, 0.8, res) * (b > 0.06 ? 1.5 * (b - 0.06) : 0.35 * (b - 0.06)); } }   // small steep hummocks in patches (photo c2016-19)
  if (res < 1.1) h += (n2(x * 0.42, z * 0.42) - 0.5) * (0.1 + 0.1 * m) * ss(1.1, 0.4, res);
  if (res < 0.27) h += (n1(x * 1.7, z * 1.7) - 0.5) * (0.018 + 0.006 * m) * ss(0.27, 0.12, res);   // (a finer thing than the mesh can hold would show as rows)
  if (res < 0.1) h += (n2(x * 5.3, z * 5.3) - 0.5) * 0.028 * (0.4 + m);
  return h;
}
