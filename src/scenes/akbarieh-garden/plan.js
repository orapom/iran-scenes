// The plan of the mansion's inside, in house units (x to the west, -z to the south, y up; the garden front at
// z = -23). Shared by the stairs, the Mirror Hall, the domed room, the explore colliders and the site map.
// Sources and grades: places/akbarieh-garden/NOTES.md "The ceremonial building inside".
// K: the building was first measured in units of a 16.6 wide front; the plan's 12.9 m front, people beside it (img-09,
// lastsecond-07: about 8.3 m high) and the stated 22 m2 of the Mirror Hall give one unit = 0.777 m. Everything of the
// house is modelled in those units and set at true size by houseGroup(); inHouse() / fromHouse() convert places.
export const FRONT = -23, K = 0.777;
export const houseGroup = (g) => { g.scale.setScalar(K); g.position.z = FRONT * (1 - K); return g; };
export const fromHouse = (x, z) => [x * K, FRONT + (z - FRONT) * K];
export const inHouse = (p, out) => out.set(p.x / K, p.y / K, FRONT + (p.z - FRONT) / K);
// the front turns back on each side in a short bay, and the wings come forward again from it to the end blocks
export const TURN = { a: 0.88, r: 0.3, cx: 8.0, w: 2.94 }, WING = { a: 0.698, w: 11.14, h: 10.02, deep: 6.9 };
const t0 = [TURN.cx + TURN.r * Math.sin(TURN.a), FRONT - TURN.r + TURN.r * Math.cos(TURN.a)];
TURN.at = [t0[0] + Math.cos(TURN.a) * TURN.w / 2, t0[1] - Math.sin(TURN.a) * TURN.w / 2];
TURN.end = [t0[0] + Math.cos(TURN.a) * TURN.w, t0[1] - Math.sin(TURN.a) * TURN.w];
WING.at = [TURN.end[0] + Math.cos(WING.a) * WING.w / 2, TURN.end[1] + Math.sin(WING.a) * WING.w / 2];
WING.end = [TURN.end[0] + Math.cos(WING.a) * WING.w, TURN.end[1] + Math.sin(WING.a) * WING.w];
export const BLOCK = { x0: WING.end[0], x1: WING.end[0] + 4.2, z0: FRONT - 1, z1: WING.end[1] + 3.3, h: 10.4 };
export const FLOOR = 5.04;                       // the upper floor, the gallery's paving
// The entrance vault and the two roofed stairs (ifilm-11): up sideways from the landing to a half landing behind the
// blue lattice, then south up to a small domed vestibule.
export const STAIR = {
  landing: 0.75, back: FRONT - 2.18,             // the entrance landing and the vault's back wall
  arch: { z: FRONT - 1.42, w: 1.36, spring: 2.8, rise: 0.56 },   // the arch in the vault's side wall
  z0: FRONT - 0.7, z1: FRONT - 2.14,             // the first flight's width
  x0: 1.95, run: 0.28, rise: 0.2, count: 11,     // first flight
  half: 2.95, halfX0: 5.03, halfX1: 7.2, halfZ: FRONT - 2.65,
  x2a: 5.5, x2b: 7.05, run2: 0.252, rise2: 0.209, count2: 10,        // second flight, going south
};
export const PLATFORM = { x0: 4.5, x1: 7.6, step: 0.23, top: FLOOR + 0.46 };   // the raised ends of the gallery (lastsecond-17)
export const VESTIBULE = { x0: 4.35, x1: 7.35, z0: FRONT - 4.89, z1: FRONT - 7.85 };
export const HALL = { x: 3.75, z0: FRONT - 3.2, z1: FRONT - 7.8, height: 4.86, door: { x: 3.12, w: 0.9 } };   // the Mirror Hall
export const DOME = { x: 2.4, z0: FRONT - 8.75, z1: FRONT - 13.55, spring: 2.5, oculus: 5.0 };                   // the room under the lantern
export const LANTERN_Z = (DOME.z0 + DOME.z1) / 2;
// the basin room behind the entrance vault and the white room behind it, half width h, floor at y, the sunk square's half
// width, the half width of the way out to the rear court
export const BASIN = { h: 2.88, z0: FRONT - 2.86, z1: FRONT - 8.6, a0: FRONT - 9.15, a1: FRONT - 14.3, back: FRONT - 14.85, y: 0.45, sunk: 1.76, gap: 0.78, top: 4.86,
  easels: [[-2.3, FRONT - 7.7, 0.6], [2.3, FRONT - 7.7, -0.6], [2.35, FRONT - 4.2, -1.9]] };
