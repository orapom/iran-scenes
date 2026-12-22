// The site frame of the Saadabad complex, shared by every part (see PLAN.md, "The frame").
//   metres; +x true east, +y up, -z true north; origin the centroid of the White Palace footprint (OSM way 375114161,
//   35.8135273 N, 51.4241124 E); y = height above sea level minus DATUM (1670 m).
// The complex runs ~1.4 km north-south (z -900 … +380) and ~0.9 km east-west (x -430 … +500), rising ~130 m to the
// north (the south gate on Zafaraniyeh side ~1650 m, the north gate at Darband ~1720 m, the hills in the north-west
// ~1770 m; all from the elevation data, NOTES.md).
import { ORIGIN } from './layout.js';
import { DATUM } from './dem.js';

export { ORIGIN, DATUM };

// latitude/longitude (degrees) to the site frame (metres)
export function toSite(lat, lon) { return [(lon - ORIGIN.lon) * ORIGIN.mPerDegLon, -(lat - ORIGIN.lat) * ORIGIN.mPerDegLat]; }
// the site frame back to latitude/longitude
export function toLatLon(x, z) { return [ORIGIN.lat - z / ORIGIN.mPerDegLat, ORIGIN.lon + x / ORIGIN.mPerDegLon]; }
// the compass bearing (degrees from north through east) of a direction (dx, dz) in the site frame
export function bearing(dx, dz) { return ((Math.atan2(dx, -dz) * 180) / Math.PI + 360) % 360; }
// a unit direction (x, y, z) toward a body at bearing b and elevation e (degrees)
export function dirOf(b, e) {
  const B = (b * Math.PI) / 180, E = (e * Math.PI) / 180;
  return [Math.sin(B) * Math.cos(E), Math.sin(E), -Math.cos(B) * Math.cos(E)];
}
