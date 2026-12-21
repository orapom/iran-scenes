// Geography for site maps: a scene's metres (x right, z toward the set camera, y up) against the earth.
// `north` is the compass bearing (° from north through east) of the scene's -z axis: where a camera at yaw 0 looks.
// `scale` (optional, default 1): scene metres per true metre, for a scene not drawn at true size; the map is always
// drawn in true metres. Points near the origin (a few km) use a flat local frame (east, north in metres), which is exact to centimetres there.
const D = Math.PI / 180, M_LAT = 111320;

// lat/lon → scene [x, z]
export function toScene(origin, north, lat, lon) {
  const e = (lon - origin.lon) * M_LAT * Math.cos(origin.lat * D), n = (lat - origin.lat) * M_LAT;
  return enToScene(north, e, n);
}
// east/north metres → scene [x, z]
export function enToScene(north, e, n) { const c = Math.cos(north * D), s = Math.sin(north * D); return [e * c - n * s, -(e * s + n * c)]; }
// scene [x, z] → east/north metres (the map draws these, north up)
export function sceneToEN(north, x, z) { const c = Math.cos(north * D), s = Math.sin(north * D); return [x * c - z * s, -x * s - z * c]; }
// scene [x, z] → lat/lon
export function toLatLon(origin, north, x, z) { const [e, n] = sceneToEN(north, x, z); return [origin.lat + n / M_LAT, origin.lon + e / (M_LAT * Math.cos(origin.lat * D))]; }
// a camera yaw (explore: 0 looks along -z, + turns left) → compass bearing
export const yawToBearing = (north, yaw) => (((north - yaw / D) % 360) + 360) % 360;
// compass bearing → camera yaw
export const bearingToYaw = (north, b) => (north - b) * D;
// an area's or path's points → scene [[x, z]...]: `poly`/`line` are scene metres [[x, z]...] unless the item (or the
// whole map) says `coords: 'latlon'`, then they are [[lat, lon]...]
export function ptsToScene(map, item, pts) {
  if (!pts?.length) return [];
  const ll = (item.coords || map.coords) === 'latlon';
  const k = map.scale || 1;   // scene metres per true metre (1 unless the scene is drawn larger or smaller than life)
  return ll ? pts.map(([la, lo]) => toScene(map.origin, map.north || 0, la, lo).map((v) => v * k)) : pts.map((p) => [p[0], p[1]]);
}
