// The one place where the Radkan tower's frame and measured sizes live. Every number is explained, with its grade and
// source, in places/radkan-tower/NOTES.md. Units: metres. +x true east, +y up, -z true north; the origin is the tower's
// axis at ground level (36.77621 N, 59.03128 E, 1174 m).
const RAD = Math.PI / 180;

export const SITE = { lat: 36.77621, lon: 59.03128, h: 1174 };

export const DOOR_AZ = 120;                 // the south-east door; the north-west one is opposite, at 300 (published plan)
export const STAIR_AZ = 160;                // the stair's doorway, above the plinth, in the groove at 160 (photo c04; the plan's sign stands at 159)

// Heights and the plinth's width: fitted together on five photographs (c04, c12, c26, c47, c48), see NOTES.md, "Proportions".
export const T = {
  plinth: { across: 12.3, h: 2.45 },        // twelve sides, faces centred on 0, 30, 60 ... degrees; across the flats
  columns: { n: 36, y0: 2.45, y1: 11.45, rCrown: 6.05, rGroove: 5.55 },   // half-columns; grooves at 0, 10, 20 ... degrees
  band: { y0: 11.52, y1: 13.0, r: 5.95 },   // the inscription band
  eave: { y: 13.1, r: 6.14 },
  apex: 25.0,
  chamber: { across: 8.2, h: 8.7 },         // eight sides, faces centred on the doors' axis (120, 165, 210 ...)
  dome: { y: 8.7, r: 4.25 },                // foot of the lost inner dome: only its base stands
  door: { w: 1.3, h: 2.0 },                 // both doors, clear of the brick jambs; flat segmental head
  // the upper windows: outside a slit as wide as the groove, its middle 7.75 up (photos c04, c12: 7.76, 7.75); inside a wide
  // splayed opening just under the ring, its middle at yIn
  window: { y: 7.75, wOut: 0.14, hOut: 0.55, yIn: 7.3, wIn: 0.9, hIn: 1.9, az: [120, 210, 300] },
  coneOpenings: { y: 13.97, w: 0.55, h: 0.75, az: [30, 210, 300] },   // photos c49, c26, c47, c48; over the south-east door only a small square one
};

// a compass bearing (degrees from north, clockwise) to a direction in the scene
export const dir = (az) => [Math.sin(az * RAD), 0, -Math.cos(az * RAD)];
// polar to scene x, z
export const at = (az, r) => [Math.sin(az * RAD) * r, -Math.cos(az * RAD) * r];

// The enclosure wall as traced from the satellite view (0.24 m a pixel), clockwise from the north-west corner: x, z.
export const WALL = [[-16.7, -65.8], [-43, -46.6], [-56.2, -23.9], [-57.9, 12], [-50.2, 35.9], [-31.1, 53.8], [2.4, 61],
  [21.5, 62.2], [43.1, 52.6], [58.6, 28.7], [67, 2.4], [68.9, -28.7]];
// the kerbed crescent bench inside the gate, and the main road's centre line (same source)
export const CRESCENT = [[-10.8, -52.1], [-2.4, -54.5], [9.6, -53.3], [20.3, -49.1], [31.1, -45.5], [41.9, -36.5], [50.2, -19.1]];
export const ROAD = [[-62.2, -131], [-43.1, -102.9], [-19.1, -83.7], [14.4, -70.6], [52.6, -51.4], [97.5, -23.9], [150.7, 2.4], [212, 32.3]];
