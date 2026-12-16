// The 3D map's projection: Albers equal-area conic on the WGS 84 ellipsoid (Snyder, Map Projections: A Working Manual,
// 1987, pp. 98-103), so every country keeps its true area. One projection for the whole region, shared by the terrain,
// the coasts and borders, the pins and the names. Units: kilometres; x east, y north, origin at (53.5 E, 30 N).
// Standard parallels 18 N and 41 N (a sixth in from the region's 11 N and 47.5 N edges).
const A = 6378.137, F = 1 / 298.257223563, E2 = F * (2 - F), E = Math.sqrt(E2), D = Math.PI / 180;
export const ALBERS = { lon0: 53.5, lat0: 30, lat1: 18, lat2: 41, ellipsoid: 'WGS 84' };
const q = (s) => (1 - E2) * (s / (1 - E2 * s * s) - (1 / (2 * E)) * Math.log((1 - E * s) / (1 + E * s)));
const m = (p) => Math.cos(p) / Math.sqrt(1 - E2 * Math.sin(p) ** 2);
const m1 = m(ALBERS.lat1 * D), m2 = m(ALBERS.lat2 * D), q1 = q(Math.sin(ALBERS.lat1 * D)), q2 = q(Math.sin(ALBERS.lat2 * D));
const N = (m1 * m1 - m2 * m2) / (q2 - q1), C = m1 * m1 + N * q1;
const rho = (qq) => (A * Math.sqrt(C - N * qq)) / N, R0 = rho(q(Math.sin(ALBERS.lat0 * D)));
/** lon, lat (degrees) → [x, y] in km */
export function fwd(lon, lat) {
  const r = rho(q(Math.sin(lat * D))), t = N * (lon - ALBERS.lon0) * D;
  return [r * Math.sin(t), R0 - r * Math.cos(t)];
}
/** [x, y] in km → [lon, lat] (degrees) */
export function inv(x, y) {
  const r = Math.hypot(x, R0 - y), qq = (C - (r * r * N * N) / (A * A)) / N;
  let p = Math.asin(qq / 2);
  for (let i = 0; i < 8; i++) {
    const s = Math.sin(p), w = 1 - E2 * s * s;
    p += ((w * w) / (2 * Math.cos(p))) * (qq / (1 - E2) - s / w + (1 / (2 * E)) * Math.log((1 - E * s) / (1 + E * s)));
  }
  return [ALBERS.lon0 + Math.atan2(x, R0 - y) / N / D, p / D];
}
/** scale along the parallel (k) and the meridian (h = 1/k): equal area, so h·k = 1 */
export function scale(lat) { const p = lat * D; return (rho(q(Math.sin(p))) * N) / (A * m(p)); }
