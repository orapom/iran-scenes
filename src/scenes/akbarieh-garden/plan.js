// The plan of the mansion's inside, in the scene's metres (x to the west, -z to the south, y up; the garden front at
// z = -23). Shared by the stairs, the Mirror Hall, the domed room, the explore colliders and the site map.
// Sources and grades: places/akbarieh-garden/NOTES.md "The ceremonial building inside".
export const FRONT = -23;
export const FLOOR = 5.04;                       // the upper floor, the gallery's paving
// The entrance vault and the two roofed stairs (ifilm-11): up sideways from the landing to a half landing behind the
// blue lattice, then south up to a small domed vestibule.
export const STAIR = {
  landing: 0.75, back: FRONT - 2.18,             // the entrance landing and the vault's back wall
  arch: { z: FRONT - 1.42, w: 1.36, spring: 2.42, rise: 0.56 },   // the arch in the vault's side wall
  z0: FRONT - 0.7, z1: FRONT - 2.14,             // the first flight's width
  x0: 1.95, run: 0.28, rise: 0.2, count: 12,     // first flight
  half: 3.15, halfX0: 5.03, halfX1: 7.2, halfZ: FRONT - 2.65,
  x2a: 5.5, x2b: 7.05, run2: 0.28, rise2: 0.21, count2: 9,        // second flight, going south
};
export const PLATFORM = { x0: 4.5, x1: 7.6, step: 0.23, top: FLOOR + 0.46 };   // the raised ends of the gallery (lastsecond-17)
export const VESTIBULE = { x0: 4.35, x1: 7.35, z0: FRONT - 4.89, z1: FRONT - 7.85 };
export const HALL = { x: 3.75, z0: FRONT - 3.2, z1: FRONT - 7.8, height: 4.86, door: { x: 3.12, w: 0.9 } };   // the Mirror Hall
export const DOME = { x: 2.4, z0: FRONT - 8.75, z1: FRONT - 13.55, spring: 2.5, oculus: 5.0 };                   // the room under the lantern
export const LANTERN_Z = (DOME.z0 + DOME.z1) / 2;
